# From neurons to ChatGPT

An interactive timeline of the 16 ideas that led to today's language models, from the artificial neuron
of 1943 to ChatGPT in 2022. Each idea starts in plain words and goes as deep as you like, down to the
original paper.

![The home page: sixteen ideas joined by arcs. Backpropagation is picked, with what it builds on in blue and what it led to in orange](docs/images/map.png)

## What you can do

**See how the ideas connect.** Point at an idea to see everything it builds on and everything it led to.

**Teach a perceptron.** Place two groups of examples and watch the 1958 learning rule move its line one
mistake at a time. Then try XOR, the standard example of what no single line can do.

![A perceptron learning to separate circles from diamonds in five corrections](docs/images/perceptron.gif)

**Damage a memory and watch it heal.** The Hopfield lesson runs a real 25-neuron network beside its
energy valley.

![The Hopfield lesson: a network holding the letter H, and a ball on its energy curve](docs/images/lesson.png)

**Read the story.** Every card has the same parts: the idea, where it came from, who, the paper, how it
works, and where it led.

![The Hopfield network's card](docs/images/card.png)

## Run it

You need Node 24 and pnpm.

```bash
cd timeline
pnpm install
pnpm dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `pnpm build` | Writes the static site to `out/`; `pnpm serve:out` serves it |
| `pnpm test` | Unit and content tests |
| `pnpm test:e2e` | Browser tests against `out/` (needs Google Chrome) |
| `pnpm screenshots` | Retakes the pictures above |

## Add or change a milestone

Each milestone is one JSON file in `content/milestones/`. Add a file, run `pnpm build`, and it appears on
the timeline, the map and the cards of the ideas it cites. The build stops and names the file and field if
something is missing, too long, or cites an idea that does not exist yet. The tests list the expected
milestones, so add the new one to `tests/unit/content.test.js` too.

People and their portraits are in `content/people.json`. Only free licences are accepted, and the credit
shows under each portrait.

## More

- [How it is built](docs/architecture.md) and [what it must do](docs/spec.md)
- [Publishing the site](docs/deploy.md): GitHub Pages or Vercel
- [Paper links, checked](docs/link-check.md)

Part of [The Explainer](../README.md).
