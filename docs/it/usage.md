# Passo dopo passo

Prima di creare o disegnare un'immagine in InDesign: leggete le
[Linee guida per le infografiche](vorgaben.md). I riquadri di testo devono prevedere uno spazio di margine per
le traduzioni.

## Importare una grafica da InDesign

1. Esportate la grafica da InDesign tramite **File → Esporta** nel
   formato **InDesign Markup (IDML)**. Le grafiche collegate (`.ai`,
   `.svg`, `.png`) si trovano solitamente già nella cartella adiacente (**File → Impacchetta**).
   Solo nel caso in cui non siano presenti file `.ai`: esportare anche tramite
   **File → Esporta** come **HTML**; la cartella
   `<name>-web-resources/image` conterrà quindi ogni immagine collegata in formato PNG,
   denominata come in InDesign (ad esempio `eMob_Zellchemie_Laden.png` corrispondente a
   `eMob_Zellchemie_Laden.ai`).
2. Inserite il widget **Illustrazione** nella pagina e aprite le sue
   impostazioni. La finestra **Modifica illustrazione** si aprirà
   automaticamente; in caso contrario, cliccate su **Modifica illustrazione**.
3. Fare clic su **Importa da InDesign (.idml)**. Trascinare l’
  intera cartella contenente il file IDML e le immagini (`.ai`, `.svg`, `.png`)
   nell’area di trascinamento oppure clicchi su **Seleziona cartella** o **Seleziona
   file**. L’importazione individua le immagini in base al nome del file, converte
   automaticamente i file `.ai` in PNG, li carica nella libreria multimediale e
   li assegna. Gli altri file presenti nella cartella (ad esempio `.html` o i PDF della
   pagina) vengono ignorati.
4. Se compare la scritta «2 immagini trovate», significa che c’è tutto. Se manca un’immagine, questa viene indicata
   sotto: selezionatela dal computer con **Seleziona file** oppure da **Dalla
   libreria multimediale** – entrambe accettano anche file `.ai` e PDF e li convertono in
   PNG. Se un file `.ai` non è convertibile, l’importazione utilizza un
   file `.svg` o `.png` con lo stesso nome presente nella stessa selezione. Le immagini senza file
   possono essere associate anche in un secondo momento.
5. Se sono presenti più aree riempite, selezionate in **Area di disegno** quella che
   costituisce il contorno del grafico. L’impostazione predefinita è quella più grande.
6. In **Dimensioni dei caratteri per il web** (espandere) è possibile modificare le dimensioni per ogni
   formato di paragrafo. `Infografica_Testo` è preimpostato a 14 px e `Infografica_Intestazione`
   a 28 px, tutti gli altri alla loro dimensione di stampa.
7. Fare clic su **Importa** non appena tutti i caricamenti sono terminati. Se l’importazione sostituisce un’immagine esistente
  , confermare con **Sostituisci**.
8. Leggere le note relative all’importazione (ad esempio «1 poligono è stato semplificato come rettangolo
  .») e, se necessario, corregga la grafica nell’area di lavoro.
9. Inserisca a destra sotto **Testo alternativo** una descrizione di ciò che mostra la grafica.
10. Clicchi su **Applica** e salvi la pagina.

## Disegnare un'immagine da soli

Tutti i pulsanti della barra sopra l’area di lavoro sono descritti nella pagina
[Barra degli strumenti](toolbar.md).

1. Aprite la finestra **Modifica illustrazione** come sopra e cliccate
   su **Area di disegno vuota**.
2. A destra, sotto **Area di disegno Desktop**, impostare la **Larghezza (px)** e
   l’**Altezza (px)** e selezionare un **Colore di sfondo** oppure, tramite
   **Scegli immagine di sfondo**, un’immagine di sfondo.
3. **Forme:** nel gruppo **Strumenti**, selezionate **Rettangolo** (R),
   **Ellisse** (O), **Rombi** (D) o **Linea** (L) e trascinate la forma
   sulla superficie. Dopodiché la **selezione** torna attiva. Per creare più
   forme in sequenza, attivare **Mantieni strumento**.
4. **Colore e tratto:** Selezionare un elemento e configurarlo nel
   gruppo **Stile**: **Linea e testo**, **Riempimento**, **Spessore del tratto**,
   **Tipo di tratto** e **Angoli**. I colori MAN sono in alto, qualsiasi altro
   colore può essere scelto liberamente. Senza selezione, l’impostazione si applica all’
   elemento successivo.
5. **Testo:** Selezionate **Testo** (T), cliccate sull’area e
   scrivete. Per aggiungere una didascalia a una forma, fate doppio clic sulla forma stessa.
   **Formato testo**, **grassetto** e allineamento si impostano in **Stile**
   .
