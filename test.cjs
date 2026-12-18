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

// What the brief promises, for every combination, every choice of greys and both themes.
let palettes = 0;
const failures = [];
const need = (t, fg, bg, ratio, label) => {
  const r = P.contrast(t[fg], t[bg]);
  if (r < ratio) failures.push(`${label}: ${fg} on ${bg} ${r.toFixed(2)}`);
};
let suitsDark = 0, suitsLight = 0;
for (const k of data.combinations) {
  for (const mode of ['light', 'dark']) {
    const choice = P.pick(data, k.number, mode);
    assert.equal(choice.colors[0].role, 'accent');
    assert.equal(choice.colors.at(-1).role, 'base');
    // A combination that suits a theme gives it a base of the right kind: deep for dark, pale for light.
    const [baseL] = P.hexToOklch(choice.colors.at(-1).hex);
    if (mode === 'dark' && choice.suits.dark) { suitsDark++; assert.ok(baseL <= 0.45, `${k.number}: dark base`); }
    if (mode === 'light' && choice.suits.light) { suitsLight++; assert.ok(baseL >= 0.8, `${k.number}: light base`); }
    for (const greys of Object.keys(P.GREYS)) {
      const t = P.tokens(choice.hexes, { greys, mode });
      for (let i = 1; i <= 4; i++) assert.ok(t[`c${i}`] && t[`c${i}-text`], `${k.number}: --c${i}`);
      const label = `${k.number} ${greys} ${mode}`;
      palettes++;
      for (const back of ['bg', 'surface', 'raised', 'hover', 'second-surface', 'third-surface']) {
        need(t, 'text', back, 7, label);
        need(t, 'third-text', back, 4.5, label);
        need(t, 'text-2', back, 7, label);
        need(t, 'text-3', back, 4.5, label);
        need(t, 'accent-text', back, 4.5, label);
        need(t, 'second-text', back, 4.5, label);
        for (let i = 1; i <= 4; i++) need(t, `c${i}-text`, back, 4.5, label);
      }
      need(t, 'second-line', 'second-surface', 3, label);
      for (const back of ['bg', 'surface']) {
        need(t, 'accent-line', back, 3, label);
        need(t, 'second-line', back, 3, label);
      }
      for (const back of ['bg', 'surface', 'raised', 'hover']) {
        need(t, 'warning', back, 4.5, label);
        for (let i = 1; i <= 4; i++) need(t, `cat-${i}`, back, 4.5, label);
      }
      for (let i = 1; i <= 4; i++) need(t, `cat-${i}`, `cat-${i}-soft`, 4.5, label);
      need(t, 'on-accent', 'accent', 4.5, label);
      need(t, 'on-second', 'second', 4.5, label);
      need(t, 'text', 'accent-soft', 4.5, label);
      need(t, 'accent-text', 'accent-soft', 4.5, label);
      need(t, 'text', 'second-soft', 4.5, label);
      need(t, 'second-text', 'second-soft', 4.5, label);
      need(t, 'third-text', 'third-soft', 4.5, label);
      // A bigger combination reaches further: two colours keep every surface grey, three tint navigation, four
      // tint a third area too.
      const size = k.colors.length;
      if (size < 3) assert.equal(t['second-surface'], t.surface, `${label}: second surface`);
      if (size < 4) assert.equal(t['third-surface'], t.surface, `${label}: third surface`);
      if (size === 2) assert.equal(t['second-soft'], t['accent-soft'], `${label}: two colours select with the accent`);
      for (let i = 1; i <= 4; i++) {
        need(t, `c${i}-on`, `c${i}`, 4.5, label);
        need(t, `c${i}-text`, `c${i}-soft`, 4.5, label);
      }
      // In light, the accent is the book's colour unless text on it needed a nudge.
      if (mode === 'light') assert.ok(P.contrast(t.accent, choice.hexes[0]) < 1.5, `${label}: accent drifted from the book`);
    }
  }
}
assert.deepEqual(failures.slice(0, 20), [], `${failures.length} contrast failures`);

// A theme of two combinations gives the same token names in both themes.
const css = P.css(P.theme(data, { light: 176, dark: 2 }));
const names = (part) => [...part.matchAll(/--([\w-]+):/g)].map((m) => m[1]).join();
const motionAt = css.indexOf('/* Motion');
const [light, dark] = [css.slice(css.indexOf(':root {'), css.indexOf('@media')), css.slice(css.lastIndexOf(':root[data-theme="dark"]'), motionAt)];
assert.equal(names(light), names(dark));
// Motion comes once, after both themes, and matches what GUIDE.md shows.
assert.deepEqual(names(css.slice(motionAt)).split(','), Object.keys(P.MOTION));
const guide = require('node:fs').readFileSync(require('node:path').join(__dirname, 'GUIDE.md'), 'utf8');
for (const [k, v] of Object.entries(P.MOTION)) assert.ok(guide.includes(`--${k}: ${v};`), `GUIDE.md shows --${k}: ${v}`);

console.log(`ok: 159 colours, 348 combinations, ${palettes} theme palettes keep every contrast promise; ${suitsLight} suit light, ${suitsDark} suit dark`);
