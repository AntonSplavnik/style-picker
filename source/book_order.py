# Orders each 3 and 4 colour combination the way the book draws it: finds its swatch blocks on the page, then gives
# the combination's colours to the blocks in whichever order matches best overall.
import sys, json, glob, os, statistics, itertools
render, book = sys.argv[1:3]
data = json.load(open(book))
def read_ppm(path):
    d = open(path, 'rb').read(); p = d.split(maxsplit=4); w, h = int(p[1]), int(p[2])
    return w, h, p[4][-w*h*3:]
files = {int(os.path.basename(f)[2:-4]): f for f in glob.glob(os.path.join(render, 'p-*.ppm'))}
hexrgb = lambda h: [int(h[i:i+2], 16) for i in (1, 3, 5)]
dist = lambda a, b: sum((a[i]-b[i])**2 for i in range(3)) ** 0.5
placed, failed = 0, []
for combo in data['combos']:
    n, members = combo['n'], combo['colors']
    if n <= 120: page, part = 28 + (n-1)//2, 'top' if (n-1) % 2 == 0 else 'bottom'
    elif n <= 240: page, part = 90 + (n-121)//2, 'top' if (n-121) % 2 == 0 else 'bottom'
    else: page, part = 152 + (n-241), 'all'
    w, h, px = read_ppm(files[page])
    paper = [statistics.median(px[(y*w+x)*3+c] for x in range(int(w*.55), int(w*.9), 2) for y in range(int(h*.9), int(h*.97), 2)) for c in range(3)]
    color = lambda x, y: [min(255, px[(y*w+x)*3+k] * 255 / paper[k]) for k in range(3)]
    def patch(x, y, r=3):
        cs = [color(min(w-1, max(0, x+dx)), min(h-1, max(0, y+dy))) for dx in range(-r, r+1) for dy in range(-r, r+1)]
        return [statistics.median(c[k] for c in cs) for k in range(3)]
    inked = lambda c: dist(c, [255, 255, 255]) > 28
    y0, y1 = {'top': (0, h//2), 'bottom': (h//2, h), 'all': (0, h)}[part]
    xs = range(int(w*.12), int(w*.97))
    # Rows mostly covered by swatches, not text.
    rows = [y for y in range(y0, y1) if sum(inked(color(x, y)) for x in xs[::3]) > len(xs[::3]) * (0.45 if part != 'all' else 0.2)]
    if not rows: failed.append(n); continue
    # The swatches are one unbroken run of rows. Rules and text under them are separate, shorter runs.
    runs, start = [], rows[0]
    for a, b in zip(rows, rows[1:] + [None]):
        if b is None or b - a > 2:
            runs.append((start, a))
            start = b
    top, bottom = max(runs, key=lambda r: r[1] - r[0])
    if len(members) <= 3:
        y = (top + bottom) // 2
        line = [x for x in xs if inked(color(x, y))]
        if not line: failed.append(n); continue
        left, right = line[0], line[-1]
        part_width = (right - left) / len(members)
        blocks = [patch(int(left + part_width * (i + 0.5)), y) for i in range(len(members))]
    else:
        third = (bottom - top) / 3
        mid = top + third * 1.5
        line = [x for x in xs if inked(color(x, int(mid)))]
        if not line: failed.append(n); continue
        left, right = line[0], line[-1]
        center = (left + right) // 2
        blocks = [patch(center, int(top + third * 0.5)), patch(int(left + (right-left) * 0.25), int(mid)),
                  patch(int(left + (right-left) * 0.75), int(mid)), patch(center, int(top + third * 2.5))]
    targets = {i: hexrgb(data['colors'][i]['hex']) for i in members}
    best = min(itertools.permutations(members), key=lambda order: sum(dist(blocks[k], targets[i]) for k, i in enumerate(order)))
    cost = sum(dist(blocks[k], targets[i]) for k, i in enumerate(best)) / len(best)
    if cost > 70: failed.append(n); continue
    combo['colors'] = list(best)
    combo['ordered'] = True
    placed += 1
print('placed', placed, 'failed', failed)
json.dump(data, open(book, 'w'), ensure_ascii=False, separators=(',', ':'))
names = [x['name'] for x in data['colors']]
for n in (5, 6, 1, 2, 55, 120, 175, 176, 269, 213, 317, 348):
    x = next(x for x in data['combos'] if x['n'] == n); print(n, x.get('ordered', False), [names[i] for i in x['colors']])
