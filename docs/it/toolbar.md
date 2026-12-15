# Barra degli strumenti

La barra degli strumenti si trova sopra l'area di disegno, sotto le schede
**Desktop** e **Mobile**. È suddivisa in gruppi: **Strumenti**,
**Stile**, **Disposizione**, **Inserisci**, **Blocchi** e, a destra,
**Visualizza**. Un pulsante non selezionabile appare sbiadito e disattivato.
Nella scheda **Mobile**, in assenza di un layout mobile personalizzato, l’intera barra è disattivata.

I suggerimenti indicano le scorciatoie da tastiera; le scorciatoie hanno effetto sull’area di lavoro. Su
Mac, premere ⌘ al posto di Ctrl e ⌥ al posto di Alt.

## Strumenti

| Pulsante | Scorciatoia | Effetto |
| --- | --- | --- |
| **Selezione** | V | Selezionare e spostare elementi. Per selezionarne più di uno, utilizzare Maiusc+clic o tracciare un riquadro. |
| **Mano** | H | Spostare la vista senza selezionare nulla. |
| **Rettangolo**, **Ellisse**, **Romb** | R, O, D | Tracciare una forma sulla superficie. |
| **Linea**, **Freccia** | L, A | Tracciare una linea o una freccia. Se una freccia inizia o finisce su una forma, vi si aggancia. |
| **Collega** | – | Collega due forme selezionate con una freccia agganciata, dalla prima forma selezionata alla seconda. La freccia risulta quindi selezionata. |
| **Testo** | T | Fare clic sull’area e scrivere. |
| **Inserisci immagine** | – | Inserisce un'immagine dalla libreria al centro dell'area. L'immagine viene quindi selezionata. |
| **Mantieni strumento** | Q | Lo strumento rimane attivo dopo il disegno; altrimenti la barra torna alla **Selezione**. |

Lo strumento attivo è evidenziato, anche se lo avete selezionato tramite scorciatoia
da tastiera.

**Collega** è attivo solo se sono selezionate esattamente due forme:
rettangoli, ellissi, rombi, testi liberi, immagini o icone. Linee, frecce
ed elementi bloccati non vengono conteggiati. Selezionare la prima forma con un clic e
la seconda con Shift+clic. Quando viene tracciato un riquadro, la freccia
punta dalla forma inferiore a quella superiore. Una freccia agganciata segue quando si sposta una
delle forme.

## Stile

Il gruppo mostra solo le opzioni compatibili con la selezione. In assenza di selezione, mostra le opzioni compatibili con lo
strumento di disegno selezionato e imposta così l’elemento successivo.
Se gli elementi selezionati hanno valori diversi, nessun pulsante è premuto
(“misto”); in tal caso, un clic si applica a tutti gli elementi compatibili.

| Controllo | Si applica a | Nota |
| --- | --- | --- |
| **Linea e testo** (colore) | tutti gli elementi | Colore della linea e del testo. Un’icona assume questo colore. I colori MAN sono riportati in alto; qualsiasi altro colore può essere scelto liberamente. |
| **Riempimento** (colore) | Rettangolo, ellisse, rombo | Colore dell’area di una forma. |
| **Spessore della linea**: Sottile, Medio, Spesso | Forme con linea, linee, frecce | I valori intermedi, ad esempio da InDesign, indicano che il pulsante successivo è premuto. Un clic imposta il valore del pulsante. |
| **Tipo di tratto**: Continuo, Tratteggiato | Linee, frecce | |
| **Angoli**: Squadrati, Arrotondati | Rettangoli | |
| **Punta della freccia all’inizio**, **Punta della freccia alla fine** | Frecce | La punta è sempre un triangolo riempito. |
| **Collegamento**: Dritto, Ad angolo retto | Frecce | Con l’opzione “Ad angolo retto”, la freccia forma angoli retti. Le estremità agganciate si spostano al centro del lato successivo della loro forma. |
| **Formato testo** | testi liberi, didascalie nelle forme | L'elenco mostra i formati di testo del grafico con le relative dimensioni, ad esempio «Infografica_Testo (14 px)». Il carattere segue quindi il formato. |
| **Grassetto** | testi liberi, didascalie nelle forme | Disabilitato se il formato del testo è già in grassetto. |
| **Allineamento orizzontale**: allineato a sinistra, centrato, allineato a destra | testi liberi | |
| **Allineamento verticale**: in alto, al centro, in basso | testi liberi | |

