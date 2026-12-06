import './ds.css';
import './style.css';
import { CARDS_PER_DAY, cardsForDay, dayIndex, dayLabel, msToNextDay } from './daily';
import type { Card, Choice, DayState } from './types';

const GAME_NAME = 'La casti o la scarti';
// ?demo: partita fissa con i casi limite di visualizzazione, salvata a parte (non tocca quella del giorno)
// partita demo con i casi limite: solo in sviluppo (npm run dev), mai sul sito pubblicato
const DEMO = import.meta.env.DEV && new URLSearchParams(location.search).has('demo');
const STORAGE_KEY = DEMO ? 'gosd:demo' : 'gosd:day';
const DEMO_CARDS = [
  'Tin Street Dodger', // carta normale
  'Integrity // Intervention', // split: orizzontale
  'Cunning Bandit // Azamuki, Treachery Incarnate', // flip di Kamigawa: si capovolge
  'Cecil, Dark Knight // Cecil, Redeemed Paladin', // transform: stampata anche sul retro
  'Invasion of Gobakhan // Lightshield Array', // battaglia: fronte orizzontale, retro verticale
  'Central Elevator // Promising Stairs', // stanza: orizzontale con due porte
];

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const el = {
  date: $('date'),
  play: $('play'),
  summary: $('summary'),
  status: $('status'),
  progress: $('progress'),
  card: $('card'),
  img: $<HTMLImageElement>('card-img'),
  reprints: $<HTMLButtonElement>('reprints'),
  reprintsN: $('reprints-n'),
  reprintsTip: $('reprints-tip'),
  cardWrap: document.querySelector('.card-wrap') as HTMLElement,
  stamp: $('card-stamp'),
  btnFlip: $<HTMLButtonElement>('btn-flip'),
  flipTip: $('flip-tip'),
  year: $<HTMLButtonElement>('year'),
  yearN: $('year-n'),
  yearTip: $('year-tip'),
  btnStrap: $<HTMLButtonElement>('btn-strap'),
  btnPlay: $<HTMLButtonElement>('btn-play'),
  message: $('message'),
  btnAction: $<HTMLButtonElement>('btn-action'),
  score: $('score'),
  summaryGrid: $('summary-grid'),
  sharePreview: $('share-preview'),
  btnShare: $<HTMLButtonElement>('btn-share'),
  next: $('next'),
  info: $<HTMLDialogElement>('info'),
  welcome: $<HTMLDialogElement>('welcome'),
  zoom: $<HTMLDialogElement>('zoom'),
  zoomBox: $('zoom-box'),
  btnZoom: $<HTMLButtonElement>('btn-zoom'),
  btnInfo: $<HTMLButtonElement>('btn-info'),
};

let day = 0;
let cards: Card[] = [];
let state: DayState;

// ---------- salvataggio ----------
function load(d: number): DayState {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') as DayState | null;
    if (s && s.day === d) return s;
  } catch {
    /* storage non disponibile: si gioca senza salvataggio */
  }
  return { day: d, choices: Array(CARDS_PER_DAY).fill(null), current: 0, pending: null, revealed: false };
}
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignora */
  }
}

// ---------- logica ----------
const correctChoice = (c: Card): Choice => (c.play ? 'play' : 'strap');
const isCorrect = (i: number) => state.choices[i] === correctChoice(cards[i]);
const done = () => state.current >= CARDS_PER_DAY;
const score = () => state.choices.filter((_, i) => state.choices[i] && isCorrect(i)).length;

// null deseleziona; ritoccare la scelta già fatta la toglie
function select(choice: Choice | null) {
  if (state.revealed || done()) return;
  state.pending = choice !== null && state.pending === choice ? null : choice;
  save();
  render();
}

function action() {
  const advancing = state.revealed;
  if (state.revealed) {
    state.current++;
    state.pending = null;
    state.revealed = false;
  } else if (state.pending) {
    state.choices[state.current] = state.pending;
    state.revealed = true;
  }
  save();
  render();
  // il bottone appena premuto diventa un Conferma disattivato (o sparisce): il focus va avanti, non si perde
  if (advancing) (done() ? el.btnShare : el.btnStrap).focus({ preventScroll: true });
}

