// Shared by every how-it-works visual: drawing helpers, one paused GSAP timeline, and the player.
// A scene draws its actors, then calls beat() once per beat of its visual script.
const COLOR = { line: "#e8e6df", dim: "#5a6b8c", teal: "#2ec4b6", coral: "#ff6b5b", amber: "#f2b84b" };
const byId = (id) => document.getElementById(id);

// ---------- drawing ----------
function el(tag, attrs) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return byId("svg").appendChild(e);
}
function div(cls, text) {
  const d = document.createElement("div");
  d.className = cls;
  d.textContent = text;
  return byId("stage").appendChild(d);
}
function lbl(text, x, y, cls = "") {
  const d = div("lbl " + cls, text);
  d.style.left = x + "px";
  d.style.top = y + "px";
  return d;
}
const fmt = (v) => (v.toFixed(2).startsWith("-") && Number(v.toFixed(2)) ? "−" : "") + Math.abs(v).toFixed(2);
const squeeze = (total) => 1 / (1 + Math.exp(-total)); // the S-curve

// ---------- timeline ----------
gsap.defaults({ ease: "power2.inOut" });
const tl = gsap.timeline({ paused: true });
const beats = [];
const captions = [];
let end = 0;

// Add a beat after the previous one and return its start time.
// `caption` is one text, or [[offset, text], ...] when the caption changes during the beat.
function beat(name, dur, caption) {
  const start = end;
  end += dur;
  beats.push({ id: "b" + (beats.length + 1), name, start, dur });
  const list = typeof caption === "string" ? [[0, caption]] : caption;
  list.forEach(([offset, text], i) => {
    const from = start + offset;
    const until = i + 1 < list.length ? start + list[i + 1][0] : end;
    const c = div("cap", text);
    captions.push({ start: from, text });
    tl.to(c, { opacity: 1, duration: 0.4 }, from + 0.2);
    tl.to(c, { opacity: 0, duration: 0.3 }, until - 0.35);
  });
  return start;
}
const show = (target, at, dur = 0.4, opacity = 1) => tl.to(target, { opacity, duration: dur }, at);
const hide = (target, at, dur = 0.3) => tl.to(target, { opacity: 0, duration: dur }, at);
// Call draw(v) while v runs from `from` to `to`. Safe to scrub, because draw depends on v alone.
function run(from, to, dur, at, draw, ease = "power1.inOut") {
  const o = { v: from };
  tl.fromTo(o, { v: from }, { v: to, duration: dur, ease, immediateRender: false, onUpdate: () => draw(o.v) }, at);
}
const count = (label, from, to, dur, at) => run(from, to, dur, at, (v) => { label.textContent = fmt(v); });
// Send a dot along a straight line; `size` runs from 0 to 1 and sets its radius and brightness.
function travel(dot, from, to, size, at, dur) {
  tl.fromTo(dot, { attr: { cx: from.x, cy: from.y, r: 5 + 9 * size }, opacity: 0 },
    { opacity: 0.25 + 0.75 * size, duration: 0.1, immediateRender: false }, at);
  tl.fromTo(dot, { attr: { cx: from.x, cy: from.y } },
    { attr: { cx: to.x, cy: to.y }, duration: dur, ease: "none", immediateRender: false }, at);
  hide(dot, at + dur, 0.2);
}

// ---------- player ----------
function startPlayer() {
  // The last caption stays: cut the timeline before it fades out.
  const total = end - 0.4;
  const play = byId("play"), scrub = byId("scrub");
  const fit = () => { byId("stage").style.transform = `scale(${byId("viewport").clientWidth / 1600})`; };
  new ResizeObserver(fit).observe(byId("viewport"));
  fit();

  function sync() {
    const t = tl.time();
    if (t >= total && !tl.paused()) tl.pause(total);
    scrub.value = Math.round((t / total) * 1000);
    byId("time").textContent = `${t.toFixed(1)} / ${total.toFixed(1)} s`;
    play.textContent = !tl.paused() ? "Pause" : t >= total ? "Replay" : "Play";
    byId("caption").textContent = captions.findLast((c) => t >= c.start).text;
    beats.forEach((b) => b.button.classList.toggle("on", t >= b.start && t < b.start + b.dur));
  }
  function seek(t) {
    tl.pause();
    tl.seek(Math.min(Math.max(t, 0), total), false); // false: run onUpdate, or the number labels freeze
    sync();
  }
  function toggle() {
    if (!tl.paused()) tl.pause();
    else {
      if (tl.time() >= total) seek(0); // not tl.restart(), which would leave the number labels at their last values
      tl.play();
    }
    sync();
  }

  beats.forEach((b, i) => {
    b.button = document.createElement("button");
    b.button.textContent = `${i + 1}. ${b.name}`;
    b.button.onclick = () => { seek(b.start); tl.play(); sync(); };
    byId("chapters").appendChild(b.button);
  });
  play.onclick = toggle;
  scrub.oninput = () => seek((scrub.value / 1000) * total);
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("button, input") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === " ") { e.preventDefault(); toggle(); }
    if (e.key === "ArrowRight") seek(tl.time() + 1);
    if (e.key === "ArrowLeft") seek(tl.time() - 1);
  });
  tl.eventCallback("onUpdate", sync);
  sync();

  window.__visual = { beats: beats.map(({ id, start, dur }) => ({ id, start, dur })), total, seek }; // for check.js and preview.js
  const still = new URLSearchParams(location.search).has("still") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still) setTimeout(() => { if (tl.time() === 0) toggle(); }, 600);
}
