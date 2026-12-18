# Universal style picker: notes for agents

The 348 colour combinations of Sanzo Wada's *A Dictionary of Color Combinations*, and a way to turn any of them into
design tokens for light and dark themes. A person picks one combination for the light theme and one for the dark in
`index.html`, and refers you to them, usually as "light 176, dark 155" (or one number for both). Your job is then to
use those palettes, not to invent colours.

**Before you build or restyle screens with these tokens, read [GUIDE.md](GUIDE.md):** what deserves colour and what
stays calm, a token for every common component, light and dark, contrast, how things should move, and a checklist to
finish with. It sums up current UX research (Apple's HIG, NN/g, Material 3, Radix, Linear, Emil Kowalski, web.dev,
WCAG 2.2) with sources.

## When you're told to use a palette

Get its tokens from the command line, and paste the CSS into the project:

```sh
node cli.cjs --light 176 --dark 155 --format brief   # where each colour goes and what each token is for, with the CSS
node cli.cjs --light 176 --dark 155 --format css
node cli.cjs --light 176 --dark 155 --greys neutral --format css   # greys: matched (default), neutral, warm, cool
node cli.cjs --light 176 --dark 155 --format json    # roles, colours and both themes' tokens as data
node cli.cjs --light 176 --dark 155 --format hex     # each theme's colours with their roles
node cli.cjs 155 --format css                        # one combination for both themes
```

A combination rarely makes both a good light and a good dark theme, so the two are usually picked separately: one with
a pale calm colour for light pages, one with a deep calm colour for dark pages. Both give the same token names, so the
project's CSS doesn't change between them.

