# Guidelines for Infographics (InDesign and Editor)

The text in an infographic remains actual text: It is translated along with the page
and set in the page’s font. To ensure it looks good in every language,
please follow these guidelines when creating the graphic.

## Text Frames

- **Leave some breathing room.** Make each text frame at least 30% wider
  and taller than the German text requires. Translations are often longer
  (French, Spanish, Italian—up to about +30%), and German
  compounds consist of long single words.
- **Do not resize frames to fit the text.** In InDesign,
  do not use **Object → Fit → Fit Frame to Content**. Use
  **Automatic Resizing** (Text Frame Options) only in
  the direction of expansion, such as “Height Only” with a fixed top edge.
- **No manual line breaks in running text.** A line break using
  Shift+Enter only works for the German version and will appear in the wrong place in every
  translation. Let the text wrap within the frame;
  new paragraphs (Enter) are acceptable.
- **Leave space.** Do not place labels too close to other
  elements or to the edge of the graphic. Longer text needs room to
  expand: text aligned at the top expands downward, text aligned at the bottom
  expands upward, and centered text expands in both directions.

## Text to Be Translated

- **Text must remain text.** Do not convert text to paths and do not
  embed it in images (such as an `.ai` file). Such text will
  not be translated and cannot be found.
- **Font size.** The web size applies to each paragraph format on the page
  (`Infographic_Text` is preset to 14 px, `Infographic_Head` to 28 px).
  Do not plan for text smaller than 14 px web size. If the graphic becomes
  so small on narrow screens that the smallest font size would fall below 11 px,
  the setting **If the graphic becomes too narrow** takes effect.
- **Font.** All text on the page is set in MAN Europe Condensed
  (regular and bold); in the editor, it is set in Helvetica. Other fonts from InDesign
  will be replaced; their tracking may differ. This is another reason why each
  frame needs a buffer.

## Drawing in the Editor

- **Text Formats.** Use `Infographic_Text` and `Infographic_Head`. Each
  module creates them if they are missing (14 px and 28 px bold, respectively).
- **Buffers in the Editor, Too.** Text that you type by clicking is
  exactly as wide as the German text. Then drag it wider along the side;
  it will wrap within the frame and have room for translations. The
  placeholders in the building blocks are short; leave some buffer space when replacing them.
- **Colors.** The MAN colors are available in the color picker under the **Style**
  group at the top.

## Images

- Save `.ai` files with PDF compatibility (Illustrator:
  **File → Save As**, **Create PDF-Compatible File** option)
  or deliver the images as PNG or SVG.
- Do not change the filenames of the links. The import assigns the
  images based on the filename.

## Delivery

- One IDML file per graphic.
- Deliver a folder containing the IDML file and all linked images;
  the easiest way to do this is via **File → Package** in InDesign.
- Colors: Preferably use the MAN colors (anthracite, red, yellow,
  green, blue, silver, white, black). Other colors are acceptable.

## Mobile Devices

- If the widget width is less than 600 px (adjustable), the page displays the
  mobile layout; otherwise, it displays the scaled-down desktop graphic. For wide
  graphics with small text, create a separate mobile layout (see
  [Step-by-Step Guide](usage.md)).
- The same rule applies in the mobile layout: text frames with padding, spacing from
  other elements.

## What the Widget Handles Itself

- **Scales down to 75%, never below 11 px.** If text in the page’s
  language does not fit within its frame, the widget scales down its font
  gradually, to a maximum of 75%. The smallest font size of the text remains
  at least 11 px on the screen; if it is already that small,
  it is not reduced further. A single word that is wider than the frame
  counts the same as too many lines.
- **Hyphenation.** Text is hyphenated according to the language of the content.
- **Never truncate.** Text that still doesn’t fit even after being reduced in size will extend visibly
  beyond the frame instead of being truncated. It may then overlap other
  elements. On the page, text is truncated only at the right and left edges
  of the widget so that the page does not require horizontal scrolling. In
  full-screen view, the graphic has a 4 rem (64 px) border all around;
  Overflow to the top or left remains visible as long as it fits within this margin; anything extending beyond that
  will be cropped there.
- **Note in the preview.** The preview in the editor highlights scaled-down
  text in yellow and overflowing text in red, and indicates the number of instances. None of this
  appears on the page.
- This does not replace a buffer: After importing the graphic, check it in the
  **Desktop** and **Mobile** views at the top of the window. The preview
  shows the page’s font, but the editor area does not.
