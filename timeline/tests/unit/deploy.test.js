// The GitHub Pages workflow (at the repository root) publishes what was tested. REQ-18.
import fs from "node:fs";
import { expect, test } from "vitest";

const workflow = fs.readFileSync("../.github/workflows/pages.yml", "utf8");

test("runs on pushes to main and by hand, from the timeline/ folder", () => {
  expect(workflow).toMatch(/push:\s*\n\s*branches: \[main\]/);
  expect(workflow).toContain("workflow_dispatch");
  expect(workflow).toMatch(/working-directory: timeline/);
});

test("every kind of test runs before the site is uploaded", () => {
  const upload = workflow.indexOf("upload-pages-artifact");
  for (const command of ["pnpm lint", "pnpm typecheck", "pnpm test ", "pnpm test:py", "pnpm test:e2e", "pnpm test:pages"]) {
    expect(workflow.indexOf(command), command).toBeGreaterThan(-1);
    expect(workflow.indexOf(command), command).toBeLessThan(upload);
  }
});

test("builds for the address GitHub reports, and publishes only when Pages is on", () => {
  expect(workflow).toContain("BASE_PATH: ${{ steps.site.outputs.base }}");
  expect(workflow).toContain("NEXT_PUBLIC_SITE_URL: ${{ steps.site.outputs.url }}");
  expect(workflow).toContain("touch out/.nojekyll");
  expect(workflow).toMatch(/deploy:\n\s+needs: build\n\s+if: needs\.build\.outputs\.pages/);
});
