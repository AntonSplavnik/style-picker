# Using a palette in an interface: colour and motion

How to build screens with the tokens this picker gives (`node cli.cjs --light N --dark N`). AGENTS.md says which
colour plays which role and what each token is. This guide says **what deserves colour, what stays calm, and how
things should move**. It sums up the research listed at the end (December 2026). Follow it unless the project has its
own design system; where the two disagree, the project wins, and say so.

## 1. The principles

1. **Neutral by default, colour for meaning.** Most of a screen is the greys (tinted by the base colour). Colour goes
   where it tells people something: what they can act on, where they are, what's selected, what needs attention.
   Apple: reserve colour "for elements that truly benefit from emphasis, such as status indicators or primary actions."
   NN/g: the dominant and secondary colours should be "relatively neutral", and the accent is for "the primary call to
   action".
2. **One meaning per colour, everywhere.** Apple: "Avoid using the same color to mean different things." If the accent
   means "act", it never marks a label, a category or a selected row. If the second colour means "selected", it means
   that on every component.
3. **Never colour alone.** Pair colour with text, a shape, an icon or position: a selected row also has an outline or
   weight, an error also has a message, a category also has its name. About 1 in 12 men can't tell some hues apart.
4. **Fewer, stronger moments.** One primary button per view. Apple: "Refrain from adding color to the background of
   multiple controls." A screen with five accent buttons has no primary action.
5. **A bigger combination reaches further, but never louder.** Two colours: tinted greys and an accent. Three: the
   second colour also tints navigation. Four: the third tints one featured area. Large areas only ever get quiet tints
   (`--second-surface`, `--third-surface`, `--*-soft`), never solid colours.
6. **Content comes first.** Where the content is itself colourful (images, 3D models, video, charts), keep the
   chrome around it calm and close to neutral, so the colours people judge are the content's. Apple: use a monochrome
   toolbar over colourful content.

## 2. What to highlight, in order of importance

| What | How | Tokens |
|---|---|---|
| The one primary action in a view | Solid fill with its own text colour. Colour the background, not just the label | `--accent`, `--on-accent`, `--accent-hover` |
| Where you are and what's selected | Quiet tint plus an outline or weight. One look for every kind of selection | `--second-soft`, `--second-line`, `--second-text` |
| Keyboard focus | A 2px ring, always visible with the keyboard | `--accent-line` (3:1) |
| Things that are on or in progress | Switches that are on, progress bars, sliders' filled part | `--accent-line`, `--accent` |
| Links and text actions (Undo, Learn more) | Accent-coloured text, weight 500-600 | `--accent-text` |
| Status: warning, error, success | Its own colour and an icon or message. Never the accent's hue | `--warning`, `--cat-*` |
| Categories people learn (file types, labels) | Steady hues that don't change with the palette, with their names | `--cat-1` ... `--cat-4`, `--cat-N-soft` |
| Navigation as a region | The sidebar's background tinted by the second colour | `--second-surface` |
| One featured area | A preview, hero or chart panel tinted by the third colour | `--third-surface`, `--third-soft`, `--third-text` |
| Brand moments | Logo, empty states, onboarding, about. The one place every palette colour may appear at once | `--c1` ... `--c4` |
| Data series | Chart bars and lines in the palette's colours, with a legend | `--c1` ... `--c4` |

## 3. What stays calm

- Page, panels, cards, toolbars and inputs: the greys (`--bg`, `--surface`, `--raised`). Inputs are `--raised`; their
  focus ring is `--accent-line`.
- Secondary buttons: `--raised` with `--text`. Don't make them look disabled: NN/g warns that grey buttons can read as
  disabled, so keep their text at full `--text` contrast and give them a clear shape.
- Toolbar and sidebar icons: `--text-2`, or the category colour when the icon names a category. Apple tints sidebar
  icons with the accent by default, but use fixed colours only "if you use them sparingly" and they "serve a clear
  purpose".
- Body text `--text`, secondary `--text-2`, hints and counts `--text-3`. Never a solid palette colour as text: use
  `--cN-text` or `--cN-11`.
- Borders: `--border` for lines that separate, `--track` for strong lines and empty tracks.
- Hover: `--hover`, a small step from the surface. Hover never uses the accent or the second colour.

## 4. Components, token by token

