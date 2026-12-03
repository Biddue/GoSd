# Magic: The Gathering — Linee guida per la scrittura di pro e contro
**Versione 1.3 · Specifiche editoriali**

## 1. Contratto di output
Per ogni carta da elaborare produrre due stringhe in italiano, `pro` e `contro`, ciascuna non vuota e di massimo 100 caratteri, spazi e punteggiatura inclusi. Nessun minimo oltre alla non-vacuità; non riempire lo spazio artificialmente. Le etichette Pro/Contro appartengono all'interfaccia, non alle stringhe. Niente markdown, elenchi, interruzioni di riga o spiegazioni aggiuntive nei campi. Usare frasi naturali, normalmente con punteggiatura finale. Non imporre lunghezze simili o un numero fisso di argomentazioni. 

## 2. Input e prevenzione dei bias
Usare come fonte primaria i dati Oracle aggiornati disponibili nel progetto: costo di mana e mana value, colori, tipi e sottotipi, Oracle Text, forza/costituzione, fedeltà, keyword, eventuali facce e caratteristiche speciali (es. layout, defense). Includere il contesto meccanico necessario per interpretare correttamente la carta. Non dedurre il funzionamento dal nome o dalla memoria se i dati Oracle sono disponibili.

Non fornire al modello generatore risultati di torneo, etichetta della risposta, numero di Top 8, win rate, popolarità, prezzi, rarità, set o metadati che rivelino la risposta. Preferire un identificativo opaco e omettere il nome quando tecnicamente praticabile; sostituire gli autoriferimenti del nome nell'Oracle Text solo se ciò non altera il significato (non oscurare nomi citati da regole effettive). L'anonimizzazione riduce, ma non elimina, la possibilità di riconoscere carte famose. Non usare dati competitivi per scegliere il tono o gli argomenti, nemmeno indirettamente. Se mancano dati essenziali, segnalare la carta come non elaborabile invece di inventare informazioni.

## 3. Gerarchia dei requisiti
1. **Inderogabili:** correttezza fattuale e regolamentare; massimo 100 caratteri per campo; nessuna rivelazione competitiva, combo esplicita o riferimento ad altre carte specifiche; rispetto del contratto di output.
2. **Game design:** bilanciamento comunicativo; lasciare al giocatore spazio per valutare la carta.
3. **Qualità strategica:** rilevanza, specificità, complementarità e profondità adeguata.
4. **Qualità editoriale:** naturalezza, sintesi, precisione terminologica e coerenza.

Se due criteri confliggono, prevale quello superiore. Non inventare un vantaggio o uno svantaggio per ottenere simmetria. Le eccezioni manuali sono separate dalla generazione automatica.

## 4. Vincoli editoriali consolidati (30)
1. Massimo 100 caratteri per testo, spazi inclusi.
2. Nessuna lunghezza minima editoriale.
3. Informazioni strategicamente corrette.
4. Pro e contro di peso comunicativo comparabile.
5. Nessun riferimento a risultati competitivi, tornei o piazzamenti.
6. Nessun riferimento a popolarità, statistiche di utilizzo o metagame.
7. Non nominare altre carte specifiche.
8. Non descrivere combo specifiche, anche senza nominare le carte coinvolte.
9. Consentire riferimenti a meccaniche e archetipi generici.
10. Consentire scenari di gioco plausibili, senza presentarli come garantiti.
11. Selezionare le argomentazioni senza pretendere di essere esaustivi.
12. Utilizzare il gergo proprio di Magic.
13. Considerare le peculiarità dei colori.
14. Considerare i vincoli di deckbuilding.
15. Considerare matchup favorevoli e sfavorevoli.
16. Considerare i requisiti di mana colorato.
17. Consentire più argomentazioni nello stesso testo quando utile.
18. Evitare affermazioni assolute in presenza di eccezioni rilevanti.
19. Privilegiare argomentazioni specifiche della carta.
20. Evitare che pro e contro siano semplici riformulazioni reciproche; ammettere compromessi intrinseci realmente informativi.
21. Valutare le caratteristiche in relazione tra loro (es. statistiche/costo).
22. Riconoscere il potenziale strategico dei drawback.
23. Considerare i vantaggi di un effetto rispetto a modalità alternative di interazione.
24. Considerare modalità di utilizzo alternative rispetto a quella più evidente.
25. Considerare le limitazioni che persistono anche utilizzando modalità di gioco alternative.
26. Adattare il livello di specificità per preservare il bilanciamento comunicativo.
27. Non enfatizzare eccessivamente le debolezze delle carte meno forti.
28. Non enfatizzare eccessivamente i vantaggi delle carte più forti.
29. Non esprimere giudizi sulla giocabilità o sulla qualità complessiva della carta.
30. Non svalutare una carta attraverso riferimenti all'esistenza di alternative migliori.

