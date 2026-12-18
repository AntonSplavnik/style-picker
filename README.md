# Universal style picker

The 348 colour combinations of Sanzo Wada's *A Dictionary of Color Combinations*, as design tokens for light and
dark. Browse them, star favourites, find them by colour, see each one on light and dark sample screens with its
contrast checked, and copy it as CSS, JSON or a brief for a coding agent. Each combination becomes a set of roles
(60-30-10: a base that tints the greys, a second colour for navigation and selection, a third for one featured area, a scarce accent) and a 12-step
scale for every colour.

- **Pick:** open `index.html` in a browser, straight from disk (`open index.html`). It needs no network. Pick one
  combination for the light theme and one for the dark. `#light-176-dark-155` at the end of the address opens that
  pair.
- **Hand it to an agent:** tell it to read `~/Documents/Programming/Projects/style-picker/AGENTS.md` and use, for
  example, "light 176, dark 155". It runs `node cli.cjs --light 176 --dark 155` from there.
- **Build with it:** `GUIDE.md` says what deserves colour and what stays calm, which token each component uses, and how
  things should move, from current UX research with sources. The brief for an agent carries the short version.
- **Check:** `node test.cjs`.

## Rebuilding the data

The data was read from a scan of the book (Internet Archive, Seigensha 2010 edition). You only need this to check it
or fix a mistake. `source/index-transcription.txt` is the book's colour index, read by eye: name, CMYK, and the
combinations each colour is in. Every combination 1-120 has 2 colours, 121-240 has 3 and 241-348 has 4, and the
transcription matches all of them.

```sh
PDF=~/Downloads/a-dictionary-of-color-combinations-vol-1-vol-1-bilingualnbsped-4861522471-9784861522475_compress.pdf
W=$(mktemp -d) && mkdir -p $W/index $W/combos
pdftoppm -f 262 -l 283 -r 100 "$PDF" $W/index/p      # the index pages
pdftoppm -f 28 -l 259 -r 50 "$PDF" $W/combos/p       # the combination pages
python3 -I source/sample_swatches.py $W/index > source/swatches.txt      # each colour's printed swatch
python3 -I source/join_index.py source/index-transcription.txt source/swatches.txt $W/book.json
python3 -I source/book_order.py $W/combos $W/book.json                  # order each combination as drawn
python3 -I source/make_data.py $W/book.json .                           # combinations.json and wada.js
node test.cjs
```
