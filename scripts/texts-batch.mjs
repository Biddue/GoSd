// Prepara un lotto anonimo di carte senza pro/contro, nell'ordine in cui usciranno.
// Per ogni carta solo dati Oracle: niente nome, set, rarità, ristampe né risposta (CARD_ANALYSIS_GUIDELINES §2).
// Il nome della carta nel suo testo diventa "~"; la corrispondenza chiave → carta resta in un file a parte.
// Uso: node scripts/texts-batch.mjs [quante=50]
import fs from 'node:fs';
import zlib from 'node:zlib';
import readline from 'node:readline';

const RAW = new URL('../data/raw/', import.meta.url);
const WORK = new URL('texts-work/', RAW);
const CACHE = new URL('oracle-cache.json', RAW);
const TEXTS = new URL('../data/card-texts.json', import.meta.url);
fs.mkdirSync(WORK, { recursive: true });

const n = Number(process.argv[2]) || 50;
const pool = JSON.parse(fs.readFileSync(new URL('../public/cards.json', import.meta.url), 'utf8')).cards;
const texts = fs.existsSync(TEXTS) ? JSON.parse(fs.readFileSync(TEXTS, 'utf8')) : {};

// dati Oracle delle carte del pool, letti una volta dal bulk Scryfall e tenuti in cache
let oracle = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : null;
if (!oracle || pool.some((c) => !oracle[c.id])) {
  const ids = new Set(pool.map((c) => c.id));
  oracle = {};
  const rl = readline.createInterface({ input: fs.createReadStream(new URL('default-cards.jsonl.gz', RAW)).pipe(zlib.createGunzip()) });
  for await (const line of rl) {
    if (!line.startsWith('{')) continue;
    const c = JSON.parse(line.replace(/,\s*$/, ''));
    if (!ids.has(c.oracle_id) || oracle[c.oracle_id] || c.lang !== 'en') continue;
    const face = (f) => ({ name: f.name, mana_cost: f.mana_cost, type_line: f.type_line, oracle_text: f.oracle_text, power: f.power, toughness: f.toughness, loyalty: f.loyalty, defense: f.defense });
    oracle[c.oracle_id] = { ...face(c), layout: c.layout, keywords: c.keywords, faces: c.card_faces?.map(face) };
  }
  fs.writeFileSync(CACHE, JSON.stringify(oracle));
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function anon(o) {
  const full = [o.name, ...(o.faces || []).map((f) => f.name)].filter(Boolean);
  // le leggendarie si citano col nome breve ("Kaalia" per "Kaalia, Zenith Seeker")
  const short = full.filter((nm) => nm.includes(', ')).map((nm) => nm.split(', ')[0]);
  const names = [...full, ...short].sort((a, b) => b.length - a.length);
  const strip = (t) => names.reduce((acc, nm) => acc.replace(new RegExp(esc(nm), 'g'), '~'), t || '');
  const stats = (f) => [f.power != null ? `${f.power}/${f.toughness}` : '', f.loyalty ? `fedeltà ${f.loyalty}` : '', f.defense ? `difesa ${f.defense}` : ''].filter(Boolean).join(' ');
  const one = (f) => [f.mana_cost || '(nessun costo)', f.type_line, strip(f.oracle_text).replace(/\n/g, ' / '), stats(f)].filter(Boolean).join(' | ');
  if (o.faces?.length) return `[${o.layout}] ` + o.faces.map((f, i) => `FACCIA ${i + 1}: ${one(f)}`).join(' || ');
  return one(o);
}

const todo = pool.filter((c) => !(texts[c.id]?.pro && texts[c.id]?.contro)).slice(0, n);
if (!todo.length) { console.log('tutte le carte hanno già pro e contro'); process.exit(0); }
const no = String(fs.readdirSync(WORK).filter((f) => f.endsWith('.map.json')).length + 1).padStart(3, '0');
const map = {};
const lines = todo.map((c, i) => {
  const k = `k${i + 1}`;
  map[k] = c.id;
  const have = texts[c.id] || {};
  const extra = have.pro ? ` [pro già scritto: ${have.pro}]` : have.contro ? ` [contro già scritto: ${have.contro}]` : '';
  return `${k} ${anon(oracle[c.id])}${extra}`;
});
fs.writeFileSync(new URL(`batch-${no}.map.json`, WORK), JSON.stringify(map));
fs.writeFileSync(new URL(`batch-${no}.txt`, WORK), lines.join('\n') + '\n');
console.log(`lotto ${no}: ${todo.length} carte (scrivi i testi in data/raw/texts-work/batch-${no}.out.json)`);
console.log(lines.join('\n'));
