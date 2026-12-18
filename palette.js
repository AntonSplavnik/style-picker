// Colour maths and design tokens for the universal style picker. Plain script: index.html loads it as
// window.Palette, and Node loads it with require('./palette.js'). See AGENTS.md for what each token is for.
(function (root) {
  // ---- OKLCH <-> sRGB, and WCAG contrast
  const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const fromLinear = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  const hexToRgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const rgbToHex = (rgb) => '#' + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0')).join('');

  /** [lightness 0-1, chroma, hue in degrees] */
  function hexToOklch(hex) {
    const [r, g, b] = hexToRgb(hex).map(toLinear);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
  }
  function oklchToLinear(L, C, H) {
    const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  }
  /** The colour as hex, with chroma lowered until it fits in sRGB. */
  function oklch(L, C, H) {
    L = Math.min(1, Math.max(0, L));
    let lin = oklchToLinear(L, C, H);
    while (C > 0 && lin.some((c) => c < -1e-4 || c > 1 + 1e-4)) lin = oklchToLinear(L, (C = Math.max(0, C - 0.002)), H);
    return rgbToHex(lin.map(fromLinear));
  }
  const luminance = (hex) => { const [r, g, b] = hexToRgb(hex).map(toLinear); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  /** Moves lightness away from the surfaces until the colour reaches the ratio on every one of them. */
  function readable(L, C, H, surfaces, ratio, darker) {
    for (let i = 0; i < 100; i++) {
      const hex = oklch(L, C, H);
      if (surfaces.every((s) => contrast(hex, s) >= ratio)) return hex;
      L += darker ? -0.01 : 0.01;
    }
    return oklch(L, C, H);
  }

  // ---- palettes
  /** The same hue, light and soft. Darker colours stay a little darker than lighter ones. */
  function pastel(hex) {
    const [L, C, H] = hexToOklch(hex);
    if (C < 0.03) return oklch(Math.max(L, 0.84), C, H);
    return oklch(Math.min(0.93, Math.max(L, 0.8 + 0.1 * L)), Math.min(C, 0.11), H);
  }

  /** Which colour plays which part: the most vivid leads as the accent, greys and black come last. Returns indexes. */
  function roleOrder(hexes) {
    const score = (hex) => { const [L, C] = hexToOklch(hex); return C < 0.03 ? -1 : C * (1 - Math.abs(L - 0.72)); };
    const order = hexes.map((_, i) => i);
    const lead = order.reduce((best, i) => (score(hexes[i]) > score(hexes[best]) ? i : best), 0);
    const rest = order.filter((i) => i !== lead).sort((a, b) => (score(hexes[a]) < 0) - (score(hexes[b]) < 0));
    return [lead, ...rest];
  }

  const ROLES = ['accent', 'second', 'third', 'fourth'];
  /** Greys: [hue, chroma]. A null hue takes the accent's. */
  const GREYS = { graphite: [0, 0], warm: [75, 0.01], cool: [250, 0.012], tinted: [null, 0.012] };

  /**
   * One combination from the book, ready to use. `colors` is in role order (the accent first), `book` in the order the
   * book draws them. Each colour carries its name, the printed hex and the hex to use (pastel, if asked).
   */
  function pick(data, number, { pastel: soft = false } = {}) {
    const combo = data.combinations.find((c) => c.number === Number(number));
    if (!combo) return null;
    const book = combo.colors.map((id) => {
      const c = data.colors[id - 1];
      return { id, name: c.name, family: c.family, cmyk: c.cmyk, printed: c.hex, hex: soft ? pastel(c.hex) : c.hex };
    });
    const colors = roleOrder(book.map((c) => c.printed)).map((i, k) => ({ ...book[i], role: ROLES[k] }));
    return { number: combo.number, pastel: soft, book, colors, hexes: colors.map((c) => c.hex) };
  }

  /** Every token for one theme. `hexes` are in role order: the first is the accent. */
  function tokens(hexes, { greys = 'warm', mode = 'light' } = {}) {
    const dark = mode === 'dark';
    const [aL, aC, aH] = hexToOklch(hexes[0]);
    const [nh, nc] = GREYS[greys] ?? GREYS.warm;
    const gh = nh ?? aH;
    const g = (l) => oklch(l, nc, gh);
    const t = dark
      ? { bg: g(0.185), surface: g(0.215), raised: g(0.265), border: g(0.3), track: g(0.42), text: g(0.94) }
      : { bg: g(0.99), surface: g(0.968), raised: g(0.932), border: g(0.895), track: g(0.8), text: g(0.24) };
    const surfaces = [t.bg, t.surface, t.raised];
    t['text-2'] = readable(dark ? 0.8 : 0.42, nc, gh, surfaces, 7, !dark);
    t['text-3'] = readable(dark ? 0.66 : 0.52, nc, gh, surfaces, 4.5, !dark);

    // Dark text on light fills, white on deep ones. A middling colour that suits neither moves as little as it must.
    const darkOn = (c, h) => oklch(0.24, Math.min(c, 0.05), h);
    const onFill = (fill, c, h) => (contrast(darkOn(c, h), fill) >= contrast('#ffffff', fill) ? darkOn(c, h) : '#ffffff');
    let fill = hexes[0];
    for (let step = 0.01; contrast(onFill(fill, aC, aH), fill) < 4.5 && step < 0.4; step += 0.01) {
      const lighter = oklch(aL + step, aC, aH), darker = oklch(aL - step, aC, aH);
      if (contrast(darkOn(aC, aH), lighter) >= 4.5) fill = lighter;
      else if (contrast('#ffffff', darker) >= 4.5) fill = darker;
    }
    t.accent = fill;
    t['on-accent'] = onFill(fill, aC, aH);
    t['accent-soft'] = dark ? oklch(0.31, Math.min(aC * 0.45, 0.045), aH) : oklch(0.935, Math.min(aC * 0.5, 0.045), aH);
    const textOf = (hex, against) => {
      const [l, c, h] = hexToOklch(hex);
      // Greys and black stay grey: only real colours get their chroma raised for light backgrounds.
      return dark ? readable(Math.max(l, 0.78), c, h, against, 4.5, false)
        : readable(0.55, c < 0.03 ? c : Math.min(Math.max(c, 0.08) * 1.3, 0.15), h, against, 4.5, true);
    };
    t['accent-text'] = textOf(hexes[0], [...surfaces, t['accent-soft']]);
    t['accent-line'] = dark ? readable(Math.max(aL, 0.78), aC, aH, [t.surface, t['accent-soft']], 3, false)
      : readable(0.62, Math.min(aC * 1.6, 0.17), aH, [t.surface, t.bg, t['accent-soft']], 3, true);
    hexes.forEach((hex, i) => {
      const [, c, h] = hexToOklch(hex);
      t[`c${i + 1}`] = hex;
      t[`c${i + 1}-on`] = onFill(hex, c, h);
      t[`c${i + 1}-text`] = textOf(hex, surfaces);
    });
    return t;
  }

  /** The contrast every theme promises. Fills from the book (cN with cN-on) are reported but can fall short. */
  function checks(t) {
    const list = [
      ['Text, hints on controls', 'text-3', 'raised', 4.5],
      ['Secondary text', 'text-2', 'surface', 7],
      ['Accent text', 'accent-text', 'surface', 4.5],
      ['Text on accent', 'on-accent', 'accent', 4.5],
      ['Focus ring, switch', 'accent-line', 'surface', 3],
    ];
    for (let i = 1; t[`c${i}`]; i++) {
      list.push([`Colour ${i} as text`, `c${i}-text`, 'bg', 4.5], [`Text on colour ${i}`, `c${i}-on`, `c${i}`, 4.5]);
    }
    return list.map(([label, fg, bg, need]) => {
      const ratio = contrast(t[fg], t[bg]);
      return { label, fg, bg, need, ratio, ok: ratio >= need };
    });
  }

  const describe = (choice) => `Wada no. ${choice.number}: ${choice.book.map((c) => c.name).join(', ')}${choice.pastel ? ', pastel version' : ''}`;
  const block = (t, indent) => Object.entries(t).map(([k, v]) => `${indent}--${k}: ${v};`).join('\n');

  /** CSS for both themes: light by default, dark when the system asks, and data-theme on <html> to force either. */
  function css(choice, { greys = 'warm' } = {}) {
    const light = tokens(choice.hexes, { greys, mode: 'light' }), dark = tokens(choice.hexes, { greys, mode: 'dark' });
    return `/* ${describe(choice)}. Greys: ${greys}.
   From Sanzo Wada, A Dictionary of Color Combinations. Made with the universal style picker. */
:root {
  color-scheme: light;
${block(light, '  ')}
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
${block(dark, '    ')}
  }
}
:root[data-theme="dark"] {
  color-scheme: dark;
${block(dark, '  ')}
}`;
  }

  function json(choice, { greys = 'warm' } = {}) {
    return {
      name: describe(choice),
      source: 'Sanzo Wada, A Dictionary of Color Combinations',
      number: choice.number,
      pastel: choice.pastel,
      greys,
      colors: choice.colors.map(({ role, name, hex, printed, cmyk }) => ({ role, name, hex, printed, cmyk })),
      tokens: { light: tokens(choice.hexes, { greys, mode: 'light' }), dark: tokens(choice.hexes, { greys, mode: 'dark' }) },
    };
  }

  /** A note to hand an agent: the colours, what each token is for, and the CSS. */
  function brief(choice, { greys = 'warm' } = {}) {
    const n = choice.colors.length;
    return `# Palette: ${describe(choice)}

From Sanzo Wada, *A Dictionary of Color Combinations*, combination no. ${choice.number}${choice.pastel ? ', made pastel (same hues, lighter and softer)' : ', as printed'}. Greys: ${greys}.

Colours, by role:
${choice.colors.map((c, i) => `- ${c.role} (--c${i + 1}): ${c.name}, ${c.hex}${choice.pastel ? ` (printed ${c.printed})` : ''}`).join('\n')}

How to use the tokens:
- Page --bg, cards and sidebars --surface, controls and inputs --raised, lines --border, strong lines and empty tracks --track.
- Text --text; secondary --text-2; hints and counts --text-3.
- Primary buttons: --accent with --on-accent text. Selected rows and pressed states: --accent-soft. Links and accent-coloured text: --accent-text. Focus rings, switches that are on, active borders: --accent-line.
- Categories, tags and chart series: --c1 to --c${n} as fills with --cN-on text on them; as text or icons, use --cN-text.
- Don't use the --cN fills as text colours, and don't put text on --accent-soft other than --text or --accent-text.

Every text token reaches WCAG AA (4.5:1) on --bg, --surface and --raised in both themes, --text-2 reaches 7:1, and --accent-line reaches 3:1.

\`\`\`css
${css(choice, { greys })}
\`\`\`
`;
  }

  const api = { hexToOklch, oklch, contrast, luminance, readable, pastel, roleOrder, ROLES, GREYS, pick, tokens, checks, describe, css, json, brief };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Palette = api;
})(this);
