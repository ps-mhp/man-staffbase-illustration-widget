# Paso a paso

Antes de crear o dibujar un gráfico en InDesign: lee las
[Directrices para infografías](directrices.md). Los marcos de texto necesitan un margen de seguridad para
las traducciones.

## Importar un gráfico desde InDesign

1. Exporta el gráfico en InDesign mediante **Archivo → Exportar** en el
   formato **InDesign Markup (IDML)**. Los gráficos vinculados (`.ai`,
   `.svg`, `.png`) suelen encontrarse ya en la carpeta contigua (**Archivo → Empaquetar**).
   Solo si no hay archivos `.ai`: exporta además a través de
   **Archivo → Exportar** como **HTML**; la carpeta
   `<name>-web-resources/image` contendrá entonces cada imagen vinculada en formato PNG,
   con el mismo nombre que en InDesign (por ejemplo, `eMob_Química celular_Tienda.png` para
   `eMob_Química celular_Tienda.ai`).
2. Coloque el widget **Ilustración** en la página y abra su
   configuración. La ventana **Editar ilustración** se abrirá
   automáticamente; de lo contrario, haga clic en **Editar ilustración**.
3. Haga clic en **Importar desde InDesign (.idml)**. Arrastre toda la
   carpeta que contiene el archivo IDML y los gráficos (`.ai`, `.svg`, `.png`)
   al área de trabajo o haz clic en **Seleccionar carpeta** o en **Seleccionar
   archivos**. La importación localiza los gráficos por el nombre del archivo, convierte
   automáticamente los archivos `.ai` a PNG, los sube a la biblioteca multimedia y
   los asigna. Los demás archivos de la carpeta (como los `.html` o el PDF de la
   página) se ignoran.
4. Si aparece «2 imágenes encontradas», está todo ahí. Si falta una imagen, aparecerá
   debajo: selecciónala con **Seleccionar archivo** desde el ordenador o con **De
   biblioteca multimedia**; ambas opciones también admiten archivos `.ai` y PDF y los convierten a
   formato PNG. Si un archivo `.ai` no se puede convertir, la importación seleccionará un
   archivo `.svg` o `.png` con el mismo nombre de la misma selección. Las imágenes sin archivo
   también se pueden asignar más tarde.
5. Si hay varias áreas rellenas, selecciona en **Área de dibujo** cuál
   constituye el marco del gráfico. Por defecto, se selecciona la más grande.
6. En **Tamaños de fuente para la web** (desplegar), se pueden modificar los tamaños según
   el formato de párrafo. `Infografía_Texto` viene preestablecido en 14 px y `Infografía_Encabezado`
   en 28 px; todos los demás, en su tamaño de impresión.
7. Haga clic en **Importar** en cuanto hayan finalizado todas las subidas. Si la importación sustituye a un gráfico ya existente,
   confirme con **Sustituir**.
8. Lea las indicaciones de la importación (por ejemplo, «Se ha simplificado 1 polígono como rectángulo
  »). Si es necesario, corrija el gráfico en el área de trabajo.
9. Introduzca a la derecha, en **Texto alternativo**, lo que muestra el gráfico.
10. Haga clic en **Aplicar** y guarde la página.

## Dibujar un gráfico por tu cuenta

La página
[Barra de herramientas](toolbar.md) describe todos los botones de la barra situada encima del área de trabajo.

1. Abre la ventana **Editar ilustración** como se ha indicado anteriormente y haz clic
   en **Área de dibujo vacía**.
2. A la derecha, en **Área de dibujo: escritorio**, establece el **ancho (px)** y
   la **altura (px)** y selecciona un **color de fondo** o, mediante
   **Seleccionar imagen de fondo**, una imagen de fondo.
3. **Formas:** En el grupo **Herramientas**, selecciona **Rectángulo** (R),
   **Elipse** (O), **Rombo** (D) o **Línea** (L) y arrastra la forma
   sobre el área. A continuación, volverá a estar activa la **selección**. Para crear varias
   formas seguidas, active la opción **Mantener herramienta**.
4. **Color y trazo:** Seleccione un elemento y configúrelo en el
   grupo **Estilo**: **Línea y texto**, **Relleno**, **Grosor del trazo**,
   **Tipo de trazo** y **Esquinas**. Los colores de MAN aparecen en la parte superior; cualquier otro
   color se puede elegir libremente. Si no hay nada seleccionado, la configuración se aplica al
   siguiente elemento.
5. **Texto:** Seleccione **Texto** (T), haga clic en el área y
   escriba. Para añadir texto a una forma, haga doble clic en ella.
   El **formato del texto**, el **negrita** y la alineación se configuran en **Estilo**
   .
