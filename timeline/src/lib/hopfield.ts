// The Hopfield network behind the interactive visuals (REQ-13, REQ-20). Neurons are +1 or -1;
// weights follow Hebb's rule with a zero diagonal; neurons update one at a time, which guarantees
// that the energy never rises and that recall always stops.

export type State = number[];
export type Weights = number[][];
export type Step = { neuron: number; state: State; changed: boolean };

/** Hebbian weights: w[i][j] = sum over patterns of p[i] * p[j], and w[i][i] = 0. */
export function train(patterns: State[]): Weights {
  const n = patterns[0]?.length ?? 0;
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 0 : patterns.reduce((sum, p) => sum + p[i] * p[j], 0))),
  );
}

const input = (w: Weights, s: State, i: number) => w[i].reduce((sum, wij, j) => sum + wij * s[j], 0);

/** Energy E = -1/2 * sum over i, j of w[i][j] * s[i] * s[j]. */
export function energy(w: Weights, s: State): number {
  return -s.reduce((sum, si, i) => sum + si * input(w, s, i), 0) / 2;
}

export function flip(s: State, neurons: number[]): State {
  return s.map((v, i) => (neurons.includes(i) ? -v : v));
}

/** Update neuron i: take the sign of its input; keep the current state when the input is zero. */
export function updateNeuron(w: Weights, s: State, i: number): Step {
  const next = Math.sign(input(w, s, i)) || s[i];
  const changed = next !== s[i];
  return { neuron: i, state: changed ? flip(s, [i]) : s, changed };
}

/** A fair shuffle (Fisher and Yates). Pass a seeded `rand` to repeat a run exactly. */
export function shuffle<T>(items: readonly T[], rand: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Sweeps over all neurons, each in a fresh random order, ending with one in which nothing changes. */
export function recall(w: Weights, start: State, rand: () => number = Math.random): Step[][] {
  const sweeps: Step[][] = [];
  let state = start;
  do {
    const sweep: Step[] = [];
    for (const i of shuffle([...state.keys()], rand)) {
      sweep.push(updateNeuron(w, state, i));
      state = sweep.at(-1)!.state;
    }
    sweeps.push(sweep);
  } while (sweeps.at(-1)!.some((step) => step.changed));
  return sweeps;
}
