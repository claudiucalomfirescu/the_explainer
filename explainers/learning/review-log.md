# Learning explainer: independent review log (2026-12-23)

Each reviewer ran with fresh context, saw only the output files and its brief, and never saw the writer's reasoning. Both recomputed every number; all were correct.

## Concept text review (`skills/concept-explainer/reviewer.md`): FIX FIRST, then PASS

| Finding | Severity | Fix in revision 2 |
|---|---|---|
| The analogy said blame is "split by how much each part contributed". It is neither divided up nor based on contribution | Blocker | It now arrives "loudest where a change would help most", and a break point says the shares do not add up |
| "Each neuron scales its blame" is not true of the output neuron here | Major | "Each middle neuron" |
| The 0.21 in the worked example came from nowhere | Major | Both steps are shown: 0.99 is sent back, and about a fifth gets through |
| "Every weight took part" contradicted "a connection that carried nothing is not changed" | Major | "Usually many weights took part" |
| Weight, S-curve and training were only defined on the linked page | Major | One line each |
| Minor: direction of the nudge, large learning rate, radio analogy, what counts as truth for a language model, sources for the earlier inventors | Minor | Fixed |

New-case test the reviewer posed: two middle neurons have equally strong connections, one outputs 0.99 and the other 0.5. Which gets more blame? Revision 2 lets the reader answer it (the second one).

Left as it is: section 4 is about 60 words over the length guide. It is the threshold concept.

## Visual script review (`skills/how-it-works/reviewer.md`): FIX FIRST, then PASS

| Finding | Severity | Fix in revision 2 |
|---|---|---|
| The amber bar had a fixed length, so it would look the same for every mistake | Blocker | Its length is the size of the mistake |
| Amber pulses ran all the way to the inputs, as if inputs were blamed | Blocker | They stop at the weight labels, where the nudge appears |
| Two weights change sign during beat 8, which the script did not cover | Blocker | Colour switches at zero; minimum and maximum line thickness |
| Beats 7 and 8 lacked times; pulse sizes and colours were not specified | Blocker | Written out |
| "0.21 too high" on a neuron reads as a literal difference | Major | "blame 0.21: go lower" |
| The amber bar grew left to right, against the script's own rule | Major | It grows from the truth towards the guess |
| In beat 8 everything moved at once | Major | The network dims during rounds 4-10, so the chart leads |
| Second pass, on the keyframes: labels of the two crossing lines sat closer to a neighbouring line | Major | Moved next to their own lines, on the empty side |

The owner has not reviewed the script yet. The build went ahead so that there is something to look at.

## Checks after the build

`check.js` passes: numbers match `mechanism.md`, no labels overlap, and every beat looks the same after scrubbing back and after Replay. One bug was found and fixed this way. Replay left the weights at their final values, in the shared player, so it affected the neuron visual too.
