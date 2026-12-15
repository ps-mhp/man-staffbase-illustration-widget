# Domande frequenti

**Domanda:** L'importazione segnala: «Il file non è un pacchetto IDML (ZIP non leggibile)».

Risposta: Il file selezionato non è un file IDML, ma spesso un file `.indd`. Aprire
l’immagine in InDesign ed esportatela tramite **File →
Esporta** nel formato **InDesign Markup (IDML)**.

**Domanda:** Accanto a un’immagine compare il messaggio «Esportare in Illustrator come PNG/SVG o salvare con compatibilità PDF».

Risposta: L’importazione converte i file `.ai` in PNG nel browser. Ciò è possibile solo
se il file è salvato con compatibilità PDF (in Illustrator
**File → Salva con nome**, opzione **Crea file compatibile con PDF**; questa
è l’impostazione predefinita). Salvate nuovamente il file in questo modo oppure esportatelo come
SVG o PNG e selezionate questo file con **Seleziona file**.

**Domanda:** Posso selezionare un file `.ai` dalla Libreria?

Risposta: Sì. Sotto «Tutti i formati», la barra della Libreria mostra tutti i file multimediali.
Con **Da Libreria**, **Inserisci immagine** e **Immagini senza file** è possibile
selezionare immagini, file `.ai` e PDF oppure trascinarli nell’elenco.
Un file `.ai` selezionato viene caricato dalla libreria, convertito in PNG («in fase di
conversione…»), caricato come nuova immagine e inserito; il file `.ai` stesso
rimane invariato. Altri file (ad esempio `.docx` o video) sono evidenziati in grigio
(“Non può essere utilizzato qui”) e vengono rifiutati con un messaggio
di errore.

**Domanda:** Quale file viene importato se un’immagine è presente in più versioni?

Risposta: Quello con la migliore qualità: prima il file con lo stesso nome presente in InDesign
(ad esempio il file `.ai` stesso), poi un `.svg`, poi un’immagine a pixel (`.png`,
`.jpg`, `.webp`), infine un `.pdf`. Se il file migliore non può essere convertito,
l’importazione sceglie quello successivo. Il PNG viene generato con una larghezza doppia rispetto alla
cornice in InDesign, al massimo 4096 px.

**Domanda:** Ho solo l’IDML e l’esportazione HTML, nessun file `.ai`.

Risposta: È sufficiente; l’esportazione HTML serve proprio a questo. Nella cartella `<name>-web-resources/image` dell’esportazione HTML
si trova ogni immagine collegata in formato PNG con lo stesso nome. Trascinate la
cartella insieme al file IDML nell’importazione.

**Domanda:** Perché l’esportazione HTML non è sufficiente?

Risposta: L’esportazione HTML contiene le immagini, ma non indica dove e con quale rotazione
si trovano queste e i testi all’interno dell’area. Queste informazioni sono presenti solo nel
file IDML. Quest’ultimo rimane quindi la fonte; l’esportazione HTML fornisce solo le
immagini.

**Domanda:** Nell’Importazione compare «Non assegnato: file.png».

Risposta: Il nome del file non corrisponde a nessuna immagine di InDesign; il file non è stato
caricato. Rinominatelo come l’immagine in InDesign (l’estensione è
non importa) oppure selezionatelo in corrispondenza dell’immagine giusta con **Seleziona file**.

**Domanda:** Nell’intestazione della finestra compare «1 immagine senza file».

Risposta: Un’immagine non ha ancora un file dalla libreria e rimane vuota sulla
pagina. Selezionate il file a destra sotto **Immagini senza file** con
**Seleziona file**. Potete comunque confermare.

**Domanda:** Sopra l’area compare il messaggio «Le immagini inserite senza file nella Libreria sono state rimosse».

Risposta: Le immagini provenienti dagli appunti o dal desktop non vengono salvate nella
libreria multimediale e potrebbero non apparire sulla pagina. Caricate l’
immagine nella libreria multimediale e inseritela tramite **Inserisci immagine**.

**Domanda:** Nell’editor il carattere appare diverso rispetto a quello visualizzato sulla pagina.

Risposta: L’editor mostra i testi in Helvetica, mentre la pagina li mostra in MAN Europe
Condensed. Per questo motivo, le righe potrebbero andare a capo in punti diversi. Controllate
il risultato nella vista **Desktop** o **Mobile** nella parte superiore della finestra.

**Domanda:** Dopo la traduzione, un testo risulta più piccolo o sporge dal proprio riquadro.

Risposta: La traduzione è più lunga del riquadro. Il widget riduce
quindi la dimensione del carattere fino al 75%; ciò che sporge oltre tale limite rimane visibile,
anziché essere troncato. Ingrandite il riquadro di testo in InDesign
o nell’editor e lasciate un margine di sicurezza (vedere [Impostazioni predefinite per
le infografiche](vorgaben.md)).

**Domanda:** Ho eliminato un elemento sulla versione mobile, ma sul desktop è ancora presente.

