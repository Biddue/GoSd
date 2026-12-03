// Scarica da Scryfall i dati delle carte (bulk "default_cards") e l'elenco dei set,
// così le build riconoscono anche le carte delle espansioni uscite dopo l'ultimo download.
// Uso: node scripts/fetch-scryfall.mjs
import fs from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const RAW = new URL('../data/raw/', import.meta.url);
fs.mkdirSync(RAW, { recursive: true });
// Scryfall chiede un User-Agent riconoscibile e un header Accept
const headers = { 'User-Agent': 'GoSd-data-builder/1.0', Accept: 'application/json' };

async function json(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

const bulk = (await json('https://api.scryfall.com/bulk-data')).data.find((b) => b.type === 'default_cards');
if (!bulk?.jsonl_download_uri) throw new Error('bulk default_cards non trovato: formato Scryfall cambiato?');
console.log(`carte Scryfall aggiornate al ${bulk.updated_at.slice(0, 10)}, scarico…`);
const res = await fetch(bulk.jsonl_download_uri, { headers: { 'User-Agent': headers['User-Agent'] } });
if (!res.ok) throw new Error(`download bulk: HTTP ${res.status}`);
const tmp = new URL('default-cards.jsonl.gz.tmp', RAW);
await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(tmp));
fs.renameSync(tmp, new URL('default-cards.jsonl.gz', RAW));

await new Promise((r) => setTimeout(r, 200));
fs.writeFileSync(new URL('sets.json', RAW), JSON.stringify(await json('https://api.scryfall.com/sets')));
console.log('dati Scryfall aggiornati');
