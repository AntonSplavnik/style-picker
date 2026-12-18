# Joins the transcribed index with the sampled swatches and writes the book's colours and combinations as JSON.
import sys, json, math, re
colors_file, samples_file, out = sys.argv[1:4]
rows = [l.rstrip('\n').split('|') for l in open(colors_file) if l.strip()]
hexes = []
for line in open(samples_file):
    hexes += re.findall(r'#[0-9a-f]{6}', line.split(' ', 4)[-1]) if 'paper' in line else []
# White isn't found on the paper, so it goes in where it belongs: first on the last page.
hexes.insert(153, '#ffffff')
assert len(hexes) == len(rows) == 159, (len(hexes), len(rows))
def oklch(h):
    r, g, b = (int(h[i:i+2], 16) / 255 for i in (1, 3, 5))
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in (r, g, b)]
    l = (0.4122214708*lin[0] + 0.5363325363*lin[1] + 0.0514459929*lin[2]) ** (1/3)
    m = (0.2119034982*lin[0] + 0.6806995451*lin[1] + 0.1073969566*lin[2]) ** (1/3)
    s = (0.0883024619*lin[0] + 0.2817188376*lin[1] + 0.6299787005*lin[2]) ** (1/3)
    L = 0.2104542553*l + 0.7936177850*m - 0.0040720468*s
    A = 1.9779984951*l - 2.4285922050*m + 0.4505937099*s
    B = 0.0259040371*l + 0.7827717662*m - 0.8086757660*s
    return L, math.hypot(A, B)
colors = [{'name': n, 'cmyk': [int(v) for v in c.split()], 'hex': h} for (n, c, _), h in zip(rows, hexes)]
combos = {}
for i, (_, _, nums) in enumerate(rows):
    for n in nums.split(): combos.setdefault(int(n), []).append(i)
# Each colour's place in the combination: the book lists colours by family, so keep the combination's own order unknown and sort by index.
data = {'colors': colors, 'combos': [{'n': n, 'colors': sorted(combos[n])} for n in sorted(combos)]}
json.dump(data, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
three_four = [c for c in data['combos'] if len(c['colors']) >= 3]
light = [c for c in three_four if all(oklch(colors[i]['hex'])[0] >= 0.72 for i in c['colors'])]
mostly = [c for c in three_four if sum(oklch(colors[i]['hex'])[0] >= 0.72 for i in c['colors']) >= len(c['colors']) - 1]
print('3-4 colour combos', len(three_four), 'all light', len(light), 'all but one light', len(mostly))
print('all light:', [c['n'] for c in light])
