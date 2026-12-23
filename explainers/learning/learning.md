# How a network learns from a mistake

Revision 2 (after independent review, see `review-log.md`).

A neural network learns by guessing, measuring its mistake, and nudging its weights so that the next guess is better.

## Concept map

| # | Concept | Depth | Needs | Threshold? |
|---|---|---|---|---|
| 1 | The artificial neuron | Link | | |
| 2 | A network and its guess | Brief | 1 | |
| 3 | The mistake as a number | Brief | 2 | |
| 4 | Passing the blame back | Full | 2, 3 | **Yes** |
| 5 | The nudge | Brief | 4 | |
| 6 | Learning as a whole | Full | 1-5 | |

## How-it-works candidates

- **"A network learning from one mistake"**: signals flow forward to a wrong guess, blame flows back, every weight shifts, and the guess improves round after round. (concepts #2-#6)

## Watch it

![A small network guesses 0.66 when the truth is 0. The blame flows back, all six weights change, and after ten rounds the mistake is 0.10.](how-it-works/preview.gif)

To pause, scrub or jump to a beat, download [`how-it-works/index.html`](how-it-works/index.html) and open it in a browser.

## 1. The artificial neuron (Link)

- A neuron weighs its inputs, adds them up, and squeezes the total into one output.
- A **weight** is a number on a connection. It says how much, and in which direction, that input pushes.
- The squeezing follows an S-curve: steep in the middle, flat at both ends.
- Full explanation: [The artificial neuron](../neuron/neuron.md).

## 2. A network and its guess (Brief)

- A **network** is neurons connected in rows, called **layers**. Each layer's outputs are the next layer's inputs.
- Our example is tiny: two inputs (sunny, tired), two middle neurons (A and B), one output neuron. To keep it small, these neurons have no bias. The starting weights are listed in [`mechanism.md`](how-it-works/mechanism.md).
- The output is a guess at one question: will you go for a run today? 0 means no, 1 means yes.
- Signals only move forward here, from the inputs to the guess.
- At the start the weights are not yet any good, so the guess is not either.
- **Training** is the process that improves them, one example after another.

## 3. The mistake as a number (Brief)

- To learn, the network needs an example where the true answer is known.
- Today was sunny (1.0), you were tired (0.9), and you stayed home. The truth is 0.
- The network guessed 0.66. So its **mistake** is 0.66, too high.
- The mistake has a size and a direction: too high or too low. Both matter for what comes next.

## 4. Passing the blame back (Full, threshold concept)

### Where this fits
- The mistake appears at the output. But most of the weights sit further back.
- Something has to tell each of them what part it played.

### Core idea
- The mistake is **passed backwards along the same connections the signals came through**, so each neuron receives its own share of the blame. This is called **backpropagation**.

### Building blocks
- **Mistake**: how far off the guess was, and in which direction.
- **Blame**: a number that tells one neuron how strongly it should change, and whether to go lower or higher.
- **Connection**: carries signals forward and, afterwards, blame back.

### Analogy
- A restaurant dish comes out too salty. The complaint goes to the head chef.
- The head chef passes it on, loudest to the cook whose sauce shapes the dish most.
- That cook passes it on to whoever made the stock. The complaint follows the route of the food, in reverse.
- The blame is like the complaint, because both travel back along the route that led to the result. Both arrive loudest where a change would help most.
- Where it breaks:
  - Cooks argue and understand. A connection just multiplies the blame by its weight.
  - Blame here is not punishment. It is only information about which way to change.
  - It is not divided up like a bill. The shares do not add up to the mistake.

### How it works, in words
1. The output neuron compares its guess with the truth. The difference is its blame.
2. It sends this blame back along each incoming connection.
3. A strong connection passes on more of it. A weak one passes on little.
4. A negative connection flips the direction. If the guess was too high, a neuron that pushes against it should go higher.
5. Each middle neuron then scales its blame by how easily its output can change. A neuron stuck at the flat end of its S-curve gets almost none.
6. If there are more layers, each one passes its blame further back in the same way.

*Watch it: "A network learning from one mistake".*

### Worked example
- The guess was 0.66 too high.
- Middle neuron A pushes towards "yes" with weight 1.5. So 0.66 × 1.5 = 0.99 is sent back to it.
- A sits on a part of its S-curve where only about a fifth of that gets through. Its blame is 0.21: go lower.
- Middle neuron B pushes towards "no" with weight -0.6. So 0.66 × -0.6 = -0.40 is sent back.
- A little under a quarter gets through. Its blame is 0.09, in the other direction: go higher.
- A gets more than twice as much blame, because its connection is stronger.

### Misconceptions
- *Common belief:* the network looks for the one weight that was wrong.
  **Actually:** usually many weights took part, so each of those gets a share.
- *Common belief:* information flows backwards when a network answers a question.
  **Actually:** blame flows back only during training. When you use a trained network, signals only go forward.

### Why it matters
- One backwards pass gives every weight its instruction, even when there are billions of them.
- Testing each weight separately would need at least one extra guess per weight.
- This made it practical to train networks with middle layers, which early perceptrons could not learn.

### Check yourself
1. A middle neuron has a very strong connection to the output, but its S-curve is at the flat end. Does it get much blame?
   - No. The strong connection passes a lot back, but small changes to its weights hardly move its output.
2. You did go for the run, and the guess was 0.66. What is different?
   - The guess is now too low, so every share of the blame points the other way.

## 5. The nudge (Brief)

- Each weight now changes a little, in the direction that shrinks the mistake. This is the **nudge**.
- Its size is the blame at the end of the connection, times the signal the connection carried.
- Its direction follows the blame. "Go lower" takes something off the weight, "go higher" adds something. (Our inputs are never negative.)
- A connection that carried nothing is not changed. It played no part.
- A setting called the **learning rate** scales all nudges. Too small and learning is slow. Too large and the network overshoots.
- Example: the connection from A to the output goes from 1.50 to 1.04. That is a big step. We chose a large learning rate so that the changes are easy to see.

## 6. Learning as a whole (Full)

### Where this fits
- Rosenblatt's perceptron (1958) could adjust one layer of weights from its mistakes.
- Rumelhart, Hinton and Williams showed in 1986 that passing blame back can train the middle layers too. Linnainmaa (1970) and Werbos (1974) had described the method earlier, but this paper made it widely known.

### Core idea
- Learning is a loop: **guess, measure the mistake, pass the blame back, nudge every weight**. Then do it again.

### Building blocks
- A guess (#2), a mistake (#3), blame (#4), nudges (#5).

### Analogy
- Tuning an old radio with many knobs while listening for hiss.
- After each listen you turn every knob slightly, in the direction that reduces the hiss.
- Learning is like tuning, because both improve through many small corrections, not one big insight.
- Where it breaks:
  - With a radio you must try a knob to learn which way helps. The network is told, by the blame.
  - You tune a radio to one station at a time. A network must do well on many examples with the same weights.

### How it works, in words
1. Show the network an example. It makes a guess.
2. Compare the guess with the true answer.
3. Pass the blame back through every layer.
4. Nudge every weight at the same time.
5. Move on to the next example, and repeat many times.

*Watch it: "A network learning from one mistake".*

### Worked example
- First guess: 0.66. The truth is 0.
- After one round of nudges, the same day gives 0.49. After two rounds, 0.37.
- After ten rounds it gives 0.10: a clear "no".
- The corrections shrink along with the mistake, so progress slows down near the end.

### Misconceptions
- *Common belief:* the network stores the examples it has seen, like a database.
  **Actually:** it keeps only its weights. Each example leaves small changes behind. Large networks can still memorise some examples that way.
- *Common belief:* a smaller mistake always means a better network.
  **Actually:** only if it also does well on new examples. Ours has only learned one day. It now says "no" to every other day too, even a sunny one when you are fresh.

### Why it matters
- Image recognisers, translators and language models such as ChatGPT and Claude are all trained with this loop.
- For a language model, the example is a piece of text and the true answer is the word that comes next.
- What changes most is the scale: billions of weights and vast numbers of examples.
- Next step: train on many different examples, so that the weights must capture what they have in common.

### Check yourself
1. Why are all the weights nudged by a little, instead of one weight by a lot?
   - Many weights took part in the mistake. Small steps also keep what was learned from other examples.
2. If the guess is exactly right, what changes?
   - Nothing. No mistake means no blame, and no blame means no nudges.

## Sources
- Linnainmaa (1970), master's thesis, University of Helsinki (the method, without neural networks).
- Werbos (1974), *Beyond Regression*, PhD thesis, Harvard University.
- Rosenblatt (1958), *The perceptron: A probabilistic model for information storage and organization in the brain*, Psychological Review.
- Rumelhart, Hinton & Williams (1986), *Learning representations by back-propagating errors*, Nature 323, 533-536.
- Numbers: computed by the animation itself, listed in [`how-it-works/mechanism.md`](how-it-works/mechanism.md).
