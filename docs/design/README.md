# Design system

| Field                  | Value                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------- |
| **Category**           | Product                                                                                |
| **Doc status**         | Draft                                                                                  |
| **Normative language** | Descriptive only                                                                       |
| **Requirement IDs**    | Partial — `CON-*`, `GOAL-*`, `OFFLINE-*`, `PERF-*`, `REL-*`, `RULE-*` where cited          |
| **Owner / Updated**    | Repo maintainers, 2026-12-15                                                           |

The look of the AfrikaBurn Container App: its brand, its design tokens and where to see
the design system and the clickable wireframes. It is a **draft for product-owner
feedback**. Nothing here is a requirement, and where it touches a requirement it cites it.

## Where to see it

| What | Link | What it holds |
| --- | --- | --- |
| Design system | [AfrikaBurn Containers design system](https://claude.ai/artifact/B8JW4RzRhvx77FsCuabrGa) | Tokens, the three themes, and 26 components with notes on when to use each |
| Wireframes | [Container app wireframes](https://claude.ai/artifact/8tdBs6GGmVg38XQtz2stb9) | 87 clickable screens across 21 journeys and 4 roles, with the open questions marked on the screens they affect |

Both pages are hosted on Claude and **open only for people they have been shared with**.
Ask a maintainer for access. Both were built from the frozen scope pack
([`requirements/scope/`](../requirements/scope/README.md)) at commit `8d7fdee` and the
product owners' answers given in December 2026.

The tokens in this folder are the source for the build:

- [`tokens.json`](tokens.json): every token, with its value per theme and a note on its use.
- [`tokens.css`](tokens.css): the same values as CSS custom properties, one class per theme.

## The idea

The brand borrows from what the app moves. A shipping container carries a painted code
plate, and logistics runs on route lines and road-sign type.

- **The code plate is the signature.** A container code is always set as a yellow plate
  with its number boxed (`DHA` and a boxed `1`), so a container is found at a glance in a
  table of 40 or on a phone in the sun. Codes are upper case and unique (RULE-006).
- **Yellow means "this container" or "you are here", nothing else.** It marks code
  plates, the brand mark and the current stop on a route or the phase track.
- **Cobalt means "you can act".** Every button, link and selection. Green, amber and red
  are kept for status, and status is never shown by colour alone.
- **References are not plates.** A request or payment reference (`DHA-27-1`) is an
  outlined label, never yellow.
- The product name stays **AfrikaBurn Containers**. The AfrikaBurn logos appear only as an
  endorsement, on sign-in and in email footers.

## Two densities, one system

| Surface | Width | Density | Source |
| --- | --- | --- | --- |
| Camp lead | Phone first, from 360 px; also desktop | Comfortable: 48 px targets, 16 px text | `requirements/scope/09-non-functional.md` §Devices and browsers |
| Collection person, driver | Phone, offline | Larger: 56 px targets, 18 px text, On-site theme for sun | CON-001, OFFLINE-001, `09-non-functional.md` §Accessibility and outdoor use |
| Coordinator | Wide screen: built for 1440 px, works from 1280 px | Dense: a rail of tabs, a search bar, a strip of headline figures, 36 px table rows | GOAL-003, `05-coordinator.md` §5.1 Layout |
| Manifests | A4 print | Black on white | REL-004 |

⚠️ **For the product owners:** dense dashboard controls are 36 px tall, which is below the
44 px minimum tap target in `09-non-functional.md` §Accessibility and outdoor use. The
dashboard is used with a mouse on a desktop, but the requirement does not make that
exception. Until the product owners decide, read this as a proposal: either they accept
36 px on the coordinator dashboard, or dense controls go back to 44 px.

## Light on mobile data

Camp leads use the app in a hurry, often on little signal, and on-site downloads must work
on weak signal at the gate (PERF-002).

- **Reading text uses the phone's own font**, so it costs nothing to download.
- **One display font**, Barlow Semi Condensed in two weights (about 46 KB, Latin only, OFL),
  sets titles, codes and figures. While it loads, Arial Narrow or the system font stands in.
  The font files are not in this repository; they come with the build.
- **Icons are inline SVG** and the brand mark is drawn in CSS: no icon font, no logo image.
- **Photos are shrunk on the phone** before they are queued, and the screen says how much
  will be sent and that it can wait for wifi.

Proposed targets, not measured yet: about 180 KB for a first visit to the camp app, about
15 KB for each screen after that, and about 200 KB a photo.

## Token values

The tables below are made from [`tokens.json`](tokens.json). Every text pair passes WCAG
2.1 AA (4.5:1) in Day and Night ops, and 7:1 in On-site
(`09-non-functional.md` §Accessibility and outdoor use).

### Brand colours

| Token | Value | Use |
| --- | --- | --- |
| `graphite` | `#18222B` | Graphite. The brand's ink: body text in Day, the dashboard rail and top bar, the edge of every code plate. |
| `steel` | `#52606B` | Steel. Secondary text and icons in Day. |
| `haze` | `#EEF1F3` | Haze. The Day page ground: cool, like dust on steel, so white cards and yellow plates stand off it. |
| `plate-yellow` | `#FFC20E` | Plate yellow. The signature: container code plates, the brand mark and the 'you are here' marker on the route line. Nothing else is yellow. |
| `cobalt` | `#1F4FC4` | Cobalt. Everything you can press: buttons, links, selection, focus. |
| `signal-green` | `#17804A` | Signal green. Delivered, paid, confirmed. |
| `signal-amber` | `#B4540A` | Signal amber. The camp or the coordinator should act soon. |
| `signal-red` | `#C4252C` | Signal red. Something is wrong. |

### Theme colours

The themes are **Day** (`light`, the default), **Night ops** (`dark`) and **On-site (sun)** (`onsite`).

| Token | Day | Night ops | On-site | Use |
| --- | --- | --- | --- | --- |
| `bg` | `#EEF1F3` | `#121A20` | `#FFFFFF` | Page ground. Haze in Day; pure white on site for glare. |
| `surface` | `#FFFFFF` | `#1A242C` | `#FFFFFF` | Cards, sheets, table rows, dialogs, inputs. |
| `surface-muted` | `#E3E8EB` | `#22303A` | `#EEF0F2` | Inset panels, table header rows, disabled fields, empty photo slots. |
| `ink` | `#18222B` | `#E8EDF0` | `#000000` | Text and headings. |
| `ink-muted` | `#52606B` | `#A3B1BB` | `#333D44` | Secondary text: hints, 'as of' times, column headers. 4.5:1 on every ground. |
| `line` | `#D3DAE0` | `#2C3943` | `#9AA5AD` | Hairlines between rows and cards. Never the only edge of a control. |
| `line-strong` | `#7D8A94` | `#6C7B86` | `#000000` | Edges of inputs, checkboxes and outline buttons (3:1 or better). |
| `primary` | `#1F4FC4` | `#6E95F2` | `#12348A` | Cobalt: primary buttons, the selected row, the current step. |
| `on-primary` | `#FFFFFF` | `#0E1620` | `#FFFFFF` | Text and icons on primary. |
| `primary-ink` | `#1A43A8` | `#93B1F6` | `#12348A` | Cobalt as text: links and text buttons. |
| `plate` | `#FFC20E` | `#FFC20E` | `#FFC20E` | Code plate ground. The same yellow in every theme, like real paint. |
| `on-plate` | `#18222B` | `#18222B` | `#000000` | Plate lettering and the plate's edge. |
| `chrome` | `#18222B` | `#0D1418` | `#000000` | Dashboard rail and top bar, phone app bar on the dashboard skin. |
| `on-chrome` | `#E8EDF0` | `#E8EDF0` | `#FFFFFF` | Text and icons on chrome. |
| `chrome-muted` | `#9AA8B2` | `#8796A0` | `#D0D6DA` | Inactive rail items and meta text on chrome. |
| `chrome-line` | `#2C3943` | `#22303A` | `#333333` | Dividers inside chrome. |
| `focus` | `#1F4FC4` | `#93B1F6` | `#000000` | Focus ring: 2px, offset 2px, on every control. |
| `success` | `#17804A` | `#4CC487` | `#0C5A32` | Fills that mean done or agreed: Delivered, Paid, Slot confirmed, Back in storage. |
| `on-success` | `#FFFFFF` | `#0E1620` | `#FFFFFF` | Text on success. |
| `success-ink` | `#11683B` | `#6FD3A0` | `#0C5A32` | Success as text, and chip text on success-tint. |
| `success-tint` | `#E2F3E9` | `#15301F` | `#DDEFE4` | Success chips and banners. |
| `warning` | `#B4540A` | `#F0954A` | `#8A3D05` | Fills that mean act soon: Slot offered, Unpaid, Waiting to send. |
| `on-warning` | `#FFFFFF` | `#0E1620` | `#FFFFFF` | Text on warning. |
| `warning-ink` | `#96460A` | `#F4A866` | `#8A3D05` | Warning as text, and chip text on warning-tint. |
| `warning-tint` | `#FCEBDD` | `#3A2614` | `#FBE3CF` | Warning chips and banners. |
| `danger` | `#C4252C` | `#F0646A` | `#8E141A` | Fills that mean a problem: issue raised, over capacity, payment failed. Also destructive buttons. |
| `on-danger` | `#FFFFFF` | `#0E1620` | `#FFFFFF` | Text on danger. |
| `danger-ink` | `#A71E24` | `#F58A8F` | `#8E141A` | Danger as text: field errors, chip text on danger-tint. |
| `danger-tint` | `#FBE4E5` | `#3B1A1C` | `#F8DADB` | Danger chips, error banners and flagged table rows. |
| `info` | `#1F4FC4` | `#6E95F2` | `#12348A` | Neutral progress: Requested, On its way. Never good or bad. |
| `info-ink` | `#1A43A8` | `#93B1F6` | `#12348A` | Info as text and chip text on info-tint. |
| `info-tint` | `#E3EAF8` | `#1A2846` | `#DCE4F5` | Info chips and the 'a preference, not a booking' banner. |
| `question` | `#A1126A` | `#F08DC0` | `#7A0E50` | Open product question markers. Wireframes only; never shipped. |
| `question-tint` | `#F9E1EE` | `#3A1A2B` | `#F7DCE8` | Ground of an open-question area or an alternative being compared. |
| `offline` | `#18222B` | `#E8EDF0` | `#000000` | Offline bar ground: the opposite of the page, so it can't be missed. |
| `on-offline` | `#FFFFFF` | `#121A20` | `#FFFFFF` | Text on the offline bar. |
| `scrim` | `#18222B99` | `#00000099` | `#00000099` | Dimming behind dialogs and sheets. |

### Type

| Family token | Stack |
| --- | --- |
| `font-display` | `"Barlow Semi Condensed", "Arial Narrow", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |
| `font-text` | `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |
| `font-mono` | `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` |

| Style | Family | Size / line | Weight | Use |
| --- | --- | --- | --- | --- |
| `display` | display | 36px / 40px | 700 | Dashboard page titles and the cover. Sentence case, tight, like a road sign. |
| `title` | display | 26px / 30px | 700 | Phone screen titles; dashboard section titles. |
| `plate-xl` | display | 48px / 52px | 700 | On site only: the ERF and the code plate on the driver's container screen, readable at arm's length in sun. |
| `heading` | text | 17px / 22px | 600 | Card titles and wizard questions, in the phone's own font. |
| `body` | text | 16px / 24px | 400 | Default text on phones. 16px also stops iOS zooming into inputs. |
| `body-dense` | text | 14px / 20px | 400 | Dashboard text and table cells. |
| `label` | text | 13px / 16px | 600 | Field labels, chips and column headers. Sentence case, never tracked capitals. |
| `onsite-body` | text | 18px / 26px | 600 | Collection person and driver screens: one step larger and heavier for sun and dust. |
| `code` | display | 15px / 20px | 700 | Container codes on the code plate. Tabular figures; the number sits in its own box. |
| `figure` | display | 28px / 32px | 700 | Totals and tally numbers. Money as R 27 200 with a thin space. |
| `figure-dense` | display | 20px / 24px | 700 | Numbers in the dashboard tally strip and board column heads. |

### Spacing

| Token | Value | Use |
| --- | --- | --- |
| `space-1` | `4px` | Icon to label gap; chip padding (vertical). |
| `space-2` | `8px` | Chip padding (horizontal); gap inside a field; dense table cell padding. |
| `space-3` | `12px` | Gap between small controls; dense card padding. |
| `space-4` | `16px` | Card padding on phones; gap between cards. |
| `space-6` | `24px` | Card padding on the dashboard; gap between form sections. |
| `space-8` | `32px` | Gap between page sections. |
| `space-12` | `48px` | Top and bottom page padding on the dashboard. |

### Radius

| Token | Value | Use |
| --- | --- | --- |
| `radius-sm` | `3px` | Code plates, chips, tags, capacity bars: cut-metal corners. |
| `radius-md` | `6px` | Buttons, inputs, cards, table frames. |
| `radius-lg` | `12px` | Sheets, dialogs, the on-site big button. |
| `radius-pill` | `999px` | Only the step bar and the sync count. |

### Sizes

| Token | Value | Use |
| --- | --- | --- |
| `tap-min` | `48px` | Minimum tap target on phone screens (camp lead). |
| `tap-onsite` | `56px` | Minimum tap target on collection person and driver screens (gloves, dust, sun). |
| `tap-dense` | `36px` | Control height on the dashboard (mouse and keyboard). Never on phones. |
| `row-dense` | `36px` | Dashboard table row height. |
| `phone-min` | `360px` | Narrowest supported phone width. No sideways scrolling. |
| `dash-min` | `1280px` | Narrowest dashboard width. |
| `dash-wide` | `1440px` | Dashboard design width; the layout grows to 1920px with more board columns, not bigger type. |
| `rail` | `224px` | Width of the dashboard's left rail. |

### Shadows

| Token | Day | Night ops | On-site | Use |
| --- | --- | --- | --- | --- |
| `shadow-card` | `0 1px 0 #18222B14` | `none` | `none` | A one-pixel ledge under cards in Day. Night ops and on-site rely on lines. |
| `shadow-sheet` | `0 12px 32px #18222B33` | `0 12px 32px #00000080` | `0 0 0 2px #000000` | Dialogs, bottom sheets, the dragged board card. |

## Still to decide

- Whether the product owners accept the brand and the name "AfrikaBurn Containers".
- The 36 px dense controls on the coordinator dashboard (above).
- The data targets, once there is a build to measure.
