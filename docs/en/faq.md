# FAQ

**Question:** The import process displays the message “The file is not an IDML package (ZIP cannot be read).”

Answer: The selected file is not an IDML file; it is often an `.indd` file. Open
the graphic in InDesign and export it via **File →
Export** in the **InDesign Markup (IDML)** format.

**Question:** An image shows the message “Export as PNG/SVG in Illustrator or save with PDF compatibility”.

Answer: The import process converts `.ai` files to PNG in the browser. This only works
if the file is saved with PDF compatibility (in Illustrator,
**File → Save As**, select the **Create PDF-Compatible File** option; which
is the default). Resave the file this way, or export it as
SVG or PNG and select that file using **Select File**.

**Question:** Can I select an `.ai` file from the Media Library?

Answer: Yes. Under “All Formats,” the Library bar displays all media.
With **From Library**, **Insert Image**, and **Images Without File**, you can
select images as well as `.ai` and PDF files, or drag them onto the list.
A selected `.ai` file is loaded from the media library, converted to PNG (“being
converted…”), uploaded as a new image, and inserted; the `.ai` file itself
remains unchanged. Other files (such as `.docx` or videos) are highlighted in pale color
(“Cannot be used here”) and are rejected with a message
.

**Question:** Which file does the import use if an image exists in multiple formats?

Answer: The sharpest one: first the file with the exact same name as in InDesign
(such as the `.ai` file itself), then an `.svg`, then a raster image (`.png`,
`.jpg`, `.webp`), and finally a `.pdf`. If the best one cannot be converted,
the import uses the next one. The PNG is generated to be twice as wide as the
frame in InDesign, up to a maximum of 4096 px.

**Question:** I only have the IDML and the HTML export; I don’t have any `.ai` files.

Answer: That’s enough; the HTML export is there for this very purpose. In the `<name>-web-resources/image`
</name>folder <name>of the HTML export,
each linked image is stored as a PNG with the same name. Drag the
folder, along with the IDML file, into the import.

**Question:** Why isn’t the HTML export sufficient?

Answer: The HTML export contains the images, but not where or how they are rotated
or how the text is positioned on the artboard. This information is only contained in the
IDML file. Therefore, it remains the source; the HTML export only provides the
images.

**Question:** The Import window shows “Unassigned: file.png.”

Answer: The filename does not match any image in InDesign; the file was
not uploaded. Rename it to match the image in InDesign (the extension is
doesn’t matter) or select it next to the corresponding image using **Select File**.

**Question:** The window header says “1 image without file.”

Answer: An image does not yet have a file from the library and remains
blank on the page. Select the file on the right under **Images Without Files** using
**Select File**. You can still apply the changes.

**Question:** Above the panel, it says “Inserted images without a Library file have been removed.”

Answer: Images from the clipboard or the desktop do not end up in
the media library and may not appear on the page. Upload the
image to the media library and insert it using **Insert Image**.

**Question:** The font looks different in the editor than it does on the page.

Answer: The editor displays text in Helvetica, while the page uses MAN Europe
Condensed. As a result, line breaks may occur in different places. Check
the result in the **Desktop** or **Mobile** view at the top of the window.

**Question:** After translation, the text is smaller or extends beyond its frame.

Answer: The translation is longer than the frame. The widget then reduces
the font size to 75%; any text that still extends beyond the frame remains visible
instead of being cut off. Enlarge the text frame in InDesign
or in the editor and leave some padding (see [Guidelines for
Infographics](guidelines.md)).

**Question:** I deleted an element on mobile, but it’s still there on desktop.

Answer: This is by design. Deleted on mobile means “hidden on mobile.”
Under **Hidden on mobile** on the right, you can bring it back with
**Show again**. If you delete it in the **Desktop** tab,
it disappears everywhere.

**Question:** After editing, a word is no longer bold or colored.

Answer: A line that you edit on the canvas inherits the formatting, color,
and boldness of its first word; changes made in the middle of the line are
lost in the process. Unchanged lines retain their formatting. Therefore, edit
lines with mixed formatting in InDesign whenever possible and
re-import them.

**Question:** On a cell phone, “Show Infographic” appears instead of the graphic.

Answer: The graphic would be too small to read, and the link is set under **If the graphic becomes too
narrow**. Create a separate mobile layout
or switch to **Scale**.

**Question:** Why are opacity, hand-drawn styles, or other fonts missing?

Answer: The page only renders what the graphic can save. The following are not
supported: opacity, fill patterns, the hand-drawn style, other
fonts, links, cropping images, rounded corners on lines, diamonds, and
images, curved arrows, and dashed shapes. The
[toolbar](toolbar.md) therefore does not offer them. If you access them
some other way, such as via the context menu, the editor will
immediately reset them. Every arrowhead becomes a filled triangle, and dotted
lines become dashed. You can still freely choose colors, line weight,
dashed lines and arrows, rounded corners on rectangles, right-angled
arrows, groups, and lock status.

**Question:** An element cannot be clicked.

Answer: It is locked. Click on an empty area of the canvas
so that nothing is selected, and then click **Unlock All** in the **Insert**
group. The unlocked elements will then be selected; lock whatever
you want to remain locked again using **Lock**. The artboard and
background image always remain locked.

**Question:** How do I replace an icon?

Answer: Select the icon and click **Replace Icon** in the **Insert** group.
Select a different icon and click
**Replace**. Color, position, height, group, and lock settings remain unchanged. If the icon is located in
a group, such as the **Icon Tile**, first select it individually by
double-clicking.

**Question:** I can’t enable the arrowhead on my line.

Answer: Arrowheads are only available for arrows. Delete the line and
redraw it using **Arrow** (A), or connect two shapes using
**Connect**.

**Question:** The text alignment is missing when labeling a shape.

Answer: Text inside shapes is always centered on the page.
Alignment is only available for free text. If you need text aligned to the left or
top inside a shape, place a free text box over it and
group them together.

**Question:** “Connect” or “Same Width” is disabled.

Answer: **Connect** requires exactly two selected shapes (rectangle,
ellipse, diamond, free text, image, or icon); lines, arrows, and locked
elements do not count. **Same Width** and **Same Height** require at least
two individual shapes, images, or text elements; groups, lines, and arrows do
not count.

**Question:** Ctrl+Z does not undo an inserted icon or building block.

Answer: The editor inserts icons, building blocks, and images directly into the graphic itself,
not as drawing steps of the area; it also replaces icons in this way. This also applies to **text format**,
**Bold**, and **Vertical Alignment**. Undo such steps using
**Undo** at the top of the window.

**Question:** A text frame from InDesign appears shorter on the canvas than on the page.

Answer: When opened, the area displays free-form text only as high as
its lines. The height of its frame remains saved, however, and the
page aligns the text within it (**Vertical Alignment**). The frame
is preserved even when moved, rotated, duplicated, or set to **Same Width**
; the text simply wraps anew. **Same Height** makes the text
as tall as the tallest selected element.

**Question:** The toolbar is locked in the “Mobile” tab.

Answer: There is no separate mobile layout yet; the tab displays the
desktop layout scaled down. Click **Create Custom Mobile Version
**.
</name>