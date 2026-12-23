"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { type Example, type Group, START, answer, learn } from "@/lib/perceptron";
import { usePlayback } from "@/lib/playback";

const SIDE = 5;
const PITCH = 50; // px from one square to the next: size-11 plus gap-1.5
const SIZE = SIDE * PITCH - 6;
const SHOWN = 22; // corrections shown before giving up on a drawing that no line can split
const FRAME_MS = 350;

// Reading order: the top-left square is x = -2, y = 2.
const SQUARES = Array.from({ length: SIDE * SIDE }, (_, i) => ({ x: (i % SIDE) - 2, y: 2 - Math.floor(i / SIDE) }));
const draw = (rows: string) => [...rows.replaceAll(" ", "")].map((c) => (c === "A" || c === "B" ? c : null));
const DRAWINGS: Record<"groups" | "xor", (Group | null)[]> = {
  groups: draw("...A. A...B .A..B ..B.. A..B."),
  xor: draw("..... .A.B. ..... .B.A. ....."),
};
const signed = (n: number) => String(n).replace("-", "−");
const NEXT = { none: "A", A: "B", B: null } as const;

function Mark({ group }: { group: Group }) {
  return group === "A" ? (
    <span aria-hidden="true" className="size-5 rounded-full bg-primary" />
  ) : (
    <span aria-hidden="true" className="size-4 rotate-45 bg-second" />
  );
}

/** A two-input perceptron the reader can teach (REQ-22): the squares' tint is the machine's answer. */
export function PerceptronWidget({ start }: { start: keyof typeof DRAWINGS }) {
  const [groups, setGroups] = useState(DRAWINGS[start]);
  const [line, setLine] = useState(START);
  const [status, setStatus] = useState("The machine knows nothing yet, so it answers B everywhere. Press Learn.");
  const { running, play } = usePlayback();

  const examples = SQUARES.flatMap((s, i): Example[] => (groups[i] ? [{ ...s, group: groups[i] }] : []));
  const right = examples.filter((e) => answer(line, e.x, e.y) === e.group).length;

  const change = (next: (Group | null)[]) => {
    if (running) return;
    setGroups(next);
    setLine(START);
    setStatus("New examples, and the machine starts again. Press Learn.");
  };

  const teach = () => {
    if (running) return;
    if (!examples.length) {
      setStatus("There is nothing to learn from yet. Click some squares first.");
      return;
    }
    const { corrections, solved } = learn(examples);
    const shown = corrections.slice(0, SHOWN);
    const count = `${corrections.length} correction${corrections.length === 1 ? "" : "s"}`;
    setLine(START);
    play([
      ...shown.map((c, i) => ({
        show: () => {
          setLine(c.line);
          setStatus(`Correction ${i + 1}: it was wrong about a group ${c.example.group} example, so the line moved.`);
        },
        ms: FRAME_MS,
      })),
      {
        show: () => {
          if (solved) setLine(corrections.at(-1)?.line ?? START);
          setStatus(
            solved
              ? `Learned: every example is right after ${count}.`
              : `Still wrong after ${shown.length} corrections, and it always will be: no straight line splits these examples.`,
          );
        },
        ms: 0,
      },
    ]);
  };

  // The boundary w0 * x + w1 * y + bias = 0, drawn far past both edges and clipped by the svg.
  const { w, bias } = line;
  const norm = w[0] ** 2 + w[1] ** 2;
  const px = (x: number, y: number) => [22 + (x + 2) * PITCH, 22 + (2 - y) * PITCH];
  const [x0, y0] = [(-bias * w[0]) / (norm || 1), (-bias * w[1]) / (norm || 1)];
  const [x1, y1] = px(x0 - 9 * w[1], y0 + 9 * w[0]);
  const [x2, y2] = px(x0 + 9 * w[1], y0 - 9 * w[0]);

  return (
    <div data-testid="perceptron" className="mt-6 rounded-lg border bg-card p-4 sm:p-5">
      <h3 className="font-semibold">Try it: {start === "xor" ? "the problem one line cannot solve" : "teach a perceptron"}</h3>
      <p className="mt-1">
        {start === "xor"
          ? "This is XOR: opposite corners belong together. Let the machine try, then move the examples and try again."
          : "Click a square to place a group A circle, again for a group B diamond, again to clear it. The tint shows the machine's answer for every square."}
      </p>
      <div className="mt-4 flex flex-wrap items-start gap-6">
        <div className="relative" style={{ width: SIZE, height: SIZE }}>
          <div role="group" aria-label="Examples, 5 by 5" className="grid grid-cols-5 gap-1.5">
            {SQUARES.map(({ x, y }, i) => {
              const group = groups[i];
              const says = answer(line, x, y);
              return (
                <button
                  key={i}
                  type="button"
                  data-testid="square"
                  data-group={group}
                  data-answer={says}
                  aria-label={`Row ${3 - y}, column ${x + 3}: ${group ? `group ${group} example` : "empty"}, the machine says ${says}`}
                  aria-disabled={running}
                  onClick={() => change(groups.map((g, j) => (j === i ? NEXT[g ?? "none"] : g)))}
                  className={`grid size-11 place-items-center rounded-md border transition-colors hover:border-foreground/40 aria-disabled:cursor-wait ${says === "A" ? "bg-accent" : "bg-second-soft"}`}
                >
                  {group && <Mark group={group} />}
                </button>
              );
            })}
          </div>
          {norm > 0 && (
            <svg aria-hidden="true" data-testid="boundary" width={SIZE} height={SIZE} className="pointer-events-none absolute inset-0">
              <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={2.5} strokeLinecap="round" className="stroke-foreground" />
            </svg>
          )}
        </div>
        {/* min-w-56: the controls wrap under the grid on a phone instead of shrinking beside it */}
        <div className="min-w-56 flex-1 space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button look="solid" onClick={teach} aria-disabled={running}>
              Learn
            </Button>
            <Button onClick={() => change(DRAWINGS.groups)} aria-disabled={running}>
              Two groups
            </Button>
            <Button onClick={() => change(DRAWINGS.xor)} aria-disabled={running}>
              XOR
            </Button>
            <Button look="ghost" onClick={() => change(groups.map(() => null))} aria-disabled={running}>
              Clear
            </Button>
          </div>
          <p className="text-muted-foreground">
            Right: {right} of {examples.length} · weights {signed(w[0])} and {signed(w[1])}, bias {signed(bias)}
          </p>
          <p data-testid="perceptron-status" aria-live="polite" className="font-medium">
            {status}
          </p>
        </div>
      </div>
    </div>
  );
}
