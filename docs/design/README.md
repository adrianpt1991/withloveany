# Design

Approved mockups for the first version (December 12, 2026).
Screens: home, article and journal, each for desktop (1440 px) and mobile (390 px).

## Typography

| Use                                       | Font               | Tailwind class |
| ----------------------------------------- | ------------------ | -------------- |
| Logo, signature, single highlighted words | Pinyon Script      | `font-script`  |
| Titles, menus, labels, buttons            | Cormorant Garamond | `font-display` |
| Article text                              | Source Serif 4     | `font-serif`   |

- Labels and buttons: Cormorant, uppercase, wide letter spacing (0.2–0.4em).
- Script font: only the logo, the "With love, Any" signature and one highlighted
  word per section title (e.g. "The _autumn_ edit"). Never in paragraphs, buttons,
  menus or forms. Minimum size about 28 px.

## Colors

| Name       | Hex     | Use                                    |
| ---------- | ------- | -------------------------------------- |
| Ivory      | #F8F4EE | Page background                        |
| Linen      | #EDE5DA | Image placeholders, alternate sections |
| Oak        | #B08B62 | Warm details                           |
| Brass      | #B8955A | Hairlines, dividers                    |
| Sage       | #8E9B84 | Secondary accent                       |
| Terracotta | #B5694A | Autumn secondary accent                |
| Burgundy   | #7A2232 | Autumn accent: labels, script words, ♡ |
| Espresso   | #2F2924 | Text, primary buttons                  |
| Cocoa      | #4A3B32 | Dark sections: video block, footer     |

Seasonal accent: Autumn #7A2232 · Winter #2F4A3A · Spring #915551 · Summer #4B687E.
These are the original colors: an admin can change them in `/studio/settings`.

- Small text in the accent color must reach 4.5:1 on ivory and on linen; the
  studio refuses a color that does not. Spring
  (#9C5B57) and summer (#4F6E85) were darkened slightly for this in step 1.32.
- Form fields (inputs, selects) use a `stone/70` border, which reaches 3:1
  against ivory. Brass stays for hairlines and dividers.

## Layout

- Content max width 1200 px, 40 px side padding (20 px on mobile).
- Header: nav left, centered logo ("Withlove" script + "BY ANY"), newsletter and
  sign in right; on mobile, menu icon, logo and account icon.
- Home sections, in order: seasonal hero, latest from the journal (3 cards),
  explore by room, YouTube block (cocoa), newsletter "Letters from home", footer (cocoa).
- Article: centered header, wide cover image, 640 px text column, drop cap,
  captions in Cormorant italic, pull quote between brass lines, YouTube embed,
  signature, Love / Save / Share bar, author box, related posts, comments.
- Journal: title, season filter pills, room and category selects, 3-column grid.
- Post cards: 4:5 image, label (season · room), title, excerpt, date and reading time.
- Corners are square. No shadows.