| Component | Rest | Hover | Pressed / selected | Text |
|---|---|---|---|---|
| Page / panel / sidebar | `--bg` / `--surface` / `--second-surface` | | | `--text` |
| Primary button | `--accent` | `--accent-hover` | scale 0.97 | `--on-accent` |
| Secondary button | `--raised` | `--hover` or `--border` | scale 0.97 | `--text` |
| Icon button (toolbar) | transparent | `--hover` | `--second-soft` + `--second-line` ring | `--text-2`, pressed `--second-text` |
| Tab / segmented control | `--raised` track | `--hover` | `--second-soft` + `--second-line` | `--text` |
| Chip / filter | `--border` outline | `--hover` | `--second-soft` + `--second-line` | `--text-2`, on `--text` |
| List row / sidebar row | transparent | `--hover` | `--second-soft`, outline optional | `--text`, counts `--text-3` |
| Card / tile | `--surface` | `--raised` | `--second-soft` + 2px `--second-line` inset | `--text` |
| Input / search | `--raised` | | focus: 2px `--accent-line` | `--text`, placeholder `--text-3` |
| Switch | `--track` | | on: `--accent-line`, knob white | |
| Checkbox / radio | `--border` outline | | on: `--accent` with `--on-accent` mark | |
| Progress / slider fill | `--track` | | `--accent` | |
| Link / text action | | underline | | `--accent-text` |
| Toast | `--raised` + `--border` ring + shadow | | | `--text`, action `--accent-text` |
| Tag / badge | `--cN-soft` or `--cat-N-soft` | | | `--cN-text` or `--cat-N` |
| Warning | | | | `--warning` with an icon |
| Featured area (preview, hero) | `--third-surface`, or a gradient of the third colour's steps 1-5 | | | `--text` |

The 12-step scales follow Radix: steps 1-2 app and subtle backgrounds (sidebars, cards), 3 a component's normal fill,
4 hover, 5 pressed or selected, 6 subtle borders on things you can't interact with, 7 borders on things you can, 8
strong borders and focus, 9 the solid colour (the highest chroma), 10 its hover, 11 low-contrast text, 12
high-contrast text. Use the named tokens first; reach for `--cN-5` and friends only when a component needs a step
the named tokens don't cover.

## 5. Light and dark

- Pick light and dark separately (AGENTS.md). The token names don't change, so components never branch on the theme.
- In dark themes, surfaces get *lighter* as they rise (`--bg` < `--surface` < `--raised`), and shadows do less: rely on
  the lighter surface and a `--border` ring.
- The engine already lifts dark colours so they show on a dark page and calms accents a little. Don't hand-tune hexes;
  change `palette.js` and run `node test.cjs`.
- Test both themes, and macOS's Increase Contrast if the project supports it.

## 6. Contrast (WCAG 2.2)

- Text: 4.5:1 (AA), 7:1 for secondary text here. Large text (24px, or 18.66px bold): 3:1.
- Non-text marks people need to see: focus rings, switch tracks, selected outlines, input borders: 3:1 (1.4.11).
- Every token pair in AGENTS.md's table already meets these, in both themes, for all 348 combinations. If you put
  text on something else (a `--cN-5`, an image), check it with `Palette.contrast(a, b)`.

## 7. Motion

Motion explains change: what appeared, what went away, what was pressed, where something went. If it doesn't explain
anything, leave it out.

**What not to animate.** Anything people do hundreds of times a day: hover, selection, moving through a list with the
keyboard, keyboard shortcuts, sorting, filtering, switching tabs, switching themes. Emil Kowalski: keyboard-initiated
actions get no animation, and hover and list navigation that happen tens of times a day should be removed or
drastically reduced. These change at once, as in Finder.

