// Valida i testi di un lotto e li aggiunge a data/card-texts.json senza toccare quelli già presenti.
// Input: data/raw/texts-work/batch-NNN.out.json = { "k1": { "pro": "...", "contro": "..." }, ... }
// Uso: node scripts/texts-save.mjs NNN
import fs from 'node:fs';

const WORK = new URL('../data/raw/texts-work/', import.meta.url);
const TEXTS = new URL('../data/card-texts.json', import.meta.url);
const no = String(process.argv[2]).padStart(3, '0');
const map = JSON.parse(fs.readFileSync(new URL(`batch-${no}.map.json`, WORK), 'utf8'));
const out = JSON.parse(fs.readFileSync(new URL(`batch-${no}.out.json`, WORK), 'utf8'));
const texts = fs.existsSync(TEXTS) ? JSON.parse(fs.readFileSync(TEXTS, 'utf8')) : {};
const pool = JSON.parse(fs.readFileSync(new URL('../public/cards.json', import.meta.url), 'utf8')).cards;

// nomi di carte riconoscibili (almeno due parole o 8 lettere), per evitare di citarne altre
const names = new Set();
for (const c of pool) for (const nm of c.name.split(' // ')) if (nm.length >= 8 || nm.includes(' ')) names.add(nm);

function check(t) {
  const errs = [];
  if (typeof t !== 'string' || !t.trim()) return ['vuoto'];
  if ([...t].length > 100) errs.push(`${[...t].length} caratteri`);
  if (/[\n*_#`]/.test(t)) errs.push('a capo o markdown');
  if (!/[.!?]$/.test(t)) errs.push('senza punteggiatura finale');
  for (const nm of names) if (t.includes(nm)) errs.push(`cita "${nm}"`);
  return errs;
}

let saved = 0, kept = 0;
const problems = [];
for (const [k, id] of Object.entries(map)) {
  const t = out[k];
  if (!t) { problems.push(`${k}: mancante`); continue; }
  const cur = texts[id] || {};
  const next = { ...cur };
  for (const f of ['pro', 'contro']) {
    if (cur[f]) { kept++; continue; } // i testi esistenti (anche manuali) non si sovrascrivono
    const errs = check(t[f]);
    if (errs.length) problems.push(`${k} ${f}: ${errs.join(', ')} → ${t[f]}`);
    else { next[f] = t[f]; saved++; }
  }
  texts[id] = next;
}
const sorted = Object.fromEntries(Object.entries(texts).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync(TEXTS, JSON.stringify(sorted, null, 1) + '\n');
console.log(`lotto ${no}: salvati ${saved} testi, ${kept} già presenti lasciati invariati`);
if (problems.length) { console.log('da correggere:\n' + problems.join('\n')); process.exitCode = 1; }