Ulteriori esclusioni già emerse: evitare prezzo economico, rarità, valore collezionistico e riferimenti a specifici formati competitivi (salvo futura autorizzazione esplicita). Evitare superlativi, classifiche e affermazioni prescrittive come «must-have», «ingiocabile», «staple». Non limitarsi a parafrasare l'Oracle Text quando è possibile aggiungere una considerazione strategica concreta.

## 5. Selezione delle argomentazioni
Le seguenti categorie sono una guida, non una checklist da esaurire per ogni carta.

| Ambito | Possibili considerazioni |
|---|---|
| Mana efficiency | Statistiche rispetto al costo, costi alternativi, investimento richiesto |
| Risorse | Ramp, fixing, vantaggio carte, tempo, value nel tempo, costi opportunità |
| Board | Sviluppo, pressione, evasione, protezione, resilienza, interazione |
| Timing | Effetti immediati o ritardati, rilevanza nelle diverse fasi della partita |
| Consistenza | Condizioni, dipendenze, variabilità e restrizioni di attivazione |
| Deckbuilding | Colori, simboli di mana, mana base, curva, tribù, archetipi |
| Matchup | Efficacia contro aggro, control, strategie cimitero, ecc. |
| Utilizzi alternativi | Reanimate, cheat, sacrificio, bersagliare propri permanenti se consentito |
| Modalità di interazione | Esilio vs distruzione, perdita di abilità vs rimozione, sacrificio, bounce |

### Compromessi e precisione
- Un drawback può essere un vantaggio in un contesto pertinente: scartare per alimentare il cimitero, sacrificare per sinergie sacrifice, perdere vita per strategie che la sfruttano.
- Considerare gli effetti realmente applicabili: es. mettere una creatura direttamente in campo non elimina automaticamente le sue abilità di ingresso.
- Per gli effetti di lifegain distinguere chi guadagna vita; un vantaggio per il proprio mazzo può essere uno svantaggio se ne beneficia l'avversario.
- Distinguere mana incolore da costo generico. Due simboli blu non equivalgono a un blu più un generico; considerare l'impatto sul multicolore.
- Distinguere lancio, ingresso sul board, attivazione e risoluzione. Non confondere un effetto opzionale con uno obbligatorio.
- Considerare i limiti di bersagli, timing e condizioni reali. Un esempio approvato stilisticamente non prevale sull'Oracle Text.

## 6. Bilanciamento comunicativo
Non tutte le carte hanno vantaggi e svantaggi oggettivamente equivalenti. L'obiettivo è rendere comparabile la forza comunicativa delle due osservazioni, non falsificare la forza della carta.

- Per una carta forte, scegliere un vantaggio autentico ma non necessariamente quello più decisivo; individuare uno svantaggio concreto senza inventarlo.
- Per una carta debole, individuare un utilizzo credibile e descrivere un limite reale senza accumulare tutte le criticità.
- Non concentrare una lunga serie di vantaggi o difetti in un solo campo se ciò sbilancia la coppia.
- Preferire osservazioni distinte. Un compromesso intrinseco (es. accelerazione temporanea di Dark Ritual) può giustificare argomenti correlati.
- Preferire elementi specifici, ma moderare il dettaglio se rende la risposta al quiz troppo evidente. Non sostituire sistematicamente osservazioni precise con frasi vaghe.
- Non utilizzare la vera etichetta Top 8 per decidere come attenuare il testo: applicare gli stessi criteri a tutte le carte.
- Non forzare perfetta simmetria di lunghezza, numero di argomenti o importanza oggettiva.

