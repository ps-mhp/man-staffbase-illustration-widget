# Barra de herramientas

La barra de herramientas se encuentra encima del área de dibujo, debajo de las pestañas
**Escritorio** y **Móvil**. Está dividida en grupos: **Herramientas**,
**Estilo**, **Organizar**, **Insertar**, **Componentes** y, a la derecha,
**Vista**. Los botones que no se pueden seleccionar aparecen en color pálido y están desactivados.
En la pestaña **Móvil**, si no se dispone de un diseño propio para móvil, toda la barra está desactivada.

Las descripciones emergentes indican los atajos de teclado; los atajos se aplican en el área de trabajo. En
Mac, pulsa ⌘ en lugar de Ctrl y ⌥ en lugar de Alt.

## Herramientas

| Botón | Atajo | Efecto |
| --- | --- | --- |
| **Selección** | V | Seleccionar y mover elementos. Para seleccionar varios, utiliza Mayús+clic o dibuja un marco. |
| **Mano** | H | Mover la vista sin seleccionar nada. |
| **Rectángulo**, **Elipse**, **Rombo** | R, O, D | Dibujar una forma en la superficie. |
| **Línea**, **Flecha** | L, A | Dibujar una línea o una flecha. Si una flecha comienza o termina en una forma, se acopla a ella. |
| **Conectar** | – | Conecta dos formas seleccionadas con una flecha acoplada, desde la primera seleccionada hasta la segunda. A continuación, la flecha queda seleccionada. |
| **Texto** | T | Hacer clic en el área y escribir. |
| **Insertar imagen** | – | Coloca una imagen de la biblioteca en el centro del área. A continuación, la imagen queda seleccionada. |
| **Mantener herramienta** | Q | La herramienta permanece activa tras dibujar; de lo contrario, la barra vuelve a **Selección**. |

La herramienta activa aparece resaltada, incluso si la ha seleccionado mediante un atajo de teclado
.

**Unir** solo está activo si se han seleccionado exactamente dos formas:
rectángulos, elipses, rombos, texto libre, imágenes o iconos. Las líneas, las flechas
y los elementos bloqueados no cuentan. Seleccione la primera forma haciendo clic y
la segunda con Mayús+clic. Si se ha arrastrado un marco, la flecha
va de la forma inferior a la superior. Aparece una flecha acoplada cuando se desplaza
una de las formas.

## Estilo

El grupo solo muestra lo que se ajusta a la selección. Sin selección, muestra lo que
se ajusta a la herramienta de dibujo seleccionada y, de este modo, configura el siguiente elemento.
Si los elementos seleccionados tienen valores diferentes, no hay ningún botón pulsado
(«mezclado»); en ese caso, un clic se aplica a todos los elementos que coincidan.

| Elemento de control | Se aplica a | Nota |
| --- | --- | --- |
| **Línea y texto** (color) | Todos los elementos | Color de la línea y del texto. Un icono adopta este color. Los colores MAN aparecen en la parte superior; cualquier otro color se puede elegir libremente. |
| **Relleno** (color) | Rectángulo, elipse, rombo | Color del área de una forma. |
| **Grosor del trazo**: Fino, medio, grueso | Formas con línea, líneas, flechas | Los valores intermedios, por ejemplo los de InDesign, indican que el botón siguiente está pulsado. Al hacer clic se establece el valor del botón. |
| **Tipo de trazo**: continuo, discontinuo | Líneas, flechas | |
| **Esquinas**: angulosas, redondeadas | Rectángulos | |
| **Punta de flecha al principio**, **punta de flecha al final** | Flechas | La punta es siempre un triángulo relleno. |
| **Conector**: Recto, en ángulo recto | Flechas | En ángulo recto, la flecha forma ángulos. Los extremos acoplados se desplazan hacia el centro del lado más cercano de su forma. |
| **Formato de texto** | textos libres, leyendas en formas | La lista muestra los formatos de texto del gráfico con su tamaño, por ejemplo, «Infografía_Texto (14 px)». La fuente se ajusta a ese formato. |
| **Negrita** | textos libres, etiquetas en figuras | Desactivado si el formato de texto ya está en negrita. |
| **Alineación horizontal**: Alineado a la izquierda, Centrado, Alineado a la derecha | textos libres | |
| **Alineación vertical**: Arriba, Centrado, Abajo | textos libres | |

