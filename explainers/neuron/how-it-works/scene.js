// title: How one artificial neuron works
// ---------- state model (mechanism.md) ----------
const NAMES = ["sunny", "free time", "tired"];
const WEIGHTS = [0.6, 0.5, -0.7];
const BIAS = -0.1;
function neuron(inputs) {
  const products = inputs.map((x, i) => x * WEIGHTS[i]);
  let sum = 0;
  const running = products.map((p) => (sum += p)); // the sum after each product
  const total = sum + BIAS;
  return { inputs, products, running, sum, total, output: squeeze(total) };
}
const TIRED = neuron([1.0, 0.8, 0.9]);
const RESTED = neuron([1.0, 0.8, 0.1]);
window.MODEL = { weights: WEIGHTS, bias: BIAS, tired: TIRED, rested: RESTED };

// ---------- geometry (layout table in visual-script.md) ----------
const R = 38;
const IN = [{ x: 250, y: 250 }, { x: 250, y: 450 }, { x: 250, y: 650 }];
const BODY = { x: 620, y: 300, w: 560, h: 300 };
const ENTRY = [390, 450, 510].map((y) => ({ x: BODY.x, y }));
const EXIT = { x: BODY.x + BODY.w, y: 450 };
const OUT = { x: 1390, y: 450 };
const start = IN.map((p) => ({ x: p.x + R, y: p.y })); // where each connection leaves its input
const BAR = { x: 735, w: 40 }, barY = (v) => 540 - 180 * v;
const AXES = { left: 940, right: 1150, bottom: 560, top: 350 };
const totalX = (total) => AXES.left + ((total + 3) / 6) * (AXES.right - AXES.left); // -3 to 3
const outputY = (v) => AXES.bottom - v * (AXES.bottom - AXES.top); // 0 to 1
const curveY = (total) => outputY(squeeze(total));
const BIAS_REST = 668;

// ---------- actors ----------
const push = (v) => (v < 0 ? "coral" : "teal");
const connection = start.map((p) => el("line", { x1: p.x, y1: p.y, x2: p.x, y2: p.y, stroke: COLOR.dim, "stroke-width": 1.5, "stroke-linecap": "round" }));
const body = el("rect", { x: BODY.x, y: BODY.y, width: BODY.w, height: BODY.h, rx: 40, fill: "none", stroke: COLOR.line, "stroke-width": 1.5, "stroke-dasharray": 1800, "stroke-dashoffset": 1800 });
const divider = el("line", { x1: 900, y1: BODY.y + 30, x2: 900, y2: BODY.y + BODY.h - 30, stroke: COLOR.dim, "stroke-width": 1, "stroke-dasharray": "4 6", opacity: 0 });
const barFrame = el("rect", { x: BAR.x, y: barY(1.15), width: BAR.w, height: 180 * 1.15, fill: "none", stroke: COLOR.dim, "stroke-width": 1, opacity: 0 });
const barZero = el("line", { x1: BAR.x - 10, y1: barY(0), x2: BAR.x + BAR.w + 10, y2: barY(0), stroke: COLOR.dim, "stroke-width": 1, opacity: 0 });
const bar = el("rect", { x: BAR.x, y: barY(0), width: BAR.w, height: 0, fill: COLOR.teal, opacity: 0.85 });
const biasTab = el("rect", { x: BAR.x - 6, y: BIAS_REST, width: BAR.w + 12, height: 10, rx: 2, fill: COLOR.coral, opacity: 0 });
const axes = el("path", { d: `M${AXES.left} ${AXES.bottom} L${AXES.right} ${AXES.bottom} M${totalX(0)} ${AXES.bottom} L${totalX(0)} ${AXES.top - 10} M${totalX(0) - 6} ${outputY(0.5)} L${totalX(0) + 6} ${outputY(0.5)}`, stroke: COLOR.dim, "stroke-width": 1, fill: "none", opacity: 0 });
const points = Array.from({ length: 61 }, (_, i) => -3 + i / 10);
const curve = el("path", { d: "M" + points.map((z) => `${totalX(z).toFixed(1)} ${curveY(z).toFixed(1)}`).join("L"), stroke: COLOR.line, "stroke-width": 2, fill: "none", "stroke-dasharray": 400, "stroke-dashoffset": 400 });
const height = el("line", { x1: 0, y1: 0, x2: 0, y2: 0, stroke: COLOR.teal, "stroke-width": 1.5, "stroke-dasharray": "5 5", opacity: 0 });
const ghost = el("circle", { cx: totalX(-3), cy: curveY(-3), r: 7, fill: COLOR.line, opacity: 0 });
const dot = el("circle", { cx: totalX(-3), cy: AXES.bottom, r: 9, fill: COLOR.teal, opacity: 0 });
const outLine = el("line", { x1: EXIT.x, y1: EXIT.y, x2: EXIT.x, y2: EXIT.y, stroke: COLOR.dim, "stroke-width": 1.5 });
const node = (p) => el("circle", { cx: p.x, cy: p.y, r: 0, fill: COLOR.teal, "fill-opacity": 0, stroke: COLOR.line, "stroke-width": 1.5 });
const outNode = node(OUT), inNode = IN.map(node);
const pulse = WEIGHTS.map((w) => el("circle", { r: 10, fill: COLOR[push(w)], opacity: 0 }));
const outPulse = el("circle", { r: 12, fill: COLOR.teal, opacity: 0 });