// ---------- testi ----------

function reasonText(c: Card, pending: Choice) {
  if (pending === 'play') {
    return { title: 'Ci hai pensato bene?', body: c.reasonStrap || 'Tante carte forti sulla carta non hanno mai visto un top 8. Sicuro che questa ce l’abbia fatta?' };
  }
  return { title: 'Ci hai pensato bene?', body: c.reasonPlay || 'Anche carte poco appariscenti sono finite nei top 8, magari in sideboard. Sicuro di scartarla?' };
}

function explanation(c: Card) {
  if (c.explanation) return c.explanation;
  if (c.play && c.proof) {
    // breve, per stare nel box: niente data, posizione e sede (la parte dopo "@" e le parentesi)
    const event = c.proof.event.replace(/\s*@.*$/, '').replace(/\s*\([^)]*\)/g, '').trim();
    const n = c.top8Decks ?? 1;
    const more = n > 1 ? ` In ${n} liste in tutto.` : '';
    return `Top 8 a ${event} col mazzo ${c.proof.deck}.${more}`;
  }
  return 'Non risulta in nessuna lista di top 8 dei tornei Standard ufficiali.';
}

// ---------- render ----------
function renderProgress() {
  let answered = 0, right = 0;
  el.progress.replaceChildren(
    ...cards.map((_, i) => {
      const slot = document.createElement('span');
      slot.className = 'gs-slot';
      const gem = document.createElement('span');
      gem.className = 'gs-gem';
      if (state.choices[i] !== null && (i < state.current || state.revealed)) {
        const ok = isCorrect(i);
        answered++;
        if (ok) right++;
        gem.classList.add(ok ? 'is-win' : 'is-lose');
      } else if (i === state.current) gem.classList.add('is-now');
      slot.append(gem);
      return slot;
    }),
  );
  el.progress.setAttribute('aria-label', `Carta ${Math.min(state.current + 1, CARDS_PER_DAY)} di ${CARDS_PER_DAY}. Risposte date: ${answered}, corrette: ${right}`);
}

function setMessage(title: string, body: string, result: 'win' | 'lose' | null = null, idle = false) {
  const strong = document.createElement('strong');
  strong.className = 'gs-box-title';
  strong.textContent = title;
  const p = document.createElement('span');
  p.textContent = body;
  el.message.className = result ? `gs-box is-${result}` : idle ? 'gs-box is-idle' : 'gs-box';
  el.message.scrollTop = 0;
  el.message.replaceChildren(strong, p);
}