Limitaciones:

- Las **puntas de flecha** solo están disponibles en las flechas, no en las líneas. Para crear una línea
  con punta, dibuja una flecha.
- **En ángulo recto** solo está disponible para flechas.
- **Alineación** solo está disponible para textos libres. Las etiquetas en las formas
  siempre aparecen centradas en la página.
- **Formato de texto**, **negrita** y **alineación vertical** están desactivados
  mientras edites un texto. Haz clic junto al texto para
  finalizar la entrada.
- La barra no ofrece opacidad, patrones de relleno, dibujo a mano, otras fuentes ni otras
  puntas de flecha, ya que la página no puede dibujarlas
  (véase [Preguntas frecuentes](faq.md)).

## Ordenar

| Elemento de control | Atajo | Efecto |
| --- | --- | --- |
| **Capa** (menú) | – | **Al frente**, **Una capa hacia delante**, **Una capa hacia atrás**, **Al fondo**. El área de dibujo y la imagen de fondo permanecen siempre en el fondo. |
| **Alinear** (menú) | Ctrl+Mayús+tecla de flecha | **Izquierda**, **Centrado horizontalmente**, **Derecha**, **Arriba**, **Centrar verticalmente**, **Alinear abajo**. Varios elementos se alinean entre sí; un elemento individual o un grupo único se alinea con el área de dibujo. Los atajos se aplican a la izquierda, la derecha, arriba y abajo. |
| **Distribuir horizontalmente**, **Distribuir verticalmente** (en el menú Alinear) | Alt+H, Alt+V | Distancias iguales entre los elementos, a partir de tres elementos. |
| **Mismo ancho**, **Misma altura** (en el menú Alinear) | – | Todas las formas, imágenes y textos seleccionados adquieren el mismo ancho o la misma altura que el más grande. La esquina superior izquierda permanece fija. Los textos se ajustan inmediatamente al nuevo ancho y conservan su marco; **Misma altura** también aumenta la altura del texto libre. |
| **Girar 90°** | – | En el sentido de las agujas del reloj. Un elemento gira alrededor de su centro, un grupo alrededor de su centro y varios elementos juntos alrededor del centro de la selección. |
| **Duplicar** | Ctrl+D | Copia desplazada 10 px; a continuación, se selecciona la copia. Los textos copiados conservan la altura de su marco. |
| **Borrar** | Supr | Borra la selección. En la pestaña **Móvil**, oculta los elementos únicamente en dispositivos móviles. |

Se aplica lo siguiente:

- Un **grupo** seleccionado cuenta como un solo elemento: se alinea, distribuye, gira y duplica en su conjunto.
  -
- **Igual anchura** e **Igual altura** requieren al menos dos
  formas, imágenes o textos individuales. Los grupos, las líneas y las flechas permanecen tal y como
  están.
- Los elementos **bloqueados** no cuentan y no se mueven.
- Las flechas y líneas **acopladas** siguen la forma de sus elementos.
- Una opción de menú que no produce ningún efecto está bloqueada, como, por ejemplo, **Llevar al frente**
  para el elemento superior.

## Insertar

