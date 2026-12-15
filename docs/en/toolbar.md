# Toolbar

The toolbar is located above the canvas, below the
**Desktop** and **Mobile** tabs. It is divided into groups: **Tools**,
**Style**, **Arrange**, **Insert**, **Building Blocks**, and on the right,
**View**. A button that is not currently selectable appears dimmed and disabled.
In the **Mobile** tab, if you don’t have a custom mobile layout, the entire toolbar is disabled.

The tooltips list the keyboard shortcuts; the shortcuts work on the canvas. On
a Mac, press ⌘ instead of Ctrl and ⌥ instead of Alt.

## Tools

| Button | Shortcut | Effect |
| --- | --- | --- |
| **Select** | V | Select and move elements. Select multiple items using Shift+Click or by dragging a selection frame. |
| **Hand** | H | Move the view without selecting anything. |
| **Rectangle**, **Ellipse**, **Diamond** | R, O, D | Draw a shape on the canvas. |
| **Line**, **Arrow** | L, A | Draw a line or arrow. If an arrow starts or ends on a shape, it snaps to it. |
| **Connect** | – | Connects two selected shapes with a docked arrow, from the first selected shape to the second. The arrow is then selected. |
| **Text** | T | Click on the canvas and type. |
| **Insert Image** | – | Place an image from the media library in the center of the area. The image is then selected. |
| **Keep Tool** | Q | The tool remains active after drawing; otherwise, the toolbar reverts to **Selection**. |

The active tool is highlighted, even if you selected it using a shortcut
key.

**Connect** is only active when exactly two shapes are selected:
rectangles, ellipses, diamonds, free text, images, or icons. Lines, arrows,
and locked elements do not count. Select the first shape by clicking and
the second by Shift+clicking. When a selection frame is displayed, the arrow
points from the bottom shape to the top one. A docked arrow follows when you
move one of the shapes.

## Style

The group displays only the options that match the selection. Without a selection, it shows the options that
match the selected drawing tool and sets the next element accordingly.
If the selected elements have different values, no button is pressed
(“mixed”); a click then applies to all matching elements.

| Control | Applies to | Note |
| --- | --- | --- |
| **Line and Text** (Color) | All elements | Color of lines and text. An icon takes on this color. MAN colors are listed at the top; any other color can be freely selected. |
| **Fill** (Color) | Rectangle, Ellipse, Diamond | Color of a shape’s fill. |
| **Line Weight**: Thin, Medium, Thick | Shapes with lines, lines, arrows | Intermediate values, such as those from InDesign, indicate that the next button is selected. A click sets the button’s value. |
| **Line Style**: Solid, Dashed | Lines, Arrows | |
| **Corners**: Square, Rounded | Rectangles | |
| **Arrowhead at Start**, **Arrowhead at End** | Arrows | The arrowhead is always a filled triangle. |
| **Connector**: Straight, Right-Angled | Arrows | A right-angled connector creates arrows at right angles. Docked ends move to the center of the next side of their shape. |
| **Text Format** | Free text, labels in shapes | The list shows the graphic’s text formats along with their sizes, such as “Infographic_Text (14 px).” The font then follows the format. |
| **Bold** | Free text, labels in shapes | Disabled if the text format is already bold. |
| **Horizontal alignment**: Left-aligned, Centered, Right-aligned | Free text | |
| **Vertical alignment**: Top, Center, Bottom | free text | |

Limitations:

- **Arrowheads** are only available for arrows, not for lines. To create a line
  with an arrowhead, draw an arrow.
- **Perpendicular** applies only to arrows.
- **Alignment** applies only to free text. Labels inside shapes
  are always centered on the page.
- **Text Format**, **Bold**, and **Vertical Alignment** are disabled
  while you are editing text. Click outside the text to
  finish typing.
- The toolbar does not offer opacity, fill patterns, freehand drawing, other fonts, or other
  arrowheads because the page cannot draw them
  (see [FAQ](faq.md)).

## Arranging

| Control | Shortcut | Effect |
| --- | --- | --- |
| **Layer** (menu) | – | **Bring to Front**, **Move Forward One Layer**, **Move Backward One Layer**, **Send to Back**. The artboard and background image always remain at the very back. |
| **Align** (Menu) | Ctrl+Shift+Arrow Key | **Left**, **Horizontally Centered**, **Right**, **Top**, **Vertically Center**, **Align Bottom**. Multiple elements align with each other; a single element or group aligns with the artboard. The shortcuts apply to left, right, top, and bottom. |
| **Horizontal Distribute**, **Vertical Distribute** (in the Align menu) | Alt+H, Alt+V | Equal spacing between elements, for three or more elements. |
| **Same Width**, **Same Height** (in the Align menu) | – | All selected shapes, images, and text are adjusted to the width or height of the largest item. The top-left corner remains fixed. Text wraps immediately to fit the new width and retains its frame; **Equal Height** also makes free-form text taller. |
| **Rotate 90°** | – | Clockwise. An element rotates around its center, a group around its center, and multiple elements together around the center of the selection. |
| **Duplicate** | Ctrl+D | Creates a copy offset by 10 px; the copy is then selected. Copied text retains the height of its frame. |
| **Delete** | Del | Deletes the selection. In the **Mobile** tab, this hides the elements only on mobile devices. |

