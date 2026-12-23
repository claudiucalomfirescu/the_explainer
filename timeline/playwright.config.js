// Browser tests run against the exported site in out/, never the dev server: the export is what
// ships. Two projects share out/, so build the matching variant first (REQ-15):
//   root   the build for the domain root; every spec: `pnpm build && pnpm test:e2e`
//   pages  the GitHub Pages build under /the_explainer/; the host crawl: `pnpm test:pages`
const { defineConfig } = require("@playwright/test");

const ROOT_PORT = 4173;
const PAGES_PORT = 4180;
const PREFIX = "/the_explainer";

module.exports = defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    // The installed Google Chrome (GitHub's runners have it too), so no browser download is needed.
    channel: "chrome",
  },
  projects: [
    { name: "root", use: { baseURL: `http://localhost:${ROOT_PORT}` } },
    { name: "pages", testMatch: /hosts\.spec\.js/, use: { baseURL: `http://localhost:${PAGES_PORT}${PREFIX}/` } },
  ],
  webServer: [
    {
      command: `node scripts/serve.js ${ROOT_PORT}`,
      url: `http://localhost:${ROOT_PORT}/`,
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command: `node scripts/serve.js ${PAGES_PORT} ${PREFIX}`,
      url: `http://localhost:${PAGES_PORT}${PREFIX}/`,
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
