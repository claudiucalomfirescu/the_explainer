import { ChevronDown } from "lucide-react";
import type { Milestone, Visual } from "@/lib/schema";
import { HopfieldWidget } from "./hopfield-widget";
import { PerceptronWidget } from "./perceptron-widget";
import { TransformerEmbed } from "./transformer-embed";

const VISUAL: Record<Visual, React.ReactNode> = {
  perceptron: <PerceptronWidget start="groups" />,
  xor: <PerceptronWidget start="xor" />,
  hopfield: <HopfieldWidget />,
  transformer: <TransformerEmbed />,
};

/** Part 5, closed by default: the last rung of the depth ladder (REQ-7), with the card's visual. */
export function Deeper({ steps, visual, headingId }: Milestone["deeper"] & { headingId: string }) {
  return (
    <details className="group">
      <summary
        data-testid="deeper-trigger"
        className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border bg-card px-4 py-3 transition-colors hover:bg-muted"
      >
        <span>
          <h2 id={headingId} className="font-heading text-xl font-semibold">
            Go deeper: how it works
          </h2>
          <span className="mt-0.5 block text-sm text-muted-foreground">
            {steps.length} short steps{visual && (visual === "transformer" ? " and an animation" : " and something to try")}
          </span>
        </span>
        <ChevronDown aria-hidden="true" className="size-5 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <ol className="mt-4 space-y-5 border-l-2 border-primary/30 pl-5">
        {steps.map((step, i) => (
          <li key={step.heading} data-testid="deeper-step">
            <h3 className="font-semibold">
              <span className="mr-2 text-primary tabular-nums">{i + 1}.</span>
              {step.heading}
            </h3>
            <p className="mt-1">{step.body}</p>
          </li>
        ))}
      </ol>
      {visual && VISUAL[visual]}
    </details>
  );
}
