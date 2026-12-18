# Finds the colour swatches down the left of each index page and samples them, white-balanced to the paper.
import sys, glob, os, statistics
def read_ppm(path):
    data = open(path, 'rb').read()
    parts = data.split(maxsplit=4)
    w, h = int(parts[1]), int(parts[2])
    return w, h, parts[4][-w*h*3:]
def px(img, x, y):
    w, h, d = img; i = (y * w + x) * 3
    return d[i], d[i+1], d[i+2]
out = []
for path in sorted(glob.glob(os.path.join(sys.argv[1], 'p-*.ppm'))):
    img = read_ppm(path); w, h, _ = img
    paper = [statistics.median(px(img, x, y)[c] for x in range(int(w*.55), int(w*.9), 3) for y in range(int(h*.9), int(h*.97), 3)) for c in range(3)]
    # walk down a column through the swatches
    xs = range(int(w*.05), int(w*.15))
    def rowcolor(y): return [statistics.median(px(img, x, y)[c] for x in xs) for c in range(3)]
    def differs(c): return sum(abs(c[i]-paper[i]) for i in range(3)) > 30
    runs, start = [], None
    for y in range(int(h*.04), int(h*.97)):
        d = differs(rowcolor(y))
        if d and start is None: start = y
        if not d and start is not None:
            if y - start > h*.04: runs.append((start, y))
            start = None
    if start is not None and int(h*.97) - start > h*.04: runs.append((start, int(h*.97)))
    swatches = []
    for a, b in runs:
        ys = range(a + (b-a)//4, b - (b-a)//4)
        c = [statistics.median(px(img, x, y)[k] for x in range(int(w*.06), int(w*.14)) for y in ys) for k in range(3)]
        bal = [min(255, round(c[k] * 255 / paper[k])) for k in range(3)]
        swatches.append('#%02x%02x%02x' % tuple(bal))
    print(os.path.basename(path), 'paper', paper, len(swatches), ' '.join(swatches))
