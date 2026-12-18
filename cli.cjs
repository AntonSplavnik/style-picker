#!/usr/bin/env node
// The universal style picker for agents and terminals. Run with no arguments for help.
const data = require('./wada.js');
const Palette = require('./palette.js');

const HELP = `Universal style picker: the 348 colour combinations of Sanzo Wada's A Dictionary of Color Combinations.

  node cli.cjs --light <number> --dark <number> [--greys matched|neutral|warm|cool] [--format brief|css|json|hex]
      A theme: one combination for light and one for dark. Default format: brief, a note for an agent with the CSS.
      Greys are matched to each theme's base colour unless you choose others.
  node cli.cjs <number> [...]
      The same combination for both themes.
  node cli.cjs --list [--size 2|3|4] [--suits light|dark] [--has "<colour name>"] [--family <word>] [--light]
      Combinations, one per line: number, hexes, names. --light keeps those whose colours are all light as printed.
  node cli.cjs --color "<colour name>"
      One of the 159 colours: hex, CMYK, family and the combinations it's in.

Examples:
  node cli.cjs --light 176 --dark 155 --format css
  node cli.cjs --list --size 3 --suits dark
  node cli.cjs --list --size 3 --has "Hermosa Pink"
`;

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const value = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : fallback; };
const fail = (message) => { console.error(message); process.exit(1); };
const findColors = (name) => data.colors.filter((c) => c.name.toLowerCase().includes(name.toLowerCase()));

if (!args.length || flag('help')) {
  console.log(HELP);
} else if (flag('color')) {
  const name = value('color');
  const found = name ? findColors(name) : [];
  if (!found.length) fail(`No colour called “${name}”. Try part of a name, such as "pink".`);
  for (const c of found) {
    console.log(`${c.name} (id ${c.id})  ${c.hex}  C${c.cmyk[0]} M${c.cmyk[1]} Y${c.cmyk[2]} K${c.cmyk[3]}  ${c.family}\n  in combinations: ${c.combinations.join(' ')}`);
  }
} else if (flag('list')) {
  const size = value('size');
  const has = value('has');
  const family = value('family');
  const ids = has ? new Set(findColors(has).map((c) => c.id)) : null;
  if (ids && !ids.size) fail(`No colour called “${has}”.`);
  const rows = data.combinations.filter((k) =>
    (!size || k.colors.length === Number(size)) &&
    (!ids || k.colors.some((id) => ids.has(id))) &&
    (!family || k.colors.some((id) => data.colors[id - 1].family.toLowerCase().includes(family.toLowerCase()))) &&
    (!value('suits') || Palette.suits(k.colors.map((id) => data.colors[id - 1].hex))[value('suits')]) &&
    (!flag('light') || k.colors.every((id) => Palette.hexToOklch(data.colors[id - 1].hex)[0] >= 0.72)));
  for (const k of rows) {
    const colors = k.colors.map((id) => data.colors[id - 1]);
    const fit = Palette.suits(colors.map((c) => c.hex));
    const tag = [fit.light && 'light', fit.dark && 'dark'].filter(Boolean).join('+') || '-';
    console.log(`${String(k.number).padStart(3)}  ${tag.padEnd(10)}  ${colors.map((c) => c.hex).join(' ')}  ${colors.map((c) => c.name).join(', ')}`);
  }
  console.error(`${rows.length} combinations`);
} else {
  const light = value('light') ?? (args[0].startsWith('--') ? undefined : args[0]);
  const dark = value('dark') ?? light;
  const theme = light && Palette.theme(data, { light: Number(light), dark: Number(dark) });
  if (!theme) fail(`Give a combination number from 1 to 348, or --light <number> --dark <number>.`);
  const greys = value('greys', 'matched');
  if (!(greys in Palette.GREYS)) fail(`Greys can be ${Object.keys(Palette.GREYS).join(', ')}.`);
  const format = value('format', 'brief');
  if (format === 'css') console.log(Palette.css(theme, { greys }));
  else if (format === 'json') console.log(JSON.stringify(Palette.json(theme, { greys }), null, 2));
  else if (format === 'hex') {
    for (const mode of ['light', 'dark']) {
      console.log(`${mode}: no. ${theme[mode].number}`);
      console.log(theme[mode].colors.map((c) => `  ${c.hex}  ${c.role}  ${c.name}`).join('\n'));
    }
  } else if (format === 'brief') console.log(Palette.brief(theme, { greys }));
  else fail('Formats: brief, css, json, hex.');
}
