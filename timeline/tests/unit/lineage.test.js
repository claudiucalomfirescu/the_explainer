// What an idea builds on and what it led to. REQ-4, REQ-23.
import { expect, test } from "vitest";
import { getContent, ledTo } from "@/lib/content";
import { relations } from "@/lib/lineage";

// a -> b -> d, a -> c, and e on its own.
const IDEAS = [
  { slug: "a", cameFrom: [] },
  { slug: "b", cameFrom: ["a"] },
  { slug: "c", cameFrom: ["a"] },
  { slug: "d", cameFrom: ["b"] },
  { slug: "e", cameFrom: [] },
];

test("relations follow the links all the way back and all the way forward", () => {
  expect(Object.fromEntries(relations(IDEAS, "a"))).toEqual({ a: "self", b: "after", c: "after", d: "after", e: "none" });
  expect(Object.fromEntries(relations(IDEAS, "d"))).toEqual({ a: "before", b: "before", c: "none", d: "self", e: "none" });
});

test("ledTo is the exact reverse of cameFrom", () => {
  const { milestones } = getContent();
  const back = milestones.flatMap((m) => m.cameFrom.flatMap((c) => ("milestone" in c ? [`${c.milestone}>${m.slug}`] : [])));
  const forward = milestones.flatMap((m) => ledTo(m.slug).map((after) => `${m.slug}>${after.milestone.slug}`));
  expect(forward.sort()).toEqual(back.sort());
  expect(back.length).toBeGreaterThan(15);
});
