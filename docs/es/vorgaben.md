# Directrices para infografías (InDesign y Editor)

Los textos de una infografía siguen siendo textos propiamente dichos: se traducen junto con la página
y se componen con la tipografía de la página. Para que el resultado sea atractivo en cualquier idioma,
tenga en cuenta las siguientes directrices al crear la infografía.

## Marcos de texto

- **Deja margen.** Planifica cada marco de texto con al menos un 30 % más de ancho
  y altura de lo que requiere el texto en alemán. Las traducciones suelen ser más largas
  (francés, español e italiano, hasta aproximadamente un 30 % más), y las
  las composiciones son palabras largas de un solo término.
- **No ajuste los marcos al texto.** En InDesign,
  no utilice **Objeto → Ajustar → Ajustar marco al contenido**. Utilice el
  **ajuste automático de tamaño** (opciones del marco de texto) solo en
  la dirección de expansión, por ejemplo, «solo altura» con borde superior fijo.
- **No introduzca saltos de línea manuales en el texto continuo.** Un salto de línea con
  Mayús+Intro solo se adapta a la versión alemana y, en cualquier
  traducción, aparecerá en el lugar incorrecto. Deje que el texto se
  divida dentro del marco; los nuevos párrafos (Intro) están bien.
- **Deje espacio.** No coloque las etiquetas muy cerca de otros
  elementos ni del borde del gráfico. Un texto más largo necesita espacio para
  expandirse: el texto alineado en la parte superior se expande hacia abajo, el alineado en la parte inferior
  hacia arriba y el centrado en ambas direcciones.

## Texto que debe traducirse

- **El texto debe seguir siendo texto.** No conviertas el texto en trazados ni lo
  conviertas en imágenes (por ejemplo, en un archivo `.ai`). Ese tipo de texto
  no se traduce ni se encuentra.
- **Tamaño de fuente.** En la página se aplica el tamaño web según el formato de párrafo
  (`Infografía_Texto` tiene un valor predeterminado de 14 px, `Infografía_Encabezado` de 28 px).
  No utilice texto con un tamaño web inferior a 14 px. Si la infografía se muestra en
  pantallas estrechas y el texto más pequeño queda por debajo de los 11 px,
  se aplicará la configuración **Si la infografía se vuelve demasiado estrecha**.
- **Tipografía.** En la página, todos los textos aparecen en MAN Europe Condensed
  (normal y negrita), mientras que en el editor se muestran en Helvetica. Las demás tipografías de InDesign
  se sustituyen; su espaciado puede variar. Por eso también es necesario que cada
  marco disponga de un margen de seguridad.

## Dibujar en el editor

- **Formatos de texto.** Utilice `Infografía_Texto` e `Infografía_Título`. Cada
  módulo los crea si faltan (14 px y 28 px en negrita, respectivamente).
- **Márgenes también en el editor.** Un texto que escriba haciendo clic tiene
  exactamente el mismo ancho que el texto en alemán. A continuación, amplíelo arrastrándolo hacia el lateral
  ; así se ajustará al marco y habrá espacio para las traducciones. Los
  marcadores de posición de los módulos son cortos; deje un margen al sustituirlos.
- **Colores.** Los colores de MAN se encuentran en el selector de colores del grupo **Estilo**
  en la parte superior.

## Imágenes

- Guarde los archivos `.ai` con compatibilidad con PDF (Illustrator:
  **Archivo → Guardar como**, opción **Crear archivo compatible con PDF**)
  o envíe las imágenes en formato PNG o SVG.
- No modifique los nombres de los archivos de los enlaces. La importación asigna las
  imágenes mediante el nombre del archivo.

## Entrega

- Un archivo IDML por gráfico.
- Entregue una carpeta con el archivo IDML y todas las imágenes vinculadas;
  la forma más sencilla es mediante **Archivo → Empaquetar** en InDesign.
- Colores: utilice preferentemente los colores de MAN (antracita, rojo, amarillo,
  verde, azul, plateado, blanco, negro). Se admiten otros colores.

## Dispositivos móviles

- Si el ancho del widget es inferior a 600 px (ajustable), la página muestra el
  diseño para móviles; en caso contrario, se muestra el gráfico de escritorio reducido. Para imágenes anchas
  con letra pequeña, crea un diseño específico para móviles (véase
  [Paso a paso](usage.md)).
- En el diseño para móviles se aplica la misma regla: marcos de texto con margen, distancia respecto a
  otros elementos.

## Lo que gestiona el propio widget

- **Reducción hasta el 75 %, nunca por debajo de 11 px.** Si un texto en el idioma
  de la página no cabe en su marco, el widget reduce su tamaño de letra
  gradualmente, hasta un máximo del 75 %. El tamaño mínimo de la fuente del texto se mantiene
  en la pantalla en al menos 11 px; si ya es tan pequeño,
  no se reduce más. Una sola palabra que ocupe más ancho que el marco
  cuenta igual que un exceso de líneas.
- **Separación silábica.** Los textos se separan según el idioma del contenido.
- **Nunca recortar.** Lo que no cabe ni siquiera reduciendo el tamaño sobresale visiblemente
  del marco, en lugar de recortarse. En ese caso, puede cubrir otros
  elementos. En la página, solo se recorta por los márgenes derecho e izquierdo
  del widget, para que la página no se desplace lateralmente. En la
  vista de pantalla completa, el gráfico tiene un margen de 4 rem (64 px) alrededor;
  el contenido que se desborde hacia arriba o hacia la izquierda seguirá siendo accesible siempre que quepa dentro de este margen; si se extiende más allá,
  se recortará en ese punto.
- **Nota en la vista previa.** La vista previa del editor resalta con un borde amarillo los
  textos reducidos y con uno rojo los que se desbordan, e indica su número. En la página
  no aparece nada de esto.
- Esto no sustituye a una zona de seguridad: compruebe la imagen tras importarla en las
  vistas **Ordenador** y **Móvil** en la parte superior de la ventana. La vista previa
  muestra la tipografía de la página, pero el área del editor no.
