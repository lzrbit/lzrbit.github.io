/* CHEF project page. Data: data.js (the study's records) and clips.js (rollout outcomes). No libraries. */
(() => {
"use strict";
const D = window.CHEF, CL = window.CLIPS, NS = "http://www.w3.org/2000/svg";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const make = (n, a, h) => { for (const k in a) if (a[k] != null) n.setAttribute(k, a[k]); if (h != null) n.innerHTML = h; return n; };
const H = (t, a = {}, h) => make(document.createElement(t), a, h), V = (t, a = {}, h) => make(document.createElementNS(NS, t), a, h);
const N = innerWidth < 700;                       /* narrow screens get narrower drawings, so labels stay readable */
const wait = ms => new Promise(r => setTimeout(r, RM ? 0 : ms));
const sg = (x, d = 0) => { const r = +x.toFixed(d); return (r > 0 ? "+" : r < 0 ? "−" : "") + Math.abs(r).toFixed(d); };
const f3 = x => (x < 0 ? "−" : "") + Math.abs(x).toFixed(3);
const g = s => `<span class="g">${s}</span>`;
const C = { chef: "#ec5a40", agent: "#5b82f0", model: "#b288dd", sft: "#22b394", paper: "#f3ecdc", base: "#cfc8ba", mute: "#948c7f", line: "#2c2823", line2: "#443e36" };
const seen = (n, fn, th = .3) => { const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: th }); o.observe(n); };

/* ---------------------------------------------------------------- configurations */
const TASK = {
  spatial: { n: "Spatial", i: "pick up the black bowl between the plate and the ramekin and place it on the plate", pick: "j2d0e2c4f", v: ["spatial_new_1634_chef", "spatial_ret_libero_goal_7_37_chef"] },
  goal: { n: "Goal", i: "put the bowl on the stove", pick: "jbceb82cd", v: ["goal_new_1638_chef", "goal_ret_libero_goal_8_25_chef"] },
  object: { n: "Object", i: "pick up the alphabet soup and place it in the basket", pick: "j83d0ae88", v: ["object_new_1632_chef", "object_ret_libero_object_1_36_chef"] } };
const FIX = { j_none: ["Naive SFT", "v", C.sft], j_data: ["Tuned SFT", "u", C.sft], j_kl: ["KL anchor", "x", C.model], j_retain: ["RETAIN", "p", C.model] };
const num = v => String(+(+v).toPrecision(3));
const lrs = v => { const e = Math.floor(Math.log10(v) + 1e-9); return +(v / 10 ** e).toPrecision(2) + "e−" + -e; };
const items = c => {
  const [d, lam, tau, al, lr, m] = c, o = [["d", d === "p" ? "repair data" : d === "rep20" ? "self-replay" : "two-program mix", ""]];
  if (lam) o.push(["p", "KL anchor", "λ " + num(lam)]);
  if (tau) o.push(["p", "ConSFT", "τ₀ " + num(tau)]);
  if (al < 1) o.push(["p", "RETAIN", "α " + num(al)]);
  if (lr !== 1e-4) o.push(["t", "learning rate", lrs(lr)]);
  if (m !== 1) o.push(["t", "steps", num(m) + "×"]);
  return o;
};
const label = c => { let o = items(c); if (c[0] === "p" && o.length > 1) o = o.slice(1); return o.map(x => (x[1] + " " + x[2]).trim()).join(" + "); };
const name = id => FIX[id] ? FIX[id][0] : label(D.cfg[id]);
const list = c => `<ul>${items(c).map(([k, n, v]) => `<li class="${k}"><span>${n}</span><i>${v}</i></li>`).join("")}</ul>`;

