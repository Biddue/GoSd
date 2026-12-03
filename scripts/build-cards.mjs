// Passo 3: costruisce public/cards.json incrociando le liste top 8 con i dati Scryfall.
// - Giochi: carte apparse (main o sideboard) in un top 8 di un evento ufficiale Standard.
// - Strappi: carte mai apparse, estratte con lo stesso set e la stessa rarità delle Giochi.
// - Solo non comuni, rare e mitiche; niente terre base; ristampe unificate per oracle_id;
//   la stampa mostrata è la più vecchia in un set da Standard.
// Se public/cards.json esiste già, il suo ordine viene mantenuto e le carte nuove vengono accodate,
// così le estrazioni già uscite non cambiano.
// Uso: node scripts/build-cards.mjs [--provvisorio]
// --provvisorio: per i test con dati incompleti; la build successiva non ne conserva ordine né Strappi.
import fs from 'node:fs';
import zlib from 'node:zlib';
import readline from 'node:readline';
import { isOfficialEvent, isTop8 } from './events.mjs';
import { rng, shuffle } from './random.mjs';

const RAW = new URL('../data/raw/', import.meta.url);
const OUT = new URL('../public/cards.json', import.meta.url);
const REPORT = new URL('../data/build-report.json', import.meta.url);
const SEED = 'GoSd-pool-v1';
const MAX_EXTRA = 0.1; // Strappi al massimo il 10% in più delle Giochi
const RARITIES = new Set(['uncommon', 'rare', 'mythic']);
// Eccezioni richieste esplicitamente: nel pool a prescindere da rarità e campionamento.
// Una carta nuova di questa lista finisce in una posizione casuale tra le partite future, non in coda.
const FORCED = new Set(['Break Open']);
// Pro e contro scritti a parte (data/card-texts.json), per oracle_id: sopravvivono a ogni build.
const TEXTS = new URL('../data/card-texts.json', import.meta.url);

// ---------- set ammessi (stampati per lo Standard) ----------
const sets = JSON.parse(fs.readFileSync(new URL('sets.json', RAW), 'utf8')).data;
const EXTRA_SETS = new Set(['chr', 's99', 's00']); // Chronicles e Starter 1999/2000 erano legali in Type II/Standard
const eligibleSet = new Map();
const setInfo = new Map();
for (const s of sets) {
  setInfo.set(s.code, s);
  if (s.digital) continue;
  if (s.set_type === 'core' || s.set_type === 'expansion' || EXTRA_SETS.has(s.code)) eligibleSet.set(s.code, s);
}
const REPRINT_SET_TYPES = new Set(['core', 'expansion', 'masters', 'commander', 'draft_innovation', 'starter', 'duel_deck', 'box', 'from_the_vault', 'spellbook', 'premium_deck', 'eternal', 'planechase', 'archenemy', 'arsenal']);

