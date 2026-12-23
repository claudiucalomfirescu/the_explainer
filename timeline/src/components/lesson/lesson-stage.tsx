"use client";

import { useState } from "react";
import { type State, energy, flip, recall, shuffle, updateNeuron } from "@/lib/hopfield";
import { usePlayback } from "@/lib/playback";
import type { Milestone } from "@/lib/schema";
import { DIFFER, LANDMARKS, LETTER_H, LETTER_T, LOOP_LENGTH, VALLEY_WEIGHTS as W, loopEnergy, placeOf } from "@/lib/valley";

const CELL = 44;
const PAD = 22;
const NET = 2 * PAD + 4 * CELL; // the side of the network's drawing, scaled by CSS
const at = (i: number) => [PAD + (i % 5) * CELL, PAD + Math.floor(i / 5) * CELL];
const percent = (v: number) => `${(100 * v) / NET}%`;
const CHANGED_MS = 420;
const QUIET_MS = 45;

// The track shows the loop from inverse T (position 41, drawn at -9) through H and T to inverse H (25).
const T0 = LANDMARKS["-T"] - LOOP_LENGTH;
const T1 = LANDMARKS["-H"];
const tx = (t: number) => 18 + (t - T0) * 8;
const ty = (e: number) => 196 - ((e + 312) / 256) * 156;
const CURVE = Array.from({ length: T1 - T0 + 1 }, (_, n) => `${n ? "L" : "M"}${tx(T0 + n)} ${ty(loopEnergy(T0 + n)).toFixed(1)}`).join("");
const VALLEYS = new Map<number, string>([
  [LANDMARKS.H, "in the H valley"],
  [LANDMARKS.T, "in the T valley"],
  [LANDMARKS["-H"], "in the inverse H valley"],
  [LANDMARKS["-T"], "in the inverse T valley"],
]);

const damaged = () => flip(LETTER_H, shuffle(DIFFER).slice(0, 5));

/**
 * The stage and the steps list (REQ-19 to REQ-21): the network as 25 buttons, the energy track, the
 * toolbar and the six steps. Recall is shown one neuron at a time.
 */
