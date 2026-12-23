"use client";

import Link from "next/link";
import { useState } from "react";
import { type Idea, relations } from "@/lib/lineage";

export type MapIdea = Idea & { yearLabel: string; title: string; eraLabel: string; startsEra: boolean };

const ROW = 52; // px, the height of one row
const WIDTH = 104; // px, the column the arcs are drawn in
const REACH = 21; // px an arc bulges per row it crosses

const ARC = {
  idle: "stroke-foreground/25",
  before: "stroke-primary",
  after: "stroke-second",
  off: "stroke-foreground/8",
};
const DOT = {
  idle: "fill-background stroke-primary",
  self: "fill-foreground stroke-foreground",
  before: "fill-primary stroke-primary",
  after: "fill-second stroke-second",
  none: "fill-background stroke-foreground/30",
};

/**
 * Every milestone as a row, joined by arcs to the milestones it came from (REQ-23). Pointing at or
 * focusing a row colours what it builds on and what it led to; following it opens its card.
 */
export function IdeaMap({ ideas }: { ideas: MapIdea[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  const relation = picked ? relations(ideas, picked) : null;
  const row = new Map(ideas.map((idea, i) => [idea.slug, i]));
  const y = (slug: string) => (row.get(slug) ?? 0) * ROW + ROW / 2;

  const arcs = ideas.flatMap((idea) =>
    idea.cameFrom.map((source) => {
      const [from, to] = [relation?.get(source), relation?.get(idea.slug)];
      // An arc belongs to the past when it ends in the picked idea or its past, to the future when it starts there.
      const look = !relation
        ? "idle"
        : from === "before" && (to === "before" || to === "self")
          ? "before"
          : to === "after" && (from === "after" || from === "self")
            ? "after"
            : "off";
      const bulge = WIDTH - 8 - REACH * ((row.get(idea.slug) ?? 0) - (row.get(source) ?? 0));
      return { key: `${source}>${idea.slug}`, look, d: `M${WIDTH - 8} ${y(source)}C${bulge} ${y(source)} ${bulge} ${y(idea.slug)} ${WIDTH - 8} ${y(idea.slug)}` } as const;
    }),
  );

  return (
    <div data-testid="idea-map">
      <p className="text-muted-foreground">
        Each arc joins an idea to one it came from. Open an idea to read its card
        <span className="hidden [@media(hover:hover)]:inline">
          , or point at it to see <span className="font-semibold text-primary">what it builds on</span> and{" "}
          <span className="font-semibold text-second">what it led to</span>
        </span>
        .
      </p>
      <div className="mt-5 flex" onMouseLeave={() => setPicked(null)}>
        <svg width={WIDTH} height={ideas.length * ROW} className="shrink-0" aria-hidden="true">
          {arcs.map((a) => (
            <path key={a.key} data-testid="arc" data-look={a.look} d={a.d} fill="none" strokeWidth={a.look === "before" || a.look === "after" ? 2.5 : 1.5} className={`transition-colors ${ARC[a.look]}`} />
          ))}
          {ideas.map((idea) => (
            <circle key={idea.slug} cx={WIDTH - 8} cy={y(idea.slug)} r={5.5} strokeWidth={2} className={`transition-colors ${DOT[relation?.get(idea.slug) ?? "idle"]}`} />
          ))}
        </svg>
        <ol className="min-w-0 flex-1">
          {ideas.map((idea) => (
            <li key={idea.slug} style={{ height: ROW }} className={idea.startsEra ? "border-t first:border-t-0" : ""}>
              <Link
                href={`/${idea.slug}/`}
                data-testid="idea"
                data-slug={idea.slug}
                data-relation={relation?.get(idea.slug)}
                onMouseEnter={() => setPicked(idea.slug)}
                onFocus={() => setPicked(idea.slug)}
                onBlur={() => setPicked(null)}
                className="flex h-full items-center gap-3 rounded-md px-2 transition-colors hover:bg-accent focus-visible:-outline-offset-2 data-[relation=after]:text-second data-[relation=before]:text-primary data-[relation=none]:text-muted-foreground sm:gap-5"
              >
                <span className="w-11 shrink-0 text-sm font-semibold tabular-nums">{idea.yearLabel.slice(0, 4)}</span>
                <span className="min-w-0 flex-1 leading-tight font-medium sm:font-heading sm:text-lg">{idea.title}</span>
                {idea.startsEra && <span className="hidden text-sm text-muted-foreground md:block">{idea.eraLabel}</span>}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
