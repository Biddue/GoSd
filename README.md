# La casti o la scarti – daily (GoSd)

Ogni giorno 6 carte di Magic, uguali per tutti: la casti o la scarti?
Ispirato al format "La Giochi o La Strappi" di Delmo.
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
una Scarti finita in un top 8 diventa Casti da quel momento.
Controlla `data/build-report.json` (`unknownNames`), poi fai commit e push di `public/cards.json`.

- Con dati incompleti: `npm run data:build:prov` crea un pool provvisorio per i test
  (alcune Scarti possono essere sbagliate); la build definitiva non ne conserva l'ordine.
- Quali eventi contano: `scripts/events.mjs`.
- Le build successive mantengono l'ordine delle carte già presenti e accodano le nuove, così le estrazioni passate non cambiano.

## Pro e contro (`data/card-texts.json`)

Testi mostrati quando si sceglie: il **pro** con Scarti, il **contro** con Casti, entrambi sotto il titolo "Ci hai pensato bene?".
Regole editoriali: `CARD_ANALYSIS_GUIDELINES.md`. Si scrivono a lotti, nell'ordine in cui le carte usciranno:

```bash
node scripts/texts-batch.mjs 50   # lotto anonimo (solo dati Oracle) in data/raw/texts-work/batch-NNN.txt
# scrivere i testi in data/raw/texts-work/batch-NNN.out.json  { "k1": { "pro": "...", "contro": "..." } }
node scripts/texts-save.mjs NNN   # valida (max 100 caratteri, niente nomi di altre carte) e salva
npm run data:build                # unisce i testi a public/cards.json
```

I testi già salvati non vengono mai sovrascritti: le modifiche manuali in `data/card-texts.json` restano.
Le carte senza testo mostrano una frase generica.

## Estrazione giornaliera

`src/daily.ts`: il giorno cambia a mezzanotte italiana; la partita #1 è il giorno `EPOCH`.
Il giorno N usa le posizioni 6N…6N+5 dell'ordine di `cards.json`; finito il pool si ricomincia con un nuovo ordine mescolato con seme.

## Test

- `?test` nell'indirizzo mostra il bottone "Reset (test)", che pesca 6 carte diverse.
- `?demo` (solo in sviluppo, bottone "Demo (test)" nel footer) gioca una partita fissa: carta normale, split, flip di Kamigawa, transform, battaglia, stanza.

## Prima del lancio

- Togliere da `index.html` il meta `robots` `noindex, nofollow` (oggi il sito non compare sui motori di ricerca).

## Crediti

Ispirato al format di Delmo su YouTube. Contenuto non ufficiale di fan, consentito dalla Fan Content Policy di Wizards of the Coast.
Immagini da Scryfall, dati dei tornei da MTGTop8.
