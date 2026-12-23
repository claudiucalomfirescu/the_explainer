import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { IdeaMap } from "@/components/idea-map";
import { getContent } from "@/lib/content";
import { OG_BASE, ogImageMeta } from "@/lib/og";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/paths";
import { ERAS } from "@/lib/schema";

export const metadata: Metadata = {
  openGraph: { ...OG_BASE, type: "website", title: SITE_NAME, description: SITE_DESCRIPTION, url: "/", images: ogImageMeta("site", SITE_NAME) },
  alternates: { canonical: "/" },
};

/** "/" shows how the ideas connect (REQ-8, REQ-23). */
export default function Home() {
  const { milestones } = getContent();
  const ideas = milestones.map((m, i) => ({
    slug: m.slug,
    yearLabel: m.yearLabel,
    title: m.shortTitle,
    eraLabel: ERAS.find((e) => e.id === m.era)?.label ?? m.era,
    startsEra: milestones[i - 1]?.era !== m.era,
    cameFrom: m.cameFrom.flatMap((c) => ("milestone" in c ? [c.milestone] : [])),
  }));
  const first = milestones[0];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h1 className="font-heading text-3xl leading-tight font-semibold sm:text-4xl">How the ideas connect</h1>
        <Link href={`/${first.slug}/`} className="inline-flex items-center gap-2 font-medium text-primary hover:underline">
          Start in {first.yearLabel}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <IdeaMap ideas={ideas} />
    </div>
  );
}
