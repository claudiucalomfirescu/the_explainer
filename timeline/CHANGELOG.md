# Changelog

## 2026-12-23

- The home page is now a map of how the ideas connect. Each card ends with "Where it led".
- New interactive perceptron on the 1958 card, and the same one facing XOR on the 1969 card.
- The Hopfield lesson has a larger stage and plain links instead of a side menu.
- Simpler code: native elements and CSS replace shadcn/ui, Base UI, Motion and three helper packages; the
  two Hopfield visuals share one model and one player. Next.js 16.5.3 fixes the known advisories in 16.4.2.
- The scrambles use a fair shuffle; sorting by random numbers favoured some neurons.
- The publishing workflow tests every change and passes while GitHub Pages is off. The site's path on
  Pages is `/the_explainer/`.
- Removed the planning files, review logs, mock-ups and one-off scripts; they stay in git history.

## 2026-10-22

- Initialized the project with `/prax-init` (app path) for a `/prax-app` run. Brief copied to
  `docs/brief.md`.
- Planning documents written and gated: spec (18 requirements), five-phase plan, architecture,
  ADR-001 to ADR-003, test-first tasks.
- Phase 1 pilot built: Next.js 16.4 static export with Tailwind and shadcn/ui; era timeline, card
  with the five parts, one URL and share image per milestone; four milestone cards (artificial
  neuron, Hebbian learning, perceptron, Hopfield network). 33 unit tests, 30 browser tests, 20
  mutation probes. Gate held for the owner's review.
- Phase 1 gated after the owner's review. Phase 2: the twelve remaining cards (all sixteen now
  live), 26 more people, a paper link and metadata checker (`scripts/check_links.py`, Crossref and
  arXiv) with its own tests, and `docs/link-check.md` (16 PASS, 2 confirmed by hand, 0 FAIL).
  Content suite now checks every card's year, people and inspirations against the brief.
- Phase 2 gated. Phase 3 started: portrait tests (free licences only, Commons sources, files on
  disk, credits at phone width), `scripts/find_portraits.py`, and `docs/portraits-approval.md`
  with 14 candidates for the owner's approval. Nothing downloaded yet.

## 2026-10-23

- Phase 3 done: the owner approved 12 portraits (Rosenblatt and Sutskever skipped). Downloaded
  as Commons thumbnails, cropped to 320 × 400, credited from the Commons records
  (`scripts/fetch_portraits.py`). The placeholder now matches the photo frame.
- Phase 3 gated complete. Next: Phase 4, the interactive Hopfield network and the transformer
  animation.
- Phase 4 done and gated: an interactive 25-neuron Hopfield network (draw, remember, scramble,
  recall step by step) on the Hopfield card, and the existing transformer animation inside the
  Transformer card, loaded only on request. 14 new tests, 8 new probes.
- Phase 5 done and the project shipped (built, tested, handed over; not deployed): the GitHub
  Pages build is crawled under `/ai-history-timeline/` and the root build at `/` (`pnpm
  test:hosts`); `.github/workflows/pages.yml` and `docs/deploy.md` for the owner. An independent
  Opus review found 0 blockers, 8 should-fix and 12 nice-to-have; 19 were fixed (content:
  Hebb–Lashley, Nowlan's doctorate, evaluative wording, omissions; code: share tags on every
  page, keyboard focus in the Hopfield widget; tests: wider samples and steadier controls), one
  was already known. 60 mutation probes, all caught.
- Portrait credits now say "cropped", as CC BY and CC BY-SA ask when an image is changed.
- v1.1, Phase 6 (run 202610231721): the Hopfield lesson screen at `/lesson/hopfield/`, from the
  concept and the style chosen over three option boards (`docs/concept/`). Network and energy
  track on one stage, the card's text in tabs, the six steps acted out on the stage, every
  milestone in a strip. The track is exact: the loop H, T, inverse H, inverse T, whose height is
  the network's energy (`src/lib/valley.ts`). The site chrome moved into a route group so the
  lesson has its own layout; every existing URL is unchanged (ADR-004). The Hopfield card links to
  the lesson. Requirements REQ-19 to REQ-21.