## 7. Tone of voice
Scrivi come un giocatore esperto di Magic: The Gathering che si rivolge ad altri giocatori. Utilizza un linguaggio naturale, sintetico e tecnicamente preciso. Evidenzia considerazioni strategiche rilevanti senza esprimere un giudizio complessivo sulla forza della carta. Modula il livello di dettaglio e di enfasi affinché nessuna delle due argomentazioni orienti eccessivamente il giudizio del lettore.

Formalità medio-bassa; tecnicismo medio-alto; complessità linguistica bassa; profondità strategica media; enfasi bassa; neutralità alta; specificità alta ma adattabile; sinteticità alta; persuasività bassa; umorismo assente salvo override manuali.

Preferire «È dipendente da...» a «Dipende da...» quando si descrive una dipendenza. Usare frasi scorrevoli e non trasformare questa preferenza in una formula obbligatoria per tutti i testi. Non spiegare le meccaniche di base al lettore.

Glossario non esaustivo: aggro, midrange, control, ramp, reanimate, tempo, mono red, mono green, multicolore, mana incolore, mana colorato, value, board, token, permanenti, segnalini, statistiche, keyword, evasione, protezione, removal, counter, rimozioni di massa, mana base, splash, curva di mana, landfall, devozione, flashback, sacrifice, lifegain, fixing, morph, delve, companion.

| Preferire | Evitare |
|---|---|
| Genera solo mana incolore. | Non soddisfa i requisiti di mana colorato. |
| Offre una rimozione a basso costo di mana. | Rimozione estremamente efficiente e versatile. |
| Soffre i mazzi aggro. | Risulta subottimale in matchup dalla forte pressione offensiva. |
| È un buon bersaglio per il reanimate. | Il suo potenziale emerge in strategie di recursion dal cimitero. |
| Ha buone statistiche per il suo costo di mana. | Presenta un rapporto costo-prestazioni particolarmente efficiente. |
| Ha statistiche contenute per il suo costo di mana. | Non giustifica il suo costo di mana. |

## 8. Esempi approvati e stato della validazione
Gli esempi sono riferimenti editoriali, non template da ripetere. I nomi sono inclusi qui per consultazione umana; non è necessario fornirli durante la generazione. La sezione successiva contiene gli esempi non ancora esplicitamente rivalutati. Non considerare questi testi automaticamente verificati sul piano regolamentare: il controllo Oracle rimane obbligatorio.

