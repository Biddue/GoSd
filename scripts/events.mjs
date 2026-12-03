// Quali eventi MTGTop8 contano come "torneo ufficiale Wizards di rilievo" e quali posizioni sono top 8.
// Inclusi: Mondiali, Pro Tour / Mythic Championship / Players Tour, Grand Prix, Campionati nazionali
// e continentali, Regional Championship, eventi online principali (MTGO Championship, Showcase,
// Super Qualifier, Arena Championship / Qualifier Weekend), Magic Spotlight, MPL e Rivals League, Mythic Qualifier di Arena.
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
  /\bnationals?\b/i, // Nationals - XX, National Championship
  /\bnats\b/i,
  /continental/i,
  /\bmpl\b/i, // Magic Pro League 2019-2021
  /\brivals\b(?! of ixalan)/i, // Rivals League 2020-2021
  /(january|february|march|april|may|june|july|august|september|october|november|december) .*weekend/i, // weekend MPL/Rivals
  /mythic qualifier/i, // qualificatori Arena gestiti da Wizards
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
  /\bdecks to beat\b/i,
];

const KEEP_EVEN_IF_EXCLUDED = [/\bmpl\b/i, /\brivals\b(?! of ixalan)/i, /mythic qualifier/i, /regional championship/i, /magic spotlight/i, /super qualifier/i, /qualifier weekend/i, /arena qualifier/i, /showcase/i];

// Esclusi sempre, anche se il nome contiene parole di eventi ufficiali (circuiti non Wizards, eventi collaterali)
const ALWAYS_EXCLUDE = [/red ?bull|untapped/i, /legacy european/i, /side event/i, /first battlefield/i];

export function isOfficialEvent(name) {
  if (ALWAYS_EXCLUDE.some((r) => r.test(name))) return false;
  if (!INCLUDE.some((r) => r.test(name))) return false;
  if (KEEP_EVEN_IF_EXCLUDED.some((r) => r.test(name))) return true;
  return !EXCLUDE.some((r) => r.test(name));
}

const TOP8_RANKS = new Set(['1', '2', '3', '4', '5', '6', '7', '8', '3-4', '5-8', '1-2', '1-4', '1-8']);
export const isTop8 = (rank) => TOP8_RANKS.has(rank.trim());
