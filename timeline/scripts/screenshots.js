// Retakes the README's pictures from the built site: `pnpm build && pnpm screenshots`.
// Needs Google Chrome, and ffmpeg for the animation. Writes to docs/images/.
const { execFileSync, spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const SITE = "http://localhost:4175";
const OUT = "docs/images";

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const frames = fs.mkdtempSync(path.join(os.tmpdir(), "perceptron-"));
  const server = spawn("node", ["scripts/serve.js", "4175"], { stdio: ["ignore", "pipe", "inherit"] });
  await new Promise((ready) => server.stdout.once("data", ready));
  const browser = await chromium.launch({ channel: "chrome" });
  const open = async (url, width, height) => {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
    await page.goto(SITE + url);
    return page;
  };
  try {
    let page = await open("/", 1100, 1210);
    await page.locator('[data-slug="backpropagation"][data-testid="idea"]').hover();
    await page.waitForTimeout(400); // the colours fade in
    await page.screenshot({ path: `${OUT}/map.png` });

    page = await open("/hopfield/", 1100, 900);
    await page.screenshot({ path: `${OUT}/card.png` });

    page = await open("/lesson/hopfield/", 1366, 800);
    await page.locator('[data-testid="step"]').nth(2).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/lesson.png` });

    // One frame per correction.
    page = await open("/perceptron/", 800, 900);
    await page.locator('[data-testid="deeper-trigger"]').click();
    const widget = page.locator('[data-testid="perceptron"]');
    const status = widget.locator('[data-testid="perceptron-status"]');
    await widget.screenshot({ path: `${frames}/0.png` });
    await widget.getByRole("button", { name: "Learn", exact: true }).click();
    let last = "";
    for (let i = 1; !last.startsWith("Learned"); i++) {
      await page.waitForFunction((t) => document.querySelector('[data-testid="perceptron-status"]').textContent !== t, last);
      last = await status.innerText();
      await widget.screenshot({ path: `${frames}/${i}.png` });
    }
    const input = ["-framerate", "1", "-i", `${frames}/%d.png`];
    const filter = "tpad=stop_mode=clone:stop_duration=2,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse";
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...input, "-vf", filter, `${OUT}/perceptron.gif`]);
  } finally {
    await browser.close();
    server.kill();
    fs.rmSync(frames, { recursive: true });
  }
})();