/* ---------------------------------------------------------------- marks and tooltips */
const SH = {
  o: r => `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, s: r => `M${-r * .88} ${-r * .88}h${r * 1.76}v${r * 1.76}h${-r * 1.76}z`,
  d: r => `M0 ${-r * 1.3}L${r * 1.2} 0L0 ${r * 1.3}L${-r * 1.2} 0z`, u: r => `M0 ${-r * 1.15}L${r * 1.12} ${r * .85}H${-r * 1.12}z`, v: r => `M0 ${r * 1.15}L${r * 1.12} ${-r * .85}H${-r * 1.12}z`,
  p: r => { const w = r * .4, b = r * 1.08, q = b - w; return `M${-w} ${-b}h${2 * w}v${q}h${q}v${2 * w}h${-q}v${q}h${-2 * w}v${-q}h${-q}v${-2 * w}h${q}z`; } };
const mark = (s, x, y, r, a = {}) => { const n = V("path", { d: SH[s === "x" ? "p" : s](r), transform: `translate(${x} ${y})${s === "x" ? " rotate(45)" : ""}`, class: "mk", ...a }); n.at = `translate(${x}px,${y}px)${s === "x" ? " rotate(45deg)" : ""}`; return n; };
const key = (s, c, t, hollow) => `<span><svg viewBox="-10 -10 20 20"><path d="${SH[s === "x" ? "p" : s](7)}"${s === "x" ? ' transform="rotate(45)"' : ""} fill="${hollow ? "none" : c}" stroke="${c}" stroke-width="${hollow ? 2.4 : 0}"/></svg>${t}</span>`;
const tip = $("#tip");
const tipAt = e => { const w = tip.offsetWidth, h = tip.offsetHeight; let x = e.clientX + 16, y = e.clientY + 16; if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y + h > innerHeight - 8) y = e.clientY - h - 14; tip.style.transform = `translate(${Math.max(6, x)}px,${Math.max(6, y)}px)`; };
const hint = (n, h) => { n.addEventListener("pointerenter", e => { tip.innerHTML = typeof h === "function" ? h() : h; tip.hidden = false; tipAt(e); }); n.addEventListener("pointermove", tipAt); n.addEventListener("pointerleave", () => tip.hidden = true); return n; };
const lin = (a, b, p, q) => x => p + (x - a) / (b - a) * (q - p);
const sym = (a, b, p, q, s = .012) => { const h = v => Math.asinh(v / s), A = h(a), B = h(b); return v => p + (h(v) - A) / (B - A) * (q - p); };
const text = (x, y, t, a = {}) => V("text", { x, y, ...a }, t);
const line = (x1, y1, x2, y2, a = {}) => V("line", { x1, y1, x2, y2, stroke: C.line, ...a });

/* ---------------------------------------------------------------- hero */
{
  const FM = [["M1", 1], ["CH", 1], ["M2", 1.187], ["M3", 1.068], ["M4", 1.137], ["M5", 1.068]], L = $$("#mix i");
  const set = (n, k) => { n.style.setProperty("--f", FM[k][0]); n.style.setProperty("--z", FM[k][1] + "em"); };
  L.forEach((n, i) => set(n, i));
  let on = 0;
  const shuffle = async () => {
    if (on || RM) return; on = 1;
    for (let s = 0; s < 15; s++) { L.forEach((n, i) => set(n, s >= 6 + i * 1.6 ? i : (Math.random() * 6) | 0)); await wait(72); }
    L.forEach((n, i) => set(n, i)); on = 0;
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(shuffle, 500));
  $("#mix").addEventListener("pointerenter", shuffle);

  const box = $("#hang");
  Object.entries(TASK).forEach(([t, T], i) => {
    const [a, b] = D.test[t][T.pick];
    const n = H("div", { class: "tk", style: `--r:${[2.5, -.9, -2.8][i]}deg;--d:${.75 + i * .2}s` },
      `<div><div class="th"><span>CHEF</span><span>${i + 1} of 3</span></div><p class="tn">${T.n}</p><hr>${list(D.cfg[T.pick])}<hr><div class="res">new task<span>${sg(a)} pp</span>old tasks<span>${sg(b)} pp</span></div></div>`);
    box.append(n);
    if (RM) return;
    let an = 0, v = 0, raf = 0; const r0 = [2.5, -.9, -2.8][i];
    n.addEventListener("animationend", () => n.style.animation = "none");
    const tick = () => { v += -an * .02; v *= .965; an += v; n.style.setProperty("--r", r0 + an + "deg"); raf = Math.abs(an) + Math.abs(v) > .02 ? requestAnimationFrame(tick) : 0; };
    n.addEventListener("pointermove", e => { v += Math.max(-.5, Math.min(.5, e.movementX * .022)); if (!raf) raf = requestAnimationFrame(tick); });
  });
}
$$("[data-n]").forEach(n => seen(n, () => {
  if (RM) return; const to = +n.dataset.n, t0 = performance.now();
  const f = t => { const k = Math.min(1, (t - t0) / 1300), e = 1 - (1 - k) ** 4; n.textContent = sg(to * e); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}, .6));

/* ---------------------------------------------------------------- rollout tiles */
const tile = (clip, nm, c, sm) => {
  const [, ok, st] = CL[clip], n = H("div", { class: sm ? "tile sm" : "tile", style: c ? `--c:${c}` : null },
    `<video muted playsinline preload="none" poster="assets/videos/${clip}.jpg" src="assets/videos/${clip}.mp4"></video>${nm ? `<span class="nm">${nm}</span>` : ""}<span class="ct">step 0</span><span class="oc${ok ? " ok" : ""}">${sm ? (ok ? "✓ success" : "✗ no success") : ok ? `✓ success at step ${st}` : `✗ no success in ${st}`}</span>`);
  n.v = $("video", n); n.steps = st; n.oc = $(".oc", n); n.ct = $(".ct", n); return n;
};
const sync = (root, tiles, hold = 2400) => {
  let vis = false, raf = 0, timer = 0;
  const start = () => { clearTimeout(timer); tiles.forEach(t => { t.oc.classList.remove("on"); t.v.currentTime = 0; const p = t.v.play(); p && p.catch(() => {}); }); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
  const tick = () => {
    let all = true;
    for (const t of tiles) { const end = t.v.ended || (t.v.duration && t.v.currentTime >= t.v.duration - .02); t.ct.textContent = "step " + (end ? t.steps : Math.min(t.steps, Math.round(t.v.currentTime * 30))); t.oc.classList.toggle("on", !!end); if (!end) all = false; }
    if (!vis) return;
    if (all) timer = setTimeout(() => vis && start(), hold); else raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v === vis) return; vis = v; if (v) { tiles.forEach(t => t.v.preload = "auto"); RM ? tiles.forEach(t => { t.oc.classList.add("on"); t.v.controls = true; }) : start(); } else { clearTimeout(timer); cancelAnimationFrame(raf); tiles.forEach(t => t.v.pause()); } }, { threshold: .15 }).observe(root);
  return start;
};
{
  const A = [["base", "π<sub>0.5</sub>", C.base], ["naive", "Naive fine-tuning", C.sft], ["retain", "RETAIN", C.model], ["chef", "CHEF", C.chef]], box = $("#cmp"), all = [];
  [["new_1607", "New task", "put the bowl on the stove, with the stove moved"], ["ret_14", "Old task", "put the bowl on top of the cabinet"]].forEach(([k, a, b]) => {
    box.append(H("h3", {}, `<b>${a}</b><span>${b}</span>`));
    A.forEach(([m, n, c]) => { const t = tile(`goal_${k}_${m}`, n, c); all.push(t); box.append(t); });
  });
  $("#cmp-re").onclick = sync(box, all);
}

/* ---------------------------------------------------------------- knobs */
document.body.prepend(V("svg", { width: 0, height: 0, style: "position:absolute", "aria-hidden": "true" }, `<defs><radialGradient id="dial" cx=".36" cy=".28" r=".9"><stop offset="0" stop-color="#6b6f72"/><stop offset=".45" stop-color="#2e3133"/><stop offset="1" stop-color="#0f1011"/></radialGradient></defs>`));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sig = (x, n = 2) => +x.toPrecision(n);
const KN = {
  data: { n: "Data", c: C.base, p: v => ({ p: 0, rep20: .5, mixF: 1 })[v], q: p => p < .25 ? "p" : p < .75 ? "rep20" : "mixF", s: v => ({ p: "repair", rep20: "+ replay", mixF: "two-program" })[v], d: "p", st: .5 },
  lam: { n: "KL anchor", c: C.model, p: v => v ? .14 + .86 * Math.log(v / .05) / Math.log(100) : 0, q: p => p < .07 ? 0 : sig(.05 * 100 ** ((Math.max(p, .14) - .14) / .86)), s: v => v ? "λ " + num(v) : "off", d: 0, st: .05 },
  tau: { n: "ConSFT", c: C.model, p: v => v ? .14 + .86 * Math.log(v / .1) / Math.log(100) : 0, q: p => p < .07 ? null : sig(.1 * 100 ** ((Math.max(p, .14) - .14) / .86)), s: v => v ? "τ₀ " + num(v) : "off", d: null, st: .05 },
  al: { n: "RETAIN", c: C.model, p: v => (v - .1) / .9, q: p => +(.1 + .9 * p).toFixed(2), s: v => v < 1 ? "α " + num(v) : "off", d: 1, st: .05 / .9 },
  lr: { n: "Learning rate", c: C.sft, p: v => Math.log10(v / 5e-5), q: p => sig(5e-5 * 10 ** p), s: lrs, d: 1e-4, st: .05 },
  m: { n: "Steps", c: C.sft, p: v => (v - .5) / 2.5, q: p => +(.5 + 2.5 * p).toFixed(1), s: v => num(v) + "×", d: 1, st: .04 } };
const KEYS = Object.keys(KN), ang = p => -135 + 270 * p, pol = (r, a) => [r * Math.sin(a * Math.PI / 180), -r * Math.cos(a * Math.PI / 180)];
const arc = (r, p, q) => { let a = ang(Math.min(p, q)), b = ang(Math.max(p, q)); if (b - a < .5) return ""; const [x, y] = pol(r, a), [u, w] = pol(r, b); return `M${x} ${y}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${u} ${w}`; };
function Knob(k, live, cb) {
  const K = KN[k], n = H("div", { class: "kn" }), s = V("svg", { viewBox: "-58 -56 116 106" }), p0 = K.p(K.d);
  for (let i = 0; i <= 10; i++) { const [a, b] = pol(45, ang(i / 10)), [c, d] = pol(50, ang(i / 10)); s.append(line(a, b, c, d, { stroke: C.line2, "stroke-width": 1.6 })); }
  const tr = V("path", { fill: "none", stroke: K.c, "stroke-width": 7 }), rot = V("g"), nt = pol(54, ang(p0));
  s.append(tr, V("circle", { r: 36, fill: "url(#dial)", stroke: "#000", "stroke-width": 1.5 }), V("circle", { r: 27, fill: "none", stroke: "rgba(255,255,255,.09)" }), rot, V("circle", { cx: nt[0], cy: nt[1], r: 2.4, fill: C.mute }));
  const ptr = V("rect", { x: -3, y: -35, width: 6, height: 20, rx: 2, fill: C.base }); rot.append(ptr);
  const b = H("b", {}, K.n), i = H("i"); n.append(s, b, i);
  let cur = p0, val = K.d;
  const draw = p => { tr.setAttribute("d", arc(47, p0, p)); rot.setAttribute("transform", `rotate(${ang(p)})`); };
  n.set = (v, anim) => {
    val = v; const to = K.p(v), lit = Math.abs(to - p0) > .004; n.classList.toggle("lit", lit); ptr.setAttribute("fill", lit ? "#fff" : C.mute); i.innerHTML = K.s(v);
    if (live) { n.setAttribute("aria-valuenow", Math.round(to * 100)); n.setAttribute("aria-valuetext", K.s(v)); }
    if (!anim || RM) { cur = to; return draw(to); }
    const from = cur, t0 = performance.now(), T = 1200; cur = to;
    const f = t => { const u = Math.min(1, (t - t0) / T), e = 1 - (1 - u) ** 3 * Math.cos(u * 5); draw(from + (to - from) * e); if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
  };
  n.get = () => val; n.set(K.d);
  if (live) {
    make(n, { role: "slider", tabindex: 0, "aria-label": K.n, "aria-valuemin": 0, "aria-valuemax": 100 });
    let pos = p0, last = null;
    const go = p => { pos = clamp(p); n.set(K.q(pos)); cb(); };
    n.addEventListener("pointerdown", e => { n.setPointerCapture(e.pointerId); last = [e.clientX, e.clientY]; pos = K.p(val); });
    n.addEventListener("pointermove", e => { if (!last) return; pos = clamp(pos + (e.clientX - last[0] - e.clientY + last[1]) / 190); last = [e.clientX, e.clientY]; n.set(K.q(pos)); cb(); });
    ["pointerup", "pointercancel"].forEach(x => n.addEventListener(x, () => last = null));
    n.addEventListener("keydown", e => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); let p = K.p(val); if (p < .14 && (k === "lam" || k === "tau")) p = d > 0 ? .14 : 0; else { p += d * K.st; if (p < .14 - 1e-6 && (k === "lam" || k === "tau")) p = 0; } go(p); } });
  }
  return n;
}

/* ---------------------------------------------------------------- method */
{
  const tr = $("#v-train"), s = V("svg", { viewBox: "0 0 200 158" });
  s.append(V("rect", { x: 2, y: 12, width: 62, height: 118, fill: "rgba(178,136,221,.16)", stroke: C.model, "stroke-width": 1.6 }));
  for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) s.append(V("rect", { x: 7 + c * 10.6, y: 18 + r * 12, width: 8.6, height: 10, fill: C.model, opacity: (.18 + .8 * Math.abs(Math.sin(r * 5.1 + c * 2.7 + r * c))).toFixed(2) }));
  s.append(text(33, 150, "Δθ, trained", { "text-anchor": "middle" }));
  const bars = [.45, .5, .55, .6].map((a, i) => { const y = 14 + i * 30, w = 104 * a; s.append(V("rect", { x: 92, y, width: 104, height: 21, fill: "none", stroke: C.line2, "stroke-dasharray": "3 3" })); const b = V("rect", { x: 92, y, width: w, height: 21, fill: a === .6 ? C.chef : C.model, opacity: a === .6 ? 1 : .6 }); s.append(b, text(99, y + 15.5, "α " + a, { style: "fill:#0a0908;font-weight:900;font-size:14px" })); return b; });
  s.append(text(144, 150, "rescaled", { "text-anchor": "middle" })); tr.append(s);

  const dv = $("#v-dots"), q = V("svg", { viewBox: "0 0 180 120" }), dots = [];
  for (let i = 0; i < 60; i++) { const c = V("circle", { cx: 9 + (i % 10) * 18, cy: 10 + (i / 10 | 0) * 20, r: 6.6, "stroke-width": 1.6, stroke: C.mute, fill: "none" }); dots.push(c); q.append(c); }
  dv.append(q);
  const paint = (bits, anim) => dots.forEach((c, i) => setTimeout(() => { const on = bits[i] === "1"; c.setAttribute("fill", on ? C.paper : "none"); c.setAttribute("stroke", on ? C.paper : C.mute); }, anim && !RM ? i * 26 : 0));
  paint(D.dots.pick);

  const lv = $("#v-loss"), lo = V("svg", { viewBox: "0 0 250 150" }), N = D.strip.j_none, P = D.strip.jbceb82cd, mx = Math.max(...N), y = lin(0, mx, 128, 42), bw = 250 / 140;
  const bn = N.map((v, i) => { const r = V("rect", { x: i * bw, y: y(Math.max(v, 0)), width: bw * .78, height: 128 - y(Math.max(v, 0)), fill: C.sft, opacity: .6 }); lo.append(r); return r; });
  const bp = P.map((v, i) => { const t = Math.abs(128 - y(Math.abs(v))); const r = V("rect", { x: i * bw, y: v >= 0 ? 128 - t : 128, width: bw * .78, height: Math.max(t, .6), fill: C.chef }); lo.append(r); return r; });
  lo.append(line(0, 128, 250, 128, { stroke: C.mute }), text(2, 12, "naive, mean 0.47", { style: `fill:${C.sft};font-size:14px` }), text(2, 29, "this one, mean 0.04", { style: `fill:${C.chef};font-size:14px` }), text(125, 147, "140 old-task demonstrations", { "text-anchor": "middle", class: "ax" }));
  lv.append(lo);

  const rv = $("#v-rule"), ru = V("svg", { viewBox: "0 0 220 150" }), sc = D.search.b1.goal, ids = [...new Set([...Object.keys(FIX), ...sc.p.map(p => p[0]), ...sc.x])];
  const X = sym(0, 1.3, 12, 210), Y = lin(-8, 60, 132, 8), fl = D.probe.goal.j_retain[0];
  ru.append(V("rect", { x: 0, y: 4, width: 220, height: Y(fl) - 4, fill: C.chef, opacity: .13 }), line(0, Y(fl), 220, Y(fl), { stroke: C.chef, "stroke-dasharray": "5 4", "stroke-width": 1.5 }), line(0, 136, 220, 136, { stroke: C.mute }), line(1, 4, 1, 136, { stroke: C.mute }));
  ids.forEach(id => { const [a, b] = D.probe.goal[id], f = FIX[id]; if (id !== "jbceb82cd") ru.append(mark(f ? f[1] : "o", X(b), Y(a), 4.6, { fill: f ? f[2] : sc.x.includes(id) ? "none" : C.agent, stroke: C.agent, "stroke-width": sc.x.includes(id) ? 1.5 : 0 })); });
  const [pa, pb] = D.probe.goal.jbceb82cd, win = V("g"); win.append(mark("o", X(pb), Y(pa), 12, { fill: "none", stroke: C.chef, "stroke-width": 1.6 }), mark("o", X(pb), Y(pa), 6.4, { fill: C.chef })); ru.append(win, text(215, Y(fl) - 6, "floor", { "text-anchor": "end", style: `fill:${C.chef}` }), text(218, 149, "ΔL", { "text-anchor": "end", class: "ax" }), text(7, 130, "Ĝ", { class: "ax" })); rv.append(ru);

  const flow = $("#flow"), chip = $("#chip"), st = $$(".st", flow), li = $$("#steps li"), say = $("#say"), full = say.textContent, ng = $("#n-g"), T = 5200;
  let cur = -1, timer = 0, vis = false, ty = 0;
  const at = n => { const a = flow.getBoundingClientRect(), b = n.getBoundingClientRect(); return [b.left - a.left + b.width / 2 - chip.offsetWidth / 2, b.top - a.top - 13]; };
  const move = (n, jump) => { if (innerWidth < 1181) return chip.style.opacity = 0; const [x, y] = at(n); chip.style.transition = jump ? "opacity .3s" : "transform 1s cubic-bezier(.5,0,.2,1),opacity .3s"; chip.style.opacity = 1; chip.style.transform = `translate(${x}px,${y}px) rotate(-2deg)`; };
  const step = i => {
    cur = i; li.forEach((n, k) => n.classList.toggle("on", k === i)); st.forEach(n => n.classList.toggle("on", +n.dataset.st === i)); clearInterval(ty);
    if (i === 0) { move(st[0], true); if (!RM) { let k = 0; say.textContent = ""; ty = setInterval(() => { say.textContent = full.slice(0, ++k); if (k >= full.length) clearInterval(ty); }, 24); } } else say.textContent = full;
    if (i === 1) { move(st[1]); bars.forEach((b, k) => b.animate([{ width: "104px" }, { width: b.getAttribute("width") + "px" }], { duration: 900, delay: 700 + k * 260, easing: "cubic-bezier(.4,0,.2,1)", fill: "backwards" })); }
    if (i === 2) { move(st[2]); paint(D.dots.base); setTimeout(() => cur === 2 && paint(D.dots.pick, true), RM ? 0 : 900); ng.textContent = "+0"; const n0 = [...D.dots.base].filter(x => x === "1").length; let c = 0; [...D.dots.pick].forEach((b, j) => setTimeout(() => { if (b === "1") c++; if (cur === 2 || j === 59) ng.textContent = sg(Math.max(0, (c - n0) / .6)); }, RM ? 0 : 900 + j * 26)); setTimeout(() => cur === 2 && move(st[3]), RM ? 0 : 2700);
      if (!RM) [...bn, ...bp].forEach((r, k) => r.animate([{ transform: "scaleY(0)" }, { transform: "none" }], { duration: 700, delay: 2900 + (k % 140) * 7 + (k >= 140 ? 300 : 0), easing: "ease-out", fill: "backwards" }).effect.target.style.transformOrigin = "0 128px"); }
    if (i === 3) { move(st[4]); if (!RM) win.animate([{ opacity: 0, transform: "translate(0,-26px)" }, { opacity: 1, transform: "none" }], { duration: 650, delay: 900, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "backwards" }); }
    clearTimeout(timer); if (vis && !RM) timer = setTimeout(() => step((i + 1) % 4), T);
  };
  li.forEach((n, i) => { n.style.setProperty("--t", T + "ms"); $("button", n).onclick = () => step(i); });
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && cur < 0) step(0); else if (vis) step(cur); else clearTimeout(timer); }, { threshold: .25 }).observe(flow);
}

/* ---------------------------------------------------------------- the search */
const seg = (box, opts, get, set) => { const el = $(box); const paint = () => $$("button", el).forEach(b => b.setAttribute("aria-pressed", b.dataset.k === String(get()))); opts().forEach(([k, t]) => { const b = H("button", { "data-k": k }, t); b.onclick = () => { set(k); }; el.append(b); }); paint(); return paint; };
{
  const st = { t: "goal", m: "agent", r: 0, k: 0, play: true, done: false, you: [] };
  const tix = $("#tix"), plot = $("#plot"), read = $("#read"), stove = $("#stove"), B = { p: $("#b-play"), s: $("#b-step"), e: $("#b-end") };
  const MODE = { agent: ["CHEF", "o", C.agent], random: ["Random search", "s", C.agent], you: ["You", "o", C.paper] };
  const sid = () => (st.m === "random" ? "q" : "b") + (st.r + 1), S = () => D.search[sid()][st.t], pr = id => D.probe[st.t][id];
  const props = () => st.m === "you" ? st.you : S().p, adp = c => [c[0], c[1], c[2], c[4], c[5]].join("|");
  const reuse = i => { const P = props(), a = adp(D.cfg[P[i][0]]); return [...Object.keys(FIX), ...P.slice(0, i).map(p => p[0])].some(id => adp(D.cfg[id]) === a); };
  const extra = k => st.m === "you" ? [] : S().x.filter(id => S().p.slice(0, k).some(p => adp(D.cfg[p[0]]) === adp(D.cfg[id])));
  const floor = () => pr(D.fstar[st.t])[0], ledger = k => [...Object.keys(FIX), ...props().slice(0, k).map(p => p[0]), ...extra(k)];
  const best = k => ledger(k).filter(id => pr(id)[0] >= floor() - .05).sort((a, b) => pr(a)[1] - pr(b)[1])[0];
  const W = N ? 430 : 800, Ht = N ? 440 : 470; let tok = 0, dots = {}, labs = {}, X, Y;

  const frame = () => {
    const all = Object.values(D.probe[st.t]), gs = all.map(p => p[0]), ls = all.map(p => p[1]);
    const l0 = Math.min(...ls), x0 = l0 > .005 ? l0 * .8 : Math.min(0, l0); X = sym(x0, Math.max(...ls) * 1.25, 66, W - 18); const lo = Math.floor((Math.min(...gs) - 4) / 10) * 10, hi = Math.ceil((Math.max(...gs) + 3) / 10) * 10; Y = lin(lo, hi, Ht - 52, 36);
    plot.setAttribute("viewBox", `0 0 ${W} ${Ht}`); plot.innerHTML = ""; dots = {}; const f = floor(), yf = Y(f), big = hi - lo > 60 ? 20 : 10;
    plot.append(V("rect", { x: 60, y: 30, width: W - 72, height: yf - 30, fill: C.model, opacity: .09 }));
    for (let v = Math.ceil(lo / big) * big; v <= hi; v += big) plot.append(line(60, Y(v), W - 12, Y(v)), text(52, Y(v) + 5, sg(v), { "text-anchor": "end", class: "ax" }));
    [0, .01, .03, .1, .3, 1].filter(v => v >= x0 - .002 && v <= Math.max(...ls) * 1.25).forEach(v => plot.append(line(X(v), 30, X(v), Ht - 46), text(X(v), Ht - 27, String(v), { "text-anchor": "middle", class: "ax" })));
    plot.append(line(60, yf, W - 12, yf, { stroke: C.model, "stroke-width": 2, "stroke-dasharray": "7 5" }), text(68, yf - 8, `learning floor ${sg(f)}, set by ${FIX[D.fstar[st.t]][0]}`, { style: `fill:${C.model}` }));
    if (!N) plot.append(text(66, Ht - 5, "← forgets less", { class: "ax" }));
    plot.append(text(W - 12, Ht - 5, "ΔL: loss change on old-task demonstrations", { "text-anchor": "end" }), text(8, 15, "Ĝ: success change on development layouts (pp)"));
    const P = Object.keys(FIX).map(id => ({ id, x: X(pr(id)[1]), y: Y(pr(id)[0]) })).sort((a, b) => a.y - b.y); let ly = -99;
    P.forEach(p => { add(p.id, false); const left = p.x > W - 130; let yy = p.y + (Math.abs(p.y - yf) < 11 ? 23 : 5); if (P.some(o => o !== p && Math.abs(o.x - p.x) < 110 && Math.abs(o.y - p.y) < 15) && yy - ly < 17) yy = ly + 17; ly = yy; const tx = text(p.x + (left ? -14 : 14), yy, FIX[p.id][0], { "text-anchor": left ? "end" : "start", style: "fill:#cfc8ba" }); labs[p.id] = tx; plot.append(tx); });
    $("#plot-lg").innerHTML = key(MODE[st.m][1], MODE[st.m][2], st.m === "you" ? "your orders" : "proposals") + (st.m === "you" ? "" : key("o", C.agent, "same adapter before scaling", true)) + key("o", C.chef, "selected by the rule");
  };
  const add = (id, anim, hollow) => {
    if (dots[id]) return; const [a, l] = pr(id), F = FIX[id], M = MODE[st.m], gp = V("g"), m = mark(F ? F[1] : hollow ? "o" : M[1], X(l), Y(a), F ? 8.5 : 8, { fill: F ? F[2] : hollow ? "rgba(0,0,0,.4)" : M[2], stroke: hollow ? C.agent : "#0a0908", "stroke-width": hollow ? 2.2 : 1.5 });
    gp.append(m); hint(m, () => `<b>${name(id)}</b>${g("Ĝ")} ${sg(a)} pp, ${g("ΔL")} ${f3(l)}${hollow ? "<br>adapter before RETAIN scaling" : ""}`); plot.append(gp); dots[id] = gp;
    if (anim && !RM) { const r = mark("o", X(l), Y(a), 9, { fill: "none", stroke: M[2], "stroke-width": 3 }); plot.append(r); r.animate([{ opacity: 1, strokeWidth: 4 }, { opacity: 0, strokeWidth: 60 }], { duration: 750, easing: "ease-out" }).onfinish = () => r.remove(); }
  };
  const res = id => { const [a, l] = pr(id), ok = a >= floor() - .05; return `<div class="res">${g("Ĝ")}<span>${sg(a)} pp</span>${g("ΔL")}<span>${f3(l)}</span></div><span class="ver${ok ? " ok" : ""}">${ok ? "✓ meets the floor" : "✗ below the floor"}</span>`; };
  const TILT = [-1.3, .8, -.5, 1.2, -.9, .6];
  const ticket = (i, full) => {
    const p = props()[i], c = D.cfg[p[0]], rr = reuse(i), who = st.m === "agent" ? "CHEF agent" : st.m === "random" ? "random" : "you";
    const why = st.m === "agent" ? `“${p[2]}”` : st.m === "random" ? "Drawn at random from the space." : p[2];
    const n = H("div", { class: "tk", style: `--r:${TILT[i]}deg` }, `<div><div class="th"><span>${who}</span><span>${i + 1} of 6</span></div><hr>${list(c)}<hr><p class="why">${why}</p><hr><div class="out">${full ? res(p[0]) : `<span class="cook">${st.m === "you" ? "looking it up" : rr ? "rescaling, no training" : "training an adapter"}</span>`}</div></div>`);
    return n;
  };
  const info = () => {
    const k = st.k, P = props().slice(0, k), ok = P.filter(p => pr(p[0])[0] >= floor() - .05).length, b = best(k), [a, l] = pr(b), rs = P.filter((_, i) => reuse(i)).length;
    let h = `<h3>The rule</h3><p class="eq">${g("c")}<span class="sr-star">⋆</span> = argmin ${g("ΔL")}, s.t. ${g("Ĝ")} ≥ ${sg(floor())} pp</p><div><p>${st.done ? "Selected" : "Best so far"}</p><p class="pk">${name(b)}</p><p>${g("Ĝ")} ${sg(a)} pp, ${g("ΔL")} ${f3(l)}</p></div>
      <dl><dt>${st.m === "you" ? "orders" : "proposals"}</dt><dd>${k} of 6</dd><dt>met the floor</dt><dd>${ok}</dd>${st.m === "you" ? "" : `<dt>needed no training</dt><dd>${rs}</dd>`}</dl>`;
    if (st.done) {
      const t = D.test[st.t], row = (n, v, me) => `<tr${me ? ' class="me"' : ""}><th>${n}</th><td>${sg(v[0])}</td><td>${sg(v[1])}</td></tr>`, kept = b === D.fstar[st.t];
      h += `<div class="fin">`;
      if (st.m === "you") { const c = D.search.b1[st.t].pick, d = pr(c)[1]; h += `<p>CHEF's first search selected ${name(c)} with ${g("Ĝ")} ${sg(pr(c)[0])} pp and ${g("ΔL")} ${f3(d)}. ${b === c ? "You found the same one." : l < d ? "By this estimate, yours forgets less." : "By this estimate, CHEF's forgets less."}</p>`; }
      h += t[b] ? `<p>Sealed test, two new seeds</p><table><thead><tr><th></th><th>new task</th><th>old tasks</th></tr></thead><tbody>${row(st.m === "you" ? "Your selection" : kept ? FIX[b][0] + ", kept" : "Selection", t[b], 1)}${kept ? "" : row(FIX[D.fstar[st.t]][0], t[D.fstar[st.t]])}${row("Naive SFT", t.j_none)}</tbody></table>` : `<p>This configuration was not retrained for the sealed test.</p>`;
      h += `</div>`;
    }
    read.innerHTML = h;
  };
  const place = (t, b) => {                       /* the spot around mark b where its label covers the fewest marks and labels */
    const [a, l] = pr(b), x = X(l), y = Y(a), box = e => { const r = e.getBBox(); return [r.x, r.y, r.x + r.width, r.y + r.height]; };
    const obs = [...$$("text", plot).map(box), ...Object.keys(dots).filter(id => id !== b).map(id => { const [g, d] = pr(id); return [X(d) - 11, Y(g) - 11, X(d) + 11, Y(g) + 11]; })];
    plot.append(t); let win;
    for (const [dx, dy, an] of [[0, -25, "middle"], [-16, -25, "start"], [16, -25, "end"], [0, 38, "middle"], [-16, 38, "start"], [16, 38, "end"], [26, 6, "start"], [-26, 6, "end"], [26, -14, "start"], [-26, -14, "end"], [26, 26, "start"], [-26, 26, "end"]]) {
      Object.entries({ x: x + dx, y: y + dy, "text-anchor": an }).forEach(([k, v]) => t.setAttribute(k, v)); const q = box(t);
      const bad = (q[0] < 70 || q[2] > W - 14 || q[1] < 30 || q[3] > Ht - 62 ? 1e6 : 0) + obs.reduce((n, o) => n + Math.max(0, Math.min(q[2], o[2]) - Math.max(q[0], o[0])) * Math.max(0, Math.min(q[3], o[3]) - Math.max(q[1], o[1])), 0);
      if (!win || bad < win[0] - 1) win = [bad, x + dx, y + dy, an]; if (!bad) break;
    }
    if (win[0] >= 1e6 && t.textContent !== "selected") { t.remove(); t.textContent = "selected"; return place(t, b); }   /* too long for the plot: the panel names it */
    ["x", "y", "text-anchor"].forEach((k, i) => t.setAttribute(k, win[i + 1]));
  };
  const crown = anim => {
    const b = best(6), gp = dots[b], [a, l] = pr(b); Object.entries(dots).forEach(([id, n]) => { n.style.transition = "opacity .5s"; n.style.opacity = id === b ? 1 : .42; });
    const hal = V("g"); hal.append(mark("o", X(l), Y(a), 17, { fill: "none", stroke: C.chef, "stroke-width": 2.6 }), mark(FIX[b] ? FIX[b][1] : MODE[st.m][1], X(l), Y(a), 9.5, { fill: C.chef })); gp.append(hal);
    if (!RM && anim) hal.animate([{ opacity: 0, transform: `translate(0,-14px)` }, { opacity: 1, transform: "none" }], { duration: 500, easing: "cubic-bezier(.2,1.4,.4,1)" });
    if (FIX[b]) make(labs[b], { class: "b", style: "font-size:17px" }); else if (!N) place(text(0, 0, name(b), { class: "b crown", style: "font-size:17px;paint-order:stroke;stroke:#0b0907;stroke-width:5px" }), b);
    $$(".slot .tk", tix).forEach((n, i) => { const w = props()[i][0] === b; n.classList.add(w ? "win" : "dim"); if (w) $(".ver", n).replaceWith(H("span", { class: "stamp" + (anim ? " in" : "") }, "SELECTED")); });
  };
  const draw = () => {
    frame(); tix.innerHTML = "";
    for (let i = 0; i < 6; i++) { const s = H("div", { class: "slot" }, `<div class="ghost">${i + 1}</div>`); tix.append(s); if (i < st.k) { s.append(ticket(i, true)); add(props()[i][0]); } }
    extra(st.k).forEach(id => add(id, false, true)); if (st.done) crown(false); info(); ctl();
  };
  const ctl = () => { const y = st.m === "you"; stove.hidden = !y; $("#c-run").hidden = y; $("#c-run").style.display = y ? "none" : ""; B.s.hidden = B.e.hidden = y; B.p.textContent = y ? "Start over" : st.done ? "Replay" : st.play ? "Pause" : "Play"; B.s.disabled = B.e.disabled = st.done; $(".stove .go", stove) && ($(".stove .go", stove).disabled = st.k >= 6); };
  const fly = async (from, id, col) => {
    if (RM) return; const a = from.getBoundingClientRect(), m = plot.getScreenCTM(), [gg, l] = pr(id), x = X(l) * m.a + m.e, y = Y(gg) * m.d + m.f, sx = a.left + a.width / 2, sy = a.bottom - 34;
    if (y < 0 || y > innerHeight || sy < 0) return; const n = H("div", { class: "fly", style: `color:${col}` }); document.body.append(n);
    const an = n.animate([{ transform: `translate(${sx}px,${sy}px) scale(.5)` }, { transform: `translate(${(sx + x) / 2}px,${Math.max(sy, y) + 50}px) scale(1.25)`, offset: .5 }, { transform: `translate(${x}px,${y}px) scale(1)` }], { duration: 700, easing: "cubic-bezier(.45,0,.3,1)" }); await an.finished.catch(() => {}); n.remove();
  };
  const one = async my => {
    const i = st.k, p = props()[i], s = tix.children[i], n = ticket(i, false); s.append(n); n.classList.add("print"); if (tix.scrollWidth > tix.clientWidth + 4) tix.scrollTo({ left: s.offsetLeft - 30, behavior: "smooth" });
    await wait(1050); if (my !== tok) return; await wait(st.m === "you" ? 250 : reuse(i) ? 450 : 1000); if (my !== tok) return;
    await fly(n, p[0], MODE[st.m][2]); if (my !== tok) return;
    st.k = i + 1; $(".out", n).innerHTML = res(p[0]); add(p[0], true); extra(st.k).forEach(id => add(id, true, true)); info(); ctl(); await wait(650); if (my !== tok) return;
    if (st.k === 6) { await wait(500); if (my !== tok) return; st.done = true; st.play = false; crown(true); info(); ctl(); }
  };
  const run = async () => { const my = ++tok; while (my === tok && st.play && st.k < 6) await one(my); };
  const reset = play => { tok++; Object.assign(st, { k: 0, done: false, play, you: [] }); draw(); if (play && st.m !== "you") run(); };
  B.p.onclick = () => { if (st.m === "you" || st.done) return reset(st.m !== "you"); st.play = !st.play; if (st.play) { draw(); run(); } else { tok++; draw(); } };
  B.s.onclick = async () => { st.play = false; const my = ++tok; draw(); await one(my); };
  B.e.onclick = () => { tok++; Object.assign(st, { k: 6, done: true, play: false }); draw(); };
  let pt, pm, prn; const sync3 = () => { pt(); pm(); prn(); };
  const pickT = k => { st.t = k; sync3(); reset(true); }, pickM = k => { st.m = k; sync3(); reset(true); }, pickR = k => { st.r = +k; sync3(); reset(true); };
  pt = seg("#c-task", () => Object.entries(TASK).map(([k, v]) => [k, v.n]), () => st.t, pickT);
  pm = seg("#c-mode", () => Object.entries(MODE).map(([k, v]) => [k, v[0]]), () => st.m, pickM);
  prn = seg("#c-run", () => [0, 1, 2].map(k => [k, "Search " + (k + 1)]), () => st.r, pickR);

  /* your own search: the nearest measured configuration answers */
  const dist = (a, b) => { const A = [KN.data, KN.lam, KN.tau, KN.al, KN.lr, KN.m]; return A.reduce((s, K, i) => s + (i ? (K.p(a[i]) - K.p(b[i])) ** 2 + (i < 3 && !a[i] !== !b[i] ? .12 : 0) : a[0] === b[0] ? 0 : .3), 0); };
  const ks = KEYS.map(k => Knob(k, true, () => near())), snd = H("div", { class: "snd" }, `<span id="near"></span><button class="pbtn go">Send the order</button>`);
  stove.append(...ks, snd);
  const ask = () => ks.map(k => k.get()), match = () => { const c = ask(), used = new Set([...Object.keys(FIX), ...st.you.map(p => p[0])]); return Object.keys(D.probe[st.t]).filter(id => !used.has(id)).map(id => [dist(c, D.cfg[id]), id]).sort((a, b) => a[0] - b[0])[0]; };
  const near = () => { if (st.k >= 6) return $("#near").innerHTML = "Six orders placed. The rule has chosen."; if (ask().every((v, i) => v === KN[KEYS[i]].d)) return $("#near").innerHTML = "Drag the knobs, then send. The nearest measured configuration answers."; const [d, id] = match(); $("#near").innerHTML = d < 1e-6 ? `<b>Measured exactly as ordered.</b>` : `Nearest of ${Object.keys(D.probe[st.t]).length} measured: <b>${label(D.cfg[id])}</b>`; };
  let busy = false;
  $(".go", snd).onclick = async () => { if (busy || st.k >= 6) return; busy = true; const [d, id] = match(); st.you.push([id, 1, d < 1e-6 ? "Served as ordered." : `You asked for ${label(ask())}. This is the nearest one measured.`]); const my = ++tok; await one(my); busy = false; near(); };
  const r0 = reset; pickM.after = 0;
  new MutationObserver(() => { busy = false; near(); }).observe(tix, { childList: true });
  st.play = false; draw(); seen($("#tix"), () => { if (st.k === 0 && !st.done && st.m !== "you") reset(true); }, .35);
}