| Carta | Pro | Contro |
|---|---|---|
| Storm Crow | Ha un costo di mana contenuto ed è in grado di superare molti bloccanti. | Ha un potenziale offensivo limitato. |
| Dark Ritual | Permette di giocare anticipatamente magie dal costo di mana elevato. | L'accelerazione di mana che offre è solo temporanea. |
| Thoughtseize | Permette di conoscere la mano avversaria e rimuovere una potenziale minaccia. | Comporta una perdita di punti vita e non agisce sul board. |
| Black Lotus | Permette di anticipare giocate che richiedono diversi mana dello stesso colore. | È una fonte di mana utilizzabile una sola volta. |
| Evolving Wilds | Facilita l'accesso a diversi colori di mana e supporta strategie landfall. | La terra cercata non è utilizzabile immediatamente per generare mana. |
| Doubling Season | Amplifica il valore degli effetti che generano token o distribuiscono segnalini. | È dipendente dalla presenza di altre carte per generare valore. |
| Thassa's Oracle | Permette di manipolare le prossime pescate e offre una condizione di vittoria alternativa. | La dipendenza dalla devozione al blu ne rende più difficile l'utilizzo nei mazzi multicolore. |
| Llanowar Elves | Permette di anticipare lo sviluppo del proprio board già dal secondo turno. | È vulnerabile alle rimozioni e perde valore nelle fasi avanzate della partita. |
| Wrath of God | Permette di recuperare situazioni di svantaggio sul board. | Distrugge anche le proprie creature. |
| Jace, the Mind Sculptor | Offre diverse abilità utili sia per gestire il board che per manipolare le pescate. | Entra con pochi segnalini fedeltà in relazione al suo costo di mana. |
| Colossus Hammer | Fornisce un notevole incremento delle statistiche a basso costo di lancio. | Ha un costo di equipaggiamento molto elevato. |
| Cavern of Souls | Facilita il fixing del mana e protegge le proprie creature dai counter. | Il mana colorato che genera è utilizzabile solo per creature del tipo scelto. |
| Goblin Warchief | Permette di sviluppare più rapidamente il board nei mazzi Goblin. | Ha statistiche contenute per il suo costo di mana. |
| Boros Charm | Offre diverse opzioni sia offensive che difensive. | Non permette di rimuovere direttamente le creature avversarie. |
| Pithing Needle | Permette di limitare l'utilizzo di determinate abilità a basso costo. | Richiede di conoscere le minacce presenti nel mazzo avversario. |
| Delver of Secrets | Può diventare una minaccia evasiva già dal secondo turno. | È dipendente dalla presenza di istantanei e stregonerie nel mazzo. |
| Siege Rhino | Genera valore immediato e ha buone statistiche per il suo costo di mana. | Richiede una mana base in grado di supportare tre colori diversi. |
| Ensnaring Bridge | Permette di contenere la pressione offensiva delle creature avversarie. | Può limitare anche le proprie possibilità di attaccare. |
| Treasure Cruise | Permette di pescare tre carte a un costo ridotto grazie a delve. | È dipendente dalla disponibilità di carte nel proprio cimitero. |
| Phyrexian Arena | Genera vantaggio carte nel corso della partita. | Richiede più turni per generare vantaggio carte e comporta una perdita di punti vita. |
| Darksteel Citadel | È una fonte di mana indistruttibile che supporta le sinergie con gli artefatti. | Genera solo mana incolore ed è vulnerabile agli effetti di esilio per artefatti. |
| Fable of the Mirror-Breaker | Genera valore in modi differenti nel corso di più turni. | Richiede diversi turni per accedere a tutte le sue abilità. |
| Lion's Eye Diamond | Permette di generare tre mana di un colore a scelta senza un investimento iniziale. | Richiede di scartare tutta la propria mano per generare mana. |
| Brain Freeze | Può macinare molte carte del grimorio avversario a basso costo. | È dipendente dal numero di magie lanciate nello stesso turno. |
| Ancestral Recall | Permette di generare vantaggio carte con un investimento di mana contenuto. | Non ha un impatto diretto sul board. |
| Oko, Thief of Crowns | Può neutralizzare le abilità di creature e artefatti avversari. | Può lasciare all'avversario creature con statistiche rilevanti. |
| One with Nothing | Permette di alimentare rapidamente il proprio cimitero. | Comporta la perdita di tutte le risorse presenti nella propria mano. |
| Squire | Ha un costo di mana accessibile e può contribuire allo sviluppo iniziale del board. | Ha statistiche offensive contenute per il suo costo di mana. |
| Force of Will | Permette di neutralizzare magie anche senza mana disponibile. | Il costo alternativo comporta la perdita di un'ulteriore carta dalla mano. |
| Howling Mine | Permette di aumentare il numero di carte pescate durante la partita. | Anche l'avversario beneficia delle pescate aggiuntive, prima di chi la gioca. |
| Death's Shadow | Può raggiungere statistiche molto elevate a fronte di un basso costo di mana. | Per esprimere il suo potenziale richiede di mantenere bassi i propri punti vita. |
| Rest in Peace | Neutralizza molte strategie basate sull'utilizzo del cimitero. | Ha un impatto limitato contro mazzi che non sfruttano il cimitero. |
| Lurrus of the Dream-Den | Permette di recuperare value giocando permanenti a basso costo dal cimitero. | Utilizzarlo come companion limita il costo di mana dei permanenti nel mazzo iniziale. |
| Dryad Arbor | Può essere cercata sia con effetti di ricerca di creature che di Foreste. | È vulnerabile alle rimozioni per creature e soffre la debolezza da evocazione. |
| Wood Elemental | Può sfruttare le sinergie con il sacrificio di terre e il recupero dal cimitero. | Richiede di sacrificare Foreste stappate per ottenere statistiche rilevanti. |
| Healing Salve | Offre flessibilità tra lifegain e protezione dai danni a basso costo. | Non genera vantaggio carte e ha un impatto limitato sul board. |
| Chimney Imp | Combina evasione e un effetto che può rallentare le pescate avversarie. | Ha statistiche molto contenute per il suo costo di mana. |
| Sorrow's Path | Può alterare la distribuzione dei bloccanti a proprio vantaggio. | La sua attivazione infligge danni anche alle proprie creature. |

