// Check a how-it-works visual, and render one keyframe near the end of each beat.
// Usage: node tools/how-it-works/check.js <dir> [<dir> ...]   (needs Playwright + Chromium)
//
// Fails if: the page throws; the numbers in the page differ from the JSON in mechanism.md; labels overlap
// or leave the stage; or a beat looks different when you come back to it from the end.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const round = (v) => JSON.stringify(v, (_, x) => (typeof x === "number" ? Number(x.toFixed(2)) + 0 : x));

// Everything visible on the stage: position, size, colour and text of each element.
function picture() {
  const near = (s) => s.replace(/-?\d+\.\d+(e-\d+)?/g, (n) => String(Math.round(n * 100) / 100 + 0));
  return [...document.querySelectorAll("#svg *, #stage .lbl, #stage .cap")]
    .filter((e) => Number(getComputedStyle(e).opacity) > 0.01)
    .map((e) => {
      const attrs = [...e.attributes].filter((a) => a.name !== "style").map((a) => `${a.name}=${near(a.value)}`);
      return `${e.tagName} ${attrs.sort().join(" ")} top=${near(e.style.top || "")} opacity=${near(getComputedStyle(e).opacity)} ${e.textContent}`;
    });
}

function labelProblems() {
  const stage = document.getElementById("viewport").getBoundingClientRect();
  const boxes = [...document.querySelectorAll("#stage .lbl, #stage .cap, #stage .title")]
    .filter((e) => Number(getComputedStyle(e).opacity) > 0.1)
    .map((e) => ({ text: e.textContent, box: e.getBoundingClientRect() }));
  const problems = [];
  boxes.forEach(({ text, box }, i) => {
    if (box.left < stage.left || box.right > stage.right || box.top < stage.top || box.bottom > stage.bottom) problems.push(`"${text}" leaves the stage`);
    for (const other of boxes.slice(i + 1)) {
      const o = other.box;
      if (Math.min(box.right, o.right) - Math.max(box.left, o.left) > 1 && Math.min(box.bottom, o.bottom) - Math.max(box.top, o.top) > 1) problems.push(`"${text}" overlaps "${other.text}"`);
    }
  });
  return problems;
}

async function check(browser, dir) {
  const problems = [];
  const page = await browser.newPage({ viewport: { width: 1232, height: 900 } });
  page.on("pageerror", (e) => problems.push("page error: " + e.message));
  await page.goto("file://" + path.resolve(dir, "index.html") + "?still");

  const documented = JSON.parse(fs.readFileSync(path.join(dir, "mechanism.md"), "utf8").match(/```json\n([\s\S]+?)```/)[1]);
  const model = await page.evaluate(() => window.MODEL);
  for (const key of new Set([...Object.keys(documented), ...Object.keys(model)])) {
    if (round(documented[key]) !== round(model[key])) problems.push(`mechanism.md and the page disagree on "${key}": ${round(documented[key])} / ${round(model[key])}`);
  }

  const out = path.join(dir, "keyframes");
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out);
  const beats = await page.evaluate(() => window.__visual.beats);
  const seek = (t) => page.evaluate((x) => { window.__visual.seek(x); }, t);
  const viewport = page.locator("#viewport");
  const forward = [];
  for (const b of beats) {
    await seek(b.start + b.dur - 0.4);
    await viewport.screenshot({ path: path.join(out, b.id + ".png") });
    forward.push(await page.evaluate(picture));
    problems.push(...(await page.evaluate(labelProblems)).map((p) => `${b.id}: ${p}`));
  }
  // Return to each beat from the end in both ways a viewer can: drag the scrubber back, or press Replay.
  const ways = { "scrubbing back": () => {}, Replay: () => page.click("#play") };
  for (const [i, b] of beats.entries()) {
    for (const [way, act] of Object.entries(ways)) {
      await seek(1e6);
      await act();
      await seek(b.start + b.dur - 0.4);
      const back = await page.evaluate(picture);
      const missing = forward[i].filter((line) => !back.includes(line)), extra = back.filter((line) => !forward[i].includes(line));
      if (missing.length + extra.length) problems.push(`${b.id}: different after ${way}:\n    missing ${missing.join(", ") || "nothing"}\n    extra ${extra.join(", ") || "nothing"}`);
    }
  }
  await page.close();
  console.log(`${dir}: ${beats.length} beats, ${problems.length ? "PROBLEMS\n  " + problems.join("\n  ") : "ok"}`);
  return problems.length === 0;
}

(async () => {
  const dirs = process.argv.slice(2);
  if (!dirs.length) throw new Error("usage: node check.js <dir> [<dir> ...]");
  const browser = await chromium.launch();
  let ok = true;
  for (const dir of dirs) ok = (await check(browser, dir)) && ok;
  await browser.close();
  process.exit(ok ? 0 : 1);
})();