/* ---------------------------------------------------------------- recipes */
{
  const box = $("#menu");
  Object.entries(TASK).forEach(([t, T]) => {
    const n = H("article", { class: "dish" }, `<h3>${T.n}</h3><p class="ins">${T.i[0].toUpperCase() + T.i.slice(1)}</p>`), pair = H("div", { class: "pair" }), a = tile(T.v[0]), b = tile(T.v[1], "", null, 1), w = H("div", {}, `<p>old task: ${CL[T.v[1]][0]}</p>`);
    w.append(b); pair.append(a, w); n.append(pair); sync(pair, [a, b], 1600);
    const k = H("div", { class: "kns" }), kk = KEYS.map(x => Knob(x)); k.append(...kk); n.append(k); const c = D.cfg[T.pick]; RM ? kk.forEach((q, i) => q.set(c[i])) : seen(k, () => kk.forEach((q, i) => setTimeout(() => q.set(c[i], true), 130 * i)), .5);
    const f = D.fstar[t], R = [["Naive SFT", "j_none", C.sft], [FIX[f][0], f, C.agent], ["CHEF", T.pick, C.chef]], s = V("svg", { viewBox: "0 0 420 196" }), x = lin(-82, 82, 112, 414);
    ["New task", "Old tasks"].forEach((m, j) => { const y0 = 18 + j * 96; s.append(text(0, y0 - 2, m, { class: "b", style: "font-size:17px" })); R.forEach(([nm, id, col], i) => { const v = D.test[t][id][j], y = y0 + 8 + i * 23, u = x(0), w = x(v); s.append(text(0, y + 14, nm), hint(V("rect", { x: Math.min(u, w), y: y + 1, width: Math.max(1.5, Math.abs(w - u)), height: 17, fill: col, class: "mk" }), `<b>${nm}, ${T.n}</b>${m.toLowerCase()}: ${sg(v)} pp`), text(v >= 0 ? w + 7 : w - 7, y + 15, sg(v), { "text-anchor": v >= 0 ? "start" : "end", class: i === 2 ? "b" : "" })); }); s.append(line(x(0), y0 + 4, x(0), y0 + 80, { stroke: C.mute })); });
    const d = H("div", { class: "db" }); d.append(s); n.append(d); box.append(n);
  });
  $("#menu-lg").innerHTML = key("s", C.sft, "naive fine-tuning") + key("s", C.agent, "best fixed remedy for the task") + key("s", C.chef, "CHEF") + `<span><em>Success change against π<sub>0.5</sub> on the sealed test (pp).</em></span>`;
}

