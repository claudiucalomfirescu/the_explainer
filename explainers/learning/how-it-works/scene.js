// title: How a network learns from one mistake
// ---------- state model (mechanism.md) ----------
const INPUTS = [1.0, 0.9]; // sunny, tired
const TRUTH = 0; // stayed home
const ROUNDS = 10;
const START = { first: [[1.2, -0.4], [-0.3, 0.9]], last: [1.5, -0.6] }; // rows: A, B
const dotProduct = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);

function forward(weights) {
  const middle = weights.first.map((row) => squeeze(dotProduct(row, INPUTS)));
  const guess = squeeze(dotProduct(weights.last, middle));
  return { weights, middle, guess, mistake: guess - TRUTH };
}
function backward({ weights, middle, mistake }) {
  const blame = middle.map((out, j) => mistake * weights.last[j] * out * (1 - out));
  return {
    blame,
    nudges: {
      first: blame.map((b) => INPUTS.map((x) => -b * x)), // learning rate 1
      last: middle.map((out) => -mistake * out),
    },
  };
}
function nudge(w, n) {
  return { first: w.first.map((row, j) => row.map((v, i) => v + n.first[j][i])), last: w.last.map((v, j) => v + n.last[j]) };
}
const state = [forward(START)]; // state[r] = the network after r rounds of learning
while (state.length <= ROUNDS) {
  const s = state.at(-1);
  state.push(forward(nudge(s.weights, backward(s).nudges)));
}
const { blame, nudges } = backward(state[0]);
const publish = (s) => ({ ...s.weights, middle: s.middle, guess: s.guess });
window.MODEL = { inputs: INPUTS, truth: TRUTH, before: publish(state[0]), blame, nudges, after: publish(state[1]), mistakes: state.map((s) => s.mistake) };

// A value between two rounds, for example at(2.5, (s) => s.guess).
function at(round, pick) {
  const i = Math.min(Math.floor(round), ROUNDS - 1), part = round - i;
  return pick(state[i]) * (1 - part) + pick(state[i + 1]) * part;
}

// ---------- geometry (layout table in visual-script.md) ----------
const R = 38;
const IN = [{ x: 200, y: 250 }, { x: 200, y: 610 }];
const MID = [{ x: 640, y: 250 }, { x: 640, y: 610 }];
const OUT = { x: 1040, y: 430 };
const TRUE = { x: 1290, y: 430 };
const barX = (mistake) => TRUE.x - R - 6 - 220 * mistake; // the bar grows from the truth towards the guess
const CHART = { left: 1200, right: 1500, top: 600, bottom: 740 };
const chartX = (round) => CHART.left + (round / ROUNDS) * (CHART.right - CHART.left);
const chartY = (mistake) => CHART.bottom - (mistake / 0.7) * (CHART.bottom - CHART.top);
function between(a, b) { // from the edge of node a to the edge of node b
  const d = Math.hypot(b.x - a.x, b.y - a.y), dx = ((b.x - a.x) / d) * R, dy = ((b.y - a.y) / d) * R;
  return { from: { x: a.x + dx, y: a.y + dy }, to: { x: b.x - dx, y: b.y - dy } };
}
const LINKS = [
  { ...between(IN[0], MID[0]), weight: (w) => w.first[0][0], label: { x: 400, y: 224 }, source: 0, end: 0 },
  { ...between(IN[1], MID[0]), weight: (w) => w.first[0][1], label: { x: 300, y: 488 }, nudgeAt: { x: 300, y: 462 }, source: 1, end: 0 },
  { ...between(IN[0], MID[1]), weight: (w) => w.first[1][0], label: { x: 300, y: 372 }, nudgeAt: { x: 300, y: 398 }, source: 0, end: 1 },
  { ...between(IN[1], MID[1]), weight: (w) => w.first[1][1], label: { x: 400, y: 636 }, source: 1, end: 1 },
  { ...between(MID[0], OUT), weight: (w) => w.last[0], label: { x: 870, y: 308 }, source: 0 },
  { ...between(MID[1], OUT), weight: (w) => w.last[1], label: { x: 870, y: 552 }, source: 1 },
];
const FIRST = LINKS.slice(0, 4), LAST = LINKS.slice(4);
const push = (v) => (v < 0 ? "coral" : "teal");
const thickness = (w) => Math.min(Math.max(Math.abs(w) * 8, 1.5), 16);

