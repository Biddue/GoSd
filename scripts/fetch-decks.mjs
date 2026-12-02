// Passo 2: scarica le liste dei mazzi top 8 degli eventi ufficiali (formato testo MTGO).
// Salta i mazzi già scaricati, quindi si può interrompere e rilanciare.
// Uso: node scripts/fetch-decks.mjs [--dry-run]
import fs from 'node:fs';
import { MTGTOP8, politeFetch } from './lib.mjs';
import { isOfficialEvent, isTop8 } from './events.mjs';

const RAW = new URL('../data/raw/', import.meta.url);
const DECKS = new URL('decks/', RAW);
fs.mkdirSync(DECKS, { recursive: true });

const seen = new Set();
const todo = [];
for (const line of fs.readFileSync(new URL('index.jsonl', RAW), 'utf8').split('\n')) {
  if (!line) continue;
  const r = JSON.parse(line);
  if (seen.has(r.deck)) continue;
  seen.add(r.deck);
  if (isOfficialEvent(r.eventName) && isTop8(r.rank)) todo.push(r);
}

const missing = todo.filter((r) => !fs.existsSync(new URL(`${r.deck}.txt`, DECKS)));
console.log(`mazzi top 8 ufficiali: ${todo.length}, da scaricare: ${missing.length}`);
if (process.argv.includes('--dry-run')) process.exit(0);

// --minuti N: si ferma da solo dopo N minuti (si riprende rilanciando)
const minIdx = process.argv.indexOf('--minuti');
const deadline = minIdx > 0 ? Date.now() + Number(process.argv[minIdx + 1]) * 60_000 : Infinity;

let n = 0;
for (const r of missing) {
  if (Date.now() > deadline) {
    console.log(`tempo scaduto: scaricate ${n}, ne mancano ${missing.length - n}. Rilancia per continuare.`);
    process.exit(0);
  }
  const txt = await politeFetch(`${MTGTOP8}/mtgo?d=${r.deck}`);
  if (!/^\s*\d+\s+\S/m.test(txt)) {
    console.warn(`mazzo ${r.deck} vuoto o non valido, salto`);
    continue;
  }
  fs.writeFileSync(new URL(`${r.deck}.txt`, DECKS), txt);
  if (++n % 25 === 0) console.log(`${n}/${missing.length}`);
}
console.log('liste complete');
