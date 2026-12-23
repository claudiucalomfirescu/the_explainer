// Rosenblatt's perceptron with two inputs (REQ-22): it answers "group A" when
// w[0] * x + w[1] * y + bias is above zero, otherwise "group B", and changes only when it is wrong.

export type Group = "A" | "B";
export type Example = { x: number; y: number; group: Group };
export type Line = { w: [number, number]; bias: number };
export type Correction = { example: Example; line: Line };

export const START: Line = { w: [0, 0], bias: 0 };

/**
 * On the visual's 5 by 5 grid (inputs -2 to 2), a drawing that a straight line can split is always
 * learned within this many corrections: the convergence theorem's bound, computed for every
 * possible split in perceptron.test.js. Still wrong after that means that no line exists.
 */
export const LIMIT = 2133;

export function answer({ w, bias }: Line, x: number, y: number): Group {
  return w[0] * x + w[1] * y + bias > 0 ? "A" : "B";
}

/** The learning rule: nudge each weight by its input, up for a missed A and down for a missed B. */
export function correct({ w, bias }: Line, { x, y, group }: Example): Line {
  const nudge = group === "A" ? 1 : -1;
  return { w: [w[0] + nudge * x, w[1] + nudge * y], bias: bias + nudge };
}

/**
 * Correct one mistake at a time, going round the examples, until none is left or no line can exist.
 * Always starts from zero weights, which is what LIMIT assumes.
 */
export function learn(examples: Example[]): { corrections: Correction[]; solved: boolean } {
  const corrections: Correction[] = [];
  let line = START;
  let rightInARow = 0;
  for (let i = 0; rightInARow < examples.length; i = (i + 1) % examples.length) {
    const example = examples[i];
    if (answer(line, example.x, example.y) === example.group) {
      rightInARow++;
      continue;
    }
    if (corrections.length === LIMIT) return { corrections, solved: false };
    line = correct(line, example);
    corrections.push({ example, line });
    rightInARow = 0;
  }
  return { corrections, solved: true };
}
