// Utility condivise dagli script dati.
import { setTimeout as sleep } from 'node:timers/promises';

export const MTGTOP8 = 'https://www.mtgtop8.com';
// robots.txt di MTGTop8 chiede Crawl-delay: 5
export const CRAWL_DELAY_MS = 5500;
const UA = 'Mozilla/5.0 (compatible; GoSd-data-builder)';

let last = 0;
export async function politeFetch(url, opts = {}) {
  const wait = last + CRAWL_DELAY_MS - Date.now();
  if (wait > 0) await sleep(wait);
  for (let attempt = 1; ; attempt++) {
    last = Date.now();
    try {
      const res = await fetch(url, { ...opts, headers: { 'User-Agent': UA, ...(opts.headers || {}) } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      return buf.toString('latin1');
    } catch (err) {
      if (attempt >= 5) throw err;
      console.warn(`  errore ${err.message}, riprovo (${attempt})`);
      await sleep(CRAWL_DELAY_MS * attempt * 2);
    }
  }
}

export function decodeHtml(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}
