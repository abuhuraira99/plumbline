# Design system

Plumbline is drawn as a surveyor's elevation: the organisation is a wall of eight courses, measured against a plumb line hanging from a datum. Everything else on screen comes from that drawing office: drafting paper, graphite ink, a chalk line, hatching, figure numbers and captions with their source.

## Principles

1. **Show the measurement, not a mood.** The first thing a visitor sees is the instrument working on a sample organisation.
2. **One accent, rationed.** Chalk-line blue marks true vertical, the primary action and "you are here". Nothing else is blue.
3. **Severity is ink, not red.** Risk is drawn with hatching density, so red never has to fight the brand and the page still prints in black and white.
4. **Hairlines, not shadows.** Structure comes from 1px rules on a drawn grid. Corners are square.
5. **Every figure is captioned and sourced.** "Fig. 3 · Risk register… · computed in your browser."

## Colour

| Token | Value | Use |
|---|---|---|
| `--paper` | `#ecede9` | Page ground: cool drafting paper |
| `--sheet` | `#f6f6f3` | Raised surfaces: forms, cards, panels |
| `--ink` | `#15171a` | Text, rules, buttons |
| `--ink-2` | `#464b51` | Secondary text (8.3:1 on paper) |
| `--ink-3` | `#5f646a` | Meta text (5.5:1 on paper) |
| `--rule` / `--rule-2` | `#cfd1cb` / `#a9aca6` | Hairlines and dotted leaders |
| `--chalk` | `#2340ff` | True vertical, primary action, focus ring |
| `--chalk-wash` | `#dfe3ff` | Notices and the selected risk |
| `--brass` | `#a8823a` | The plumb bob only |
| `--night` | `#121416` | The one dark band (privacy) |

Hatching levels, used on the elevation and the heat grid: open paper (low), 10px lines at 35% (medium), 6px at 45% (high), 4px at 75% (critical).

## Type

One variable family, **Archivo** (weight 100–900, width 62–125%), self-hosted.

| Role | Setting |
|---|---|
| Display | width 125%, weight 820, tracking −0.035em, leading 0.92 |
| Section heading | width 125%, weight 800, `clamp(2.2rem, 1.5rem + 2.4vw, 3.7rem)` |
| Labels | width 72%, weight 640, 0.07em tracking, uppercase, 0.8–0.86rem |
| Body | width 100%, weight 400, 1–1.07rem, leading 1.55 |
| Figures | tabular, lining numerals everywhere |

## Layout

- 12-column grid, `--max` 1440px, fluid gutters and margins.
- The hero carries a drawn grid (column lines and a 32px baseline at very low contrast) with registration crosshairs where it meets the next band.
- Dot leaders connect names to values ("03 Data ······ 69").
- The app uses a 17.5rem rail with numbered modules (01–09) and a faint 96px column grid behind the work area.

## Components

- **Elevation.** SVG, 790×720 drawing units. Eight courses of running-bond brick, each shifted by `(100 − score) / 100 × 17` units, so drift accumulates up the wall. The plumb line is a damped pendulum (θ″ = −8.2 sin θ − 1.05 θ′) that the user can drag, nudge with the arrow keys, or leave to settle. A dimension line reads the lean in degrees. With reduced motion it starts settled.
- **Score index.** Numbered rows with a ruler bar (ticks every 10%) and an optional delta.
- **Heat grid.** 5×5, impact rows by likelihood columns, corner score in each cell, risk chips as ink tags that turn blue when selected.
- **Sprint strip.** Lanes that wrap at 17rem; stories that close a risk get a blue outline.
- **Metric tree.** North-star node, dashed connectors, eight driver nodes; drivers tracking an open gap are outlined in blue.
- **Buttons.** Ink, chalk (primary) and ghost; 3rem tall, square, the arrow slides 4px on hover.

## Motion

- The wall builds one course every 90ms on first view, and the dimension line fades in once it's complete.
- The bob swings once on load and settles in about four seconds.
- The measure meter fills one block at a time, with no easing.
- Nothing moves on scroll. `prefers-reduced-motion` turns everything off and shows the settled state.

## Accessibility

- WCAG 2.2 AA contrast throughout; Lighthouse accessibility 100.
- The answer scales are real radio groups; keys 1–4 and U answer the focused question.
- Every drawing has a text title; the bob is a focusable button with arrow-key control.
- Visible focus ring in chalk blue, themed selection, caret and scrollbars.
- A4 print styles for the board report.
