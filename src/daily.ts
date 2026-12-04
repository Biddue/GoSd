// Estrazione giornaliera: stessa per tutti, cambia a mezzanotte italiana,
// nessuna carta si ripete finché non sono uscite tutte.
// @ts-ignore – modulo JS condiviso con gli script dati
import { rng, shuffle } from '../scripts/random.mjs';
import type { Card } from './types';

export const CARDS_PER_DAY = 6;
// Primo giorno di gioco (partita #1).
export const EPOCH = '2026-12-02';
const TZ = 'Europe/Rome';

function romeDate(now: Date): string {
  // en-CA formatta come YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

function utcDays(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

/** Indice del giorno (0 = EPOCH) secondo il calendario italiano. */
export function dayIndex(now = new Date()): number {
  return Math.max(0, utcDays(romeDate(now)) - utcDays(EPOCH));
}

/** Millisecondi alla prossima mezzanotte italiana. */
export function msToNextDay(now = new Date()): number {
  const today = dayIndex(now);
  // cerca il primo minuto in cui cambia il giorno (gestisce l'ora legale senza calcoli sul fuso)
  let lo = now.getTime();
  let hi = lo + 26 * 3_600_000;
  while (hi - lo > 1000) {
    const mid = Math.floor((lo + hi) / 2);
    if (dayIndex(new Date(mid)) > today) hi = mid;
    else lo = mid;
  }
  return hi - now.getTime();
}

const permCache = new Map<number, Card[]>();
function permutation(cards: Card[], cycle: number): Card[] {
  if (cycle === 0) return cards; // il primo giro segue l'ordine già mescolato di cards.json
  if (!permCache.has(cycle)) permCache.set(cycle, shuffle(cards, rng(`GoSd-cycle-${cycle}`)));
  return permCache.get(cycle)!;
}

/** Le carte del giorno: posizioni 6N…6N+5 della sequenza di giri successivi. */
export function cardsForDay(cards: Card[], day: number): Card[] {
  const out: Card[] = [];
  const ids = new Set<string>();
  for (let p = day * CARDS_PER_DAY; out.length < CARDS_PER_DAY; p++) {
    const c = permutation(cards, Math.floor(p / cards.length))[p % cards.length];
    // a cavallo di due giri una carta potrebbe ripetersi nello stesso giorno: in quel caso si salta
    if (ids.has(c.id)) continue;
    ids.add(c.id);
    out.push(c);
  }
  return out;
}

/** Data della partita del giorno N, nel formato gg/mm/aaaa. */
export function dayLabel(day: number): string {
  const d = new Date((utcDays(EPOCH) + day) * 86_400_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`; // gg/mm/aaaa
}
