# Step by Step

Before you create or draw a graphic in InDesign: Read the
[Guidelines for Infographics](guidelines.md). Text frames need space for
translations.

## Importing a Graphic from InDesign

1. Export the graphic from InDesign via **File → Export** in the
   **InDesign Markup (IDML)** format. The linked graphics (`.ai`,
   `.svg`, `.png`) are usually already in the adjacent folder (**File → Pack**).
   Only if no `.ai` files are available: Additionally export via
   **File → Export** as **HTML**; the folder
   `<name>-web-resources/image` will then contain each linked image as a PNG,
   named as in InDesign (for example, `eMob_Cell_Chemistry_Store.png` corresponding to
   `eMob_Cell_Chemistry_Store.ai`).
2. Place the **Illustration** widget on the page and open its
   settings. The **Edit Illustration** window opens automatically;
   otherwise, click **Edit Illustration**.
3. Click **Import from InDesign (.idml)**. Drag the
   entire folder containing the IDML file and the graphics (`.ai`, `.svg`, `.png`)
   into the drop zone, or click **Select Folder** or **Select Files**.
   The import process identifies the graphics by their filenames, automatically
   converts `.ai` files to PNG, uploads them to the media library, and
   assigns them. Other files in the folder (such as `.html` or the PDF of the
   page) are ignored.
4. If it says “2 images found,” everything is there. If an image is missing, it will appear
   below: select it from your computer using **Select File** or from the **
   Media Library**—both options also accept `.ai` and PDF files and convert them to
   PNG. If an `.ai` file cannot be converted, the import will use an
   `.svg` or `.png` file with the same name from the same selection. You can also assign images without files
   later.
5. If there are multiple filled areas, select the one under **Drawing Area** that
   forms the frame of the graphic. The largest one is selected by default.
6. Under **Font Sizes for the Web** (expand), you can change the sizes for each
   paragraph format. `Infographic_Text` is preset to 14 px and `Infographic_Head`
   to 28 px; all others are set to their print sizes.
7. Click **Import** once all uploads are complete. If the import replaces an existing
   graphic, confirm by clicking **Replace**.
8. Read the import notes (such as “1 polygon was simplified to a rectangle
  .”) and correct the graphic on the canvas if necessary.
9. Under **Alternative Text** on the right, enter a description of what the graphic shows.
10. Click **Apply** and save the page.

## Drawing an Image Yourself

All the buttons on the toolbar above the canvas are described on the
[Toolbar](toolbar.md) page.

1. Open the **Edit Illustration** window as described above and click
   **Blank Canvas**.
2. On the right, under **Desktop Drawing Area**, set the **Width (px)** and
   **Height (px)**, and select a **Background Color** or, via
   **Select Background Image**, choose a background image.
3. **Shapes:** In the **Tools** group, select **Rectangle** (R),
   **Ellipse** (O), **Diamond** (D), or **Line** (L), and drag the shape
   onto the area. Afterward, the **Selection** tool is active again. To create multiple
   shapes in succession, turn on **Keep Tool**.
4. **Color and Stroke:** Select an element and configure it in the
   **Style** group: **Line and Text**, **Fill**, **Line Weight**,
   **Line Style**, and **Corners**. The MAN colors are listed at the top; any other
   color can be freely selected. If nothing is selected, the setting applies to the
   next element.
5. **Text:** Select **Text** (T), click on the area, and
   type. To add text to a shape, double-click the shape.
   Set **text format**, **bold**, and alignment under **Style**
   .
6. **Connector:** Select a shape, then use Shift+click to select a second one,
   and click **Connect**. The arrow leads from the first to the
   second shape and follows when you move either shape. Under
   **Style**, set it to **Right-Angled** under **Connector**. An
   arrow that you draw from shape to shape using **Arrow** (A) will also snap into place.
7. **Icons:** In the **Insert** group, click **Insert Icon**,
   find an icon, and insert it by double-clicking or clicking **Insert**
  . You can change the color via **Line and Text**. If an icon is selected,
   replace it using **Replace Icon**.
8. **Building Blocks:** Under **Building Blocks**, you can insert ready-made templates, such as
   **Key Metric**, **Step Sequence**, or **Timeline**. Replace the
   placeholder text: Double-clicking selects a section; double-clicking
   on text again edits it.
9. **Images:** Click **Insert Image** and select an image from
   the media library, or drag it from the media library onto the workspace. The
   image is then selected.
10. **Arrange:** Select multiple elements using Shift+click or a
    drawn selection frame. In the **Arrange** group, align them using
    **Align** or distribute them evenly; **Order** moves
    elements to the front or back.
11. **Group:** Select related elements and click
    **Group** (Ctrl+G). The group will then move, align, and rotate
    as a single unit. **Lock** elements that should not move, such as a
    frame in the background.
12. **Mobile:** If necessary, create a separate mobile layout (see
    below).
13. Enter the **alternative text**, click **Apply**, and
    save the page.

Use **Undo** at the top of the window to go back one step.
Ctrl+Z on the workspace does not undo inserted or replaced icons, building blocks, and images
(see [Toolbar](toolbar.md)).

## Create a Custom Mobile Layout

1. Click the **Mobile** tab above the workspace. Without a custom
   layout, it displays a scaled-down version of the desktop graphic.
2. Click **Create Custom Mobile Version**. The mobile layout
   starts as a copy of the desktop layout.
3. Rearrange the elements for the mobile device—for example, one below the other—and
   adjust the size of the canvas on the right. The toolbar
   now applies to the mobile layout; groups and locks apply to each layout individually.
   The **Step Chain**, **Timeline**, and **Comparison** building blocks
   arrange their parts one below the other in the narrow area.
4. To remove an element from the mobile layout, delete it from the area
   on the **Mobile** tab. It remains in the desktop layout and appears on the right under
   **Hidden on Mobile**; you can restore it there using **Show Again**
  .
5. If elements are added to the desktop layout later, the
   **Hidden on Mobile** section will ask whether they should be included in the mobile layout;
   confirm by clicking **Apply**.
6. Under **Mobile Layout from (px)** on the right, specify the
   width of the widget the mobile layout applies (default 600 px).

## Making Changes Later

1. Open the widget’s settings; the window displays the
   saved image.
2. Edit text by double-clicking on the area. Any text changes
   apply to all layouts.
3. Moving and resizing only affect the selected tab.
4. The window header indicates what has changed (e.g., “2 elements
   changed”). **Apply** saves the changes; **Cancel** discards them.

## If something isn’t working

1. Check the notes in the import dialog and in the window header, such as
   “1 image without a file.” Assign such images on the right under **Images without
   File** using **Select File**.
2. If the IDML file cannot be read, export it again in InDesign
   as an IDML; an `.indd` file will not work.
3. If the editor doesn’t load, click **Try Again** in the window.
   If that doesn’t help, close the window and open the
   settings again.
</name>