**What to animate:** things that appear or leave (toasts, popovers, menus, dialogs, sheets, drawers), content that
arrives on its own (a thumbnail or image finishing while on screen, a new item), presses on compact controls, and
state that flips (a switch's knob, a disclosure arrow turning).

| Element | Duration | Easing |
|---|---|---|
| Press on a compact button | 100-160ms, scale 0.97 (0.95-0.98) | `--ease-out` |
| Switch knob, disclosure arrow | 150ms | `--ease-out` |
| Tooltip, small popover | 125-200ms | `--ease-out` |
| Menu, dropdown, select | 150-250ms | `--ease-out` |
| Toast in / out | 200ms in, 150ms out (up to 400ms is fine) | `--ease-out` |
| Dialog, sheet, drawer | 200-300ms (up to 500ms for big ones) | `--ease-out`; drawers `--ease-drawer` |
| Something moving across the screen | 200-300ms | `--ease-in-out` |
| Content arriving (image, thumbnail) | 150-200ms fade | `--ease-out` |
| Everything else | under 300ms | |

Rules:

- **Ease-out for anything entering or responding.** It starts fast, so it feels immediate. Never `ease-in` on UI: it
  delays the moment people are watching. The built-in CSS curves are weak; use the tokens below.
- **Leaving is faster than entering**, about 150ms against 200ms.
- **Only `transform` and `opacity`.** Never animate `width`, `height`, `top`, `left`, `margin` or `padding`.
  `filter: blur(2px)` can smooth a crossfade; keep blur under 20px.
- **Never scale from 0.** Start at 0.9-0.97 with `opacity: 0`. Popovers grow from their trigger
  (`transform-origin`); dialogs stay centred.
- **Interruptible.** Use CSS transitions for things that can change mid-flight (toasts, toggles), not `@keyframes`,
  which restart from zero. `@starting-style` gives an element an entry transition; dialogs and popovers also need
  `transition-behavior: allow-discrete` on `display` and `overlay` to animate out.
- **Wide things don't press-scale.** A whole row or card shrinking reads as a wobble. Use the colour change alone.
- **Stagger is decoration:** 30-80ms between items, only for a first appearance, and never blocking input.
- **Tooltips:** once one is open, neighbours open at once without delay or animation.
- **Content that's already there appears at once.** Fade in only what arrives while people watch: a thumbnail
  loaded from cache while scrolling should not fade.
- **Hover effects only with a mouse:** wrap them in `@media (hover: hover) and (pointer: fine)`, so taps don't leave
  hovers behind.
- **Reduced motion: reduce, don't remove.** Under `@media (prefers-reduced-motion: reduce)` keep opacity and colour
  fades, drop movement and scaling (WCAG 2.3.3).

The CSS export ends with these tokens:

```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* entering, responding: most UI */
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* moving across the screen */
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* drawers and sheets */
  --duration-press: 120ms;
  --duration-exit: 150ms;
  --duration-enter: 200ms;
  --duration-move: 300ms;
}
```

A pattern that covers most cases:

```css
.toast { transition: opacity var(--duration-enter) var(--ease-out), transform var(--duration-enter) var(--ease-out); }
.toast.leaving { opacity: 0; transition-duration: var(--duration-exit); }
@starting-style { .toast { opacity: 0; } }
@media (prefers-reduced-motion: no-preference) {
  @starting-style { .toast { transform: translateY(8px); } }
  .toast.leaving { transform: translateY(4px); }
  .button:active { transform: scale(0.97); }
  .button { transition: transform var(--duration-press) var(--ease-out); }
}
```

## 8. Before you finish: a checklist

- [ ] One primary (accent) action per view; the accent appears nowhere that isn't an action, focus or progress.
- [ ] Every kind of selection looks the same: `--second-soft` with `--second-line`.
- [ ] Categories and statuses use `--cat-*` and `--warning` with their names or icons, not palette colours.
- [ ] Large areas are greys or quiet tints only; no solid palette colour behind more than a button.
- [ ] Navigation uses `--second-surface` and a featured area `--third-surface` (they're grey for smaller combinations, so use them always).
- [ ] Colourful content (images, 3D, charts) sits on calm surroundings.
- [ ] Nothing relies on colour alone.
- [ ] Both themes checked; no hand-picked hexes.
- [ ] Hover, selection and keyboard actions are instant; things that appear or leave fade at 200ms in, 150ms out.
- [ ] Only `transform` and `opacity` animate; reduced motion keeps fades and drops movement.

## Sources

Read for this guide (December 2026):

- Apple Human Interface Guidelines: [Color](https://developer.apple.com/design/human-interface-guidelines/color) and [Sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars)
- Nielsen Norman Group: [Using Color to Enhance Your Design](https://www.nngroup.com/articles/color-enhance-design/)
- Material 3 colour roles: [primary, secondary, tertiary and containers](https://developer.android.com/design/ui/wear/guides/styles/color/roles-tokens)
- Radix Colors: [Understanding the scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)
- Linear: [How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui) (themes from base, accent and contrast in LCH; less accent in the surfaces)
- 60-30-10 in interfaces: [UX Planet](https://uxplanet.org/the-60-30-10-rule-a-simple-way-to-creating-catchy-user-interfaces-e9e2cf957213)
- Emil Kowalski: [7 practical animation tips](https://emilkowal.ski/ui/7-practical-animation-tips), [Great animations](https://emilkowal.ski/ui/great-animations), [animation standards](https://raw.githubusercontent.com/emilkowalski/skills/main/skills/review-animations/STANDARDS.md)
- web.dev: [Choosing the right easing](https://web.dev/articles/choosing-the-right-easing)
- WCAG 2.2: [contrast (1.4.3)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum), [non-text contrast (1.4.11)](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast), [animation from interactions (2.3.3)](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions)
