// Passo 1: scarica l'indice dei mazzi Standard di livello Professional/Major da MTGTop8.
// Una riga per mazzo: deck id, evento, posizione, data. Riprende da dove si era fermato.
// Uso: node scripts/fetch-index.mjs
import fs from 'node:fs';
import { MTGTOP8, politeFetch, decodeHtml } from './lib.mjs';

const OUT = new URL('../data/raw/index.jsonl', import.meta.url);
const STATE = new URL('../data/raw/index-state.json', import.meta.url);

const body = (page) =>
  new URLSearchParams({
    current_page: String(page),
    format: 'ST',
    'compet_check[P]': '1',
    'compet_check[M]': '1',
    MD_check: '1',
    SB_check: '1',
    cards: '',
    date_start: '',
    date_end: '',
  }).toString();

const ROW =
  /deck_ref\[\d+\] value=(\d+)>[\s\S]*?<a href=event\?e=(\d+)&d=\d+&f=ST>([^<]*)<\/a>[\s\S]*?<a href=event\?e=\d+&f=ST>([^<]*)<\/a><\/td>[\s\S]*?<td class=S12 align=center>([^<]*)<\/td>\s*<td class=S11>([^<]*)<\/td>/g;

function parse(html) {
  const rows = [];
  for (const m of html.matchAll(ROW)) {
    const [d, mo, y] = m[6].trim().split('/');
    const year = Number(y) > 80 ? `19${y}` : `20${y}`;
    rows.push({
      deck: Number(m[1]),
      event: Number(m[2]),
      archetype: decodeHtml(m[3]),
      eventName: decodeHtml(m[4]),
      rank: m[5].trim(),
      date: `${year}-${mo}-${d}`,
    });
  }
  const total = Number((html.match(/([\d,]+) decks? matching/) || [])[1]?.replace(/,/g, '') || 0);
  return { rows, total };
}

const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : { next: 1, pages: null };
while (state.pages === null || state.next <= state.pages) {
  const html = await politeFetch(`${MTGTOP8}/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body(state.next),
  });
  const { rows, total } = parse(html);
  if (state.pages === null) state.pages = Math.ceil(total / 25);
  if (rows.length === 0) throw new Error(`pagina ${state.next} senza righe: formato cambiato?`);
  fs.appendFileSync(OUT, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  console.log(`pagina ${state.next}/${state.pages}: ${rows.length} mazzi`);
  state.next++;
  fs.writeFileSync(STATE, JSON.stringify(state));
}
console.log('indice completo');
