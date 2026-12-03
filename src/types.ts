export interface Proof {
  event: string;
  date: string; // YYYY-MM-DD
  deck: string;
  rank: string;
}

export interface Card {
  id: string;
  name: string;
  img: string; // immagine Scryfall "large"
  set: string;
  setName: string;
  year: number;
  rarity: string;
  reprints: number;
  lastReprint?: { name: string; year: number }; // ultima ristampa uscita (set e anno)
  /** carta orizzontale (split, stanze, fronte delle battaglie): mostrata ruotata */
  landscape?: boolean;
  /** immagine del retro delle carte a due facce */
  back?: string;
  /** carta flip di Kamigawa: si gira di 180° */
  flip?: boolean;
  play: boolean;
  proof?: Proof;
  top8Decks?: number;
  // testi facoltativi, da compilare in futuro
  reasonPlay?: string;
  reasonStrap?: string;
  explanation?: string;
}

export type Choice = 'play' | 'strap';

export interface DayState {
  day: number;
  choices: (Choice | null)[]; // scelta confermata per ogni carta
  current: number; // carta in corso (6 = finito)
  pending: Choice | null; // scelta selezionata ma non confermata
  revealed: boolean; // risposta della carta corrente già mostrata
}