Limiti:

- Le **punte delle frecce** sono disponibili solo sulle frecce, non sulle linee. Per una linea
  con punta, disegnare una freccia.
- L'opzione **Ad angolo retto** è disponibile solo per le frecce.
- L'**allineamento** è disponibile solo per i testi liberi. Le didascalie all'interno delle forme
  sono sempre centrate sulla pagina.
- **Formato testo**, **Grassetto** e **Allineamento verticale** sono disabilitati
  finché si modifica un testo. Fare clic accanto al testo per
  terminare l’inserimento.
- La barra non offre opacità, motivi di riempimento, disegno a mano libera, altri caratteri e altre
  punte di freccia, poiché la pagina non è in grado di disegnarli
  (vedi [FAQ](faq.md)).

## Disposizione

| Elemento di controllo | Scorciatoia | Effetto |
| --- | --- | --- |
| **Livello** (menu) | – | **In primo piano**, **Un livello avanti**, **Un livello indietro**, **In fondo**. L’area di disegno e l’immagine di sfondo rimangono sempre in fondo. |
| **Allinea** (menu) | Ctrl+Maiusc+tasto freccia | **A sinistra**, **Al centro orizzontalmente**, **A destra**, **in alto**, **centrato verticalmente**, **in basso**. Più elementi si allineano tra loro, mentre un singolo elemento o un singolo gruppo si allinea all’area di disegno. Le scorciatoie valgono per sinistra, destra, alto e basso. |
| **Distribuisci orizzontalmente**, **Distribuisci verticalmente** (nel menu Allinea) | Alt+H, Alt+V | Distanze uguali tra gli elementi, a partire da tre elementi. |
| **Stessa larghezza**, **Stessa altezza** (nel menu Allinea) | – | Tutte le forme, le immagini e i testi selezionati assumono la larghezza o l’altezza del più grande. L’angolo superiore sinistro rimane fisso. I testi si adattano immediatamente alla nuova larghezza e mantengono il proprio contorno; **Stessa altezza** aumenta anche l’altezza di un testo libero. |
| **Ruota di 90°** | – | In senso orario. Un elemento ruota attorno al proprio centro, un gruppo attorno al proprio centro, più elementi insieme attorno al centro della selezione. |
| **Duplica** | Ctrl+D | Copia sfalsata di 10 px; successivamente viene selezionata la copia. I testi copiati mantengono l’altezza del proprio riquadro. |
| **Elimina** | Canc | Elimina la selezione. Nella scheda **Mobile**, nasconde gli elementi solo sui dispositivi mobili. |

Si applica quanto segue:

- Un **gruppo** selezionato conta come un unico elemento: viene allineato,
  distribuito, ruotato e duplicato nel suo insieme.
- **Stessa larghezza** e **stessa altezza** richiedono almeno due singole
  forme, immagini o testi. Gruppi, linee e frecce rimangono così come sono
  .
- Gli elementi **bloccati** non vengono conteggiati e non si spostano.
- Le frecce e le linee **agganciate** seguono le loro forme.
- Una voce di menu che non produce alcun effetto è bloccata, ad esempio **Porta in primo piano**
  per l’elemento più in alto.

## Inserisci