/* ---------------------------------------------------------------- results */
const axes = (s, X, Y, xs, ys, xr, yr, fx = sg, fy = sg) => { xs.forEach(v => s.append(line(X(v), Y(yr[1]), X(v), Y(yr[0])), text(X(v), Y(yr[0]) + 20, fx(v) || "0", { "text-anchor": "middle", class: "ax" }))); ys.forEach(v => s.append(line(X(xr[0]), Y(v), X(xr[1]), Y(v)), text(X(xr[0]) - 9, Y(v) + 5, fy(v) || "0", { "text-anchor": "end", class: "ax" }))); };
const pop = (n, d) => RM || n.animate([{ opacity: 0, transform: n.at + " scale(.1)" }, { opacity: 1, transform: n.at + " scale(1)" }], { duration: 550, delay: d, easing: "cubic-bezier(.2,1.5,.4,1)", fill: "backwards" });
seen($("#trade"), () => {
  const s = $("#trade"), W = N ? 430 : 640, X = lin(0, 42, 50, W - 10), Y = lin(-70, 0, 468, 36), L = D.levels;
  axes(s, X, Y, [0, 10, 20, 30, 40], [-60, -40, -20, 0], [0, 42], [-70, 0]); s.setAttribute("viewBox", `0 0 ${W} 520`); s.append(text(W - 10, 512, "learning: success change on the new task", { "text-anchor": "end" }), text(8, 16, "retention: success change on old tasks"));
  s.append(V("path", { d: `M${X(L.j_kl.test)} ${Y(L.j_kl.bc)}L${X(L.j_retain.test)} ${Y(L.j_retain.bc)}L${X(L.j_data.test)} ${Y(L.j_data.bc)}`, fill: "none", stroke: C.mute, "stroke-width": 1.6, "stroke-dasharray": "6 6", opacity: .75 }));
  s.append(V("path", { d: `M${X(33)} ${Y(-46)}L${X(40)} ${Y(-35)}m-12 4l12 -4l-1 13`, fill: "none", stroke: C.base, "stroke-width": 2 }), text(X(33) - 4, Y(-46) + 18, "better", { "text-anchor": "middle" }), text(X(15.6), Y(-31), "each remedy trades", { class: "ax" }), text(X(15.6), Y(-31) + 17, "learning for retention", { class: "ax" }));
  const P = [["j_none", "Naive SFT", "v", C.sft, 12, 14, 19, "start"], ["j_data", "Tuned SFT", "u", C.sft, 12, 16, 6, "start"], ["j_kl", "KL anchor", "x", C.model, 11, 0, -19, "middle"], ["j_retain", "RETAIN", "p", C.model, 11, 18, 6, "start"], ["best_fixed", "Best fixed remedy", "d", C.agent, 10, -16, -7, "end"], ["random", "Random search", "s", C.agent, 11, 0, 38, "start"], ["rule", "CHEF", "o", C.chef, 14, 0, -26, "middle"]];
  [["random", "s", C.agent], ["rule", "o", C.chef]].forEach(([m, k, c]) => D.runs[m].forEach((r, i) => { const q = mark(k, X(r[0]), Y(r[1]), 5.5, { fill: c, opacity: .6 }); s.append(q); hint(q, `<b>${m === "rule" ? "CHEF" : "Random search"}, search ${i + 1}</b>learning ${sg(r[0])}, retention ${sg(r[1])} pp`); pop(q, 900 + i * 90); }));
  P.forEach(([id, n, k, c, r, dx, dy, an], i) => { const v = L[id], m = mark(k, X(v.test), Y(v.bc), r, { fill: c, stroke: "#0a0908", "stroke-width": 2 }); s.append(m, text(X(v.test) + dx, Y(v.bc) + dy, n, { "text-anchor": an, class: id === "rule" ? "b" : "", style: id === "rule" ? "font-size:24px" : "fill:#cfc8ba;font-size:16px" })); hint(m, `<b>${n}</b>learning ${sg(v.test)} pp, retention ${sg(v.bc)} pp`); pop(m, i * 120); });
}, .2);
seen($("#ci"), () => {
  const s = $("#ci"), W = N ? 430 : 560, X = lin(-16, 60, 14, W - 14), G = [["rule-j_none", "against naive fine-tuning"], ["rule-best_fixed", "against the best fixed remedy"], ["rule-random", "against random search"]];
  s.setAttribute("viewBox", `0 0 ${W} ${N ? 480 : 503}`); [-10, 0, 10, 20, 30, 40, 50].forEach(v => { G.forEach((_, i) => s.append(line(X(v), 50 + i * 152, X(v), 148 + i * 152, { stroke: v ? C.line : C.mute, "stroke-width": v ? 1 : 1.6 }))); s.append(text(X(v), 472, sg(v) || "0", { "text-anchor": "middle", class: "ax" })); });
  G.forEach(([k, n], i) => { const y = 34 + i * 152, d = D.diffs[k]; s.append(text(0, y, n, { class: "b", style: "font-size:19px" }));
    if (i) s.append(line(X(-10), y + 20, X(-10), y + 66, { stroke: C.base, "stroke-width": 2, "stroke-dasharray": "3 3" }));
    [["test", "learning", "o"], ["bc", "retention", "d"]].forEach(([m, t, sh], j) => { const [v, a, b] = d[m], yy = y + 43 + j * 46, q = V("g"); q.append(line(X(a), yy, X(b), yy, { stroke: C.chef, "stroke-width": 3 }), line(X(a), yy - 7, X(a), yy + 7, { stroke: C.chef, "stroke-width": 3 }), line(X(b), yy - 7, X(b), yy + 7, { stroke: C.chef, "stroke-width": 3 }), mark(sh, X(v), yy, 8, { fill: C.chef, stroke: "#0a0908", "stroke-width": 2 })); hint(q, `<b>${t} ${n}</b>${sg(v)} pp, 95% CI ${sg(a)} to ${sg(b)}`); s.append(q, text(X(v), yy - 14, sg(v), { "text-anchor": "middle", class: "b", style: "font-size:17px;paint-order:stroke;stroke:#0a0908;stroke-width:5px" }), X(b) > W - 90 ? text(X(a) - 12, yy + 5, t, { "text-anchor": "end" }) : text(X(b) + 12, yy + 5, t)); if (!RM) q.animate([{ opacity: 0, transform: "translateX(-26px)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: i * 180 + j * 90, easing: "ease-out", fill: "backwards" }); });
  });
}, .2);
seen($("#pr-g"), () => {
  const TS = { spatial: "o", goal: "s", object: "u" }, rows = Object.entries(D.test).flatMap(([t, o]) => Object.entries(o).map(([id, v]) => ({ t, id, g: D.probe[t][id][0], l: D.probe[t][id][1], a: v[0], b: v[1] })));
  const A = $("#pr-g"), X = lin(-15, 90, 42, 352), Y = lin(-20, 80, 266, 32); axes(A, X, Y, [0, 40, 80], [0, 40, 80], [-15, 90], [-20, 80]); A.append(text(352, 310, "Ĝ on development layouts", { "text-anchor": "end" }), text(8, 14, "final learning"), text(346, 250, "ρ = 0.80", { "text-anchor": "end", class: "b", style: "font-size:24px" }));
  const B = $("#pr-l"), U = sym(-.002, 1.7, 42, 352), W = lin(-80, 5, 266, 32); axes(B, U, W, [0, .01, .1, 1], [-80, -40, 0], [-.002, 1.7], [-80, 5], String); B.append(text(352, 310, "ΔL on old-task demonstrations", { "text-anchor": "end" }), text(8, 14, "final retention"), text(346, 74, "ρ = −0.78", { "text-anchor": "end", class: "b", style: "font-size:24px" }));
  rows.forEach((r, i) => [[A, X(r.g), Y(r.a)], [B, U(r.l), W(r.b)]].forEach(([s, x, y]) => { const m = mark(TS[r.t], x, y, 6.5, { fill: C.model, stroke: "#0a0908", "stroke-width": 1.3 }); s.append(m); hint(m, `<b>${TASK[r.t].n}: ${name(r.id)}</b>${g("Ĝ")} ${sg(r.g)} pp, final learning ${sg(r.a)}<br>${g("ΔL")} ${f3(r.l)}, final retention ${sg(r.b)}`); pop(m, i * 30); }));
  $(".probe>div").append(H("p", { class: "lg" }, key("o", C.model, "Spatial") + key("s", C.model, "Goal") + key("u", C.model, "Object")));
}, .3);

/* ---------------------------------------------------------------- sequence */
{
  let ord = "A"; const ready = {};
  const go = () => ["none", "full"].forEach(m => {
    const s = $("#sq-" + m), Q = D.seq[ord][m], O = D.orders[ord], X = i => N ? 60 + i * 112 : 70 + i * 175, xe = N ? 300 : 440, Y = lin(-84, 82, 350, 44), col = m === "full" ? C.chef : C.sft; s.innerHTML = ""; s.setAttribute("viewBox", `0 0 ${N ? 430 : 600} 400`);
    s.append(text(0, 20, m === "full" ? "CHEF's configuration for each task" : "Naive fine-tuning", { class: "b", style: "font-size:21px" }));
    [-80, -40, 0, 40, 80].forEach(v => s.append(line(48, Y(v), xe, Y(v), { stroke: v ? C.line : C.mute }), text(40, Y(v) + 5, sg(v) || "0", { "text-anchor": "end", class: "ax" })));
    O.forEach((t, i) => s.append(text(X(i), 376, (i ? "then " : "learn ") + TASK[t].n, { "text-anchor": "middle" })));
    const ends = [], ser = O.map((t, i) => [TASK[t].n, Q.slice(i).map((q, k) => [X(i + k), q.t[t]]), col, false]).concat([["old tasks", Q.map((q, k) => [X(k), q.ret]), C.base, true]]);
    ser.forEach(([n, P, c, dash], i) => { const p = V("path", { d: "M" + P.map(([x, v]) => x + " " + Y(v)).join("L"), fill: "none", stroke: c, "stroke-width": dash ? 2.5 : 3.5, "stroke-dasharray": dash ? "7 6" : null, "stroke-linejoin": "round" }); s.append(p); if (!RM && !dash && P.length > 1) { const L = p.getTotalLength(); p.animate([{ strokeDasharray: `${L} ${L}`, strokeDashoffset: L }, { strokeDasharray: `${L} ${L}`, strokeDashoffset: 0 }], { duration: 900, delay: i * 350, easing: "ease-in-out", fill: "backwards" }); }
      P.forEach(([x, v], k) => { const q = mark(dash ? "d" : "o", x, Y(v), dash ? 5.5 : 7, { fill: c, stroke: "#0a0908", "stroke-width": 2 }); s.append(q); hint(q, `<b>${n}</b>${sg(v)} pp`); pop(q, i * 350 + k * 300); }); ends.push({ n, v: P[P.length - 1][1], c, y: Y(P[P.length - 1][1]) }); });
    ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 19);
    ends.forEach(e => s.append(text(xe - 2, e.y + 5, `${e.n} ${sg(e.v) || "0"}`, { class: "b", style: "font-size:17px" })));
  });
  const p = seg("#c-ord", () => Object.entries(D.orders).map(([k, o]) => [k, o.map(t => TASK[t].n).join(" → ")]), () => ord, k => { ord = k; p(); go(); });
  seen($("#sq-none"), go, .3);
}
seen($("#s1"), () => {
  const s = $("#s1"), W = N ? 430 : 560, X = lin(-6, 52, 48, W - 12), Y = lin(-84, 10, 330, 30); axes(s, X, Y, [0, 10, 20, 30, 40, 50], [-80, -60, -40, -20, 0], [-6, 52], [-84, 10]); s.setAttribute("viewBox", `0 0 ${W} 380`); s.append(text(W - 12, 374, "learning on three new tasks", { "text-anchor": "end" }), text(8, 14, "retention"));
  const P = [["j_none", "Naive SFT", "v", C.sft, -13, -10, "end"], ["j_data", "Tuned SFT", "u", C.sft, 13, 21, "start"], ["best_fixed", "Best fixed remedy", "d", C.agent, -14, -9, "end"], ["unscaled", "before scaling", "o", C.chef, 0, 33, "middle"], ["transfer", "One distilled recipe", "o", C.chef, -2, -22, "start"]], A = D.s1.unscaled, B = D.s1.transfer;
  s.append(V("path", { d: `M${X(A.test[0]) - 13} ${Y(A.bc[0]) - 7}Q${X(26)} ${Y(-9)} ${X(B.test[0]) + 17} ${Y(B.bc[0]) + 3}m11 -5l-11 5l11 7`, fill: "none", stroke: C.chef, "stroke-width": 2, "stroke-dasharray": null, opacity: .7 }));
  P.forEach(([id, n, k, c, dx, dy, an], i) => { const v = D.s1[id], x = X(v.test[0]), y = Y(v.bc[0]), hol = id === "unscaled", m = mark(k, x, y, 9.5, { fill: hol ? "#0a0908" : c, stroke: hol ? c : "#0a0908", "stroke-width": hol ? 3 : 2 }); s.append(line(X(v.test[1]), y, X(v.test[2]), y, { stroke: c, "stroke-width": 2 }), line(x, Y(v.bc[1]), x, Y(v.bc[2]), { stroke: c, "stroke-width": 2 }), m, text(x + dx, y + dy, n, { "text-anchor": an, class: id === "transfer" ? "b" : "", style: "font-size:16.5px" })); hint(m, `<b>${n}</b>learning ${sg(v.test[0])} [${sg(v.test[1])}, ${sg(v.test[2])}]<br>retention ${sg(v.bc[0])} [${sg(v.bc[1])}, ${sg(v.bc[2])}]`); pop(m, i * 130); });
}, .3);

/* ---------------------------------------------------------------- page */
$("#b-bib").onclick = async e => { const t = $("#bib").textContent.replace(/\n {12,}/g, " "); try { await navigator.clipboard.writeText(t); e.target.textContent = "Copied"; } catch { getSelection().selectAllChildren($("#bib")); e.target.textContent = "Selected"; } setTimeout(() => e.target.textContent = "Copy BibTeX", 1800); };
$$(".head>*,.lead,.stats>div,.one>*,.bill,.end").forEach(n => { if (RM) return; n.classList.add("rv"); seen(n, () => n.classList.add("in"), .12); });
{ const A = $$(".rail nav a"), o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) A.forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" }); $$("main>section[id]").forEach(s => o.observe(s)); }
})();
