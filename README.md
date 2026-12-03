# La giochi o la strappi – daily (GoSd)

Ogni giorno 6 carte di Magic, uguali per tutti: la giochi o la strappi?
Una carta "si gioca" se è finita (main o sideboard) in un top 8 di un torneo Standard ufficiale Wizards di rilievo.

## Sviluppo

```bash
npm install
npm run dev
```

## Dati (`public/cards.json`)

Il pool di carte è un file fisso, versionato nel repository. Per rigenerarlo:

```bash
npm run data:index   # indice dei mazzi Standard Professional/Major da MTGTop8 (~1 ora, rispetta il crawl-delay)
npm run data:decks   # liste dei top 8 degli eventi ufficiali (diverse ore; si può interrompere e riprendere)
                     # a sessioni: npm run data:decks -- --minuti 15
npm run data:build   # incrocio con Scryfall → public/cards.json + data/build-report.json
```

Prima di `data:build` servono in `data/raw/` i file di Scryfall `default-cards.jsonl.gz` e `sets.json`:
li scarica `npm run data:scryfall`.

### Aggiornamento (dopo nuovi tornei o nuove espansioni)

```bash
npm run data:update
```

Legge solo le prime pagine dell'indice (si ferma dopo 3 pagine senza mazzi nuovi), aggiorna i dati Scryfall,
scarica le liste nuove e rigenera il pool. Bastano pochi minuti. Le carte già presenti restano al loro posto;
una Strappi finita in un top 8 diventa Giochi da quel momento.
Controlla `data/build-report.json` (`unknownNames`), poi fai commit e push di `public/cards.json`.

- Con dati incompleti: `npm run data:build:prov` crea un pool provvisorio per i test
  (alcune Strappi possono essere sbagliate); la build definitiva non ne conserva l'ordine.
- Quali eventi contano: `scripts/events.mjs`.
- Le build successive mantengono l'ordine delle carte già presenti e accodano le nuove, così le estrazioni passate non cambiano.

## Estrazione giornaliera

`src/daily.ts`: il giorno cambia a mezzanotte italiana; la partita #1 è il giorno `EPOCH`.
Il giorno N usa le posizioni 6N…6N+5 dell'ordine di `cards.json`; finito il pool si ricomincia con un nuovo ordine mescolato con seme.

## Test

- `?test` nell'indirizzo mostra il bottone "Reset (test)", che pesca 6 carte diverse.
- `?demo` gioca una partita fissa con i casi limite: split, stanza, battaglia, transform, modal double-faced, flip di Kamigawa.

## Prima del lancio

- Togliere da `index.html` il meta `robots` `noindex, nofollow` (oggi il sito non compare sui motori di ricerca).

## Crediti

Ispirato al format di Delmo su YouTube. Contenuto non ufficiale di fan, consentito dalla Fan Content Policy di Wizards of the Coast.
Immagini da Scryfall, dati dei tornei da MTGTop8.