| Elemento de control | Atajo | Efecto |
| --- | --- | --- |
| **Insertar icono** (menú) | – | Abre el explorador de iconos con búsqueda y «Últimos utilizados». Un clic selecciona un icono; un doble clic o **Insertar** lo inserta. El icono se coloca en el centro del área visible con un tamaño de 48 px, en el último color de línea seleccionado (de lo contrario, antracita MAN), y queda seleccionado a continuación. |
| **Sustituir icono** (menú) | – | Aparece en lugar de **Insertar icono** cuando hay exactamente un icono seleccionado. El icono anterior aparece preseleccionado en el Explorador de iconos; al hacer doble clic o pulsar **Sustituir**, se cambia por el nuevo. El color, el centro, la altura, la rotación, el grupo y el bloqueo se mantienen; el ancho se adapta a la forma del nuevo icono. |
| **Agrupar** | Ctrl+G | Agrupa al menos dos elementos seleccionados en un grupo. Se mantiene pulsado cuando hay un grupo seleccionado. |
| **Desagrupar** | Ctrl+Mayús+G | Desagrupa el grupo seleccionado. |
| **Bloquear** | Ctrl+Mayús+L | Los elementos bloqueados ya no se pueden seleccionar, mover ni organizar. Se pulsa cuando todo lo seleccionado está bloqueado; al hacer clic se desbloquea. |
| **Desbloquear todo** | – | Solo sin selección y si hay algo bloqueado: desbloquea todos los elementos y los selecciona. |

- Al hacer clic en un elemento de un grupo, se selecciona todo el grupo. Al
  hacer doble clic, se selecciona el elemento individualmente.
- Para cambiar el color de un icono, utilice **Línea y texto** en el grupo **Estilo**.
- Los grupos y el bloqueo solo se aplican en el editor y por diseño. La página muestra los
  elementos como si no estuvieran bloqueados.

## Componentes

**Componentes** inserta plantillas de infografías ya preparadas. Cada entrada del menú
muestra una pequeña vista previa.

| Componente | Contenido |
| --- | --- |
| **Cifra clave** | Número grande con etiqueta |
| **Secuencia de pasos** | Tres pasos numerados con flechas |
| **Línea temporal** | Línea con cuatro marcadores, fecha y texto |
| **Leyenda** | Tres puntos de color con texto |
| **Cuadro explicativo** | Nota en un recuadro con flecha |
| **Mosaico de icono** | Icono con título y texto en un mosaico |
| **Comparación** | Dos columnas con título y puntos |

- El bloque se coloca en el centro del área visible de la pestaña seleccionada
  , como un grupo con los colores de MAN, y queda así seleccionado.
- Los textos son marcadores de posición como «Indicador» o «Descripción». Un
  doble clic selecciona una parte del bloque; otro doble clic sobre
  un texto permite editarlo. Los marcadores de posición se traducen junto con la página
  como cualquier otro texto.
- Los textos utilizan los formatos de texto `Infografía_Encabezado` e `Infografía_Texto`.
  Si falta alguno, el módulo lo crea (28 px en negrita o 14 px). Los formatos existentes
  permanecen sin cambios.
- En diseños estrechos, como en la pestaña **Móvil**, las partes de
  **Cadena de pasos**, **Línea de tiempo** y **Comparación** aparecen una debajo de otra.
- Para cambiar el icono del **mosaico de iconos**, haz doble clic
  para seleccionarlo individualmente y haz clic en **Sustituir icono**. El grupo se
  mantiene.

## Vista

| Botón | Atajo | Efecto |
| --- | --- | --- |
| **Reducir**, **Ampliar** | Ctrl+−, Ctrl++ | Zoom en incrementos del 10 %. |
| Indicador de porcentaje | Ctrl+0 | Muestra el nivel de zoom; un clic lo restablece al 100 %. |
| **Ajustar todo** | Mayús+1 | Muestra todos los elementos, como máximo al 100 %. |
| **Cuadrícula** | Ctrl+' | Mostrar u ocultar la cuadrícula; los elementos se alinean con ella. |
| **Alinear** | Alt+S | Los elementos se alinean con otros elementos. |

La cuadrícula y la alineación son funciones mutuamente excluyentes. La vista no modifica el
dibujo.

## Deshacer

La barra no dispone de botones propios para deshacer. **Deshacer** y
**Rehacer**, situados en la parte superior de la ventana, deshacen cada paso.

Ctrl+Z en el área de trabajo deshace los pasos de dibujo y la mayoría de los pasos de la
barra, como colores, trazo, disposición, agrupación, bloqueo y
unión. Los iconos, bloques e imágenes insertados o sustituidos, así como el **formato del texto**,
**negrita** y **alineación vertical**, solo se pueden deshacer con la opción **Deshacer** situada en la parte superior de la
ventana.