6. **Conector:** Seleccione una forma, luego, con Mayús + clic, una segunda,
   y haga clic en **Conectar**. La flecha va de la primera a la
   segunda forma y la sigue cuando se desplaza una de las formas. En
   **Estilo**, en la sección **Conector**, seleccione **En ángulo recto**. También
   se acopla una flecha que se dibuja de una forma a otra con **Flecha** (A).
7. **Iconos:** En el grupo **Insertar**, haz clic en **Insertar icono**,
   busca un icono e insértalo haciendo doble clic o con **Insertar**
  . Para cambiar el color, utilice **Línea y texto**. Si hay un icono seleccionado,
   cámbielo mediante **Reemplazar icono**.
8. **Módulos:** En **Módulos** puede insertar plantillas ya preparadas, como
   **indicador**, **cadena de pasos** o **línea de tiempo**. Sustituya los
   textos de marcador de posición: al hacer doble clic se selecciona una parte; al hacer otro
   doble clic sobre un texto, se edita.
9. **Imágenes:** Haga clic en **Insertar imagen** y seleccione una imagen
   de la biblioteca multimedia, o arrástrela desde la biblioteca a la superficie de trabajo. La
   imagen quedará seleccionada.
10. **Organizar:** Seleccione varios elementos con Mayús+clic o con un
    marco arrastrado. En el grupo **Organizar**, alinéelos mediante
    **Alinear** o distribúyalos de manera uniforme; **Capa** coloca
    los elementos al frente o al fondo.
11. **Agrupar:** Seleccione los elementos que pertenezcan al mismo conjunto y haga clic en
    **Agrupar** (Ctrl+G). A partir de ese momento, el grupo se mueve, se alinea y gira
    como un todo. Los elementos que no deban desplazarse, como un
    marco en segundo plano, **bloquéelos**.
12. **Móvil:** Si es necesario, cree un diseño específico para móviles (véase
    más abajo).
13. Introduzca el **texto alternativo**, haga clic en **Aplicar** y
    guarde la página.

Para dar un paso atrás, utilice **Deshacer** en la parte superior de la ventana.
Ctrl+Z en el área de trabajo no deshace los iconos, bloques de construcción e imágenes insertados o sustituidos
(véase [Barra de herramientas](toolbar.md)).

## Crear un diseño propio para móvil

1. En la parte superior del área de trabajo, selecciona la pestaña **Móvil**. Si no tienes un
   diseño propio, mostrará la imagen de escritorio reducida.
2. Haga clic en **Crear versión móvil propia**. El diseño para móvil
   comienza como una copia del diseño de escritorio.
3. Reorganice los elementos para el móvil, por ejemplo, colocándolos uno debajo de otro, y
   ajuste el tamaño del área de trabajo a la derecha. La barra de herramientas
   ahora actúa sobre el diseño para móvil; los grupos y el bloqueo se aplican a cada diseño.
   Los módulos **Cadena de pasos**, **Línea de tiempo** y **Comparación** colocan
   sus partes una debajo de otra en el área estrecha.
4. Para eliminar un elemento que no debe aparecer en el móvil, bórrelo en el área
   de la pestaña **Móvil**. Permanecerá en el diseño de escritorio y aparecerá a la derecha en
   **Oculto en móvil**; desde allí puede recuperarlo con **Volver a mostrar**
  .
5. Si más adelante se añaden elementos en el diseño de escritorio, la sección
   **Oculto en móvil** le preguntará si desea que se incluyan en el diseño para móvil;
   confirme con **Aplicar**.
6. A la derecha, en **Diseño para móvil a partir de (px)**, establezca a partir de qué
   ancho del widget se aplica el diseño para móvil (por defecto, 600 px).

## Modificar posteriormente

1. Abre la configuración del widget; la ventana muestra el
   gráfico guardado.
2. Modifique los textos haciendo doble clic en el área correspondiente. El texto modificado
   se aplica a todos los diseños.
3. Las acciones de desplazar y cambiar el tamaño solo surten efecto en la pestaña seleccionada.
4. El encabezado de la ventana indica qué se ha modificado (por ejemplo, «2 elementos
   modificados»). **Aplicar** guarda los cambios; **Cancelar** los descarta.

## Si algo no funciona

1. Comprueba las indicaciones que aparecen en la sección «Importación» y en el encabezado de la ventana, como, por ejemplo,
   «1 imagen sin archivo». Estas imágenes se asignan a la derecha, en **Imágenes sin
   archivo**, mediante **Seleccionar archivo**.
2. Si no se puede leer el archivo IDML, vuelva a exportarlo en InDesign
   como IDML; un archivo `.indd` no funciona.
3. Si el editor no se carga, haz clic en **Reintentar** en la ventana.
   Si esto no funciona, cierra la ventana y vuelve a abrir la
   configuración.
</name>