function renderCard() {
  const c = cards[state.current];
  if (el.img.dataset.id !== c.id) {
    el.card.classList.add('loading');
    el.img.onload = () => el.card.classList.remove('loading');
    el.img.dataset.id = c.id;
    showFace(c, 0);
    if (c.back) new Image().src = c.back;
    const next = cards[state.current + 1];
    if (next) new Image().src = next.img; // precarica la prossima
    renderBadges(c);
  }

  for (const [btn, choice] of [[el.btnPlay, 'play'], [el.btnStrap, 'strap']] as const) {
    const on = state.pending === choice;
    btn.setAttribute('aria-pressed', String(on));
    btn.disabled = state.revealed;
    btn.classList.toggle('is-selected', on);
    btn.classList.toggle('is-dim', state.pending !== null && !on);
  }

  // esito sulla carta: con Casti giusto resta intera; strappata se scartata o se andava scartata;
  // con Scarti sbagliato (la carta aveva fatto top 8) lo strappo è riparato col nastro
  const shown = state.revealed;
  const okNow = shown && isCorrect(state.current);
  const strapped = state.choices[state.current] === 'strap';
  el.cardWrap.classList.toggle('is-win', shown && okNow);
  el.cardWrap.classList.toggle('is-lose', shown && !okNow);
  // lo strappo compare già quando si seleziona Scarti, prima di confermare
  const tornNow = shown ? strapped || !okNow : state.pending === 'strap';
  el.cardWrap.classList.toggle('is-torn', tornNow);
  el.cardWrap.classList.toggle('is-taped', shown && strapped && !okNow);
  el.stamp.textContent = shown ? (okNow ? 'Giusto!' : 'Sbagliato!') : '';

  el.btnAction.removeAttribute('aria-label');
  if (state.revealed) {
    const ok = isCorrect(state.current);
    setMessage(ok ? 'Giusto!' : 'Sbagliato!', explanation(c), ok ? 'win' : 'lose');
    el.btnAction.className = 'gs-btn gs-next';
    el.btnAction.textContent = state.current === CARDS_PER_DAY - 1 ? 'Mostra risultato' : 'Prossima carta';
    el.btnAction.disabled = false;
  } else {
    el.btnAction.className = 'gs-btn gs-confirm';
    el.btnAction.textContent = 'Conferma';
    if (state.pending) {
      const r = reasonText(c, state.pending);
      setMessage(r.title, r.body);
      el.btnAction.setAttribute('aria-label', state.pending === 'play' ? 'Conferma: la casti' : 'Conferma: la scarti');
      el.btnAction.disabled = false;
    } else {
      setMessage('La casti o la scarti?', 'Scegli: puoi cambiare idea finché non confermi.', null, true);
      el.btnAction.disabled = true;
    }
  }
}

// ---------- simboli sotto la carta: anno e ristampe ----------
function renderBadges(c: Card) {
  // ristampe, prima stampa esclusa: sempre visibile, anche a 0
  const n = c.reprints ?? 0;
  el.reprintsN.textContent = String(n);
  const last = n > 0 && c.lastReprint ? ` · ultima: ${c.lastReprint.name} (${c.lastReprint.year})` : '';
  const text = (n === 1 ? '1 ristampa' : `${n} ristampe`) + last;
  el.reprintsTip.textContent = text;
  el.reprints.setAttribute('aria-label', text);

  el.yearN.textContent = String(c.year);
  const yText = `Prima pubblicazione: ${c.year} (${c.setName})`;
  el.yearTip.textContent = yText;
  el.year.setAttribute('aria-label', yText);
  for (const b of [el.year, el.reprints]) b.classList.remove('open');
}

// Tooltip: col mouse basta l'hover; su telefono compare appena si tocca il simbolo
// e resta visibile solo finché si tiene premuto; da tastiera Invio/Spazio lo apre e lo chiude.
function tooltip(btn: HTMLButtonElement) {
  btn.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') btn.classList.add('open');
  });
  const end = () => btn.classList.remove('open');
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointercancel', end);
  btn.addEventListener('pointerleave', end);
  btn.addEventListener('blur', end);
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  btn.addEventListener('click', (e) => {
    if (e.detail === 0) btn.classList.toggle('open'); // solo da tastiera
  });
}
tooltip(el.year);
tooltip(el.reprints);

// ---------- carte a due facce e flip ----------
// face: 0 = fronte, 1 = retro (o capovolta, per le flip di Kamigawa)
let face = 0;
function showFace(c: Card, f: number) {
  face = f;
  const names = c.name.split(' // ');
  if (c.back) {
    el.img.src = f ? c.back : c.img;
    el.img.alt = names[f] ?? c.name;
  } else {
    el.img.src = c.img;
    el.img.alt = c.name;
  }
  el.img.classList.toggle('upside', Boolean(c.flip && f));
  // le battaglie sono orizzontali solo sul fronte
  el.cardWrap.classList.toggle('landscape', Boolean(c.landscape && (f === 0 || !c.back)));
  const canTurn = Boolean(c.back || c.flip);
  el.btnFlip.hidden = !canTurn;
  const tip = c.flip ? (f ? 'Rimetti dritta la carta' : 'Capovolgi la carta') : f ? 'Mostra il fronte' : 'Gira la carta';
  el.flipTip.textContent = tip;
  el.btnFlip.setAttribute('aria-label', tip);
}
function turnCard() {
  const c = cards[state.current];
  if (!c || !(c.back || c.flip)) return;
  if (c.flip) return showFace(c, 1 - face); // basta ruotare l'immagine
  el.card.classList.add('turning');
  setTimeout(() => {
    showFace(c, 1 - face);
    el.card.classList.remove('turning');
  }, 180);
}
el.btnFlip.addEventListener('click', turnCard);

