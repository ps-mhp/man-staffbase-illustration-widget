# Impostazioni

Nella finestra di dialogo di configurazione del widget è presente un solo pulsante: **Modifica
illustrazione**. Questo apre la finestra a schermo intero **Modifica illustrazione**, nella
quale vengono gestite tutte le impostazioni. La finestra si apre automaticamente anche all’apertura delle
impostazioni. **Applica** salva tutte le modifiche nel
campo `illustration`.

## Struttura della finestra

| Sezione | Contenuto |
| --- | --- |
| Intestazione | Nome del widget, stato (“1 elemento modificato · 1 immagine senza file”), Annulla/Ripeti, selettore **Editor · Desktop · Tablet · Mobile** per l’anteprima, Aiuto, **Annulla** e **Applica**. |
| Centro | Le schede **Desktop** e **Mobile**, accanto **Importa da InDesign (.idml)**; sotto, la barra degli strumenti (vedi [Barra degli strumenti](toolbar.md)) e l’area di disegno. |
| A destra | **Impostazioni** del layout selezionato e dell’intera grafica. |

**Annulla** e **Ripeti** nell’intestazione annullano tutte le operazioni di modifica,
comprese le impostazioni modificate; Ctrl+Z sull’area di lavoro annulla solo
le operazioni di disegno. Le icone, i moduli e le immagini inseriti o sostituiti, nonché
**formato del testo**, **grassetto** e **allineamento verticale** dalla barra degli strumenti
vengono annullati solo con **Annulla** nella barra superiore. Le etichette nelle forme ricevono un identificativo fisso ad ogni
aggiornamento dell’area di lavoro; i passaggi precedenti con Ctrl+Z relativi a
queste etichette non hanno più effetto in seguito.

## Impostazioni a destra

| Impostazione | Sezione | Descrizione |
| --- | --- | --- |
| Larghezza (px), Altezza (px) | Area di disegno Desktop / Mobile | Dimensioni dell’area del layout selezionato. L’immagine viene sempre ridimensionata sulla pagina in base alla larghezza disponibile; i numeri determinano le proporzioni della pagina e la dimensione relativa del testo. Le nuove aree misurano 1000 × 600 px. |
| Colore di sfondo | Area di disegno | Colore dietro tutti gli elementi, a seconda del layout. **Nessuno** rende l’area trasparente. |
| Immagine di sfondo | Area di disegno | Un’immagine dalla libreria multimediale che riempie l’area, a seconda del layout. Selezionabile tramite **Scegli immagine di sfondo** (poi **Modifica immagine di sfondo**), rimovibile tramite **Rimuovi immagine di sfondo**. |
| Nascosto su dispositivi mobili | solo nella scheda Mobile | Elementi che compaiono solo sul desktop, ciascuno con **Mostra di nuovo**. Se necessario, confermare il messaggio «Importare 2 nuovi elementi dal desktop?» con **Applica**. |
| Immagini senza file | Appaiono se necessario | Immagini che non hanno ancora un file dalla mediateca, ad esempio dopo un’importazione, ciascuna con **Seleziona file**. Rimangono vuote sulla pagina. |
| Formati di testo | Formati di testo | La dimensione del carattere in px per ciascun formato di paragrafo (campo «‹Formato›: Dimensione carattere (px)»), per tutti i testi di quel formato. |
| Se l’immagine diventa troppo stretta | Visualizzazione | `Ridimensiona` (impostazione predefinita): l’immagine viene ulteriormente ridotta. `Link “Mostra infografica”`: al posto dell’immagine appare un riquadro che la apre a schermo intero. |
| Layout mobile a partire da (px) | Visualizzazione | A partire da quale larghezza del widget si applica il layout mobile. Impostazione predefinita: 600. Senza layout mobile, questa opzione non ha alcun effetto. |
| Testo alternativo | Visualizzazione | Descrive l’immagine per gli screen reader. I testi dell’immagine rimangono inoltre leggibili come testo. |

## Cosa viene tradotto

La traduzione automatica copre tutti i testi dell’infografica, il
testo alternativo e le descrizioni delle immagini. Posizione, dimensioni e colori
rimangono invariati; un testo tradotto più lungo viene
rompere nella sua forma. Se non rientra più, la pagina riduce la dimensione dei caratteri fino al 75%;
ciò che sporge rimane visibile (vedi [Linee guida per le
infografiche](vorgaben.md)).