The CSS is light by default and dark when the system asks, and `data-theme="light"` or `"dark"` on `<html>` forces
either. Keep that structure. If the project already has its own token names, map these onto them and say so (Stash
Goblin's `design/palette-picker.html` is an example of such a map). If they starred or named several, show them the
choice rather than picking one yourself.

## Where the colours go: 60-30-10

- **Base, about 60%:** in a dark theme the combination's darkest calm colour, in a light theme its lightest, or else
  its calmest. It isn't used as a fill: it tints the greys, so page, panels and controls carry the palette. A base that
  suits its theme lends the greys more of its colour: that's what makes a dark theme from Deep Indigo look indigo.
- **Second, about 30%:** navigation and everything selected or pressed. `--second-surface` is the background of
  navigation, such as a sidebar: a panel tinted by the second colour, at the greys' surface lightness so text reads the
  same on it. `--second-soft` goes behind the selected item, sidebar row, tab, chip or toggle, with `--second-line` as
  its outline. Use one colour for every kind of selection.
- **Third, four-colour combinations only:** tints one featured area of its own, `--third-surface`, such as a preview,
  a hero or a chart's panel, as Material's tertiary colour balances the other two. `--third-soft` and `--third-text`
  are for things inside it. Not for actions or selection.
- **Accent, about 10%:** the most vivid colour, only for what to act on: primary buttons, links, focus rings, switches
  that are on, progress. Never for labels, icons or selection, or it stops meaning "act".
- **Categories** (file types, labels, statuses) use `--cat-1` ... `--cat-4`, steady green, blue, purple and amber
  turned up to 15 degrees toward the accent, as Material harmonizes colours. They don't come from the palette, so
  they never look like actions and stay the same when the palette changes. `--warning` keeps clear of the accent.
- **Every palette colour** can also be a tag or chart series (`--c1` ... `--c4`). In a four-colour combination `--c3`
  is the third colour; in a three-colour one it's the base.

**A bigger combination reaches further,** so two, three and four colours look different:

| Colours | Surfaces | Selection | Actions |
|---|---|---|---|
| 2 | All greys, tinted by the base | A quiet accent (`--second-*` follow the accent), as macOS does | Accent |
| 3 | Greys, and navigation tinted by the second colour | Second colour | Accent |
| 4 | As three, and one featured area tinted by the third | Second colour | Accent |

With fewer colours, `--second-surface` and `--third-surface` equal `--surface`, so a project can use them always.

Don't spread the accent onto large areas, and don't fill large areas with the solid colours or strong tints: a selected
card or row gets the quiet `--second-soft`, and the matched greys do the rest. This is what keeps a vivid combination from looking loud, and a soft one
from looking washed out.

## What the tokens are for

| Token | Use |
|---|---|
| `--bg`, `--surface`, `--raised`, `--hover` | Page; panels and cards; controls and inputs; hover |
| `--second-surface` | Navigation, such as a sidebar: tinted by the second colour (grey with two colours) |
| `--third-surface`, `--third-soft`, `--third-text` | One featured area, such as a preview or hero, a tint inside it and text in its colour (grey with fewer than four) |
| `--border`, `--track` | Lines; strong lines and empty tracks |
| `--text`, `--text-2`, `--text-3` | Body text; secondary (7:1); hints and counts (4.5:1) |
| `--accent`, `--on-accent`, `--accent-hover` | Primary buttons and other filled accents, the text on them, their hover |
| `--accent-soft` | A quiet accent tint, rarely needed. Only `--text` or `--accent-text` on it |
| `--accent-text` | Links and accent-coloured text |
| `--accent-line` | Focus rings, switches that are on, active borders (3:1) |
| `--second`, `--on-second`, `--second-soft`, `--second-text`, `--second-line` | The second colour: selected and pressed states, their text and outline |
| `--cat-1` ... `--cat-4`, `--cat-N-soft` | Category colours for file types, labels and statuses, and tints behind them |
| `--warning` | Warnings, never the accent's hue |
| `--c1` ... `--c4`, `--cN-on` | Each colour as a solid fill, and text on it. `--c1` is the accent. Every theme has all four: a smaller combination repeats its second colour |
| `--cN-soft`, `--cN-text` | A tint of the colour and text in it: tags and badges |
| `--cN-1` ... `--cN-12`, `--grey-1` ... `--grey-12` | Each colour's full scale and the greys' (below) |
| `--ease-out`, `--ease-in-out`, `--ease-drawer` | Motion curves: entering and responding; moving across the screen; drawers and sheets (GUIDE.md, "Motion") |
| `--duration-press`, `--duration-exit`, `--duration-enter`, `--duration-move` | 120ms, 150ms, 200ms, 300ms. The same in both themes |

The scales are laid out as Radix lays out its colours: 1-2 backgrounds, 3-5 fills (normal, hover, selected), 6-8
borders, 9 the solid colour, 10 its hover, 11 text, 12 strong text. Never use a solid fill (`--cN`, `--cN-9`) as a
text colour; use `--cN-text` or `--cN-11`. Every text token reaches WCAG AA (4.5:1) on `--bg`, `--surface`, `--raised`
and `--hover` in both themes and on its own tint, every solid reaches 4.5:1 with its `-on` text, and `node test.cjs`
proves it for every combination and every choice of greys.

## Finding combinations

```sh
node cli.cjs --list --size 3 --suits dark          # 3 colours that make a good dark theme (or --suits light)
node cli.cjs --list --size 3 --light                # 3 colours, all light as printed
node cli.cjs --list --has "Hermosa Pink"            # every combination with that colour
node cli.cjs --list --family blue                   # with a colour from a family
node cli.cjs --color "eugenia"                      # a colour: hex, CMYK, family, combinations
```

Two names appear twice in the book, for different colours: Eugenia Red (ids 12 and 13) and Grayish Lavender (134
and 135). Refer to those by id.

## Files

- `combinations.json`: the data. `colors` (159, by `id`, in the book's index order) with `name`, `family`, `cmyk`,
  `hex` and the `combinations` each is in. `combinations` (348) with `number` and `colors`: ids in the order the book
  draws them, left to right, or for four colours top, left, right, bottom. `source` says where each field came from.
- `wada.js`: the same data as a plain script, for `index.html` opened from disk. Made from the same source; never
  edit one without the other (see README.md, "Rebuilding the data").
- `palette.js`: colour maths (OKLCH, WCAG contrast), which colour plays which part, the scales and the tokens.
  Works in the browser (`window.Palette`) and in Node (`require`). The page and the CLI both use it, so they agree.
- `GUIDE.md`: how to use the tokens in an interface, and motion. Keep it in step with the roles here.
- `cli.cjs`: the command line above. `test.cjs`: checks the data against the book and the contrast promises.
- `index.html`: the picker. Open it from disk; it loads nothing from the network.
- `fonts/`: the Latin letters of Shippori Mincho B1 and Zen Kaku Gothic New, with their licences (SIL OFL 1.1).
- `source/`: how the data was read from the book, to check it or rebuild it.

## How the palette becomes tokens

- **Fit.** A combination suits dark if it has a colour at OKLCH lightness 0.45 or less with chroma 0.13 or less, and
  another at 0.5 or more with chroma 0.08 or more. It suits light if it has one at 0.8 or more with chroma 0.13 or less,
  and another at 0.8 or less with chroma 0.08 or more. `suits()` says which.
- **Roles, per theme.** Base: the darkest (dark) or lightest (light) colour that fits, or else the one with the lowest
  chroma plus closeness to middle lightness. Accent: the highest chroma times closeness to a lightness of 0.7 (dark) or
  0.6 (light), among the rest. The others keep the book's order. `pick(data, n, mode)` returns the colours in role
  order: accent first, base last. `theme(data, { light, dark })` picks both.
- **Scales.** Steps 1-8 sit at fixed OKLCH lightnesses for each theme and keep a share of the colour's chroma that
  grows from 10% to 84%. The light and dark ends keep more than plain mixing would, so tints don't turn grey ("don't let
  lightness kill saturation"). Step 9 is the book's colour itself in light themes. In dark themes, colours darker than
  0.56 are lifted to show on the page, and chroma drops 8%. Steps 11 and 12 move lightness until they reach 4.5:1 and
  9:1 on steps 1-5.
- **Greys** take the base colour's hue and some of its chroma: 50% (light) or 80% (dark) when the base suits the theme,
  otherwise 20% or 45%, within limits, unless other greys are asked for.
- **Solids.** Dark or white text, whichever reads better. If neither reaches 4.5:1, the fill's lightness moves as little
  as needed, so `--accent` can differ slightly from the book's colour. `test.cjs` keeps that drift small.

This follows Radix Colors' 12-step scales, Material 3's colour roles and tonal palettes, Linear's themes built from a
base, an accent and contrast in a perceptual colour space, and the 60-30-10 rule. To change a rule, change `palette.js`
and run `node test.cjs`.