## 9. Esempi rivisti, non ancora esplicitamente riapprovati
Questi testi recepiscono il feedback, ma non hanno ricevuto una nuova approvazione individuale. Usarli come proposte editoriali, non come override obbligatori.

| Carta | Pro | Contro |
|---|---|---|
| Rhonas the Indomitable | Ha ottime statistiche e keyword in relazione al suo costo di mana. | È dipendente dalla presenza di altre creature con forza elevata. |
| Yargle and Multani | Ha statistiche molto elevate ed è un buon bersaglio per effetti di reanimate. | Non ha keyword che gli consentano di superare i bloccanti. |
| Lightning Bolt | Offre una rimozione a basso costo di mana. | Ha un'efficacia limitata contro creature con costituzione elevata. |
| Colossal Dreadmaw | Ha buone statistiche e può essere giocato già al turno 3 o 4 grazie al ramp. | Non genera valore immediato quando entra in campo. |
| Urabrask's Forge | Genera valore crescente nel corso della partita. | Soffre particolarmente le strategie aggro. |
| Sol Ring | Permette di accelerare lo sviluppo del proprio gioco a basso costo. | Genera esclusivamente mana incolore. |
| Counterspell | Permette di neutralizzare magie indipendentemente dal loro costo di mana. | Il doppio mana blu nel costo ne rende più difficile l'utilizzo nei mazzi multicolore. |
| Blood Moon | Può limitare l'accesso dell'avversario a determinati colori di mana. | Ha un impatto limitato contro mazzi mono red o ricchi di terre base. |
| Swords to Plowshares | Permette di esiliare creature a basso costo o sfruttare il lifegain sulle proprie. | Può rallentare la propria strategia aggro o favorire mazzi avversari basati sul lifegain. |
| Humility | Neutralizza le abilità delle creature senza innescare eventuali effetti legati alla loro morte. | Penalizza anche le proprie creature, riducendone statistiche e rimuovendone le abilità. |
| Phyrexian Dreadnought | Ha statistiche elevate e il sacrifice può essere sfruttato come sinergia. | Anche mettendolo in campo senza lanciarlo, rimane il requisito di sacrificio. |
| Great Wall | Permette ai mazzi bianchi di bloccare anche le creature con passa-Pianure. | La sua efficacia è fortemente dipendente dal mazzo avversario. |

### Note di precisione prima dell'uso in produzione
Gli esempi riproducono le iterazioni editoriali, non una certificazione delle regole. In particolare: Great Wall ha un effetto globale, non esclusivo dei mazzi bianchi; Humility imposta forza e costituzione a 1/1, non necessariamente riducendole; Sorrow's Path infligge danni quando viene tappata, anche indipendentemente dall'attivazione. Rhonas richiede un'altra creatura con forza almeno 4 per attaccare o bloccare, non per ogni utilizzo. Cavern of Souls protegge la magia creatura dal counter solo se viene usato il mana della sua apposita abilità. Counterspell deve poter bersagliare la magia e non aggira gli effetti che impediscono di neutralizzarla. Per Thassa's Oracle la devozione non è indispensabile in ogni possibile scenario di vittoria. Verificare e, ove necessario, precisare queste formulazioni prima di usarle come dati di produzione, senza modificare testi già salvati dall'amministratore. Non usare l'approvazione stilistica come sostituto della verifica tecnica.

