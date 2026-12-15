# Ajustes

En el cuadro de diálogo de configuración del widget solo hay un botón: **Editar
ilustración**. Este abre la ventana a pantalla completa **Editar ilustración**, en
la que se gestionan todos los ajustes. La ventana también se abre automáticamente al acceder a la
configuración. **Aplicar** guarda todos los cambios en el
campo `illustration`.

## Estructura de la ventana

| Área | Contenido |
| --- | --- |
| Encabezado | Nombre del widget, estado («1 elemento modificado · 1 imagen sin archivo»), Deshacer/Rehacer, botón de cambio **Editor · Ordenador · Tableta · Móvil** para la vista previa, Ayuda, **Cancelar** y **Aplicar**. |
| Centro | Las pestañas **Ordenador** y **Móvil**, junto a ellas **Importar desde InDesign (.idml)**; debajo, la barra de herramientas (véase [Barra de herramientas](toolbar.md)) y el área de trabajo. |
| Derecha | **Configuración** del diseño seleccionado y de todo el gráfico. |

**Deshacer** y **Rehacer** en la cabecera deshacen todos los pasos de edición,
incluidos los ajustes modificados; Ctrl+Z en el área de trabajo solo
deshace los pasos de dibujo. Los iconos, bloques e imágenes insertados o sustituidos, así como
el **formato de texto**, la **negrita** y la **alineación vertical** de la barra de herramientas
solo se deshacen con **Deshacer** en la barra superior. Las etiquetas de las formas reciben un identificador fijo con cada
actualización del área de trabajo; los pasos anteriores de Ctrl+Z para
estas etiquetas dejan de tener efecto a partir de ese momento.

## Ajustes a la derecha

| Ajuste | Sección | Descripción |
| --- | --- | --- |
| Ancho (px), Alto (px) | Área de dibujo: ordenador / móvil | Tamaño del área del diseño seleccionado. El gráfico siempre se escala en la página al ancho disponible; las cifras determinan la relación de aspecto y el tamaño relativo de la tipografía. Las nuevas áreas tienen un tamaño de 1000 × 600 px. |
| Color de fondo | Área de dibujo | Color detrás de todos los elementos, según el diseño. **Ninguno** deja el área transparente. |
| Imagen de fondo | Área de diseño | Una imagen de la biblioteca multimedia que ocupa toda el área, según el diseño. Se selecciona mediante **Seleccionar imagen de fondo** (y después **Cambiar imagen de fondo**), y se elimina mediante **Eliminar imagen de fondo**. |
| Ocultar en móvil | solo en la pestaña Móvil | Elementos que solo aparecen en el escritorio, cada uno con **Volver a mostrar**. Para ello, si es necesario, responde a la pregunta «¿Aplicar 2 nuevos elementos del escritorio?» con **Aplicar**. |
| Imágenes sin archivo | Aparecen si es necesario | Imágenes que aún no tienen ningún archivo de la biblioteca multimedia, por ejemplo, tras una importación; para cada una, selecciona **Seleccionar archivo**. Se mantendrán vacías en la página. |
| Formatos de texto | Formatos de texto | El tamaño de fuente en px para cada formato de párrafo (campo «‹Formato›: Tamaño de fuente (px)»), para todos los textos de este formato. |
| Si la infografía queda demasiado estrecha | Presentación | `Escalar` (por defecto): la infografía se reduce aún más. `Enlace «Mostrar infografía»`: en lugar de la infografía aparece un mosaico que la abre a pantalla completa. |
| Diseño móvil a partir de (px) | Presentación | A partir de qué anchura del widget se aplica el diseño móvil. Valor predeterminado: 600. Sin diseño móvil, no tiene efecto. |
| Texto alternativo | Presentación | Describe el gráfico para los lectores de pantalla. Los textos del gráfico siguen siendo legibles como texto. |

## Qué se traduce

La traducción automática abarca todos los textos del gráfico, el
texto alternativo y las descripciones de las imágenes. La posición, el tamaño y los colores
se mantienen tal cual; un texto traducido más largo se ajusta en su formato
. Si ya no cabe, la página reduce el tamaño de la fuente hasta el 75 %;
lo que sobresalga seguirá siendo visible (véase [Directrices para
infografías](directrices.md)).
