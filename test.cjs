// Checks the data against the book's structure, and that every palette keeps the promises the brief makes to agents.
// Run: node test.cjs
const assert = require('node:assert/strict');
const data = require('./wada.js');
const P = require('./palette.js');

assert.equal(data.colors.length, 159);
assert.equal(data.combinations.length, 348);
for (const k of data.combinations) {
  // The book's sections: 1-120 have 2 colours, 121-240 have 3, 241-348 have 4.
  assert.equal(k.colors.length, k.number <= 120 ? 2 : k.number <= 240 ? 3 : 4, `combination ${k.number}`);
  for (const id of k.colors) assert.ok(data.colors[id - 1].combinations.includes(k.number), `colour ${id} lists ${k.number}`);
}
for (const c of data.colors) assert.match(c.hex, /^#[0-9a-f]{6}$/);

// What the brief promises: text tokens reach 4.5:1 on every surface, --text-2 7:1, --accent-line 3:1.
let palettes = 0;
const failures = [];
for (const k of data.combinations) {
  for (const pastel of [false, true]) {
    const choice = P.pick(data, k.number, { pastel });
    for (const greys of Object.keys(P.GREYS)) {
      for (const mode of ['light', 'dark']) {
        const t = P.tokens(choice.hexes, { greys, mode });
        palettes++;
        const need = [['text-3', 4.5], ['text-2', 7], ['text', 7], ['accent-text', 4.5], ['accent-line', 3]];
        choice.hexes.forEach((_, i) => need.push([`c${i + 1}-text`, 4.5]));
        for (const surface of ['bg', 'surface', 'raised']) {
          for (const [token, ratio] of need) {
            if (token === 'accent-line' && surface === 'raised') continue;
            const r = P.contrast(t[token], t[surface]);
            if (r < ratio) failures.push(`${k.number} ${pastel ? 'pastel' : 'printed'} ${greys} ${mode}: ${token} on ${surface} ${r.toFixed(2)}`);
          }
        }
        if (P.contrast(t['on-accent'], t.accent) < 4.5) failures.push(`${k.number} ${mode}: on-accent`);
      }
    }
  }
}
assert.deepEqual(failures.slice(0, 20), [], `${failures.length} contrast failures`);
console.log(`ok: 159 colours, 348 combinations, ${palettes} palettes keep every contrast promise`);
