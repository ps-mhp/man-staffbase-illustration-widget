# Linee guida per le infografiche (InDesign ed Editor)

I testi di un’infografica rimangono testi veri e propri: vengono tradotti insieme alla pagina
e composti con il carattere della pagina. Affinché il risultato sia gradevole in ogni lingua,
si prega di attenersi alle seguenti linee guida durante la creazione dell’infografica.

## Riquadri di testo

- **Lasciate dei margini di sicurezza.** Progettate ogni riquadro di testo con una larghezza e un’altezza superiori di almeno il 30%
  rispetto allo spazio richiesto dal testo tedesco. Le traduzioni sono spesso più lunghe
  (francese, spagnolo, italiano fino a circa il +30%), mentre le
  composizioni sono costituite da singole parole lunghe.
- **Non adattare i riquadri al testo.** In InDesign
  non utilizzare **Oggetto → Adatta → Adatta riquadro al contenuto**. Utilizzate il
  **ridimensionamento automatico** (opzioni del riquadro di testo) solo nella
  direzione di espansione, ad esempio «solo altezza» con bordo superiore fisso.
- **Nessuna interruzione di riga manuale nel testo corrente.** Un'interruzione con
  Maiusc+Invio è adatta solo alla versione tedesca e in ogni
  traduzione si trova nella posizione sbagliata. Lasciate che il testo si
  interrompa all'interno del riquadro; i nuovi paragrafi (Invio) vanno bene.
- **Mantenere le distanze.** Non posizionare le didascalie troppo vicine ad altri
  elementi o al bordo della grafica. Un testo più lungo ha bisogno di spazio per
  espandersi: il testo allineato in alto si espande verso il basso, quello allineato in basso
  verso l’alto, quello centrato in entrambe le direzioni.

## Testo da tradurre

- **Il testo deve rimanere testo.** Non convertite il testo in tracciati e non
  inseritelo in immagini (ad esempio in un file `.ai`). Tale testo non verrà
  tradotto né individuato.
- **Dimensione del carattere.** Nella pagina si applica la dimensione web in base al formato del paragrafo
  (`Infografik_Text` è preimpostato a 14 px, `Infografik_Head` a 28 px).
  Non prevedere testo con dimensione web inferiore a 14 px. Se l’infografica su
  schermi stretti diventa così piccola che la dimensione minima del carattere scende sotto gli 11 px,
  viene applicata l’impostazione **Se l’infografica diventa troppo stretta**.
- **Carattere.** Nella pagina tutti i testi sono in MAN Europe Condensed
  (normale e grassetto), mentre nell’editor sono in Helvetica. Gli altri caratteri di InDesign
  vengono sostituiti; la loro spaziatura può variare. Anche per questo motivo ogni
  cornice necessita di un margine di sicurezza.

## Disegnare nell’editor

- **Formati di testo.** Utilizzate `Infografik_Text` e `Infografik_Head`. Ogni
  modulo li crea automaticamente se mancanti (rispettivamente 14 px e 28 px in grassetto).
- **Margini di sicurezza anche nell’editor.** Un testo scritto con un clic ha
  esattamente la stessa larghezza del testo in tedesco. Successivamente, allargatelo trascinandolo verso il lato
 ; in questo modo andrà a capo all’interno del riquadro e avrà spazio per le traduzioni. I
  segnaposto dei moduli sono brevi; lasciate dei margini di sicurezza quando li sostituite.
- **Colori.** I colori MAN sono disponibili nella tavolozza dei colori del gruppo **Stile**
  in alto.

## Immagini

- Salvate i file `.ai` con compatibilità PDF (Illustrator:
  **File → Salva con nome**, opzione **Crea file compatibile con PDF**)
  oppure fornite le immagini in formato PNG o SVG.
- Non modificate i nomi dei file dei collegamenti. L’importazione assegna le
  immagini in base al nome del file.

## Consegna

- Un file IDML per ogni grafica.
- Consegnate una cartella contenente il file IDML e tutte le immagini collegate,
  preferibilmente tramite **File → Impacchetta** in InDesign.
- Colori: utilizzare preferibilmente i colori MAN (antracite, rosso, giallo,
  verde, blu, argento, bianco, nero). Sono ammessi anche altri colori.

## Dispositivi mobili

- Se la larghezza del widget è inferiore a 600 px (regolabile), la pagina mostra il
  layout per dispositivi mobili, altrimenti la grafica desktop ridimensionata. Per le immagini larghe
  con caratteri piccoli, create un layout mobile dedicato (vedere
  [Passo dopo passo](usage.md)).
- Nel layout mobile vale la stessa regola: riquadri di testo con margine, distanza dagli
  altri elementi.

## Cosa gestisce il widget stesso

- **Ridimensionamento fino al 75%, mai sotto gli 11 px.** Se un testo nella lingua
  della pagina non rientra nel proprio riquadro, il widget riduce gradualmente la dimensione dei caratteri
  fino a un massimo del 75%. La dimensione minima del testo rimane
  sullo schermo di almeno 11 px; se è già così piccola,
  non viene ridotta ulteriormente. Una singola parola più larga del riquadro
  viene considerata alla stregua di un numero eccessivo di righe.
- **Sillabazione.** I testi vengono sillabati in base alla lingua del contenuto.
- **Mai troncare.** Ciò che non rientra nemmeno dopo la riduzione di dimensione, sporge visibilmente
  dal riquadro invece di essere troncato. Può quindi coprire altri
  elementi. Nella pagina il taglio avviene solo ai margini destro e sinistro
  del widget, in modo che la pagina non scorra lateralmente. Nella
  visualizzazione a schermo intero, l’immagine ha un margine di 4 rem (64 px) su tutti i lati;
  il contenuto in eccesso verso l’alto o a sinistra rimane visibile purché rientri in questo margine; se sporge oltre,
  viene troncato in quel punto.
- **Avviso nell’anteprima.** L’anteprima nell’editor evidenzia in giallo i
  testi ridotti e in rosso quelli che fuoriescono, indicandone il numero. Sulla pagina
  non appare nulla di tutto ciò.
- Ciò non sostituisce un margine di sicurezza: dopo l’importazione, controllate l’immagine nelle
  visualizzazioni **Desktop** e **Mobile** nella parte superiore della finestra. L’anteprima
  mostra il carattere della pagina, l’area dell’editor no.