| Comando | Scorciatoia | Effetto |
| --- | --- | --- |
| **Inserisci icona** (menu) | – | Apre l’Explorer delle icone con la ricerca e la sezione “Usati di recente”. Un clic seleziona un'icona, un doppio clic o **Inserisci** la inserisce. L'icona viene inserita al centro dell'area visibile con una dimensione di 48 px, nel colore della linea selezionato per ultimo (altrimenti MAN antracite), e rimane selezionata. |
| **Sostituisci icona** (menu) | – | Appare al posto di **Inserisci icona** quando è selezionata esattamente un’icona. L’icona precedente è preselezionata nell’Icon Explorer; un doppio clic o **Sostituisci** la sostituisce. Colore, centro, altezza, rotazione, gruppo e blocco rimangono invariati, mentre la larghezza segue la forma della nuova icona. |
| **Raggruppa** | Ctrl+G | Raggruppa almeno due elementi selezionati in un unico gruppo. Attivo quando è selezionato un gruppo. |
| **Sciogli gruppo** | Ctrl+Maiusc+G | Scioglie il gruppo selezionato. |
| **Blocca** | Ctrl+Maiusc+L | Gli elementi bloccati non possono più essere selezionati, spostati o disposti. Da premere quando tutti gli elementi selezionati sono bloccati; un clic li sblocca. |
| **Sblocca tutto** | – | Solo senza selezione e se qualcosa è bloccato: sblocca tutti gli elementi e li seleziona. |

- Cliccando su un elemento di un gruppo si seleziona l’intero gruppo. Un
  doppio clic seleziona l’elemento singolarmente.
- È possibile colorare un’icona tramite **Linea e testo** nel gruppo **Stile**.
- I gruppi e il blocco valgono solo nell’editor e per ogni layout. La pagina mostra gli
  elementi come se non fossero presenti.

## Moduli

**Moduli** inserisce modelli di infografiche già pronti. Ogni voce del menu
mostra una piccola anteprima.

| Modulo | Contenuto |
| --- | --- |
| **Indicatore** | Numero grande con didascalia |
| **Sequenza di passaggi** | Tre passaggi numerati con frecce |
| **Linea temporale** | Linea con quattro indicatori, data e testo |
| **Legenda** | Tre punti colorati con testo |
| **Riquadro esplicativo** | Nota in un riquadro con freccia |
| **Riquadro icona** | Icona con titolo e testo su un riquadro |
| **Confronto** | Due colonne con titolo e punti |

- Il modulo viene posizionato al centro dell’area visibile della scheda selezionata
  come gruppo nei colori MAN e risulta quindi selezionato.
- I testi sono segnaposto come «Indicatore» o «Descrizione». Un
  doppio clic seleziona una parte del modulo, un ulteriore doppio clic su
  un testo lo modifica. I segnaposto vengono tradotti insieme alla pagina
  come qualsiasi altro testo.
- I testi utilizzano i formati di testo `Infografica_Intestazione` e `Infografica_Testo`.
  Se uno dei due manca, il modulo lo crea automaticamente (28 px in grassetto o 14 px). I formati
  già presenti rimangono invariati.
- Nei layout stretti, ad esempio nella scheda **Mobile**, le parti di
  **Catena di passaggi**, **Linea temporale** e **Confronto** sono disposte una sotto l’altra.
- È possibile sostituire l’icona del **riquadro icona** selezionandola singolarmente con un doppio clic
  e cliccando su **Sostituisci icona**. Il gruppo rimane
  invariato.

## Visualizzazione

| Pulsante | Scorciatoia | Effetto |
| --- | --- | --- |
| **Riduci**, **Ingrandisci** | Ctrl+−, Ctrl++ | Zoom con incrementi del 10%. |
| Visualizzazione percentuale | Ctrl+0 | Mostra lo zoom; un clic lo riporta al 100%. |
| **Adatta tutto** | Maiusc+1 | Mostra tutti gli elementi, al massimo al 100%. |
| **Griglia** | Ctrl+' | Mostra o nasconde la griglia; gli elementi si allineano ad essa. |
| **Allineamento** | Alt+S | Gli elementi si allineano ad altri elementi. |

La griglia e l'allineamento si escludono a vicenda. La visualizzazione non modifica il
disegno.

## Annulla

La barra non dispone di pulsanti propri per annullare le operazioni. **Annulla** e
**Ripeti** nella parte superiore della finestra annullano ogni operazione.

Ctrl+Z nell’area di lavoro annulla le operazioni di disegno e la maggior parte delle operazioni della
barra, come colori, tratto, disposizione, raggruppamento, blocco e
unione. Le icone, i moduli e le immagini inseriti o sostituiti, così come il **formato del testo**,
il **grassetto** e l'**allineamento verticale**, possono essere annullati solo con il comando **Annulla** nella parte superiore della
finestra.
