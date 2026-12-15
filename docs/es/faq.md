# Preguntas frecuentes

**Pregunta:** Al importar, aparece el mensaje «El archivo no es un paquete IDML (ZIP ilegible)».

Respuesta: El archivo seleccionado no es un archivo IDML, sino que suele ser un `.indd`. Abre
el archivo gráfico en InDesign y expórtelo a través de **Archivo →
Exportar** en formato **InDesign Markup (IDML)**.

**Pregunta:** En una imagen aparece el mensaje «Exportar a Illustrator como PNG/SVG o guardar con compatibilidad con PDF».

Respuesta: La importación convierte los archivos `.ai` en PNG en el navegador. Esto solo es posible
si el archivo se guarda con compatibilidad con PDF (en Illustrator,
**Archivo → Guardar como**, opción **Crear archivo compatible con PDF**; esto
es la configuración predeterminada). Vuelva a guardar el archivo de esta forma o expórtelo como
SVG o PNG y seleccione dicho archivo con **Seleccionar archivo**.

**Pregunta:** ¿Puedo seleccionar un archivo `.ai` de la biblioteca?

Respuesta: Sí. En «Todos los formatos», la barra de la biblioteca muestra todos los archivos multimedia.
En **Desde la biblioteca**, **Insertar imagen** e **Imágenes sin archivo** se pueden
seleccionar imágenes, así como archivos `.ai` y PDF, o arrastrarlos a la lista.
Un archivo `.ai` seleccionado se carga desde la biblioteca multimedia, se convierte a PNG («se está
convirtiendo…»), se sube como nueva imagen y se inserta; el propio archivo `.ai`
permanece sin cambios. Otros archivos (como `.docx` o vídeos) aparecen resaltados en color pálido
(«No se puede utilizar aquí») y se rechazan con un mensaje
.

**Pregunta:** ¿Qué archivo elige la importación si hay varias versiones de una misma imagen?

Respuesta: El de mayor calidad: primero el archivo con exactamente el mismo nombre que en InDesign
(por ejemplo, el propio `.ai`), luego un `.svg`, después una imagen de píxeles (`.png`,
`.jpg`, `.webp`) y, por último, un `.pdf`. Si el mejor no se puede convertir,
la importación selecciona el siguiente. El PNG se genera con el doble de ancho que el
marco en InDesign, con un máximo de 4096 píxeles.

**Pregunta:** Solo tengo el IDML y la exportación a HTML, no tengo archivos `.ai`.

Respuesta: Es suficiente; la exportación a HTML sirve precisamente para eso. En la carpeta `<name>-web-resources/image` de la exportación HTML
se encuentra cada imagen vinculada como un PNG con el mismo nombre. Arrastre la
carpeta junto con el archivo IDML a la importación.

**Pregunta:** ¿Por qué no basta con la exportación HTML?

Respuesta: La exportación a HTML contiene las imágenes, pero no indica dónde ni cómo están giradas
ni cómo se sitúan los textos en la superficie. Estos datos solo figuran en el
archivo IDML. Por lo tanto, este sigue siendo la fuente; la exportación a HTML solo proporciona las
imágenes.

**Pregunta:** En la importación aparece «Sin asignar: archivo.png».

Respuesta: El nombre del archivo no coincide con ninguna imagen de InDesign; el archivo
no se ha subido. Nómbralo igual que la imagen en InDesign (la extensión es
da igual) o selecciónela junto a la imagen correspondiente con **Seleccionar archivo**.

**Pregunta:** En la parte superior de la ventana aparece «1 imagen sin archivo».

Respuesta: Una imagen aún no tiene ningún archivo de la biblioteca y permanece
vacía en la página. Seleccione el archivo a la derecha, en **Imágenes sin archivo**, con
**Seleccionar archivo**. Aún así, puede aplicar los cambios.

**Pregunta:** Encima del área aparece el mensaje «Se han eliminado las imágenes insertadas sin archivo de la biblioteca».

Respuesta: Las imágenes del portapapeles o del escritorio no se guardan en
la biblioteca multimedia y es posible que no aparezcan en la página. Carga la
imagen en la biblioteca multimedia e insértala mediante **Insertar imagen**.

**Pregunta:** En el editor, la fuente tiene un aspecto diferente al de la página.

Respuesta: El editor muestra el texto en Helvetica, mientras que la página lo muestra en MAN Europe
Condensed. Por eso, los saltos de línea pueden producirse en lugares diferentes. Comprueba
el resultado en la vista **Ordenador** o **Móvil**, situada en la parte superior de la ventana.

**Pregunta:** Tras la traducción, el texto aparece más pequeño o sobresale del marco.

Respuesta: La traducción es más larga que el marco. El widget reduce
entonces el tamaño de la fuente hasta el 75 %; lo que sobresalga a partir de ahí seguirá siendo visible,
en lugar de quedar cortado. Amplíe el marco de texto en InDesign
o en el editor y deje un margen de seguridad (véase [Plantillas para
infografías](plantillas.md)).

**Pregunta:** He eliminado un elemento en la vista «Móvil», pero en la vista «Escritorio» sigue ahí.

