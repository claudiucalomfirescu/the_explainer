# The Explainer

**AI ideas explained in plain words, then shown in motion.** No formulas, and every number on screen is really computed.

![A small network guesses that you will go for a run. You stay home. The mistake flows back through the network, all six weights change, and the next guess is closer.](explainers/learning/how-it-works/preview.gif)

*[How a network learns from a mistake](explainers/learning/learning.md): guess, measure the mistake, pass the blame back, nudge every weight.*

## Explainers

| | Explainer | What you get |
|---|---|---|
| <img src="explainers/neuron/how-it-works/keyframes/b8.png" width="260" alt="One artificial neuron: three weighted inputs, a sum, an S-curve and the output 0.57"> | **[The artificial neuron](explainers/neuron/neuron.md)** | How three inputs become one decision. A 7-minute read and a 56-second animation. |
| <img src="explainers/learning/how-it-works/keyframes/b5.png" width="260" alt="A small network: each of its six connections has received its own nudge"> | **[How a network learns from a mistake](explainers/learning/learning.md)** | Backpropagation without formulas. An 8-minute read and a 67-second animation. |

The animations on those pages are recordings. To pause, scrub and jump between steps, download the animation's `index.html` and open it in a browser. It is one file and works offline.

## The timeline: from neurons to ChatGPT

An interactive web app about the 16 ideas that led to today's language models, from 1943 to 2022. See how they connect, teach a perceptron, and watch a damaged memory repair itself.

[![A map of sixteen ideas joined by arcs. Backpropagation is picked, with what it builds on in blue and what it led to in orange](timeline/docs/images/map.png)](timeline/)

```bash
cd timeline && pnpm install && pnpm dev    # http://localhost:3000, needs Node 24 and pnpm
```

More pictures and details are in the [timeline's README](timeline/README.md).

## How an explainer is made

Two [Claude skills](skills/) do the work, and a separate reviewer with fresh eyes checks each stage.

```mermaid
flowchart LR
    ask(["A question"]) --> text["<b>concept-explainer</b><br/>text in plain words"]
    text -- review --> script["<b>how-it-works</b><br/>model and script"]
    script -- review --> build["<b>how-it-works</b><br/>animation"]
    build -- "check + review" --> out(["Explainer"])
```

1. **Say it first.** An animation starts as a script in plain sentences. If a step can't be said, it isn't understood well enough to draw.
2. **Compute it.** Each animation runs the real calculation, and a check compares its numbers with the written model.
3. **Let someone else find the problems.** So far every first review found something wrong. The logs are public: [neuron](explainers/neuron/review-log.md), [learning](explainers/learning/review-log.md).

More in [docs/pipeline.md](docs/pipeline.md).

## Make your own

To use the skills, copy [`concept-explainer`](skills/concept-explainer/) and [`how-it-works`](skills/how-it-works/) into `~/.claude/skills/`, or upload them to claude.ai. Then ask Claude to explain an idea.

An animation is one short file, `scene.js`. The page, player and drawing helpers are shared.

```bash
python3 tools/how-it-works/build.py explainers/neuron/how-it-works  # scene.js -> index.html
node tools/how-it-works/check.js explainers/neuron/how-it-works     # keyframes and checks
node tools/how-it-works/preview.js explainers/neuron/how-it-works   # preview.gif
```

`build.py` needs only Python. The other two need [Playwright](https://playwright.dev) with Chromium (`npm install --no-save playwright && npx playwright install chromium`), and `preview.js` also needs ffmpeg.

## Repository map

| Folder | What it holds |
|---|---|
| [`explainers/`](explainers/) | One folder per explainer: the text, the review log and the animation |
| [`skills/`](skills/) | The two skills with their reviewer briefs, and one retired skill |
| [`tools/how-it-works/`](tools/how-it-works/) | The shared stage and player, plus build, check and preview |
| [`docs/pipeline.md`](docs/pipeline.md) | The process and the decisions behind it |
| [`timeline/`](timeline/) | The timeline web app, with its own README, docs and tests |

GSAP 3.12.5 (GreenSock) is bundled in `tools/how-it-works/` under its [standard no-charge licence](https://gsap.com/standard-license), so that the animations work offline.
