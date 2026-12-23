// The valley behind the lesson screen (REQ-20). With the letters H and T stored, the energy of a
// state depends only on how many of the 16 neurons where H and T differ are flipped from H, and
// how many of the 9 where they agree. Walking H -> T -> inverse H -> inverse T -> H one neuron at a
// time is a loop of 50 states whose height is that energy, and recall started on it stays on it.

import { type State, energy, flip, train } from "./hopfield";

const bitmap = (rows: string): State => [...rows.replaceAll(" ", "")].map((c) => (c === "#" ? 1 : -1));

export const LETTER_H = bitmap("#...# #...# ##### #...# #...#");
export const LETTER_T = bitmap("##### ..#.. ..#.. ..#.. ..#..");
export const VALLEY_WEIGHTS = train([LETTER_H, LETTER_T]);

/** Neurons where H and T differ (16) and where they agree (9), in index order. */
export const DIFFER = [...LETTER_H.keys()].filter((i) => LETTER_H[i] !== LETTER_T[i]);
const AGREE = [...LETTER_H.keys()].filter((i) => LETTER_H[i] === LETTER_T[i]);
const D = DIFFER.length;
const A = AGREE.length;

export const LOOP_LENGTH = 2 * (D + A);
/** Loop positions of the four states the network holds. */
export const LANDMARKS = { H: 0, T: D, "-H": D + A, "-T": 2 * D + A };

/** The state at loop position t: flip the differing neurons, then the agreeing ones, then both back. */
export function loopState(t: number): State {
  const p = ((t % LOOP_LENGTH) + LOOP_LENGTH) % LOOP_LENGTH;
  const flipped = (n: number, start: number) => Math.max(0, Math.min(n, p - start, start + D + A + n - p));
  return flip(LETTER_H, [...DIFFER.slice(0, flipped(D, 0)), ...AGREE.slice(0, flipped(A, D))]);
}

export const loopEnergy = (t: number) => energy(VALLEY_WEIGHTS, loopState(t));

/** Where a state sits on the loop (any neurons may be the flipped ones), or null if it is off it. */
export function placeOf(s: State): number | null {
  const d = DIFFER.filter((i) => s[i] !== LETTER_H[i]).length;
  const a = AGREE.filter((i) => s[i] !== LETTER_H[i]).length;
  if (a === 0) return d;
  if (d === D) return D + a;
  if (a === A) return D + A + (D - d);
  if (d === 0) return LOOP_LENGTH - a;
  return null;
}