// ---------- carte Scryfall ----------
const SKIP_LAYOUTS = new Set(['token', 'double_faced_token', 'emblem', 'art_series', 'planar', 'scheme', 'vanguard', 'reversible_card']);
// alcune liste arrivano in UTF-8 letto come latin1 ("JÃ¶tun"): si ripara prima di normalizzare
const fixMojibake = (s) => (/[ÃÂ]/.test(s) ? Buffer.from(s, 'latin1').toString('utf8') : s);
const norm = (s) => fixMojibake(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

const cards = new Map(); // oracle_id -> { name, printings: [], reprintSets: Map set->data, basic }
const nameIndex = new Map(); // nome normalizzato -> oracle_id

const rl = readline.createInterface({ input: fs.createReadStream(new URL('default-cards.jsonl.gz', RAW)).pipe(zlib.createGunzip()) });
for await (const line of rl) {
  if (!line.startsWith('{')) continue;
  const c = JSON.parse(line.replace(/,\s*$/, ''));
  if (SKIP_LAYOUTS.has(c.layout) || !c.oracle_id || c.lang !== 'en') continue;
  if (c.set_type === 'funny' || c.set_type === 'alchemy' || c.name.startsWith('A-')) continue;
  let e = cards.get(c.oracle_id);
  if (!e) {
    e = { name: c.name, printings: [], reprintSets: new Map(), basic: /\bBasic\b/.test(c.type_line || '') };
    cards.set(c.oracle_id, e);
    nameIndex.set(norm(c.name), c.oracle_id);
    if (c.card_faces?.length) nameIndex.set(norm(c.card_faces[0].name), c.oracle_id);
  }
  // set -> data della stampa più recente in quel set (serie come The List o Secret Lair hanno una data di set vecchia)
  if (!c.digital && REPRINT_SET_TYPES.has(c.set_type)) {
    const d = c.released_at || '';
    if (!e.reprintSets.has(c.set) || d > e.reprintSets.get(c.set)) e.reprintSets.set(c.set, d);
  }
  if (eligibleSet.has(c.set) && !c.digital) {
    const img = c.image_uris?.large || c.card_faces?.[0]?.image_uris?.large;
    if (!img) continue;
    // carte a due facce (transform, modal_dfc, battaglie): immagine del retro
    const back = c.image_uris ? undefined : c.card_faces?.[1]?.image_uris?.large;
    // orizzontali: split e stanze (non Aftermath, che si legge in verticale) e il fronte delle battaglie
    const landscape =
      (c.layout === 'split' && !(c.keywords || []).includes('Aftermath')) || /\bBattle\b/.test(c.card_faces?.[0]?.type_line || c.type_line || '');
    e.printings.push({
      set: c.set,
      released: c.released_at,
      rarity: c.rarity,
      cn: c.collector_number,
      variant: Boolean(c.promo || c.variation || c.full_art || (c.frame_effects || []).some((f) => ['showcase', 'extendedart', 'inverted'].includes(f)) || c.border_color === 'borderless'),
      img,
      back,
      landscape,
      flip: c.layout === 'flip', // Kamigawa: l'altra metà si legge capovolgendo la carta
    });
  }
}
console.log(`carte Scryfall: ${cards.size}`);

function homePrinting(e) {
  if (!e.printings.length) return null;
  return [...e.printings].sort(
    (a, b) =>
      a.released.localeCompare(b.released) ||
      Number(a.variant) - Number(b.variant) ||
      (parseInt(a.cn, 10) || 1e9) - (parseInt(b.cn, 10) || 1e9) ||
      a.cn.localeCompare(b.cn),
  )[0];
}

// ---------- liste top 8 ----------
const index = new Map();
for (const line of fs.readFileSync(new URL('index.jsonl', RAW), 'utf8').split('\n')) {
  if (!line) continue;
  const r = JSON.parse(line);
  if (isOfficialEvent(r.eventName) && isTop8(r.rank)) index.set(r.deck, r);
}

const played = new Map(); // oracle_id -> { decks, first: {event,date,deck,rank} }
const unknownNames = new Map();
const events = new Set();
let deckCount = 0;
for (const [deckId, r] of index) {
  const file = new URL(`decks/${deckId}.txt`, RAW);
  if (!fs.existsSync(file)) continue;
  deckCount++;
  events.add(r.event);
  const seenInDeck = new Set();
  for (const raw of fs.readFileSync(file, 'latin1').split(/\r?\n/)) {
    const m = raw.match(/^\s*\d+\s+(.+?)\s*$/);
    if (!m) continue;
    let name = m[1];
    let id = nameIndex.get(norm(name)) ?? nameIndex.get(norm(name.split(/\s*\/\/?\s*/)[0]));
    if (!id) {
      unknownNames.set(name, (unknownNames.get(name) || 0) + 1);
      continue;
    }
    if (seenInDeck.has(id)) continue;
    seenInDeck.add(id);
    const p = played.get(id) || { decks: 0, first: null };
    p.decks++;
    if (!p.first || r.date < p.first.date) p.first = { event: r.eventName, date: r.date, deck: r.archetype, rank: r.rank };
    played.set(id, p);
  }
}
console.log(`mazzi letti: ${deckCount} da ${events.size} eventi; carte giocate: ${played.size}; nomi non riconosciuti: ${unknownNames.size}`);

// ---------- pool ----------
// ultima ristampa uscita finora (set diverso da quello della prima stampa), per il tooltip
const TODAY = new Date().toISOString().slice(0, 10);
function lastReprint(e, h) {
  let best = null;
  for (const [code, date] of e.reprintSets) {
    if (code === h.set || !date || date > TODAY) continue;
    if (!best || date > best.date) best = { code, date };
  }
  return best ? { name: setInfo.get(best.code)?.name ?? best.code, year: Number(best.date.slice(0, 4)) } : null;
}
function entry(id, e, h) {
  const last = lastReprint(e, h);
  return {
    id,
    name: e.name,
    img: h.img,
    set: h.set,
    setName: setInfo.get(h.set)?.name ?? h.set,
    year: Number(h.released.slice(0, 4)),
    rarity: h.rarity,
    reprints: Math.max(0, e.reprintSets.size - 1),
    ...(last ? { lastReprint: last } : {}),
    ...(h.landscape ? { landscape: true } : {}),
    ...(h.back ? { back: h.back } : {}),
    ...(h.flip ? { flip: true } : {}),
  };
}

const giochi = [];
const forced = [];
const candidates = new Map(); // `${set}|${rarity}` -> [entry]
const candidatesByRarity = new Map();
for (const [id, e] of cards) {
  if (e.basic) continue;
  const h = homePrinting(e);
  const p = played.get(id);
  if (h && FORCED.has(e.name)) {
    forced.push({ ...entry(id, e, h), play: Boolean(p), ...(p ? { proof: p.first, top8Decks: p.decks } : {}) });
    continue;
  }
  if (!h || !RARITIES.has(h.rarity)) continue;
  if (p) {
    giochi.push({ ...entry(id, e, h), play: true, proof: p.first, top8Decks: p.decks });
  } else {
    const k = `${h.set}|${h.rarity}`;
    const x = { ...entry(id, e, h), play: false, released: h.released };
    if (!candidates.has(k)) candidates.set(k, []);
    candidates.get(k).push(x);
    if (!candidatesByRarity.has(h.rarity)) candidatesByRarity.set(h.rarity, []);
    candidatesByRarity.get(h.rarity).push(x);
  }
}

// Riusa le Strappi già scelte in passato, così il pool non cambia tra una build e l'altra.
const prevRaw = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : null;
// un pool di esempio o provvisorio non conta: il suo ordine e le sue Strappi non vengono conservati
const previous = prevRaw?.sample || prevRaw?.provisional ? null : prevRaw;
const PROVISIONAL = process.argv.includes('--provvisorio');
const prevIds = new Set(previous?.cards.map((c) => c.id) ?? []);

const rand = rng(SEED);
const strata = new Map();
for (const g of giochi) strata.set(`${g.set}|${g.rarity}`, (strata.get(`${g.set}|${g.rarity}`) || 0) + 1);
const chosen = new Set();
const strappi = [];
// prima le Strappi già nel pool precedente
for (const list of candidates.values()) for (const c of list) if (prevIds.has(c.id)) { chosen.add(c.id); strappi.push(c); }
const already = new Map();
for (const s of strappi) already.set(`${s.set}|${s.rarity}`, (already.get(`${s.set}|${s.rarity}`) || 0) + 1);

const deficits = [];
for (const [k, need0] of [...strata].sort()) {
  const need = need0 - (already.get(k) || 0);
  if (need <= 0) continue;
  const pool = shuffle((candidates.get(k) || []).filter((c) => !chosen.has(c.id)), rand);
  const take = pool.slice(0, need);
  for (const c of take) { chosen.add(c.id); strappi.push(c); }
  if (take.length < need) deficits.push({ k, missing: need - take.length });
}
// Dove un set non ha abbastanza Strappi, si pesca dai set della stessa rarità più vicini nel tempo.
// Con un pool precedente, le Strappi già pescate dai set vicini coprono parte dei vuoti:
// per ogni rarità non si va oltre il numero di Giochi di quella rarità.
const left = new Map();
for (const g of giochi) left.set(g.rarity, (left.get(g.rarity) || 0) + 1);
for (const s of strappi) left.set(s.rarity, (left.get(s.rarity) || 0) - 1);
let reassigned = 0;
for (const { k, missing: want } of deficits) {
  const [set, rarity] = k.split('|');
  const missing = Math.min(want, Math.max(0, left.get(rarity) || 0));
  left.set(rarity, (left.get(rarity) || 0) - missing);
  const ref = eligibleSet.get(set)?.released_at ?? '2000-01-01';
  const pool = (candidatesByRarity.get(rarity) || [])
    .filter((c) => !chosen.has(c.id))
    .map((c) => ({ c, d: Math.abs(Date.parse(c.released) - Date.parse(ref)), r: rand() }))
    .sort((a, b) => a.d - b.d || a.r - b.r);
  for (const { c } of pool.slice(0, missing)) { chosen.add(c.id); strappi.push(c); reassigned++; }
}
const maxStrappi = Math.floor(giochi.length * (1 + MAX_EXTRA));
if (strappi.length > maxStrappi) strappi.length = maxStrappi;
for (const s of strappi) delete s.released;

// ---------- ordine ----------
const all = new Map([...giochi, ...strappi, ...forced].map((c) => [c.id, c]));
const order = [];
if (previous) for (const c of previous.cards) if (all.has(c.id)) { order.push(all.get(c.id)); all.delete(c.id); }
const newForced = forced.filter((c) => all.has(c.id));
for (const c of newForced) all.delete(c.id);
order.push(...shuffle([...all.values()], rng(`${SEED}-order-${order.length}`)));
if (newForced.length) {
  // dopo le partite già uscite (fino a oggi compreso), in un punto casuale ma riproducibile
  const epoch = fs.readFileSync(new URL('../src/daily.ts', import.meta.url), 'utf8').match(/EPOCH = '([\d-]+)'/)[1];
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date());
  const day = Math.max(0, (Date.parse(today) - Date.parse(epoch)) / 86_400_000);
  const first = Math.min(order.length, (day + 1) * 6);
  const rand = rng(`${SEED}-forced-${order.length}`);
  for (const c of newForced) {
    const at = first + Math.floor(rand() * (order.length - first + 1));
    order.splice(at, 0, c);
    console.log(`eccezione ${c.name}: posizione ${at} (partita del giorno ${Math.floor(at / 6) + 1})`);
  }
}
// pro (motivo per giocarla) e contro (motivo per strapparla)
const texts = fs.existsSync(TEXTS) ? JSON.parse(fs.readFileSync(TEXTS, 'utf8')) : {};
for (const c of order) {
  const t = texts[c.id];
  if (t?.pro) c.reasonPlay = t.pro;
  if (t?.contro) c.reasonStrap = t.contro;
}

const out = { version: 1, generated: new Date().toISOString().slice(0, 10), ...(PROVISIONAL ? { provisional: true } : {}), cards: order };
fs.mkdirSync(new URL('../public/', import.meta.url), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out));
fs.writeFileSync(
  REPORT,
  JSON.stringify(
    {
      decks: deckCount,
      events: events.size,
      giochi: giochi.length,
      strappi: strappi.length,
      strappiFromNearbySets: reassigned,
      forced: forced.map((c) => c.name),
      withTexts: order.filter((c) => c.reasonPlay && c.reasonStrap).length,
      giochiByRarity: Object.fromEntries(['uncommon', 'rare', 'mythic', 'special'].map((r) => [r, giochi.filter((c) => c.rarity === r).length])),
      strappiByRarity: Object.fromEntries(['uncommon', 'rare', 'mythic', 'special'].map((r) => [r, strappi.filter((c) => c.rarity === r).length])),
      unknownNames: Object.fromEntries([...unknownNames].sort((a, b) => b[1] - a[1])),
    },
    null,
    2,
  ),
);
console.log(`pool: ${giochi.length} Giochi + ${strappi.length} Strappi = ${order.length} carte (${reassigned} Strappi da set vicini)`);
