# Universal style picker: notes for agents

The 348 colour combinations of Sanzo Wada's *A Dictionary of Color Combinations*, and a way to turn any of them into
design tokens for light and dark themes. A person picks a combination in `index.html` and refers you to it, usually
as "Wada no. 176" or "No. 176, pastel, warm greys". Your job is then to use that palette, not to invent colours.

## When you're told to use a palette

Get its tokens from the command line, and paste the CSS into the project:

```sh
node cli.cjs 176 --pastel --format brief         # what each colour and token is for, with the CSS
node cli.cjs 176 --pastel --greys warm --format css
node cli.cjs 176 --format json                   # colours and both themes' tokens as data
node cli.cjs 176 --format hex                    # just the colours, accent first
```

- `--pastel` only if they said pastel. Without it you get the colours as printed in the book.
- `--greys warm|cool|graphite|tinted` sets the greys. Warm is the default. "Neutral" means graphite.
- If they starred or named several, show them the choice rather than picking one yourself.

The CSS is light by default and dark when the system asks, and `data-theme="light"` or `"dark"` on `<html>` forces
either. Keep that structure. If the project already has its own token names, map these onto them and say so.

## What the tokens are for

| Token | Use |
|---|---|
| `--bg`, `--surface`, `--raised` | Page, cards and sidebars, controls and inputs |
| `--border`, `--track` | Lines; strong lines and empty tracks |
| `--text`, `--text-2`, `--text-3` | Body text; secondary (7:1); hints and counts (4.5:1) |
| `--accent`, `--on-accent` | Primary buttons and other filled accents, and the text on them |
| `--accent-soft` | Selected rows, pressed states, hover tints. Only `--text` or `--accent-text` on it |
| `--accent-text` | Links and accent-coloured text |
| `--accent-line` | Focus rings, switches that are on, active borders (3:1) |
| `--c1` ... `--c4` | The palette's colours as fills: tags, categories, chart series. `--c1` is the accent colour |
| `--cN-on` | Text on `--cN` |
| `--cN-text` | `--cN` as readable text or icons |

Never use a `--cN` fill as a text colour: pastels are unreadable as text on light backgrounds. That's what `--cN-text`
is for. Every text token reaches WCAG AA (4.5:1) on `--bg`, `--surface` and `--raised` in both themes, and
`node test.cjs` proves it for every combination.

## Finding combinations

```sh
node cli.cjs --list --size 3 --light                # 3 colours, all light as printed
node cli.cjs --list --has "Hermosa Pink" --pastel   # every combination with that colour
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
- `palette.js`: colour maths (OKLCH, WCAG contrast), the pastel version, which colour plays which part, and the tokens.
  Works in the browser (`window.Palette`) and in Node (`require`). The page and the CLI both use it, so they agree.
- `cli.cjs`: the command line above. `test.cjs`: checks the data against the book and the contrast promises.
- `index.html`: the picker. Open it from disk; it loads nothing from the network.
- `fonts/`: the Latin letters of Shippori Mincho B1 and Zen Kaku Gothic New, with their licences (SIL OFL 1.1).
- `source/`: how the data was read from the book, to check it or rebuild it.

## How the palette becomes tokens

- **Roles.** The most vivid colour (high chroma, middling lightness) becomes the accent and `--c1`. Greys, white and
  black go last. The rest keep the book's order.
- **Pastel.** Same hue; lightness raised to about 0.8 to 0.93 OKLCH (darker colours stay a little darker), and chroma
  capped at 0.11.
- **Greys** are fixed lightness steps in OKLCH, tinted by the chosen hue. Text tokens move lightness until they reach
  their ratio on every surface.
- **Accent fill.** Dark or white text, whichever reads better. If neither reaches 4.5:1, the fill's lightness moves as
  little as needed, so `--accent` can differ slightly from the book's colour; `--c1` never does.

To change a rule, change `palette.js` and run `node test.cjs`.