function shareText() {
  const marks = cards.map((_, i) => (isCorrect(i) ? '🟩' : '🟥')).join(' ');
  return `${GAME_NAME} ${dayLabel(day)}\n${score()}/${CARDS_PER_DAY} ${marks}\n${location.origin}${location.pathname}`;
}

let countdown: number | undefined;
function renderSummary() {
  el.score.textContent = `Hai indovinato ${score()} ${score() === 1 ? 'carta' : 'carte'} su ${CARDS_PER_DAY}`;
  el.summaryGrid.replaceChildren(
    ...cards.map((_, i) => {
      const slot = document.createElement('span');
      slot.className = 'gs-slot';
      const gem = document.createElement('span');
      gem.className = `gs-gem ${isCorrect(i) ? 'is-win' : 'is-lose'}`;
      slot.append(gem);
      return slot;
    }),
  );
  el.summaryGrid.setAttribute('aria-label', 'Risultati: ' + cards.map((_, i) => (isCorrect(i) ? 'giusta' : 'sbagliata')).join(', '));
  el.sharePreview.textContent = shareText();
  const tick = () => {
    const ms = msToNextDay();
    if (ms <= 1000) return location.reload();
    const t = new Date(ms);
    const hh = String(Math.floor(ms / 3_600_000)).padStart(2, '0');
    el.next.textContent = `Nuove carte tra ${hh}:${String(t.getUTCMinutes()).padStart(2, '0')}:${String(t.getUTCSeconds()).padStart(2, '0')}`;
  };
  tick();
  clearInterval(countdown);
  countdown = window.setInterval(tick, 1000);
}

function render() {
  el.status.hidden = true;
  el.date.textContent = DEMO ? 'DEMO · casi limite' : dayLabel(day);
  el.play.hidden = done();
  el.summary.hidden = !done();
  renderProgress();
  if (done()) renderSummary();
  else renderCard();
}

async function share() {
  const text = shareText();
  const coarse = matchMedia('(pointer: coarse)').matches;
  if (coarse && navigator.share) {
    try {
      await navigator.share({ text });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    flash('Copiato negli appunti!');
  } catch {
    flash('Copia non riuscita: seleziona il testo qui sopra');
  }
}
function flash(msg: string) {
  const old = el.btnShare.textContent;
  el.btnShare.textContent = msg;
  setTimeout(() => (el.btnShare.textContent = old), 2000);
}

// ---------- reset di test ----------
// Visibile solo in sviluppo (npm run dev) o con ?test nell'indirizzo.
// Cancella la partita di oggi e pesca 6 carte diverse spostando l'estrazione di un giorno fittizio.
const TEST_KEY = 'gosd:test-offset';
// bottoni di test nel footer (Reset e Demo): nascosti per ora, rimettere true per vederli
const SHOW_TEST_BUTTONS = false;
const testMode = import.meta.env.DEV || DEMO || new URLSearchParams(location.search).has('test');
function testOffset(): number {
  if (!testMode) return 0;
  try {
    return Number(localStorage.getItem(TEST_KEY)) || 0;
  } catch {
    return 0;
  }
}
if (testMode && SHOW_TEST_BUTTONS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'link';
  btn.textContent = 'Reset (test)';
  btn.addEventListener('click', () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('gosd:welcomed'); // il test mostra di nuovo il benvenuto
      localStorage.setItem(TEST_KEY, String(testOffset() + 1));
    } catch {
      /* ignora */
    }
    location.reload();
  });
  el.btnInfo.parentElement!.append(btn);
}
// bottone per entrare e uscire dalla partita demo: solo in sviluppo, non compare online
if (import.meta.env.DEV && SHOW_TEST_BUTTONS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'link';
  btn.textContent = DEMO ? 'Partita di oggi (test)' : 'Demo (test)';
  btn.addEventListener('click', () => {
    try {
      localStorage.removeItem('gosd:demo'); // la demo riparte sempre dalla prima carta
    } catch {
      /* ignora */
    }
    location.href = location.pathname + (DEMO ? '' : '?demo');
  });
  el.btnInfo.parentElement!.append(btn);
}