Risposta: È un comportamento previsto. «Eliminato su dispositivo mobile» significa «
nascosto su dispositivo mobile». A destra, sotto **Nascosto su dispositivo mobile**, potete ripristinarlo con
**Mostra di nuovo**. Se lo eliminate nella scheda **Desktop**,
scomparirà ovunque.

**Domanda:** Dopo la modifica, una parola non è più in grassetto o colorata.

Risposta: Una riga modificata nell’area di lavoro assume il formato, il colore
e il grassetto della sua prima parola; le modifiche a metà riga vanno
perdute. Le righe non modificate mantengono le loro formattazioni. Modificate
quindi, se possibile, le righe con formattazioni miste in InDesign e
reimportatele.

**Domanda:** Sul cellulare, al posto dell’immagine compare «Visualizza infografica».

Risposta: L’immagine sarebbe troppo piccola per essere letta e, alla voce **Se l’immagine diventa troppo
stretta**, è impostato il link. Crea un layout specifico per dispositivi mobili
oppure passa alla modalità **Ridimensiona**.

**Domanda:** Perché mancano l’opacità, lo stile “disegno a mano” o altri caratteri?

Risposta: La pagina riproduce solo ciò che l’immagine è in grado di memorizzare. Non
sono supportati: opacità, motivi di riempimento, lo stile disegnato a mano, altri
caratteri, link, ritaglio delle immagini, angoli arrotondati su linee, rombi e
immagini, frecce curve e forme tratteggiate. La
[barra degli strumenti](toolbar.md) non li offre quindi. Se vengono inseriti
in altro modo, ad esempio tramite il menu contestuale, l’editor li
ripristina immediatamente. Ogni punta di freccia diventa un triangolo riempito, le linee punteggiate
diventano tratteggiate. Rimangono liberamente selezionabili i colori, lo spessore del tratto,
le linee tratteggiate e le frecce, gli angoli arrotondati dei rettangoli, le frecce ad angolo retto,
i gruppi e il blocco.

**Domanda:** Non è possibile cliccare su un elemento.

Risposta: È bloccato. Clicchi su un punto vuoto dell’area,
in modo che nulla sia selezionato, e poi nel gruppo **Inserisci** su **Sblocca tutto**. Gli elementi sbloccati saranno quindi selezionati; bloccate nuovamente ciò che
deve rimanere bloccato con **Blocca**. L'area di disegno e
l'immagine di sfondo rimangono sempre bloccate.

**Domanda:** Come si sostituisce un'icona?

Risposta: Selezionare l'icona e fare clic nel gruppo **Inserisci** su
**Sostituisci icona**. Selezionare un'altra icona e fare clic su
**Sostituisci**. Colore, posizione, altezza, gruppo e blocco rimangono invariati. Se l’icona si trova in
un gruppo, ad esempio nel **riquadro delle icone**, selezionatela prima singolarmente con
un doppio clic.

**Domanda:** Non riesco ad attivare la punta della freccia sulla mia linea.

Risposta: Le punte delle frecce sono disponibili solo sulle frecce. Elimini la linea e
ne disegni una nuova con **Freccia** (A), oppure colleghi due forme con
**Unisci**.

**Domanda:** Quando si aggiunge una didascalia a una forma, manca l’allineamento.

Risposta: Le etichette all’interno delle forme sono sempre centrate sulla pagina. L’
allineamento è disponibile solo per i testi liberi. Se avete bisogno di un testo allineato a sinistra o
in alto all’interno di una forma, inserite un testo libero sopra di essa e
raggruppate entrambi.

**Domanda:** «Unisci» o «Stessa larghezza» è disabilitato.

Risposta: **Unisci** richiede esattamente due forme selezionate (rettangolo,
ellisse, rombo, testo libero, immagine o icona); linee, frecce e elementi disabilitati
non contano. **Stessa larghezza** e **Stessa altezza** richiedono almeno
due singole forme, immagini o testi; gruppi, linee e frecce non contano
.

**Domanda:** Ctrl+Z non annulla l’inserimento di un’icona o di un elemento predefinito.

Risposta: L’editor inserisce icone, elementi predefiniti e immagini direttamente
nella grafica, non come elementi di disegno dell’area; allo stesso modo sostituisce le icone. Ciò vale anche per **Formato testo**,
**grassetto** e **allineamento verticale**. Annulli tali operazioni con
**Annulla** nella parte superiore della finestra.

**Domanda:** Una cornice di testo proveniente da InDesign appare più bassa sull’area che sulla pagina.

Risposta: All’apertura, l’area mostra un testo libero solo per un’altezza pari a quella
delle sue righe. L’altezza della sua cornice rimane comunque memorizzata e la
pagina allinea il testo al suo interno (**Allineamento verticale**). Il riquadro
viene mantenuto anche quando lo si sposta, ruota, duplica e si imposta **Stessa larghezza**
; il testo viene semplicemente ricalcato. **Stessa altezza** rende il testo
alto quanto l’elemento più alto selezionato.

**Domanda:** Nella scheda «Mobile» la barra degli strumenti è bloccata.

Risposta: Non esiste ancora un layout specifico per dispositivi mobili; la scheda mostra la
grafica per desktop ridimensionata. Clicchi su **Crea versione mobile personalizzata
**.
</name>