# Prompt per Claude Code — Scrittura dei pro e contro

Leggi integralmente `CARD_ANALYSIS_GUIDELINES.md` (versione 1.3) e adottalo come riferimento editoriale per la scrittura dei pro e contro delle carte. Il contesto, gli obiettivi e l'architettura del progetto sono quelli già definiti: questo incarico riguarda esclusivamente i contenuti delle descrizioni e le relative regole di generazione.

Genera i pro e i contro per tutte le carte della lista esistente, compatibilmente con la disponibilità di token. Prima di iniziare, verifica la presenza di Break Open e aggiungila se assente, come specificato sotto. Scrivi tutti i testi mancanti, in italiano, con massimo 100 caratteri per campo, spazi e punteggiatura inclusi. Mantieni i testi già presenti e preserva tutte le modifiche manuali.

Esegui effettivamente la generazione, non limitarti a predisporre uno script o un piano. Suddividi il lavoro in batch gestibili, valida e salva progressivamente i risultati usando la struttura esistente. In caso di interruzione o esaurimento dei token, riprendi dai campi mancanti quando possibile. Al termine verifica la copertura dell’intera lista e comunica il numero totale di carte, quelle complete, quelle eventualmente incomplete e le relative motivazioni. Non dichiarare completato il lavoro se rimangono testi mancanti.

Quando la lista si estende perché nuove carte hanno fatto Top 8, verifica se possiedono già un pro e un contro. Prima di aggiungerle alla lista, genera e salva soltanto i testi mancanti, riutilizzando quelli già disponibili. Non utilizzare il risultato competitivo per orientare la scrittura.

Usa i dati Oracle per verificare le argomentazioni. Non utilizzare risultati competitivi, etichette della risposta, popolarità o metagame per scegliere i contenuti. Rispetta tutti i vincoli, il tone of voice, il bilanciamento comunicativo e la checklist editoriale del documento. Gli esempi approvati sono riferimenti stilistici; quelli non riapprovati sono proposte, non testi obbligatori. Non sacrificare la correttezza regolamentare per ottenere simmetria tra pro e contro.

Eccezione esplicita: Break Open deve far parte del pool delle carte estraibili. Verificane la presenza e, se manca, includila utilizzando i dati reali della carta oppure segnala l'impedimento. Non assegnarle una frequenza speciale. Il suo contro deve essere esattamente `Questo non è Yu-Gi-Oh!`. Non introdurre altri easter egg e preserva eventuali successive modifiche manuali.

Non ridefinire il progetto, l'architettura, la UI, il database, il provider AI o la logica di estrazione. L'inclusione di Break Open è l'unica eccezione esplicita relativa al pool. Non modificare autonomamente le linee guida. Segnala eventuali ambiguità editoriali o dati insufficienti anziché inventare informazioni.
