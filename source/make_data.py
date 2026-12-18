# Writes combinations.json and wada.js from the joined, ordered data (see README.md, "Rebuilding the data").
import sys, json
book, out_dir = sys.argv[1:3]
data = json.load(open(book))
# The index groups colours by family, in this order and these sizes.
FAMILIES = [('Red and red-purple', 38), ('Yellow and yellow-red', 49), ('Green and yellow-green', 23),
            ('Blue and blue-green', 23), ('Purple and blue-purple', 20), ('White, grey and black', 6)]
family_of = [name for name, size in FAMILIES for _ in range(size)]
assert len(family_of) == len(data['colors']) == 159
colors = []
for i, c in enumerate(data['colors']):
    colors.append({'id': i + 1, 'name': c['name'], 'family': family_of[i], 'cmyk': c['cmyk'], 'hex': c['hex'],
                   'combinations': sorted(k['n'] for k in data['combos'] if i in k['colors'])})
combos = [{'number': k['n'], 'colors': [i + 1 for i in k['colors']]} for k in data['combos']]
assert len(combos) == 348 and all(len(k['colors']) == (2 if k['number'] <= 120 else 3 if k['number'] <= 240 else 4) for k in combos)
source = {
    'book': 'Sanzo Wada, A Dictionary of Color Combinations, Vol. 1 (Seigensha, 2010). ISBN 9784861522475.',
    'colors': 'Names, CMYK and the combinations each colour is in were read from the book\'s colour index.',
    'hex': 'Each colour\'s printed swatch, sampled from a scan of the index and balanced to the paper white.',
    'order': 'Colours in each combination are in the order the book draws them: left to right, or for four colours top, left, right, bottom.',
}
lines = lambda rows: '[\n' + ',\n'.join('    ' + json.dumps(r, ensure_ascii=False) for r in rows) + '\n  ]'
text = ('{\n  "source": ' + json.dumps(source, ensure_ascii=False, indent=4).replace('\n', '\n  ') +
        ',\n  "families": ' + json.dumps([f for f, _ in FAMILIES]) +
        ',\n  "colors": ' + lines(colors) + ',\n  "combinations": ' + lines(combos) + '\n}\n')
json.loads(text)
open(f'{out_dir}/combinations.json', 'w').write(text)
open(f'{out_dir}/wada.js', 'w').write(
    '// The same data as combinations.json, as a plain script, so index.html works opened from disk too.\n'
    '// Made by source/make_data.py. Don\'t edit by hand.\n'
    '(function (root) {\n  const data = ' + text.strip().replace('\n', '\n  ') + ';\n'
    "  if (typeof module === 'object' && module.exports) module.exports = data;\n  else root.WADA = data;\n})(this);\n")
print('wrote', len(colors), 'colours and', len(combos), 'combinations')
