# Workspace Designer

An interactive workspace configurator for [monis.rent](https://www.monis.rent), the
office-equipment rental service in Bali. Pick a desk, a chair and the screens you
need, watch the setup come together, and rent it by the week or the month.

**Live:** https://monis-workspace-designer-hersa-rizkys-projects.vercel.app

![The configurator: an illustrated workspace on the left, options on the right, running total pinned to the bottom](docs/screenshot.png)

---

## The idea

The person this is for has just landed in Bali and needs to be working tomorrow.
They do not want to open eight product pages and hold a mental shopping list — they
want to see a workspace, adjust it until it looks right, and say yes.

So the catalogue is inverted. Instead of a grid of products with a cart hidden
behind a button, the **workspace itself is the page**. Every option is one tap, and
the illustration answers "what did that change?" immediately. The running total is
pinned to the bottom of the screen the entire time, so the cost of a decision is
never more than a glance away.

Scope was deliberately kept narrow: one screen, four categories, three shortcuts,
one summary. Polish over surface area.

## How it works

1. **Start from a setup** — Essentials, Founder or Trading, named after bundles
   Monis actually sells. One tap configures everything; every item stays editable.
2. **Adjust** — desk, chair, how many screens and which model, then extras.
3. **Watch it update** — the illustration re-composes on every change.
4. **Rent this setup** — a summary with per-item pricing, the total for the chosen
   billing cycle, and what delivery includes.

## Tech stack

| | |
|---|---|
| Framework | Next.js 15 (App Router) · React 19 |
| Language | TypeScript, `strict` |
| Styling | Tailwind CSS v4 (CSS-first `@theme`) |
| Animation | Framer Motion |
| Icons | Lucide |
| Tests | Vitest |
| Hosting | Vercel |

Four runtime dependencies. No state library, no UI kit, no backend.

## Architecture

```
src/
├── data/                     the catalogue — products and presets, typed
├── lib/
│   ├── types.ts              the configuration model
│   └── config.ts             reducer, pricing, compatibility rules, persistence
└── components/
    ├── WorkspaceDesigner     owns state, composes everything
    ├── workspace/
    │   ├── WorkspaceStage    the SVG scene
    │   └── scene/
    │       ├── geometry.ts   the projection contract every part reads from
    │       └── Desk / Chair / Monitor / Accessories / Room
    ├── configurator/         tabs, option cards, presets, billing toggle
    └── summary/              the pinned bar and the rent dialog
```

**State** is one `useReducer` over a flat `WorkspaceConfig`. The app has a handful of
transitions and no server state, so a store would have been ceremony. Every rule —
"picking a screen puts one on the desk", "removing the last screen removes the light
bar" — lives in the reducer rather than being scattered across click handlers, which
is why they are straightforward to test.

**The scene** is the part worth reading. `scene/geometry.ts` owns a single cabinet
projection: front-facing edges stay horizontal, depth recedes on a fixed diagonal.
Because nothing is foreshortened, a wider desk changes two x values and every part
standing on it stays aligned — no part invents its own coordinates. Adding a third
desk means adding a width and drawing legs, and the rest of the scene keeps working.

**Data** is separated from presentation. Components never read a literal price; they
read typed records from `data/products.ts`. Swapping that module for the Monis
catalogue API would not change a single component.

## Product decisions

**A configurator, not a catalogue.** The brief allows either. A catalogue makes the
user assemble the workspace in their head; a configurator shows it to them. That
choice drove everything else, including keeping the preview pinned on mobile so it
never scrolls out of sight while you are changing things.

**Real products, real prices.** The catalogue is Monis's own, read from their public
product data on 27 Aug 2026 — real names, real weekly and monthly rates, real sale
prices shown struck through. Inventing plausible-looking numbers would have been
faster and would have made every price on screen a small lie.

**Their billing model, including where it is unflattering.** Monis bills weekly or
monthly, and a month is four weeks at a better rate. The summary shows the monthly
saving — but only when monthly is genuinely cheaper. While a weekly sale is running
it sometimes is not, and the app stays quiet rather than claiming a discount that
does not exist.

**Compatibility rules that come from the products.** The 34" curved monitor is sold
as the one that replaces a dual setup, so it cannot be paired. The monitor light bar
clamps onto a screen, so it is unavailable when there is no screen and is removed if
the last one goes. Both are enforced in the reducer and covered by tests.

**Illustration rather than product photography.** Catalogue photos are shot on white
against different backgrounds at different angles; layered into one scene they read
as a collage. A drawn scene lets every product share one light source and one
perspective, weighs about 20 kB, and re-colours from CSS custom properties.

## Accessibility

- Tabs implement the tablist pattern with arrow-key navigation; options are real
  `radio` and `checkbox` roles with `aria-checked`.
- The dialog traps Tab, closes on Escape, restores focus to the trigger, and locks
  background scroll.
- The scene carries a live text description of the current setup, so a screen-reader
  user is told what changed rather than being handed a decorative graphic.
- Visible focus rings, `prefers-reduced-motion` honoured in CSS and through Framer
  Motion's `MotionConfig`.
- Verified: no horizontal overflow at 360–1440 px, and tabbing reaches every control.

## Performance

155 kB first load JS, prerendered as static HTML. The scene is inline SVG, so there
are no image requests and nothing to lay out late — no CLS from the main visual.
Fonts are self-hosted through `next/font`. Four dependencies, `npm audit` clean.

## Running locally

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
npm test           # vitest — 41 tests over pricing, rules and persistence
npm run build      # production build
```

## Testing

The unit suite covers what would be expensive to get wrong: pricing arithmetic in
cents (so `$3.20 + $2.40` lands on `$5.60`), the compatibility rules, preset
application, and the localStorage parser — which is fed malformed input, unknown
products and out-of-range values, and has to repair or reject each without throwing.

Alongside it, a Playwright script drives the real browser through the full flow —
change desk, change chair, add a second screen, add an accessory, open the summary,
close it with Escape — asserting the preview actually changes and that focus returns
correctly. It runs against production, not just localhost.

## What I would do next

- **Replace the data module with the Monis catalogue API.** The seam is already
  there; it is the typed records in `src/data`.
- **Shareable setup URLs.** Encode the config into the query string so a setup can be
  sent to a partner or an accountant before committing.
- **More of the range.** Two desks is what Bali currently stocks; the configurator
  would carry twenty without changing shape.
- **Delivery estimate.** Monis charges a logistics fee by weight and location, which
  is real information the summary currently cannot show.
- **Measure the drop-off.** Which category people abandon on would say more about
  what to build next than any opinion in this document.

---

## Notes on the data

Product names and prices were read from Monis's public catalogue on **27 Aug 2026**
and reflect their Bali listings; availability and pricing differ per city and will
drift over time. Nothing here talks to Monis's systems — "Continue to checkout" is
where a production build would hand the configuration to their rental flow, and the
dialog says so. No payment is processed and no inventory is claimed.