Respuesta: Es a propósito. «Eliminado en móvil» significa «oculto en móvil».
A la derecha, en **Oculto en móvil**, puede recuperarlo con
**Volver a mostrar**. Si lo elimina en la pestaña **Ordenador**,
desaparecerá en todas partes.

**Pregunta:** Tras editar, una palabra ya no aparece en negrita ni en color.

Respuesta: Una línea que modifiques en el área de trabajo adopta el formato, el color
y la negrita de su primera palabra; los cambios en medio de la línea se
pierden. Las líneas que no se han modificado conservan sus formato. Por lo tanto, modifique
las líneas con formato mixto, a ser posible, en InDesign e
importe el archivo de nuevo.

**Pregunta:** En el móvil, en lugar de la imagen, aparece «Mostrar infografía».

Respuesta: El gráfico sería demasiado pequeño para leerlo, y en **«Si el gráfico se vuelve demasiado
estrecho»** se ha configurado el enlace. Crea un diseño propio para móviles
o cambia a **«Escalar»**.

**Pregunta:** ¿Por qué faltan la opacidad, el estilo de dibujo a mano u otras fuentes?

Respuesta: La página solo muestra lo que la imagen puede guardar. No
se admiten la opacidad, los patrones de relleno, el estilo de dibujo a mano, otras
fuentes, enlaces, recorte de imágenes, esquinas redondeadas en líneas, rombos e
imágenes, flechas curvas ni formas discontinuas. Por eso, la
[barra de herramientas](toolbar.md) no las ofrece. Si se accede a
ellas por otros medios, como a través del menú contextual, el editor las
restablece inmediatamente. Cada punta de flecha se convierte en un triángulo relleno, y las líneas punteadas
se transforman en líneas discontinuas. Se pueden seguir seleccionando libremente los colores, el grosor del trazo,
las líneas discontinuas y las flechas, las esquinas redondeadas en los rectángulos, las flechas en ángulo recto,
los grupos y el bloqueo.

**Pregunta:** No se puede hacer clic en un elemento.

Respuesta: Está bloqueado. Haga clic en un punto vacío del área de trabajo,
para que no haya nada seleccionado, y luego, en el grupo **Insertar**, haga clic en **Desbloquear todo**. Los elementos desbloqueados quedarán seleccionados; vuelve a bloquear lo que
deba permanecer bloqueado con **Bloquear**. El área de dibujo y la
imagen de fondo permanecen siempre bloqueadas.

**Pregunta:** ¿Cómo cambio un icono?

Respuesta: Selecciona el icono y, en el grupo **Insertar**, haz clic en
**Reemplazar icono**. Selecciona otro icono y haz clic en
**Reemplazar**. El color, la posición, la altura, el grupo y el bloqueo se mantienen. Si el icono se encuentra en
un grupo, por ejemplo, en el **mosaico de iconos**, selecciónelo primero
haciendo doble clic sobre él.

**Pregunta:** No puedo activar la punta de flecha en mi línea.

Respuesta: Las puntas de flecha solo están disponibles en las flechas. Borra la línea y
dibuja una nueva con **Flecha** (A), o une dos formas con
**Unir**.

**Pregunta:** Al añadir texto a una forma, falta la alineación.

Respuesta: Las etiquetas dentro de las formas siempre se centran en la página. La
alineación solo está disponible para el texto libre. Si necesitas un texto alineado a la izquierda o
en la parte superior dentro de una forma, coloca un texto libre encima y
agrupa ambos elementos.

**Pregunta:** Las opciones «Unir» o «Mismo ancho» están desactivadas.

Respuesta: **Unir** requiere exactamente dos formas seleccionadas (rectángulo,
elipse, rombo, texto libre, imagen o icono); las líneas, las flechas y los elementos desactivados
no cuentan. **Mismo ancho** y **Misma altura** requieren al menos
dos formas, imágenes o textos individuales; los grupos, las líneas y las flechas
no cuentan.

**Pregunta:** Ctrl+Z no deshaz un icono o un bloque insertado.

Respuesta: El editor inserta los iconos, bloques e imágenes en el propio gráfico,
no como un elemento de dibujo del área; del mismo modo, sustituye los iconos. Esto también se aplica al **formato de texto**,
**negrita** y **alineación vertical**. Deshaga dichos pasos con
**Deshacer** en la parte superior de la ventana.

**Pregunta:** Un marco de texto de InDesign parece más bajo en el área que en la página.

Respuesta: Al abrirlo, el área muestra un texto libre solo con la altura de
sus líneas. No obstante, la altura de su marco permanece guardada, y la
página alinea el texto en su interior (**Alineación vertical**). El marco
se mantiene incluso al moverlo, girarlo, duplicarlo y al seleccionar **Mismo ancho**;
en ese caso, el texto solo se reajusta. **Misma altura** hace que el texto
tenga la misma altura que el elemento más alto seleccionado.

**Pregunta:** En la pestaña «Móvil», la barra de herramientas está bloqueada.

Respuesta: Todavía no hay un diseño específico para móvil; la pestaña muestra el
diseño de escritorio reducido. Haga clic en **Crear versión móvil propia
**.
</name>