const nameLabel = IN.map((p, i) => lbl(NAMES[i], p.x - 110, p.y, "name"));
const inLabel = IN.map((p) => lbl("0.00", p.x, p.y + 68, "val"));
const weightLabel = WEIGHTS.map((w, i) => lbl("weight " + fmt(w), (start[i].x + ENTRY[i].x) / 2, (start[i].y + ENTRY[i].y) / 2 + (i === 2 ? 40 : -40), "small " + push(w)));
const connectionsLabel = lbl("connections", (start[1].x + ENTRY[1].x) / 2, 420, "name");
const neuronLabel = lbl("neuron", 900, 272, "name");
const outName = lbl("go for a run?", OUT.x, OUT.y - 72, "name");
const outLabel = lbl("0.00", OUT.x, OUT.y + 72, "val");
const beforeLabel = lbl("before " + fmt(TIRED.output), OUT.x, OUT.y + 112, "small");
const productLabel = ENTRY.map((e, i) => lbl(fmt(TIRED.products[i]), e.x + 50, e.y, "val small " + push(WEIGHTS[i])));
const addLabel = lbl("add up", BAR.x + BAR.w / 2, 628, "name");
const squeezeLabel = lbl("squeeze", 1045, 628, "name");
const totalLabel = lbl("0.00", BAR.x + BAR.w + 60, barY(0), "val");
const biasLabel = lbl("bias " + fmt(BIAS), BAR.x + BAR.w / 2, BIAS_REST + 32, "small coral");
const curveIn = [TIRED, RESTED].map((r) => lbl("in " + fmt(r.total), totalX(r.total), AXES.bottom + 26, "small"));
const curveOut = [TIRED, RESTED].map((r) => lbl("out " + fmt(r.output), AXES.right - 28, outputY(r.output) + 24, "small teal"));

// ---------- moves used in both runs ----------
function moveBar(from, to, at, dur) {
  const height = (v) => 180 * v;
  tl.fromTo(bar, { attr: { y: barY(from), height: height(from) } }, { attr: { y: barY(to), height: height(to) }, duration: dur, immediateRender: false }, at);
  tl.fromTo(totalLabel, { top: barY(from) }, { top: barY(to), duration: dur, immediateRender: false }, at);
  count(totalLabel, from, to, dur, at);
}
const sendPulses = (r, at, dur) => pulse.forEach((p, i) => travel(p, start[i], ENTRY[i], Math.abs(r.products[i]) / 0.63, at, dur));
function addUp(r, at, step, dur) {
  r.running.forEach((v, i) => {
    show(productLabel[i], at + i * step, dur / 2, 0.25);
    moveBar(i ? r.running[i - 1] : 0, v, at + i * step, dur);
  });
}
function applyBias(r, at, dur) { // the tab slides up to the bar, pushes it down, and is back at rest a little later
  tl.to(biasTab, { attr: { y: barY(r.sum) - 5 }, duration: dur }, at);
  tl.to(biasTab, { attr: { y: barY(r.total) - 5 }, duration: dur }, at + dur + 0.1);
  moveBar(r.sum, r.total, at + dur + 0.1, dur);
  hide(biasTab, at + 2 * dur + 0.2, 0.2);
  tl.set(biasTab, { attr: { y: BIAS_REST } }, at + 2 * dur + 0.5);
  show(biasTab, at + 2 * dur + 0.6, 0.3, 0.3);
}
function readCurve(r, i, at, dur) { // right along the axis, up to the curve, across to the output side
  const x = totalX(r.total), y = curveY(r.total);
  tl.to(dot, { attr: { cx: x }, duration: dur }, at);
  show(curveIn[i], at + dur * 0.7, 0.2);
  tl.to(dot, { attr: { cy: y }, duration: dur * 0.8 }, at + dur);
  const line = { x1: x, y1: y, y2: y };
  tl.fromTo(height, { attr: { ...line, x2: x }, opacity: 1 }, { attr: { ...line, x2: AXES.right + 10 }, opacity: 1, duration: dur * 0.6, immediateRender: false }, at + dur * 1.8);
  show(curveOut[i], at + dur * 2.2, 0.2);
}
function sendOutput(from, to, at, dur) {
  travel(outPulse, EXIT, { x: OUT.x - R, y: OUT.y }, to, at, dur);
  tl.fromTo(outNode, { attr: { "fill-opacity": from * 0.85 } }, { attr: { "fill-opacity": to * 0.85 }, duration: 0.6, immediateRender: false }, at + dur);
  count(outLabel, from, to, 0.6, at + dur);
}

