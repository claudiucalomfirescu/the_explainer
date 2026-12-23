# How the timeline app is built

A Next.js App Router site exported to plain files (`output: "export"`): every page is an HTML file
written at build time, and no server runs. What it must do is in [spec.md](spec.md); the larger
choices, with the alternatives, are in [decisions/](decisions/).

```mermaid
flowchart LR
  J["content/milestones/*.json<br/>content/people.json"] --> V["schema.ts + validate.ts<br/>the build fails on any error"]
  V --> C["content.ts"]
  C --> H["/<br/>map of ideas"]
  C --> K["/&lt;slug&gt;/<br/>16 cards"]
  C --> L["/lesson/hopfield/"]
  C --> O["/og/*.png<br/>share images"]
```

## Where things are

| Path | What it does |
|---|---|
| `src/app/(timeline)/` | Header and era strip around the home page and the cards; `template.tsx` eases a new page in |
| `src/app/lesson/` | The lesson screen, outside that chrome (ADR-004), with its own CSS |
| `src/components/idea-map.tsx` | Home page: one row per milestone, one arc per "came from" link |
| `src/components/milestone-card.tsx`, `deeper.tsx`, `person.tsx` | The card |
| `src/components/perceptron-widget.tsx`, `hopfield-widget.tsx`, `lesson/lesson-stage.tsx` | The interactive parts |
| `src/lib/perceptron.ts`, `hopfield.ts`, `valley.ts`, `lineage.ts` | The models behind them: pure functions, unit tested |
| `src/lib/playback.ts` | Plays a list of frames; with reduced motion it goes straight to the end |
| `src/lib/schema.ts`, `validate.ts`, `content.ts` | Read and check the content |

## Rules worth knowing

- **Base path.** `BASE_PATH` is empty at a domain root and `/the_explainer` on GitHub Pages.
  `next/link` adds it; every other image or iframe address must go through `asset()` in `paths.ts`.
- **Links between ideas are written once,** in `cameFrom`. "Where it led" and the map are worked out
  from it. An idea may only cite an earlier one, so the links can never form a loop.
- **Weights and energies on screen are the model's own,** never typed in. The perceptron says "no
  straight line" only after more corrections than any solvable drawing on its grid can need.
- **Controls stay focusable while an animation runs** (`aria-disabled`, not `disabled`), so keyboard
  and screen-reader users keep their place.
- **The transformer animation is a copied file** (ADR-003). Rebuild it at its source; never edit it here.
  SHA-256: `a43456b6c32383be37e5042e33279d3335ddac574fc47527f49169a98a559c38`.

## Tests

| Command | What it proves |
|---|---|
| `pnpm test` | Content rules, the four models, the publishing workflow |
| `pnpm build && pnpm test:e2e` | Every page in Chrome: cards, map, visuals, keyboard, phone width, accessibility (axe) |
| `pnpm test:pages` | The site under `/the_explainer/`: every page, image and link loads |
| `pnpm test:py` | The paper-link checker, without the network |
| `pnpm check:links` | Every paper link and record, live; rewrites [link-check.md](link-check.md) |

Browser tests run against the exported files, because those are what ships.
