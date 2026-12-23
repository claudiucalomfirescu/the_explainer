# Mechanism: a network learning from one mistake

## Scope
- **Question:** After a wrong guess, how does a network know which of its weights to change, and by how much?
- **Takeaway:** "Guess, measure the mistake, pass the blame back, nudge every weight."
- **Length:** 67 seconds, 8 beats.
- Out of scope: what happens inside one neuron (see [the neuron visual](../../neuron/how-it-works/)), learning from many different examples (covered in the text).

## State model

The network guesses whether you will go for a run. Today is sunny, you are tired, and you stay home.

### Actors
| Actor | State that can change |
|---|---|
| Input nodes "sunny", "tired" | none (1.00 and 0.90 throughout) |
| Two middle neurons, A and B | output, blame |
| Output neuron "go for a run?" | output (the guess), mistake |
| Marker "what happened" | none (0.00: stayed home) |
| Six connections | weight, nudge |
| Teal and coral pulses | forward: position, size |
| Amber pulses | backward: position, size |
| Mistake chart | one point per round |

Biases are left out to keep the picture small. All neurons use the same S-curve as in the neuron visual.

### Steps
1. The inputs pass through the first four weights into A and B, which reach 0.70 and 0.62.
2. A and B pass through the last two weights into the output: the guess is 0.66.
3. The mistake is guess minus truth: 0.66 − 0.00 = 0.66, too high.
4. The mistake travels back along the last two connections.
   - A middle neuron's blame = mistake × the weight it was sent through × how sensitive the neuron is at that moment (its output × (1 − its output)).
   - A: 0.66 × 1.50 × 0.21 = 0.21. It pushes the guess up, so it should go **lower**.
   - B: 0.66 × −0.60 × 0.23 = −0.09. It pushes the guess down, so it should go **higher**.
   - The shares are not a division of the mistake: they do not add up to 0.66.
5. From each blamed neuron, the blame reaches its incoming connections and stops there; the inputs get none.
   - Nudge = −(blame at the connection's end × the signal it carried). For the last two connections, that blame is the mistake itself.
   - Example: tired → A gets −(0.21 × 0.90) = −0.19.
   - The learning rate is 1, so nudges are large enough to see.
6. All six weights change together.
7. The same inputs give a new guess: 0.49. The mistake shrank from 0.66 to 0.49.
8. Repeat nine more times. After 10 rounds the mistake is 0.10. On the way, two weights change sign: sunny → B in round 3 and A → output in round 9.

The page computes these numbers itself, and `check.js` fails if they differ from this table (rounded to two decimals). Rows are the neurons A and B; columns are sunny and tired. (The mistake and nudge rule are those of ordinary backpropagation with an S-curve output and log loss.)

```json
{
  "inputs": [1.00, 0.90],
  "truth": 0,
  "before": {
    "first": [[1.20, -0.40], [-0.30, 0.90]],
    "last": [1.50, -0.60],
    "middle": [0.70, 0.62],
    "guess": 0.66
  },
  "blame": [0.21, -0.09],
  "nudges": {
    "first": [[-0.21, -0.19], [0.09, 0.08]],
    "last": [-0.46, -0.41]
  },
  "after": {
    "first": [[0.99, -0.59], [-0.21, 0.98]],
    "last": [1.04, -1.01],
    "middle": [0.61, 0.66],
    "guess": 0.49
  },
  "mistakes": [0.66, 0.49, 0.37, 0.29, 0.23, 0.19, 0.16, 0.14, 0.12, 0.11, 0.10]
}
```

## Visual grammar used
- As in the neuron visual: teal = signal, coral = pushing against, line thickness = weight strength, node fill = value.
- New: **amber = mistake and blame**. Amber only ever travels backwards, right to left. The length of the amber bar is the size of the mistake.
- All words and numbers are HTML labels. Camera never moves.
