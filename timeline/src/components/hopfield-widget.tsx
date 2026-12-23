"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { type State, energy, flip, recall, shuffle, train } from "@/lib/hopfield";
import { usePlayback } from "@/lib/playback";
import { LETTER_H } from "@/lib/valley";

const SCRAMBLE = 5; // fewer than half of 25, so recall of one memory always succeeds (REQ-13)
const MAX_MEMORIES = 3;
const STEP_MS = 600;
const BLANK: State = LETTER_H.map(() => -1);

/** The interactive Hopfield network in the Hopfield card's "go deeper" part (REQ-13). */
export function HopfieldWidget() {
  const [state, setState] = useState(LETTER_H);
  const [memories, setMemories] = useState([LETTER_H]);
  const [status, setStatus] = useState("One pattern is remembered: the letter H. Scramble it, then press Recall.");
  const { running, play } = usePlayback();
  const weights = memories.length ? train(memories) : null;

  // While recall runs, the controls stay focusable and ignore presses: a disabled button would
  // lose keyboard and screen-reader focus.
  const unlessRunning = (action: () => void) => () => {
    if (!running) action();
  };

  const remember = () => {
    if (memories.some((m) => m.every((v, i) => v === state[i]))) return setStatus("This pattern is already remembered.");
    if (memories.length === MAX_MEMORIES)
      return setStatus(`This small network holds up to ${MAX_MEMORIES} memories. Forget them to start again.`);
    setMemories([...memories, state]);
    setStatus(`Pattern remembered. The network now holds ${memories.length + 1}.`);
  };

  const scramble = () => {
    setState(flip(state, shuffle([...state.keys()]).slice(0, SCRAMBLE)));
    setStatus(`${SCRAMBLE} neurons flipped at random. Press Recall to let the network settle.`);
  };

  const forget = () => {
    setMemories([]);
    setStatus("Memories forgotten. Draw a pattern and press Remember this pattern.");
  };

  const settle = () => {
    if (!weights) return setStatus("Remember a pattern first: draw one and press Remember this pattern.");
    const sweeps = recall(weights, state);
    play(
      sweeps.map((sweep, k) => ({
        show: () => {
          const changed = sweep.filter((step) => step.changed).length;
          setState(sweep.at(-1)!.state);
          setStatus(
            k === sweeps.length - 1
              ? `Stable after ${k + 1} step${k ? "s" : ""}: no neuron wants to change.`
              : `Step ${k + 1}: ${changed} neuron${changed === 1 ? "" : "s"} changed.`,
          );
        },
        ms: STEP_MS,
      })),
    );
  };

  return (
    <div data-testid="hopfield" className="mt-6 rounded-lg border bg-card p-4 sm:p-5">
      <h3 className="font-semibold">Try it: a 25-neuron Hopfield network</h3>
      <p className="mt-1">
        Click squares to draw. Remember a pattern, scramble it, then recall it. Dark squares are +1, light squares −1.
      </p>
      <div className="mt-4 flex flex-wrap items-start gap-6">
        <div role="group" aria-label="Neurons, 5 by 5" className="grid grid-cols-5 gap-1.5">
          {state.map((v, i) => (
            <button
              key={i}
              type="button"
              data-testid="neuron"
              aria-pressed={v === 1}
              aria-label={`Neuron row ${Math.floor(i / 5) + 1}, column ${(i % 5) + 1}`}
              aria-disabled={running}
              onClick={unlessRunning(() => setState(flip(state, [i])))}
              className="size-11 rounded-md border bg-muted transition-colors hover:bg-accent aria-disabled:cursor-wait aria-pressed:border-primary aria-pressed:bg-primary"
            />
          ))}
        </div>
        {/* min-w-56: the controls wrap under the grid on a phone instead of shrinking beside it */}
        <div className="min-w-56 flex-1 space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button look="solid" onClick={unlessRunning(remember)} aria-disabled={running}>
              Remember this pattern
            </Button>
            <Button onClick={unlessRunning(scramble)} aria-disabled={running}>
              Scramble {SCRAMBLE} neurons
            </Button>
            <Button onClick={unlessRunning(settle)} aria-disabled={running}>
              Recall
            </Button>
            <Button look="ghost" onClick={unlessRunning(() => setState(BLANK))} aria-disabled={running}>
              Clear
            </Button>
            <Button look="ghost" onClick={unlessRunning(forget)} aria-disabled={running}>
              Forget memories
            </Button>
          </div>
          <p className="text-muted-foreground">
            Memories: <span data-testid="stored-count">{memories.length}</span>
            {weights && <> · energy {String(energy(weights, state)).replace("-", "−")} (lower means more settled)</>}
          </p>
          <p data-testid="hopfield-status" aria-live="polite" className="font-medium">
            {status}
          </p>
        </div>
      </div>
    </div>
  );
}