export function LessonStage({ steps }: { steps: Milestone["deeper"]["steps"] }) {
  const [s, setS] = useState(LETTER_H);
  const [check, setCheck] = useState<number | null>(null); // the neuron being updated
  const [linksOn, setLinksOn] = useState(true);
  const [energyOn, setEnergyOn] = useState(true);
  const [active, setActive] = useState<number | null>(null);
  const { running, play, stop } = usePlayback();

  const frame = (state: State, ms = 0, neuron: number | null = null) => ({
    show: () => {
      setS(state);
      setCheck(neuron);
    },
    ms,
  });
  const show = (state: State) => {
    stop();
    frame(state).show();
  };
  const recallFrames = (start: State) => {
    const updates = recall(W, start).flat();
    return [...updates.map((u) => frame(u.state, u.changed ? CHANGED_MS : QUIET_MS, u.neuron)), frame(updates.at(-1)!.state)];
  };

  const fall = () => {
    const start = damaged();
    return [frame(start, 600), ...recallFrames(start)];
  };

  // What each "go deeper" step makes the stage do, in the order of the milestone file.
  const wrong = DIFFER[0];
  const scenes = [
    () => [frame(LETTER_H, 0, 12)],
    () => [frame(LETTER_T, 1100), frame(LETTER_H)],
    () => [frame(flip(LETTER_H, [wrong]), 1200, wrong), frame(LETTER_H, 900, wrong), frame(LETTER_H)],
    fall,
    fall,
    () => [frame(LETTER_H)],
  ];
  const act = (i: number) => {
    setActive(i);
    if (i === 3 || i === 4) setEnergyOn(true);
    play(scenes[i]());
  };

  const e = energy(W, s);
  const target = check === null ? 0 : updateNeuron(W, s, check).state[check];
  const place = placeOf(s);
  const where = place === null ? "off the track" : (VALLEYS.get(place) ?? "on a slope");
  // The far side of the loop, from inverse H to inverse T, is not drawn.
  const ball = place === null ? null : place > T1 ? place - LOOP_LENGTH : place;
  const onTrack = ball !== null && ball >= T0;

  return (
    <>
      <section className="lesson-stage" aria-label="The network and its energy">
        <p className="lesson-caption" data-testid="step-text" aria-live="polite">
          {active !== null ? steps[active].body : ""}
        </p>

        <div className="lesson-figures">
          <figure className="lesson-figure">
            <figcaption>
              <strong>The network</strong>
              <span>25 neurons, every pair linked</span>
            </figcaption>
            <div className="lesson-net">
              <svg className="lesson-links" viewBox={`0 0 ${NET} ${NET}`} aria-hidden="true">
                {linksOn &&
                  check !== null &&
                  s.map((v, j) => {
                    if (W[check][j] === 0) return null;
                    const [x1, y1] = at(check);
                    const [x2, y2] = at(j);
                    // Lit when this link pushes the neuron the way it is about to go.
                    const lit = W[check][j] * v * target > 0;
                    return <line key={j} x1={x1} y1={y1} x2={x2} y2={y2} className={lit ? "yes" : "no"} />;
                  })}
              </svg>
              {s.map((v, i) => {
                const [x, y] = at(i);
                return (
                  <button
                    key={i}
                    type="button"
                    data-testid="lesson-neuron"
                    className="lesson-neuron"
                    data-check={check === i || undefined}
                    aria-pressed={v > 0}
                    aria-label={`Neuron ${i + 1}, row ${Math.floor(i / 5) + 1}, column ${(i % 5) + 1}`}
                    style={{ left: percent(x), top: percent(y) }}
                    onClick={() => show(flip(s, [i]))}
                  />
                );
              })}
            </div>
          </figure>

          {energyOn && (
            <figure className="lesson-figure" data-testid="track">
              <figcaption>
                <strong>The valley</strong>
                <span>height is energy</span>
              </figcaption>
              <svg className="lesson-track" viewBox="0 0 308 236" role="img" aria-label={`Energy track: the network is ${where}, energy ${e}`}>
                <path className="ground" d={`${CURVE}L${tx(T1)} 206L${tx(T0)} 206Z`} />
                <path className="curve" d={CURVE} />
                <line className="axis" x1={tx(T0) - 6} y1={206} x2={tx(T1) + 6} y2={206} />
                <text className="mark big" x={tx(0)} y={226}>H</text>
                <text className="mark big" x={tx(16)} y={226}>T</text>
                <text className="mark" x={tx(T0)} y={226}>−T</text>
                <text className="mark" x={tx(T1)} y={226}>−H</text>
                <text className="mark" x={tx(8)} y={ty(loopEnergy(8)) - 12}>the ridge</text>
                <circle
                  data-testid="ball"
                  data-place={place ?? ""}
                  className="ball"
                  cx={tx(onTrack ? ball : T1)}
                  cy={ty(e) - 9}
                  r={9}
                  visibility={onTrack ? "visible" : "hidden"}
                />
              </svg>
            </figure>
          )}
        </div>

        <div className="lesson-tools" data-testid="lesson-tools" role="toolbar" aria-label="Network controls">
          <button type="button" onClick={() => show(LETTER_H)}>Reset</button>
          <button type="button" aria-pressed={linksOn} onClick={() => setLinksOn((o) => !o)}>Links</button>
          <button type="button" aria-pressed={energyOn} onClick={() => setEnergyOn((o) => !o)}>Show the energy</button>
          <button type="button" onClick={() => show(damaged())}>Damage 5</button>
          <button type="button" onClick={() => play(recallFrames(s))}>Recall</button>
        </div>
      </section>

      <section className="lesson-steps" aria-labelledby="lesson-steps-title">
        <h2 id="lesson-steps-title">
          Step through it <span>{steps.length} steps</span>
        </h2>
        <ol>
          {steps.map((st, i) => (
            <li key={st.heading}>
              <button type="button" data-testid="step" aria-current={active === i ? "step" : undefined} onClick={() => act(i)}>
                <b aria-hidden="true">{i + 1}</b>
                {st.heading}
              </button>
            </li>
          ))}
        </ol>
        <p className="lesson-readout" data-testid="readout" aria-live="polite" data-energy={e} data-place={place ?? ""} data-running={running}>
          Energy {e < 0 ? "−" : ""}
          {Math.abs(e)} · {where}
        </p>
      </section>
    </>
  );
}
