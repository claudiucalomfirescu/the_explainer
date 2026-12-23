# Visual script: a network learning from one mistake

Revision 2 (after independent review, see `../review-log.md`).

## Layout (fixed for the whole visual)

Stage 1600 × 900 px, the same look as the neuron visual.

| Element | Position / size | Look |
|---|---|---|
| Title | top-left (60, 50) | small caps, muted |
| Input nodes "sunny", "tired" | centres (200, 250), (200, 610); radius 38 | fill teal, opacity = value × 0.85; name above, value below |
| Middle neurons A, B | centres (640, 250), (640, 610); radius 38 | the same; name "neuron A" / "neuron B" above, value below |
| Output neuron | centre (1040, 430), radius 38 | the same; "go for a run?" above, value below |
| Marker "what happened" | centre (1290, 430), radius 38 | dashed outline, empty; "you stayed home" above, 0.00 below |
| Connections | straight lines between node edges | thickness = 8 px × weight size, at least 1.5 px and at most 16 px; teal if positive, coral if negative (switches at zero) |
| Weight labels | centres: sunny→A (400, 224), sunny→B (300, 372), tired→A (300, 488), tired→B (400, 636), A→output (870, 308), B→output (870, 552) | teal or coral |
| Nudge labels | 74 px right of the weight label; for the two crossing connections 26 px below (sunny→B) or above (tired→A) it | amber, with a sign |
| Blame labels | above A (640, 138) and below B (640, 724) | amber |
| Mistake bar | y 430; right end fixed at x 1246, beside the marker; 220 px per 1.0, growing left | amber, 8 px thick; "0.66 too high" above |
| Mistake chart | x 1200-1500 = rounds 0-10; y 740-600 = mistake 0-0.7 | dim axes; amber line, dot and the current value; "mistake", "round 0" and "10" as axis labels |
| Pulses | radius = 5 + 9 × size px, opacity = 0.25 + 0.75 × size; size = what it carries ÷ 1.2 (signals), ÷ 0.21 (blame) or ÷ 0.47 (nudges), at most 1 | forward: teal or coral, by the sign of the weight; backward: amber |
| Caption | centred at y 820 | off-white, max ~12 words |

---

**Beat 1 - "A tiny network"** (8 s)
- On screen: two inputs, two middle neurons, one output; parts draw in.
- Motion and order: input nodes grow with names, then fill to 1.00 and 0.90 (0.3-1.8 s); A and B grow (1.9 s); the four first connections grow left to right, already in weight thickness and colour (2.3-3.1 s); the output grows (3.4 s), then the last two connections (3.8-4.4 s); all six weight labels fade in (4.6 s).
- Caption: "Three neurons guess: will you go for a run today?"
- Viewer should notice: the lines already have strengths, some of them against.

**Beat 2 - "The guess"** (8 s)
- On screen: the whole network.
- Motion: four pulses leave the inputs together and arrive at A and B, which fill. Then two pulses leave A and B and arrive at the output, which fills.
- Order: first pulses 0.6-1.8 s; A and B fill 1.8-2.4 s; last pulses 3.0-4.2 s; output fills 4.2-4.8 s.
- Numbers: A 0.70, B 0.62, guess 0.66.
- Caption: "Signals flow forward. The guess is 0.66: probably yes."
- Viewer should notice: one direction, left to right.

**Beat 3 - "The mistake"** (7 s)
- On screen: the output and, new, the marker "you stayed home".
- Motion: the marker fades in (0.5 s) with 0.00; the amber bar grows leftwards from the marker (1.8-2.6 s); its label "0.66 too high" appears (2.4 s).
- Numbers: 0.66 − 0.00 = 0.66.
- Caption: "But you stayed home. The guess was 0.66 too high."
- Viewer should notice: amber is the colour of the mistake.

**Beat 4 - "Blame flows back"** (9 s)
- On screen: the whole network, unchanged; the eye goes to the last two connections.
- Motion: two amber pulses leave the output together and travel right to left; the bigger and brighter one delivers more blame. A and B get an amber ring on arrival, and their blame labels appear.
- Order: depart 0.8 s, arrive 2.4 s, labels 2.5 s.
- Numbers: A "blame 0.21: go lower", B "blame 0.09: go higher".
- Caption: "The mistake travels back. The stronger connection passes on more blame."
- Viewer should notice: A gets more blame.

**Beat 5 - "Every connection gets a nudge"** (9 s)
- On screen: all six connections with their weights.
- Motion: six amber pulses leave the output, A and B together, travel back along the connections, and stop at the weight labels, where they are used up. Nothing reaches the inputs. A nudge label appears beside each weight.
- Order: depart 0.8 s, stop 2.0 s, labels 2.1 s.
- Numbers: last two −0.46, −0.41; first four −0.21, −0.19, +0.09, +0.08.
- Caption: "Each connection gets its nudge: some go down, some go up."
- Viewer should notice: the nudges differ in size and direction.

**Beat 6 - "The weights shift"** (7 s)
- On screen: the same six connections.
- Motion: at 0.8 s all six weights run from old to new in 1.8 s, together; the lines change thickness. The nudge labels fade out at 2.8 s: they are used up.
- Numbers: sunny→A 1.20 → 0.99, tired→A −0.40 → −0.59, sunny→B −0.30 → −0.21, tired→B 0.90 → 0.98, A→output 1.50 → 1.04, B→output −0.60 → −1.01.
- Caption: "All six weights shift at once. That is the learning."
- Viewer should notice: on the last two lines, the push for "yes" gets thinner and the push against gets thicker.

**Beat 7 - "Try again"** (8 s)
- On screen: the whole network.
- Motion and order: rings and blame labels fade (0.3-0.7 s); first pulses 1.0-1.9 s; A and B run to their new values 1.9-2.4 s, without emptying first; last pulses 2.6-3.5 s; "guess before 0.66" appears below the guess (3.2 s); the guess, the amber bar and its label run to their new values together (3.5-4.3 s).
- Numbers: A 0.61, B 0.66, guess 0.49, "0.49 too high".
- Caption: "Same day, new weights: the guess drops to 0.49."
- Viewer should notice: better, but not right yet.

**Beat 8 - "Repeat"** (11 s)
- On screen: everything, plus the mistake chart at the lower right, which leads.
- Motion and order:
  1. "guess before 0.66" fades out and the chart fades in with its first two points (0.3 s).
  2. Round 2 (1.0-2.6 s) and round 3 (2.7-4.3 s) play in full. Within a round: amber back 0-0.35 s, weights shift 0.4-0.75 s, first pulses 0.75-1.05 s, last pulses 1.05-1.35 s, new guess and chart point 1.35-1.6 s.
  3. The connections and weight labels dim to 35% (4.4 s). Rounds 4-10 run together, without pulses (4.6-7.2 s). The connections light up again (7.3 s).
  4. Hold with the takeaway (from 7.6 s).
- Numbers: mistake 0.66, 0.49, 0.37, 0.29, ... 0.10.
- Caption first: "Repeat the same day, and the mistake keeps shrinking."
- Caption last (takeaway): "Guess, measure the mistake, pass the blame back, nudge every weight."
- Viewer should notice: big steps first, then smaller ones.

---

Total = 8 + 8 + 7 + 9 + 9 + 7 + 8 + 11 = 67 s.