The following applies:

- A selected **group** counts as a single element: It is aligned,
  spaced, rotated, and duplicated as a whole.
- **Same Width** and **Same Height** require at least two individual
  shapes, images, or text elements. Groups, lines, and arrows remain as they
  are.
- **Locked** elements do not count and do not move.
- **Docked** arrows and lines follow their shapes.
- A menu item that has no effect is locked, such as **Bring to Front**
  for the topmost element.

## Insert

| Control | Shortcut | Effect |
| --- | --- | --- |
| **Insert Icon** (Menu) | – | Opens the Icon Explorer with search and “Recently Used.” A single click selects an icon; a double-click or **Insert** inserts it. The icon is placed in the center of the visible area at a size of 48 px, in the last selected line color (otherwise MAN Anthracite), and is then selected. |
| **Replace Icon** (Menu) | – | Appears instead of **Insert Icon** when exactly one icon is selected. The previous icon is preselected in the Icon Explorer; double-click or **Replace** swaps it out. Color, center, height, rotation, group, and lock settings remain unchanged; the width adapts to the shape of the new icon. |
| **Group** | Ctrl+G | Combines at least two selected elements into a group. Held down when a group is selected. |
| **Ungroup** | Ctrl+Shift+G | Ungroups the selected group. |
| **Lock** | Ctrl+Shift+L | Locked elements can no longer be selected, moved, or arranged. Pressed when all selected items are locked; clicking once unlocks them. |
| **Unlock All** | – | Only when nothing is selected and at least one item is locked: unlocks all items and selects them. |

- Clicking an element in a group selects the entire group. A
  double-click selects the element individually.
- You can change an icon’s color via **Line and Text** in the **Style** group.
- Groups and locking apply only in the editor and per layout. The page displays the
  elements as if they were not locked.

## Building Blocks

**Building Blocks** inserts ready-made infographic templates. Each entry in the menu
displays a small preview.

| Building Block | Content |
| --- | --- |
| **Key Metric** | Large number with label |
| **Step Sequence** | Three numbered steps with arrows |
| **Timeline** | Line with four markers, date, and text |
| **Legend** | Three colored dots with text |
| **Callout** | Note in a box with an arrow |
| **Icon Tile** | Icon with a heading and text on a tile |
| **Comparison** | Two columns with a heading and bullet points |

- The building block appears in the center of the visible area of the selected
  tab, as a group in MAN colors, and is then selected.
- The texts are placeholders such as “Key Figure” or “Description.” A
  double-click selects a part of the building block; another double-click on
  a text edits it. The placeholders are translated along with the page
  just like any other text.
- The text uses the text formats `Infographic_Head` and `Infographic_Text`.
  If one is missing, the block creates it (28 px bold or 14 px). Existing
  formats remain unchanged.
- In narrow layouts, such as in the **Mobile** tab, the components of
  **Step Chain**, **Timeline**, and **Comparison** are arranged one below the other.
- To change the icon of the **Icon Tile**, double-click it
  to select it individually and click **Replace Icon**. The group remains
  intact.

## View

| Button | Shortcut | Effect |
| --- | --- | --- |
| **Zoom Out**, **Zoom In** | Ctrl+−, Ctrl++ | Zooms in 10% increments. |
| Percentage Display | Ctrl+0 | Shows the zoom level; one click resets it to 100%. |
| **Fit All** | Shift+1 | Displays all elements, at a maximum of 100%. |
| **Grid** | Ctrl+' | Show or hide the grid; elements snap to it. |
| **Snap** | Alt+S | Elements snap to other elements. |

Grid and Snap are mutually exclusive. The view does not alter the
graphic.

## Undo

The toolbar does not have its own buttons for undoing. **Undo** and
**Redo** at the top of the window undo each step.

Ctrl+Z on the canvas undoes drawing steps and most steps from the
toolbar, such as colors, strokes, arranging, grouping, locking, and
joining. Icons, blocks, and images that have been inserted or replaced, as well as **text formatting**,
**bold**, and **vertical alignment**, can only be undone using the **Undo** button at the top of the
window.
