// The perceptron behind the interactive visual. REQ-22.
import { describe, expect, test } from "vitest";
import { LIMIT, START, answer, correct, learn } from "@/lib/perceptron";

const GRID = [];
for (let y = 2; y >= -2; y--) for (let x = -2; x <= 2; x++) GRID.push({ x, y });
const allRight = (examples, line) => examples.every((e) => answer(line, e.x, e.y) === e.group);

/** Every way a straight line can split the grid, with the smallest |w|² / margin² found for each. */
function splits() {
  const found = new Map();
  for (let a = -8; a <= 8; a++) {
    for (let b = -8; b <= 8; b++) {
      for (let c = -32.5; c <= 32.5; c += 0.5) {
        const values = GRID.map(({ x, y }) => a * x + b * y + c);
        const margin = Math.min(...values.map(Math.abs));
        if (margin === 0) continue;
        const key = values.map((v) => (v > 0 ? "A" : "B")).join("");
        found.set(key, Math.min(found.get(key) ?? Infinity, (a * a + b * b + c * c) / margin ** 2));
      }
    }
  }
  return found;
}

describe("the learning rule", () => {
  test("a missed A adds the example to the weights, a missed B subtracts it", () => {
    expect(correct(START, { x: 2, y: -1, group: "A" })).toEqual({ w: [2, -1], bias: 1 });
    expect(correct({ w: [2, -1], bias: 1 }, { x: 1, y: 1, group: "B" })).toEqual({ w: [1, -2], bias: 0 });
  });

  test("a total of exactly zero is answered B, as the card says", () => {
    expect(answer(START, 1, 1)).toBe("B");
  });
});

describe("learning", () => {
  const found = splits();

  test("LIMIT is the convergence bound for every split a line can make on the grid", () => {
    // Novikoff: corrections ≤ R² × |w|² / margin², with R² = 2² + 2² + 1 = 9 for the bias input.
    expect(Math.ceil(9 * Math.max(...found.values()))).toBe(LIMIT);
    // No random line finds a split the enumeration missed.
    for (let i = 0; i < 20_000; i++) {
      const angle = (i * 2 * Math.PI) / 20_000;
      const c = ((i * 0.618034) % 1) * 8 - 4;
      const key = GRID.map(({ x, y }) => (Math.cos(angle) * x + Math.sin(angle) * y + c > 0 ? "A" : "B")).join("");
      expect(found.has(key)).toBe(true);
    }
  });

  test("every split a line can make is learned", () => {
    for (const key of found.keys()) {
      const examples = GRID.map((p, i) => ({ ...p, group: key[i] }));
      const { corrections, solved } = learn(examples);
      expect(solved, key).toBe(true);
      expect(allRight(examples, corrections.at(-1)?.line ?? START), key).toBe(true);
    }
  });

  test("XOR is never learned", () => {
    const xor = [[-1, 1, "A"], [1, 1, "B"], [-1, -1, "B"], [1, -1, "A"]].map(([x, y, group]) => ({ x, y, group }));
    const { corrections, solved } = learn(xor);
    expect(solved).toBe(false);
    expect(corrections.length).toBe(LIMIT);
    for (const c of corrections) expect(allRight(xor, c.line)).toBe(false);
  });

  test("nothing to learn takes no corrections", () => {
    expect(learn([])).toEqual({ corrections: [], solved: true });
    expect(learn([{ x: 0, y: 0, group: "B" }])).toEqual({ corrections: [], solved: true });
  });
});