// ---------- actors ----------
const node = (p) => el("circle", { cx: p.x, cy: p.y, r: 0, fill: COLOR.teal, "fill-opacity": 0, stroke: COLOR.line, "stroke-width": 1.5 });
for (const link of LINKS) {
  const w = link.weight(START);
  link.line = el("line", { x1: link.from.x, y1: link.from.y, x2: link.from.x, y2: link.from.y, stroke: COLOR[push(w)], "stroke-width": thickness(w), opacity: 0 });
  link.text = lbl(fmt(w), link.label.x, link.label.y, "small " + push(w));
  const n = link.weight(nudges);
  const { x, y } = link.nudgeAt ?? { x: link.label.x + 74, y: link.label.y };
  link.nudgeText = lbl((n > 0 ? "+" : "") + fmt(n), x, y, "small amber");
}
const inNode = IN.map(node), midNode = MID.map(node), outNode = node(OUT);
const ring = MID.map((p) => el("circle", { cx: p.x, cy: p.y, r: R + 8, fill: "none", stroke: COLOR.amber, "stroke-width": 3, opacity: 0 }));
const trueNode = el("circle", { cx: TRUE.x, cy: TRUE.y, r: R, fill: "none", stroke: COLOR.line, "stroke-width": 1.5, "stroke-dasharray": "6 6", opacity: 0 });
const bar = el("line", { x1: barX(0), y1: OUT.y, x2: barX(0), y2: OUT.y, stroke: COLOR.amber, "stroke-width": 8, opacity: 0 });
for (const link of LINKS) {
  link.signal = el("circle", { r: 10, fill: COLOR[push(link.weight(START))], opacity: 0 });
  link.back = el("circle", { r: 10, fill: COLOR.amber, opacity: 0 });
}
const chartAxes = el("path", { d: `M${CHART.left} ${CHART.top - 10} L${CHART.left} ${CHART.bottom} L${CHART.right} ${CHART.bottom}`, stroke: COLOR.dim, "stroke-width": 1.5, fill: "none", opacity: 0 });
const chartLine = el("path", { d: "", stroke: COLOR.amber, "stroke-width": 3, fill: "none", opacity: 0 });
const chartDot = el("circle", { r: 7, fill: COLOR.amber, opacity: 0 });

const inName = ["sunny", "tired"].map((s, i) => lbl(s, IN[i].x, IN[i].y - 64, "name"));
const inText = IN.map((p) => lbl("0.00", p.x, p.y + 68, "val"));
const midName = ["neuron A", "neuron B"].map((s, i) => lbl(s, MID[i].x, MID[i].y - 72, "name"));
const midText = MID.map((p) => lbl("0.00", p.x, p.y + 72, "val"));
const outName = lbl("go for a run?", OUT.x, OUT.y - 72, "name");
const outText = lbl("0.00", OUT.x, OUT.y + 72, "val");
const beforeText = lbl("guess before " + fmt(state[0].guess), OUT.x, OUT.y + 112, "small");
const trueName = lbl("you stayed home", TRUE.x + 30, TRUE.y - 72, "name");
const trueText = lbl(fmt(TRUTH), TRUE.x, TRUE.y + 72, "val");
const barText = lbl("", 1165, OUT.y - 32, "small amber");
const blameText = blame.map((b, j) => lbl(`blame ${fmt(Math.abs(b))}: go ${b > 0 ? "lower" : "higher"}`, MID[j].x, j ? MID[j].y + 114 : MID[j].y - 112, "small amber"));
const chartName = lbl("mistake", CHART.left + 52, CHART.top - 22, "small amber");
const chartValue = lbl("", 0, 0, "small amber");
const chartRounds = [lbl("round 0", CHART.left, CHART.bottom + 22, "small"), lbl("10", CHART.right, CHART.bottom + 22, "small")];

