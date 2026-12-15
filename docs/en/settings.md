# Settings

The widget's configuration dialog contains only one button: **Edit
Illustration**. It opens the full-screen **Edit Illustration** window, where
all settings are managed. The window also opens automatically when you open the
settings. **Apply** saves everything together in the
`illustration` field.

## Window Layout

| Section | Content |
| --- | --- |
| Header | Widget name, status (“1 element changed · 1 image without file”), Undo/Redo, **Editor · Desktop · Tablet · Mobile** toggle for the preview, Help, **Cancel**, and **Apply**. |
| Center | The **Desktop** and **Mobile** tabs, next to them **Import from InDesign (.idml)**; below that, the toolbar (see [Toolbar](toolbar.md)) and the canvas. |
| Right | **Settings** for the selected layout and the entire graphic. |

**Undo** and **Redo** in the header undo entire editing steps,
including changed settings; Ctrl+Z on the canvas only
undoes drawing steps. Inserted or replaced icons, blocks, and images, as well as
**text format**, **bold**, and **vertical alignment** from the toolbar
can only be undone using **Undo** in the header. Labels in shapes are assigned a fixed identifier with every
update to the canvas; older Ctrl+Z steps for
these labels no longer take effect afterward.

## Settings on the Right

| Setting | Section | Description |
| --- | --- | --- |
| Width (px), Height (px) | Desktop / Mobile Artboard | Size of the artboard for the selected layout. The graphic is always scaled to the available width on the page; the numbers determine the aspect ratio and how large the text appears in relation to the page. New canvases are 1000 × 600 px. |
| Background Color | Canvas | Color behind all elements, per layout. **None** makes the canvas transparent. |
| Background Image | Artboard | An image from the media library that fills the artboard, per layout. Selected via **Select Background Image** (then **Change Background Image**), removed via **Remove Background Image**. |
| Hidden on Mobile | only in the Mobile tab | Elements that appear only on the desktop, each with **Show Again**. If necessary, confirm the prompt “Apply 2 new elements from desktop?” with **Apply**. |
| Images without a file | Appears as needed | Images that do not yet have a file from the media library—for example, after an import—each with **Select File**. They remain blank on the page. |
| Text Formats | Text Formats | The font size in px for each paragraph format (field “‹Format›: Font Size (px)”), for all text in this format. |
| If the graphic becomes too narrow | Display | `Scale` (default): the graphic is further reduced in size. `Link “Show infographic”`: instead of the graphic, a tile appears that opens it in full screen. |
| Mobile layout at (px) | Display | The minimum widget width at which the mobile layout applies. Default is 600. Has no effect without a mobile layout. |
| Alternative text | Display | Describes the graphic for screen readers. The text within the graphic also remains readable as plain text. |

## What Is Translated

The automatic translation covers all text in the graphic, the
alternative text, and the image descriptions. Position, size, and colors
remain unchanged; if a translated text is longer, it wraps
to fit. If it no longer fits, the page reduces the font size to 75%;
any text that still extends beyond that remains visible (see [Guidelines for
Infographics](vorgaben.md)).
