// Render a how-it-works visual to <dir>/preview.gif, for places that cannot run the page (such as a README).
// Usage: node tools/how-it-works/preview.js <dir>   (needs Playwright + Chromium, and ffmpeg)
const path = require("path");
const { spawn } = require("child_process");
const { chromium } = require("playwright");

const FPS = 10, WIDTH = 800;

(async () => {
  const dir = process.argv[2];
  if (!dir) throw new Error("usage: node preview.js <dir>");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: WIDTH + 32, height: 700 } });
  await page.goto("file://" + path.resolve(dir, "index.html") + "?still");
  const total = await page.evaluate(() => window.__visual.total);

  const out = path.join(dir, "preview.gif");
  const filter = "split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle";
  const ffmpeg = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", FPS, "-c:v", "png", "-i", "-", "-vf", filter, out], { stdio: ["pipe", "inherit", "inherit"] });
  const viewport = page.locator("#viewport");
  // Open on the finished picture for 1.5 s: it is what a paused GIF shows, and in the loop it holds the ending.
  const times = Array(1.5 * FPS).fill(total);
  for (let i = 0; i < total * FPS; i++) times.push(i / FPS);
  for (const time of times) {
    await page.evaluate((t) => { window.__visual.seek(t); }, time);
    if (!ffmpeg.stdin.write(await viewport.screenshot())) await new Promise((done) => ffmpeg.stdin.once("drain", done));
  }
  ffmpeg.stdin.end();
  const code = await new Promise((done) => ffmpeg.on("close", done));
  await browser.close();
  if (code) process.exit(code);
  console.log(`wrote ${out} (${times.length} frames)`);
})();