// ---------- drawing the network at any point of its learning ----------
function drawWeights(round) {
  for (const link of LINKS) {
    const w = at(round, (s) => link.weight(s.weights));
    link.line.setAttribute("stroke-width", thickness(w));
    link.line.setAttribute("stroke", COLOR[push(w)]);
    link.text.textContent = fmt(w);
    link.text.className = "lbl small " + push(w);
  }
}
function drawMiddle(round) {
  MID.forEach((_, j) => {
    const v = at(round, (s) => s.middle[j]);
    midNode[j].setAttribute("fill-opacity", v * 0.85);
    midText[j].textContent = fmt(v);
  });
}
function drawMistake(mistake) {
  bar.setAttribute("x1", barX(mistake));
  barText.textContent = fmt(mistake) + " too high";
}
function drawGuess(round) {
  const guess = at(round, (s) => s.guess), mistake = guess - TRUTH;
  outNode.setAttribute("fill-opacity", guess * 0.85);
  outText.textContent = fmt(guess);
  drawMistake(mistake);
  const points = state.slice(0, Math.floor(round) + 1).map((s, r) => [chartX(r), chartY(s.mistake)]);
  points.push([chartX(round), chartY(mistake)]);
  chartLine.setAttribute("d", "M" + points.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L"));
  chartDot.setAttribute("cx", chartX(round));
  chartDot.setAttribute("cy", chartY(mistake));
  chartValue.textContent = fmt(mistake);
  chartValue.style.left = chartX(round) + 34 + "px";
  chartValue.style.top = chartY(mistake) - 14 + "px";
}

// ---------- moves ----------
const carried = (link, s) => (link.end === undefined ? s.middle : INPUTS)[link.source] * link.weight(s.weights);
const sendSignals = (links, s, t, dur) => links.forEach((k) => travel(k.signal, k.from, k.to, Math.min(Math.abs(carried(k, s)) / 1.2, 1), t, dur));
const sendBlame = (s, t, dur) => backward(s).blame.forEach((b, j) => travel(LAST[j].back, LAST[j].to, LAST[j].from, Math.min(Math.abs(b) / 0.21, 1), t, dur));
const grow = (n, t) => tl.to(n, { attr: { r: R }, duration: 0.4, ease: "back.out(1.6)" }, t);
const drawLine = (k, t, dur) => {
  show(k.line, t, 0.1);
  tl.to(k.line, { attr: { x2: k.to.x, y2: k.to.y }, duration: dur }, t);
};

// ---------- beats ----------
{
  const t = beat("A tiny network", 8, "Three neurons guess: will you go for a run today?");
  inNode.forEach((n, i) => {
    grow(n, t + 0.3 + i * 0.25);
    show([inName[i], inText[i]], t + 0.4 + i * 0.25);
    tl.to(n, { attr: { "fill-opacity": INPUTS[i] * 0.85 }, duration: 0.7 }, t + 0.8 + i * 0.25);
    count(inText[i], 0, INPUTS[i], 0.7, t + 0.8 + i * 0.25);
  });
  midNode.forEach((n) => grow(n, t + 1.9));
  show(midName, t + 2);
  FIRST.forEach((k) => drawLine(k, t + 2.3, 0.8));
  grow(outNode, t + 3.4);
  show(outName, t + 3.5);
  LAST.forEach((k) => drawLine(k, t + 3.8, 0.6));
  show(LINKS.map((k) => k.text), t + 4.6);
}
{
  const t = beat("The guess", 8, `Signals flow forward. The guess is ${fmt(state[0].guess)}: probably yes.`);
  sendSignals(FIRST, state[0], t + 0.6, 1.2);
  show(midText, t + 1.7, 0.2);
  midNode.forEach((n, j) => {
    tl.to(n, { attr: { "fill-opacity": state[0].middle[j] * 0.85 }, duration: 0.6 }, t + 1.8);
    count(midText[j], 0, state[0].middle[j], 0.6, t + 1.8);
  });
  sendSignals(LAST, state[0], t + 3, 1.2);
  show(outText, t + 4.1, 0.2);
  tl.to(outNode, { attr: { "fill-opacity": state[0].guess * 0.85 }, duration: 0.6 }, t + 4.2);
  count(outText, 0, state[0].guess, 0.6, t + 4.2);
}
{
  const t = beat("The mistake", 7, `But you stayed home. The guess was ${fmt(state[0].mistake)} too high.`);
  show([trueNode, trueName, trueText], t + 0.5);
  show(bar, t + 1.8, 0.1);
  run(0, state[0].mistake, 0.8, t + 1.8, drawMistake);
  show(barText, t + 2.4);
}
{
  const t = beat("Blame flows back", 9, "The mistake travels back. The stronger connection passes on more blame.");
  sendBlame(state[0], t + 0.8, 1.6);
  show(ring, t + 2.3, 0.3);
  show(blameText, t + 2.5);
}
{
  const t = beat("Every connection gets a nudge", 9, "Each connection gets its nudge: some go down, some go up.");
  for (const k of LINKS) { // from the blamed neuron to the weight label, where the pulse is used up
    const f = (k.label.x - k.from.x) / (k.to.x - k.from.x);
    const stop = { x: k.label.x, y: k.from.y + f * (k.to.y - k.from.y) };
    travel(k.back, k.to, stop, Math.abs(k.weight(nudges)) / 0.47, t + 0.8, 1.2);
    show(k.nudgeText, t + 2.1);
  }
}
{
  const t = beat("The weights shift", 7, "All six weights shift at once. That is the learning.");
  run(0, 1, 1.8, t + 0.8, drawWeights);
  hide(LINKS.map((k) => k.nudgeText), t + 2.8, 0.5);
}
{
  const t = beat("Try again", 8, `Same day, new weights: the guess drops to ${fmt(state[1].guess)}.`);
  hide([...ring, ...blameText], t + 0.3, 0.4);
  sendSignals(FIRST, state[1], t + 1, 0.9);
  run(0, 1, 0.5, t + 1.9, drawMiddle);
  sendSignals(LAST, state[1], t + 2.6, 0.9);
  show(beforeText, t + 3.2, 0.3);
  run(0, 1, 0.8, t + 3.5, drawGuess);
}
{
  const t = beat("Repeat", 11, [
    [0, "Repeat the same day, and the mistake keeps shrinking."],
    [7.6, "Guess, measure the mistake, pass the blame back, nudge every weight."],
  ]);
  hide(beforeText, t + 0.3);
  show([chartAxes, chartLine, chartDot, chartName, chartValue, ...chartRounds], t + 0.3);
  // rounds 2 and 3, each in full: blame back, weights shift, signals forward
  [1, 2].forEach((r) => {
    const s = t + 1 + (r - 1) * 1.7;
    sendBlame(state[r], s, 0.35);
    run(r, r + 1, 0.35, s + 0.4, drawWeights);
    sendSignals(FIRST, state[r + 1], s + 0.75, 0.3);
    run(r, r + 1, 0.15, s + 1.05, drawMiddle);
    sendSignals(LAST, state[r + 1], s + 1.05, 0.3);
    run(r, r + 1, 0.25, s + 1.35, drawGuess);
  });
  // rounds 4 to 10 together, with the network dimmed so that the chart leads
  const network = LINKS.flatMap((k) => [k.line, k.text]);
  show(network, t + 4.4, 0.3, 0.35);
  for (const draw of [drawWeights, drawMiddle, drawGuess]) run(3, ROUNDS, 2.6, t + 4.6, draw, "none");
  show(network, t + 7.3);
}