// ---------- avvio ----------
async function start() {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}cards.json`);
    const data = (await res.json()) as { cards: Card[] };
    day = dayIndex();
    cards = DEMO
      ? DEMO_CARDS.map((n) => data.cards.find((c) => c.name === n)).filter((c): c is Card => Boolean(c))
      : cardsForDay(data.cards, day + testOffset());
    state = load(day);
    render();
  } catch (e) {
    el.status.textContent = 'Non è stato possibile caricare le carte. Riprova più tardi.';
    console.error(e);
  }
}

el.btnPlay.addEventListener('click', () => select('play'));
el.btnStrap.addEventListener('click', () => select('strap'));
el.btnAction.addEventListener('click', action);
// un tocco fuori dai bottoni deseleziona; carta (apre lo zoom), box di testo, Conferma, simboli, footer e dialoghi no
document.addEventListener('click', (e) => {
  if (!state || state.revealed || !state.pending) return;
  if ((e.target as Element).closest('.controls, .badges, .foot, .card-wrap, dialog')) return;
  select(null);
});
el.btnShare.addEventListener('click', share);
// apre un pop-up con il focus sul pop-up stesso (non sul primo link, che apparirebbe incorniciato)
function openDialog(d: HTMLDialogElement) {
  d.showModal();
  d.focus();
}
el.btnInfo.addEventListener('click', () => openDialog(el.info));
// un tocco fuori dal pop-up (sullo sfondo scuro) lo chiude, come per lo zoom
for (const d of [el.info, el.welcome]) {
  d.addEventListener('click', (e) => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  });
}

// zoom: copia la carta com'è a schermo (faccia corrente, capovolta, strappo, nastro, esito) e la ingrandisce.
// Il pop-up copre tutta la pagina: un tocco ovunque lo chiude senza arrivare ai bottoni sotto.
function openZoom() {
  const copy = el.cardWrap.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  copy.querySelector('.card-zoom')?.remove();
  copy.querySelector('.card')?.classList.remove('turning', 'loading');
  // prima di confermare lo zoom mostra la carta intera, anche se è selezionato Scarti
  if (!state.revealed) copy.classList.remove('is-torn');
  el.zoomBox.classList.toggle('landscape', el.cardWrap.classList.contains('landscape'));
  el.zoomBox.replaceChildren(copy);
  openDialog(el.zoom);
}
el.btnZoom.addEventListener('click', openZoom);
// anche un tocco sulla carta apre lo zoom, finché non si è confermato (poi il bottone sparisce)
el.card.addEventListener('click', () => {
  if (!state.revealed) openZoom();
});
el.zoom.addEventListener('click', () => el.zoom.close());
el.zoom.addEventListener('close', () => el.zoomBox.replaceChildren());

// benvenuto: solo alla prima visita (il browser se lo ricorda dopo la chiusura)
const WELCOME_KEY = 'gosd:welcomed';
el.welcome.addEventListener('close', () => {
  try {
    localStorage.setItem(WELCOME_KEY, '1');
  } catch {
    /* ignora */
  }
});
try {
  if (!localStorage.getItem(WELCOME_KEY)) openDialog(el.welcome);
} catch {
  /* senza localStorage niente benvenuto: meglio che mostrarlo a ogni visita */
}
// se la pagina resta aperta oltre mezzanotte, al ritorno si carica la partita nuova
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && cards.length && dayIndex() !== day) location.reload();
});

start();

// Safari su iPhone applica lo stato :active (bottone premuto) solo se la pagina ascolta i tocchi
document.addEventListener('touchstart', () => {}, { passive: true });
