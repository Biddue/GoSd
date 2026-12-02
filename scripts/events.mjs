// Quali eventi MTGTop8 contano come "torneo ufficiale Wizards di rilievo" e quali posizioni sono top 8.
// Inclusi: Mondiali, Pro Tour / Mythic Championship / Players Tour, Grand Prix, Campionati nazionali
// e continentali, Regional Championship, eventi online principali (MTGO Championship, Showcase,
// Super Qualifier, Arena Championship / Qualifier Weekend), Magic Spotlight.
// Esclusi: Challenge/League/Preliminary/Last Chance MTGO, RCQ, PTQ, tornei non Wizards (SCG, ecc.).

const INCLUDE = [
  /\bworlds?\b/i,
  /world championship/i,
  /\bpro tour\b/i,
  /^pt\b/i,
  /magic spotlight/i,
  /mythic championship/i,
  /players tour/i,
  /grand prix/i,
  /^gp\b/i,
  /national/i, // Nationals - XX, National Championship
  /\bnats\b/i,
  /continental championship/i,
  /european championship/i,
  /regional championship/i,
  /^rc\b/i,
  /magic online championship/i,
  /\bmocs\b/i,
  /mtgo championship/i,
  /showcase/i,
  /super qualifier/i,
  /arena championship/i,
  /qualifier weekend/i,
  /arena qualifier/i,
];

const EXCLUDE = [
  /\bptq\b/i,
  /pro tour qualifier/i,
  /\brcq\b/i,
  /\bgpt\b/i,
  /grand prix trial/i,
  /\bwmcq\b/i,
  /national qualifier/i,
  /qualifier(?! weekend)/i, // tutti i qualificatori, tranne Qualifier Weekend e Super Qualifier
  /\bchallenge\b(?!.*showcase)/i,
  /\bleague\b/i,
  /last chance/i,
  /preliminary/i,
  /\bscg\b|star ?city/i,
  /\bmpl\b|split league/i,
  /\bdecks to beat\b/i,
];

const KEEP_EVEN_IF_EXCLUDED = [/regional championship/i, /magic spotlight/i, /super qualifier/i, /qualifier weekend/i, /arena qualifier/i, /showcase/i];

export function isOfficialEvent(name) {
  if (!INCLUDE.some((r) => r.test(name))) return false;
  if (KEEP_EVEN_IF_EXCLUDED.some((r) => r.test(name))) return true;
  return !EXCLUDE.some((r) => r.test(name));
}

const TOP8_RANKS = new Set(['1', '2', '3', '4', '5', '6', '7', '8', '3-4', '5-8', '1-2', '1-4', '1-8']);
export const isTop8 = (rank) => TOP8_RANKS.has(rank.trim());