// ---------- beats ----------
{
  const t = beat("The parts", 7, "A neuron takes several inputs and gives one output.");
  inNode.forEach((n, i) => {
    tl.to(n, { attr: { r: R }, duration: 0.4, ease: "back.out(1.6)" }, t + 0.3 + i * 0.25);
    show(nameLabel[i], t + 0.4 + i * 0.25);
  });
  connection.forEach((c, i) => tl.to(c, { attr: { x2: ENTRY[i].x, y2: ENTRY[i].y }, duration: 0.8 }, t + 1.3));
  show(connectionsLabel, t + 1.7);
  tl.to(body, { attr: { "stroke-dashoffset": 0 }, duration: 1.2 }, t + 2.3);
  show(neuronLabel, t + 2.8);
  show([divider, addLabel, squeezeLabel], t + 3.6, 0.5);
  show(biasTab, t + 3.8, 0.4, 0.3);
  show(biasLabel, t + 3.8, 0.4, 0.5);
  tl.to(outLine, { attr: { x2: OUT.x - R }, duration: 0.5 }, t + 4.3);
  tl.to(outNode, { attr: { r: R }, duration: 0.4, ease: "back.out(1.6)" }, t + 4.7);
  show(outName, t + 4.8);
}
{
  const t = beat("Signals become numbers", 5, "Each input is a number between 0 and 1.");
  inNode.forEach((n, i) => {
    const at = t + 0.6 + i * 0.3;
    show(inLabel[i], at, 0.2);
    tl.to(n, { attr: { "fill-opacity": TIRED.inputs[i] * 0.85 }, duration: 1 }, at);
    count(inLabel[i], 0, TIRED.inputs[i], 1, at);
  });
}
{
  const t = beat("Not all inputs count the same", 7, "Each connection has a weight. Coral means it pushes against.");
  hide(connectionsLabel, t + 0.4);
  [0.8, 1.4, 2.6].forEach((offset, i) => {
    tl.to(connection[i], { attr: { "stroke-width": Math.abs(WEIGHTS[i]) * 14, stroke: COLOR[push(WEIGHTS[i])] }, duration: 0.7 }, t + offset);
    show(weightLabel[i], t + offset + 0.2);
  });
}
{
  const t = beat("Weighting the inputs", 7, "Each input is multiplied by its weight.");
  sendPulses(TIRED, t + 0.6, 1.5);
  show(productLabel, t + 2.2, 0.3);
}
{
  const t = beat("Adding up", 4, "The neuron adds up the weighted inputs.");
  show([barFrame, barZero, totalLabel], t + 0.1, 0.3);
  addUp(TIRED, t + 0.5, 0.8, 0.6);
}
{
  const t = beat("The bias", 4, "Then a bias: a built-in nudge before any input.");
  show([biasTab, biasLabel], t + 0.3, 0.3);
  applyBias(TIRED, t + 0.7, 0.7);
}
{
  const t = beat("Squeezing the total", 7, "The activation squeezes any total into 0 to 1.");
  show(axes, t + 0.2);
  tl.to(curve, { attr: { "stroke-dashoffset": 0 }, duration: 1 }, t + 0.3);
  show(ghost, t + 1.4, 0.2, 0.5);
  run(-3, 3, 1.5, t + 1.5, (z) => { ghost.setAttribute("cx", totalX(z)); ghost.setAttribute("cy", curveY(z)); }, "none");
  hide(ghost, t + 3);
  show(dot, t + 3.2, 0.2);
  readCurve(TIRED, 0, t + 3.3, 0.9);
}
{
  const t = beat("One output", 5, `Output ${fmt(TIRED.output)}: slightly in favour of going for a run.`);
  sendOutput(0, TIRED.output, t + 0.4, 0.9);
  show(outLabel, t + 0.6, 0.2);
}
{
  const t = beat("Change one input", 10, [
    [0, `Rested? Same weights, different answer: ${fmt(RESTED.output)}.`],
    [7.8, "Weigh, add with a bias, squeeze: that is one neuron."],
  ]);
  show(beforeLabel, t + 0.2, 0.3, 0.7);
  tl.to(inNode[2], { attr: { "fill-opacity": RESTED.inputs[2] * 0.85 }, duration: 0.5 }, t + 0.5);
  count(inLabel[2], TIRED.inputs[2], RESTED.inputs[2], 0.5, t + 0.5);
  // reset
  moveBar(TIRED.total, 0, t + 1.1, 0.3);
  hide([curveIn[0], curveOut[0], height], t + 1.1);
  hide(productLabel, t + 1.1, 0.2);
  tl.to(dot, { attr: { cx: totalX(-3), cy: AXES.bottom }, duration: 0.3 }, t + 1.1);
  count(productLabel[2], TIRED.products[2], RESTED.products[2], 0.01, t + 1.32);
  // replay at about double speed
  sendPulses(RESTED, t + 1.5, 0.8);
  show(productLabel, t + 2.35, 0.2);
  addUp(RESTED, t + 2.8, 0.45, 0.35);
  show(biasTab, t + 4.2, 0.1);
  applyBias(RESTED, t + 4.3, 0.35);
  readCurve(RESTED, 1, t + 5.2, 0.5);
  sendOutput(TIRED.output, RESTED.output, t + 6.4, 0.5);
}
