// The map of ideas on the home page (REQ-23): one row per milestone, one arc per "came from" link.

export type Idea = { slug: string; cameFrom: string[] };
export type Relation = "self" | "before" | "after" | "none";

/** Everything the idea builds on, directly or through other milestones. */
function ancestors(ideas: Idea[], slug: string): Set<string> {
  const found = new Set<string>();
  const visit = (s: string) =>
    ideas.find((i) => i.slug === s)?.cameFrom.forEach((source) => {
      if (found.has(source)) return;
      found.add(source);
      visit(source);
    });
  visit(slug);
  return found;
}

/** How each idea relates to the picked one: what it builds on, and what it led to. */
export function relations(ideas: Idea[], picked: string): Map<string, Relation> {
  const before = ancestors(ideas, picked);
  return new Map(
    ideas.map(({ slug }) => {
      if (slug === picked) return [slug, "self"];
      if (before.has(slug)) return [slug, "before"];
      return [slug, ancestors(ideas, slug).has(picked) ? "after" : "none"];
    }),
  );
}