6. **Connettori:** Selezionate una forma, poi con Shift+clic una seconda,
   e cliccate su **Collega**. La freccia va dalla prima alla
   seconda forma e la segue quando spostate una delle forme. In
   **Stile**, sotto **Connettore**, impostate **Ad angolo retto**. Anche
   una freccia che tracciate da una forma all’altra con **Freccia** (A) si aggancia.
7. **Icone:** nel gruppo **Inserisci**, clicchi su **Inserisci icona**,
   cerchi un’icona e la inserisca con un doppio clic o con **Inserisci**
  . Per modificare il colore, utilizzare **Linea e testo**. Se è selezionata un’icona,
   è possibile sostituirla tramite **Sostituisci icona**.
8. **Moduli:** nella sezione **Moduli** è possibile inserire modelli predefiniti, ad esempio
   **Indicatore**, **Sequenza di passaggi** o **Linea temporale**. Sostituite i
   testi segnaposto: un doppio clic seleziona una parte, un altro
   doppio clic su un testo lo modifica.
9. **Immagini:** clicchi su **Inserisci immagine** e selezioni un’immagine
   dalla libreria multimediale, oppure la trascini dalla libreria sull’area di lavoro. L’
  immagine sarà quindi selezionata.
10. **Disposizione:** Selezionate più elementi con Shift+clic o con un
    riquadro trascinato. Nel gruppo **Disposizione** è possibile allinearli tramite
    **Allinea** o distribuirli in modo uniforme; **Livello** posiziona
    gli elementi in primo piano o sullo sfondo.
11. **Raggruppa:** Selezionare gli elementi correlati e fare clic su
    **Raggruppa** (Ctrl+G). Il gruppo verrà quindi spostato, allineato e ruotato
    nel suo insieme. Gli elementi che non devono spostarsi, ad esempio un
    riquadro sullo sfondo, vanno **bloccati**.
12. **Dispositivi mobili:** se necessario, create un layout specifico per dispositivi mobili (vedi
    sotto).
13. Inserite il **testo alternativo**, cliccate su **Applica** e
    salvate la pagina.

Per tornare indietro di un passo, utilizzare **Annulla** nella parte superiore della finestra.
Ctrl+Z nell’area di lavoro non annulla le icone, i moduli e le immagini inseriti o sostituiti
(vedere [Barra degli strumenti](toolbar.md)).

## Creare un layout mobile personalizzato

1. Passate alla scheda **Mobile** sopra l’area di lavoro. Senza un layout personalizzato,
   mostra la grafica desktop ridimensionata.
2. Fare clic su **Crea versione mobile personalizzata**. Il layout mobile
   parte come copia del layout desktop.
3. Riorganizzare gli elementi per il cellulare, ad esempio disponendoli uno sotto l’altro, e
   regolare a destra le dimensioni dell’area di lavoro. La barra degli strumenti
   ora agisce sul layout per dispositivi mobili; i gruppi e il blocco valgono per ciascun layout.
   I moduli **Sequenza di passaggi**, **Linea temporale** e **Confronto** dispongono
   i propri elementi uno sotto l’altro nell’area ristretta.
4. Per eliminare un elemento che non deve comparire sul cellulare, cancellatelo nell’area
   della scheda **Mobile**. Rimarrà nel layout desktop e apparirà a destra sotto
   **Nascosto su mobile**; da lì potrete ripristinarlo con **Mostra di nuovo**
  .
5. Se in seguito vengono aggiunti elementi nel layout desktop, la sezione
   **Nascosto su mobile** chiede se devono essere trasferiti nel layout mobile;
   confermate con **Applica**.
6. A destra sotto **Layout mobile a partire da (px)**, specificate a partire da quale
   larghezza del widget si applica il layout mobile (impostazione predefinita 600 px).

## Modifiche successive

1. Aprite le impostazioni del widget; la finestra mostra l’
  immagine salvata.
2. Modificate i testi facendo doppio clic sull’area. Un testo modificato
   si applica a tutti i layout.
3. Le operazioni di spostamento e ridimensionamento hanno effetto solo nella scheda selezionata.
4. L’intestazione della finestra indica cosa è stato modificato (ad esempio «2 elementi
   modificati»). **Applica** salva, **Annulla** cancella le modifiche.

## Se qualcosa non funziona

1. Controllate le indicazioni nella sezione «Importa» e nell’intestazione della finestra, ad esempio
   «1 immagine senza file». Assegnate tali immagini a destra sotto **Immagini senza
   file** utilizzando **Seleziona file**.
2. Se il file IDML non può essere letto, esportatelo nuovamente in InDesign
   come IDML; un file `.indd` non funziona.
3. Se l’editor non si carica, clicca nella finestra su **Riprova**.
   Se ciò non risolve il problema, chiudi la finestra e riapri le
   impostazioni.
</name>