## 10. Esempi negativi e motivazioni
| Carta / caso | Testo da evitare | Motivo |
|---|---|---|
| Jace | È vulnerabile alla pressione esercitata dalle creature avversarie. | Troppo generico per un planeswalker. |
| Goblin Warchief | Esprime gran parte del suo valore nei mazzi tribali. | Ripete in negativo il pro sullo sviluppo nei mazzi Goblin. |
| Great Wall | È utile solo contro creature con una keyword molto specifica. | Rende troppo esplicita la debolezza rispetto al pro. |
| Lightning Bolt | Rimozione estremamente efficiente, utilizzabile anche per chiudere la partita. | Enfasi e accumulo di vantaggi eccessivi. |
| Lightning Bolt | Non può bersagliare planeswalker. | Falso rispetto all'Oracle Text. |
| Yargle and Multani | Priva di evasione, protezione ed effetti immediati sul board. | Accumulo di difetti rispetto al pro. |
| Yargle and Multani | Forza elevatissima, sfruttabile anche attraverso effetti di sacrificio. | Sinergia troppo vaga rispetto all'uso alternativo desiderato. |
| Counterspell | Richiede di mantenere due mana blu disponibili. | Non esplicita il vincolo cromatico di deckbuilding. |
| Blood Moon | È inutile contro i mazzi mono red. | Assoluto non giustificato in presenza di terre non base. |
| Phyrexian Dreadnought | Non può essere cheattato. | Confusione tra aggirare il lancio e aggirare il trigger. |

## 11. Eccezione obbligatoria: Break Open
Break Open deve essere presente nel pool delle carte estraibili. Se manca, includere la carta reale usando i dati già disponibili nel progetto o segnalare l'eventuale impedimento. Non imporre una data di estrazione, una frequenza speciale o una modifica delle probabilità relative.

Contro esatto, senza virgolette: `Questo non è Yu-Gi-Oh!`

Pro di riferimento: `Può interferire con le tempistiche di attivazione degli effetti legati a morph.`

Il contro è un easter egg richiesto esplicitamente, non un esempio da imitare. Non generare altri easter egg autonomamente. Preservare eventuali successive modifiche manuali dell'utente; segnalare eventuali conflitti con testi manuali preesistenti. Il limite di 100 caratteri vale anche per le eccezioni.

## 12. Generazione completa e riutilizzo dei testi
- Generare i pro e i contro mancanti per tutte le carte della lista esistente, compatibilmente con la disponibilità di token. Verificare prima che Break Open sia inclusa e aggiungerla se assente, secondo la sezione 11.
- Elaborare la lista in batch gestibili, salvando progressivamente i risultati validati. Riprendere dai campi mancanti in caso di interruzione o esaurimento dei token.
- Al termine verificare l’intera lista: ogni carta deve avere entrambi i testi validi. Segnalare esplicitamente eventuali carte non completate, con motivazione, senza dichiarare conclusa una generazione parziale.
- Riutilizzare esattamente i testi già presenti ogni volta che una carta ricompare. Le modifiche manuali prevalgono e non vanno sovrascritte.
- Se manca soltanto uno dei due testi, scrivere quello mancante considerando l'altro per il bilanciamento.
- Quando la lista si estende perché nuove carte hanno fatto Top 8, verificare se possiedono già un pro e un contro. Generare e salvare soltanto i testi mancanti prima di aggiungere le carte alla lista, riutilizzando quelli eventualmente già disponibili. Il risultato competitivo non deve influenzare i testi.
- Applicare eventuali aggiornamenti delle linee guida ai nuovi testi, senza riscrivere automaticamente quelli esistenti.

## 13. Checklist editoriale prima di accettare un testo
- Entrambi i testi sono non vuoti e rispettano il massimo di 100 caratteri ciascuno, spazi e punteggiatura inclusi?
- Le osservazioni sono vere e compatibili con Oracle Text e regole del gioco?
- Sono rilevanti, sufficientemente specifiche e complementari?
- Il peso comunicativo è comparabile, senza giudizi complessivi sulla forza della carta?
- Il linguaggio è naturale per un giocatore di Magic?
- Sono assenti riferimenti a risultati competitivi, popolarità, metagame, altre carte specifiche e combo esplicitate?
- Il testo aggiunge un'interpretazione strategica quando possibile?
- Sono rispettate le eccezioni manuali?

Se un testo non supera i controlli, riscriverlo anziché troncarlo o inventare argomentazioni. Se mancano dati necessari, segnalare il caso. Non modificare i testi manuali.
