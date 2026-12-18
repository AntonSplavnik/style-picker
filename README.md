# Universal style picker

The 348 colour combinations of Sanzo Wada's *A Dictionary of Color Combinations*, as design tokens for light and
dark. Browse them, star favourites, find them by colour, see each one on light and dark sample screens with its
contrast checked, and copy it as CSS, JSON or a brief for a coding agent. Every combination also has a pastel version
with the same hues.

- **Pick:** open `index.html` in a browser (it works straight from disk), or the published copy on claude.ai (link
  below). `#no-176` in the address opens combination 176.
- **Hand it to an agent:** tell it to read `~/Documents/Programming/Projects/style-picker/AGENTS.md` and use, for
  example, "Wada no. 176, pastel, warm greys". It runs `node cli.cjs 176 --pastel` from there.
- **Check:** `node test.cjs`.

Published copy (private to you until you share it): https://claude.ai/artifact/QkMq6iEJSMSuwreKDAXc14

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
