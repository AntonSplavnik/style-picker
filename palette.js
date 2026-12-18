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

  // ---- roles, as in 60-30-10: a calm base for most of the screen, a second colour for navigation and
  // selection, and the most vivid one as a scarce accent

  // A colour can be a theme's background family if it is dark and calm enough (dark), or light and calm enough (light).
  const DARK_BASE = ([L, C]) => L <= 0.45 && C <= 0.13;
  const LIGHT_BASE = ([L, C]) => L >= 0.8 && C <= 0.13;

  /**
   * Which colour plays which part in one theme. The base fills most of the screen through the greys: in a dark theme
   * the darkest calm colour, in a light theme the lightest, or else the calmest colour of all. The accent is the most
   * vivid of the rest, judged against that theme's page. The others keep the book's order.
   * Returns indexes into `hexes`: accent first, base last.
   */
  function roleOrder(hexes, mode = 'light') {
    const lch = hexes.map(hexToOklch);
    const all = hexes.map((_, i) => i);
    const calm = (i) => lch[i][1] + 0.15 * (1 - Math.abs(lch[i][0] - 0.5) * 2);
    const fits = all.filter((i) => (mode === 'dark' ? DARK_BASE : LIGHT_BASE)(lch[i]));
    const base = fits.length
      ? fits.reduce((b, i) => ((mode === 'dark' ? lch[i][0] + lch[i][1] < lch[b][0] + lch[b][1] : lch[i][0] - lch[i][1] > lch[b][0] - lch[b][1]) ? i : b))
      : all.reduce((b, i) => (calm(i) < calm(b) ? i : b), 0);
    const target = mode === 'dark' ? 0.7 : 0.6;
    const vivid = (i) => lch[i][1] * (1 - Math.abs(lch[i][0] - target));
    const rest = all.filter((i) => i !== base);
    const accent = rest.reduce((b, i) => (vivid(i) > vivid(b) ? i : b), rest[0]);
    return [accent, ...rest.filter((i) => i !== accent), base];
  }

  /**
   * Which themes a combination suits. Dark: it has a dark calm colour for the page and a colour that shows up on it.
   * Light: it has a light calm colour for the page and a colour with enough depth to act on.
   */
  function suits(hexes) {
    const lch = hexes.map(hexToOklch);
    const others = (i) => lch.filter((_, k) => k !== i);
    const dark = lch.some((c, i) => DARK_BASE(c) && others(i).some(([L, C]) => L >= 0.5 && C >= 0.08));
    const light = lch.some((c, i) => LIGHT_BASE(c) && others(i).some(([L, C]) => L <= 0.8 && C >= 0.08));
    return { dark, light };
  }
  const roleNames = (n) => Array.from({ length: n }, (_, k) => (k === 0 ? 'accent' : k === n - 1 ? 'base' : k === 1 ? 'second' : 'third'));

  /** Greys: null takes the base colour's hue and some of its chroma, as Radix pairs each colour with its own grey. */
  const GREYS = { matched: null, neutral: [0, 0], warm: [75, 0.01], cool: [250, 0.012] };

  // ---- scales, laid out as Radix does: 1-2 backgrounds, 3-5 fills (normal, hover, selected), 6-8 borders,
  // 9 the solid colour, 10 its hover, 11 text, 12 strong text
  const LIGHT = [0.993, 0.982, 0.962, 0.938, 0.912, 0.879, 0.832, 0.766];
  const DARK = [0.168, 0.196, 0.24, 0.276, 0.31, 0.35, 0.41, 0.49];
  /** How much of the colour's chroma steps 1-8 keep. The light and dark ends keep more than mixing would, so tints don't go grey. */
  const SHARE = [0.1, 0.18, 0.32, 0.44, 0.54, 0.62, 0.72, 0.84];

  /** A solid fill and the text on it: dark or white, whichever reads better. A middling fill moves as little as it must. */
  function solid(hex) {
    const [L, C, H] = hexToOklch(hex);
    const darkOn = oklch(0.22, Math.min(C, 0.05), H);
    const on = (f) => (contrast(darkOn, f) >= contrast('#ffffff', f) ? darkOn : '#ffffff');
    let fill = hex;
    for (let step = 0.01; contrast(on(fill), fill) < 4.5 && step < 0.5; step += 0.01) {
      const lighter = oklch(L + step, C, H), darker = oklch(L - step, C, H);
      if (contrast(darkOn, lighter) >= 4.5) fill = lighter;
      else if (contrast('#ffffff', darker) >= 4.5) fill = darker;
    }
    return [fill, on(fill)];
  }

  /**
   * A quiet tint of a colour for large selected areas, such as a selected card or row. Radix's light steps stay near
   * 0.03 chroma; a tint stronger than that fights the page around it.
   */
  function quiet(hex, dark) {
    const [, C, H] = hexToOklch(hex);
    return dark ? oklch(0.28, Math.min(C * 0.4, 0.055), H) : oklch(0.94, Math.min(C * 0.35, 0.04), H);
  }

  /**
   * A panel tinted by a colour, for a sidebar or a preview: at the lightness of the greys' surface, so text reads on it
   * as it does on --surface, with enough chroma to carry the colour's hue across a large area.
   */
  function tinted(hex, dark) {
    const [, C, H] = hexToOklch(hex);
    return dark ? oklch(DARK[1], Math.min(C * 0.4, 0.05), H) : oklch(LIGHT[1] - 0.006, Math.min(C * 0.35, 0.035), H);
  }

  /**
   * Turns a hue toward the accent, as Material's harmonize does: by half the difference, at most 15 degrees. Colours
   * that aren't the palette's, such as categories and warnings, then sit with it rather than against it.
   */
  function harmonize(hue, toward) {
    const diff = ((toward - hue + 540) % 360) - 180;
    return (hue + Math.sign(diff) * Math.min(Math.abs(diff) * 0.5, 15) + 360) % 360;
  }

  /** Four steady category hues: green, blue, purple and amber. Stable across palettes, so people learn them. */
  const CATEGORY_HUES = [145, 245, 315, 75];

  /** One colour's 12 steps for one theme. In light, step 9 is the book's colour itself. */
  function scale(hex, dark) {
    const [L, C, H] = hexToOklch(hex);
    const steps = (dark ? DARK : LIGHT).map((l, i) => oklch(l, C * SHARE[i], H));
    // A dark colour has to be lifted to show on a dark page, and dark themes calm their accents a little.
    const nine = dark ? oklch(Math.min(0.86, Math.max(0.56, L)), C * 0.92, H) : L > 0.9 ? oklch(0.88, C, H) : hex;
    const [nL, nC] = hexToOklch(nine);
    const ten = oklch(dark || nL < 0.5 ? nL + 0.04 : nL - 0.04, nC, H);
    const grey = C < 0.03;
    const text = dark ? readable(Math.max(0.76, L), grey ? C : Math.min(C, 0.16), H, steps.slice(0, 5), 4.5, false)
      : readable(0.52, grey ? C : Math.min(Math.max(C, 0.05) * 1.1, 0.17), H, steps.slice(0, 5), 4.5, true);
    const strong = dark ? readable(0.93, Math.min(C, 0.05), H, steps.slice(0, 5), 9, false)
      : readable(0.28, Math.min(C, 0.08), H, steps.slice(0, 5), 9, true);
    return [...steps, nine, ten, text, strong];
  }

  /**
   * The greys, tinted by the base colour unless other greys are asked for. A base that suits the theme (a deep colour
   * in dark, a pale one in light) lends them more of its colour, so the page is recognisably that colour.
   */
  function greyScale(baseHex, dark, greys) {
    const [bL, bC, bH] = hexToOklch(baseHex);
    const fits = (dark ? DARK_BASE : LIGHT_BASE)([bL, bC]);
    const share = dark ? (fits ? 0.8 : 0.45) : fits ? 0.5 : 0.2;
    const most = dark ? (fits ? 0.05 : 0.035) : fits ? 0.03 : 0.018;
    const [H, C] = GREYS[greys] ?? [bH, Math.min(Math.max(bC * share, 0.004), most)];
    const steps = (dark ? DARK : LIGHT).map((l) => oklch(l, C, H));
    const backs = steps.slice(0, 5);
    return [...steps, oklch(dark ? 0.6 : 0.62, C, H), oklch(dark ? 0.66 : 0.56, C, H),
      readable(dark ? 0.72 : 0.5, C, H, backs, 4.5, !dark), readable(dark ? 0.94 : 0.24, C, H, backs, 12, !dark)];
  }

  /**
   * One combination from the book, ready for one theme. `colors` is in role order for that theme (accent first, base
   * last), `book` in the order the book draws them.
   */
  function pick(data, number, mode = 'light') {
    const combo = data.combinations.find((c) => c.number === Number(number));
    if (!combo) return null;
    const book = combo.colors.map((id) => {
      const c = data.colors[id - 1];
      return { id, name: c.name, family: c.family, cmyk: c.cmyk, hex: c.hex };
    });
    const names = roleNames(book.length);
    const colors = roleOrder(book.map((c) => c.hex), mode).map((i, k) => ({ ...book[i], role: names[k] }));
    return { number: combo.number, mode, book, colors, hexes: colors.map((c) => c.hex), suits: suits(book.map((c) => c.hex)) };
  }

  /** A theme: one combination for light and one for dark, which may be the same. */
  function theme(data, { light, dark }) {
    const l = pick(data, light, 'light'), d = pick(data, dark ?? light, 'dark');
    return l && d ? { light: l, dark: d } : null;
  }

  /**
   * Every token for one theme. `hexes` are in role order: accent first, base last.
   *
   * How far a combination reaches depends on its size, so a bigger one shows more of itself:
   * - Two colours: the base tints the greys and the accent marks actions. There's no second colour, so selection takes
   *   a quiet form of the accent, as macOS's accent colour does.
   * - Three: the second colour also tints navigation (--second-surface, for a sidebar) and marks selection.
   * - Four: the third colour tints one large area of its own, such as a preview or a hero (--third-surface), as
   *   Material's tertiary colour balances the other two. With fewer colours those tokens stay grey.
   */
  function tokens(hexes, { greys = 'matched', mode = 'light' } = {}) {
    const dark = mode === 'dark';
    const count = hexes.length;
    const sel = count >= 3 ? 1 : 0;
    const n = greyScale(hexes[hexes.length - 1], dark, greys);
    const scales = hexes.map((hex) => scale(hex, dark));
    const [, gC, gH] = hexToOklch(n[3]);
    const t = { bg: n[0], surface: n[1], raised: n[2], hover: n[3], border: n[5], track: n[7], text: n[11] };
    t['second-surface'] = count >= 3 ? tinted(hexes[1], dark) : t.surface;
    t['third-surface'] = count >= 4 ? tinted(hexes[2], dark) : t.surface;
    const backs = [t.bg, t.surface, t.raised, t.hover, t['second-surface'], t['third-surface']];
    t['text-2'] = readable(dark ? 0.82 : 0.4, gC, gH, backs, 7, !dark);
    t['text-3'] = readable(hexToOklch(n[10])[0], gC, gH, backs, 4.5, !dark);
    // Text in a colour has to read on the page and on its own tints.
    const ink = (hex, against) => { const [l, c, h] = hexToOklch(hex); return readable(l, c, h, against, 4.5, !dark); };
    const mark = (hex, against) => { const [l, c, h] = hexToOklch(hex); return readable(l, c, h, against, 3, !dark); };

    const [a, s] = [scales[0], scales[sel]];
    const [, , aH] = hexToOklch(hexes[0]);
    [t.accent, t['on-accent']] = solid(a[8]);
    t['accent-hover'] = a[9];
    t['accent-soft'] = quiet(hexes[0], dark);
    t['accent-text'] = ink(a[10], [...backs, t['accent-soft']]);
    t['accent-line'] = mark(a[7], [t.bg, t.surface, t['accent-soft']]);
    [t.second, t['on-second']] = solid(s[8]);
    t['second-soft'] = quiet(hexes[sel], dark);
    t['second-text'] = ink(s[10], [...backs, t['second-soft']]);
    t['second-line'] = mark(s[7], [t.bg, t.surface, t['second-surface'], t['second-soft']]);
    if (count >= 4) {
      t['third-soft'] = quiet(hexes[2], dark);
      t['third-text'] = ink(scales[2][10], [...backs, t['third-soft']]);
    } else [t['third-soft'], t['third-text']] = [t.raised, t['text-2']];
    // Categories and the warning aren't the palette's colours: steady hues, harmonized toward the accent.
    CATEGORY_HUES.forEach((hue, i) => {
      const h = harmonize(hue, aH);
      t[`cat-${i + 1}-soft`] = dark ? oklch(0.28, 0.045, h) : oklch(0.95, 0.03, h);
      t[`cat-${i + 1}`] = dark ? readable(0.78, 0.11, h, [...backs, t[`cat-${i + 1}-soft`]], 4.5, false)
        : readable(0.5, 0.12, h, [...backs, t[`cat-${i + 1}-soft`]], 4.5, true);
    });
    // Amber unless the accent is itself orange or amber; then a yellower amber, so a warning never looks like an action.
    const warnHue = Math.abs(((aH - 60 + 540) % 360) - 180) < 35 ? 95 : 65;
    t.warning = dark ? readable(0.82, 0.13, warnHue, backs, 4.5, false) : readable(0.55, 0.13, warnHue, backs, 4.5, true);
    // Every theme has --c1 to --c4, so a light and a dark combination of different sizes give the same tokens.
    // Missing ones repeat the second colour.
    while (scales.length < 4) scales.push(scales[1]);
    scales.forEach((sc, i) => {
      const c = `c${i + 1}`;
      [t[c], t[`${c}-on`]] = solid(sc[8]);
      t[`${c}-soft`] = sc[2];
      t[`${c}-text`] = ink(sc[10], [...backs, sc[2]]);
    });
    n.forEach((hex, k) => (t[`grey-${k + 1}`] = hex));
    scales.forEach((sc, i) => sc.forEach((hex, k) => (t[`c${i + 1}-${k + 1}`] = hex)));
    return t;
  }

  /** The contrast every theme keeps. test.cjs checks these for every combination. */
  function checks(t) {
    const list = [
      ['Hints on controls', 'text-3', 'raised', 4.5],
      ['Secondary text', 'text-2', 'surface', 7],
      ['Text on a selected row', 'text', 'second-soft', 4.5],
      ['Accent text', 'accent-text', 'surface', 4.5],
      ['Text on accent', 'on-accent', 'accent', 4.5],
      ['Text on second', 'on-second', 'second', 4.5],
      ['Focus ring, switch', 'accent-line', 'surface', 3],
      ['Selected outline', 'second-line', 'surface', 3],
      ['Hints on the second surface', 'text-3', 'second-surface', 4.5],
      ['Hints on the third surface', 'text-3', 'third-surface', 4.5],
      ['Third-colour text on its tint', 'third-text', 'third-soft', 4.5],
      ['Warning', 'warning', 'surface', 4.5],
    ];
    for (let i = 1; t[`cat-${i}`]; i++) list.push([`Category ${i} on its tint`, `cat-${i}`, `cat-${i}-soft`, 4.5]);
    for (let i = 1; t[`c${i}`]; i++) list.push([`Colour ${i} text on its tint`, `c${i}-text`, `c${i}-soft`, 4.5], [`Text on colour ${i}`, `c${i}-on`, `c${i}`, 4.5]);
    return list.map(([label, fg, bg, need]) => {
      const ratio = contrast(t[fg], t[bg]);
      return { label, fg, bg, need, ratio, ok: ratio >= need };
    });
  }

  /**
   * Motion tokens, the same in every theme. GUIDE.md, "Motion", says what they're for: ease-out for anything entering
   * or responding, leaving faster than entering, and no motion for what people do hundreds of times a day.
   */
  const MOTION = {
    'ease-out': 'cubic-bezier(0.23, 1, 0.32, 1)',
    'ease-in-out': 'cubic-bezier(0.77, 0, 0.175, 1)',
    'ease-drawer': 'cubic-bezier(0.32, 0.72, 0, 1)',
    'duration-press': '120ms',
    'duration-exit': '150ms',
    'duration-enter': '200ms',
    'duration-move': '300ms',
  };

  const one = (choice) => `Wada no. ${choice.number}: ${choice.book.map((c) => c.name).join(', ')}`;
  const describe = (th) => (th.light.number === th.dark.number ? one(th.light) : `light ${one(th.light)}; dark ${one(th.dark)}`);
  const block = (t, indent) => Object.entries(t).map(([k, v]) => `${indent}--${k}: ${v};`).join('\n');
  const rolesOf = (choice) => choice.colors.map((c) => `${c.role} ${c.name}`).join(', ');

  /** CSS for both themes: light by default, dark when the system asks, and data-theme on <html> to force either. */
  function css(th, { greys = 'matched' } = {}) {
    const light = tokens(th.light.hexes, { greys, mode: 'light' }), dark = tokens(th.dark.hexes, { greys, mode: 'dark' });
    return `/* ${describe(th)}. Greys: ${greys}.
   Light roles: ${rolesOf(th.light)}. Dark roles: ${rolesOf(th.dark)}.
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
}
/* Motion, the same in both themes: see GUIDE.md. With prefers-reduced-motion, keep fades and drop movement. */
:root {
${block(MOTION, '  ')}
}`;
  }

  function json(th, { greys = 'matched' } = {}) {
    const side = (choice) => ({ number: choice.number, colors: choice.colors.map(({ role, name, hex, cmyk }) => ({ role, name, hex, cmyk })) });
    return {
      name: describe(th),
      source: 'Sanzo Wada, A Dictionary of Color Combinations',
      greys,
      light: side(th.light),
      dark: side(th.dark),
      tokens: { light: tokens(th.light.hexes, { greys, mode: 'light' }), dark: tokens(th.dark.hexes, { greys, mode: 'dark' }) },
      motion: { ...MOTION },
    };
  }

  /** A note to hand an agent: the colours, where each goes, what each token is for, and the CSS. */
  function brief(th, { greys = 'matched' } = {}) {
    const roles = (choice, mode) => {
      const by = (role) => choice.colors.find((c) => c.role === role);
      const [second, third] = [by('second'), by('third')];
      return `${mode === 'light' ? 'Light' : 'Dark'} theme, Wada no. ${choice.number}:
${choice.colors.map((c, i) => `- ${c.role} (--c${i + 1}): ${c.name}, ${c.hex}`).join('\n')}
- About 60%: the greys, tinted by ${by('base').name}. Page, panels, cards, controls, text.
${second ? `- About 30%: ${second.name} tints navigation (--second-surface) and marks selected states.` : `- Two colours: every surface stays grey, and selection is a quiet ${by('accent').name}.`}
${third ? `- ${third.name} tints one featured area (--third-surface), such as a preview or a hero.\n` : ''}- About 10%: ${by('accent').name}, only for what to act on${second ? '' : ', and as a quiet tint for selection'}.`;
    };
    return `# Palette: ${describe(th)}

From Sanzo Wada, *A Dictionary of Color Combinations*. Greys: ${greys}. The light and dark themes ${th.light.number === th.dark.number ? 'share one combination' : 'use different combinations, each chosen for its theme'}; the token names are the same in both.

${roles(th.light, 'light')}

${roles(th.dark, 'dark')}

Where they go (60-30-10):
- About 60%: the greys, tinted by the base colour. Page, panels, cards, controls, text.
- About 30%: the second colour. --second-surface is the background of navigation, such as a sidebar. --second-soft goes behind everything selected or pressed (item, row, tab, chip, toggle), with --second-line as its outline. One colour for every kind of selection, so it's clear what "selected" looks like. A two-colour combination has no second colour: --second-surface is grey and selection is a quiet accent.
- A four-colour combination's third colour tints one featured area of its own, --third-surface, such as a preview, a hero or a chart's panel, with --third-soft and --third-text for things inside it. With fewer colours these stay grey.
- About 10%: the accent, only for what to act on: primary buttons, links, focus rings, switches that are on, progress. Never for labels, icons or selection, or it stops meaning "act".
- Large selected areas use the quiet tints --second-soft and --accent-soft, never solid colours: a strong tint fights the page around it.
- File types, labels and other categories: --cat-1 to --cat-4 (green, blue, purple, amber, harmonized toward the accent), on --cat-N-soft for badges. They stay the same across palettes, so people learn them. Warnings: --warning, kept clear of the accent's hue.
- The palette's own colours as categories, tags and chart series: --c1 to --c4 (a combination with fewer colours repeats its second colour). Tags are --cN-soft with --cN-text; solid markers are --cN with --cN-on.

How to use the tokens:
- Page --bg, panels and cards --surface, sidebars and other navigation --second-surface, a featured area (preview, hero) --third-surface, controls and inputs --raised, hover --hover, lines --border, strong lines and empty tracks --track.
- Text --text; secondary --text-2; hints and counts --text-3.
- Primary buttons --accent with --on-accent, hover --accent-hover. Selected and current items --second-soft with a --second-line outline. Links --accent-text. Focus rings and switches --accent-line.
- Every colour also has a 12-step scale, --cN-1 to --cN-12, and the greys --grey-1 to --grey-12, laid out as Radix does: 1-2 backgrounds, 3-5 fills (normal, hover, selected), 6-8 borders, 9 solid, 10 solid hover, 11 text, 12 strong text.
- Don't use a solid --cN or --cN-9 as a text colour; use --cN-text or --cN-11.

Using it well (the full guide with sources is GUIDE.md in the style picker):
- Neutral by default, colour for meaning: what to act on, where you are, what's selected, what needs attention. One meaning per colour, everywhere.
- One primary (accent) button per view. Secondary buttons are --raised with --text, not grey text, so they don't look disabled.
- Never colour alone: a selected row also has an outline or weight, an error a message, a category its name.
- Large areas get greys or quiet tints only. Colourful content (images, 3D, charts) sits on calm surroundings.
- Hover never uses the accent or the second colour; it's --hover.
- The palette's colours all appear together only in brand moments (logo, empty states, onboarding) and chart series.

Motion (the CSS ends with --ease-* and --duration-* tokens):
- Animate only what appears, leaves or is pressed: toasts, menus, popovers, dialogs, a switch's knob, content that arrives while on screen. Enter 200ms, leave 150ms, with --ease-out. Never ease-in.
- Hover, selection, keyboard navigation, shortcuts, sorting, filtering and tab switches change at once: people do them hundreds of times a day.
- Compact buttons press to scale(0.97) over 120ms; wide rows and cards don't scale.
- Only transform and opacity move. Never scale from 0: start at 0.95 with opacity 0. Use transitions and @starting-style, so motion can be interrupted.
- prefers-reduced-motion: keep fades, drop movement and scaling.

Every text token reaches WCAG AA (4.5:1) on --bg, --surface, --second-surface, --third-surface, --raised and --hover in both themes, and on its own tint. --text-2 reaches 7:1, --accent-line 3:1, and every solid fill reaches 4.5:1 with its -on text.

\`\`\`css
${css(th, { greys })}
\`\`\`
`;
  }

  const api = { hexToOklch, oklch, contrast, luminance, readable, roleOrder, suits, GREYS, MOTION, scale, greyScale, pick, theme, tokens, checks, describe, css, json, brief };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Palette = api;
})(this);
