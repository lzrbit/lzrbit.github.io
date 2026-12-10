/* Learn, Then Edit — project page logic. Everything is driven by window.WSP (data.js, built by tools/build_data.py). */
(() => {
'use strict';
const D = window.WSP;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
const lerp = (a, b, t) => a + (b - a) * t;
/* one decimal, ties to even (as the paper's tables: 89.25 -> 89.2, 88.75 -> 88.8) */
const f1 = x => { const t = Math.round(x * 100) / 10, fl = Math.floor(t + 1e-9); return (Math.abs(t - fl - .5) < 1e-6 ? (fl % 2 ? fl + 1 : fl) / 10 : t / 10).toFixed(1); };
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const setText = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };
const C = { terra: [232, 105, 76], green: [47, 196, 141], purple: [155, 132, 255], blue: [95, 160, 230], gold: [232, 192, 74],
  ink: [239, 234, 223], mute: [124, 133, 145], line: [47, 57, 69], bg: [10, 13, 17], cold: [58, 92, 150] };
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/* ---------- data decoding ---------- */
const bytes = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
const f32 = b => new Float32Array(bytes(b).buffer);
const i8 = b => new Int8Array(bytes(b).buffer);
const M = D.module;
const LAM = f32(M.lam), RESP = f32(M.resp), CN = i8(M.Cn), CG = i8(M.Cg), A0 = i8(M.A);
const AP = Object.fromEntries(Object.entries(M.Ap).map(([k, v]) => [k, i8(v)]));
const NDIR = LAM.length, ROWS = M.rank, COLS = M.cols, BLK = M.blk;
const R = D.results, PT = Object.fromEntries(R.points.map(p => [p.key, p]));
const S05 = D.sessions.find(s => s.s === 0.5);
const gainCounts = s => { let k = 0, q = 0; for (let i = 0; i < NDIR; i++) { const g = 1 / (1 + s * LAM[i]); if (g > 0.5) k++; else if (g < 0.1) q++; } return [k, q]; };

/* ---------- canvas helpers ---------- */
function fit(cv) {
  const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: r.width, h: r.height };
}
const MONO = '500 11px ui-monospace,"SF Mono",Menlo,Consolas,monospace';
/* correlation block -> offscreen image (colour by |corr|) */
function corrImage(data, n, col) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d'), im = x.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = Math.pow(Math.abs(data[i]) / 127, 0.75), p = mix(C.bg, col, v);
    im.data[4 * i] = p[0]; im.data[4 * i + 1] = p[1]; im.data[4 * i + 2] = p[2]; im.data[4 * i + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c;
}
const IMG_CN = corrImage(CN, BLK, C.blue), IMG_CG = corrImage(CG, BLK, C.gold);
/* factor heatmap: positive -> pos colour, negative -> cold */
function factorColor(v, pos) { const a = Math.pow(Math.min(1, Math.abs(v) / 127), 0.7); return mix(C.bg, v >= 0 ? pos : C.cold, a); }
function drawFactor(cv, colFn) {      // colFn(col) -> [data, posColour]
  const { ctx, w, h } = fit(cv);
  ctx.clearRect(0, 0, w, h);
  const cw = w / COLS, ch = h / ROWS, gap = cw > 5 ? 1 : 0;
  for (let c = 0; c < COLS; c++) {
    const [data, pos] = colFn(c);
    for (let r = 0; r < ROWS; r++) {
      ctx.fillStyle = rgb(factorColor(data[r * COLS + c], pos));
      ctx.fillRect(c * cw, r * ch, cw - gap, ch - gap);
    }
  }
  return { ctx, w, h, cw };
}
/* per-direction gain curve (directions sorted by lambda ascending) */
function drawGain(cv, s, reveal = 1, opts = {}) {
  const { ctx, w, h } = fit(cv);
  ctx.clearRect(0, 0, w, h);
  const L = 34, Rr = 10, T = 12, B = opts.strip ? 40 : 22, pw = w - L - Rr, ph = h - T - B;
  const X = i => L + (i / (NDIR - 1)) * pw, Y = g => T + (1 - g) * ph;
  ctx.font = MONO; ctx.textBaseline = 'middle';
  for (const g of [0, 0.5, 1]) {
    ctx.strokeStyle = rgb(C.line, g === 0 ? 1 : 0.6); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L, Y(g) + .5); ctx.lineTo(w - Rr, Y(g) + .5); ctx.stroke();
    ctx.fillStyle = rgb(C.mute); ctx.textAlign = 'right'; ctx.fillText(g === 0 ? '0' : g === 1 ? '1' : '0.5', L - 6, Y(g));
  }
  const n = Math.max(2, Math.round(reveal * NDIR));
  const grad = ctx.createLinearGradient(L, 0, w - Rr, 0);
  let iK = 0, iQ = NDIR;
  for (let i = 0; i < NDIR; i++) { const g = 1 / (1 + s * LAM[i]); if (g > 0.5) iK = i + 1; if (g >= 0.1) iQ = i + 1; }
  const a = clamp(iK / NDIR), b = clamp(iQ / NDIR);
  grad.addColorStop(0, rgb(C.green, .85)); grad.addColorStop(Math.max(0, a - .001), rgb(C.green, .85));
  grad.addColorStop(Math.min(1, a + .001), rgb(mix(C.green, C.gold, .5), .55)); grad.addColorStop(Math.max(a, b - .001) > 1 ? 1 : Math.max(a + .001, Math.min(1, b)), rgb(C.gold, .5));
  grad.addColorStop(1, rgb(C.gold, .5));
  ctx.beginPath(); ctx.moveTo(X(0), Y(0));
  for (let i = 0; i < n; i++) ctx.lineTo(X(i), Y(1 / (1 + s * LAM[i])));
  ctx.lineTo(X(n - 1), Y(0)); ctx.closePath(); ctx.fillStyle = grad; ctx.globalAlpha = .38; ctx.fill(); ctx.globalAlpha = 1;
  ctx.beginPath(); for (let i = 0; i < n; i++) { const y = Y(1 / (1 + s * LAM[i])); i ? ctx.lineTo(X(i), y) : ctx.moveTo(X(i), y); }
  ctx.strokeStyle = rgb(C.ink); ctx.lineWidth = 1.8; ctx.stroke();
  if (reveal >= 1) {
    ctx.setLineDash([3, 4]); ctx.lineWidth = 1;
    for (const [idx, col] of [[iK, C.green], [iQ, C.gold]]) if (idx > 0 && idx < NDIR) { ctx.strokeStyle = rgb(col, .9); ctx.beginPath(); ctx.moveTo(X(idx), T); ctx.lineTo(X(idx), T + ph); ctx.stroke(); }
    ctx.setLineDash([]);
    ctx.textBaseline = 'top'; ctx.font = MONO.replace('500 11px', '700 11px');
    if (iK > NDIR * .14) { ctx.fillStyle = rgb(C.green); ctx.textAlign = 'left'; ctx.fillText('KEEP', L + 8, T + ph - 16); }
    if (iQ < NDIR * .9) { ctx.fillStyle = rgb(C.gold); ctx.textAlign = 'right'; ctx.fillText('SQUEEZE', w - Rr - 6, T + ph - 16); }
  }
  ctx.font = MONO; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = rgb(C.mute);
  if (opts.strip) {   // where the update's response lives, after the gain
    const y0 = T + ph + 8, sh = 10;
    for (let px = 0; px < pw; px++) {
      const i0 = Math.floor(px / pw * NDIR), i1 = Math.max(i0 + 1, Math.floor((px + 1) / pw * NDIR)); let v = 0;
      for (let i = i0; i < i1 && i < NDIR; i++) v = Math.max(v, RESP[i] / (1 + s * LAM[i]));
      ctx.fillStyle = rgb(mix(C.bg, C.ink, Math.pow(clamp(v), .45))); ctx.fillRect(L + px, y0, 1.2, sh);
    }
    ctx.fillStyle = rgb(C.mute); ctx.textAlign = 'left'; ctx.fillText('new-task directions', L, h - 4);
    if (pw > 420) { ctx.textAlign = 'center'; ctx.fillText('↑ update response after the edit', L + pw / 2, h - 4); }
    ctx.textAlign = 'right'; ctx.fillText('guarded directions', w - Rr, h - 4);
  } else {
    ctx.textAlign = 'left'; ctx.fillText('new-task directions', L, h - 6); ctx.textAlign = 'right'; ctx.fillText('guarded directions', w - Rr, h - 6);
  }
}

/* ---------- small things: nav, reveal, hero numbers ---------- */
setText($('#st-new-l'), f1(PT.lora.new)); setText($('#st-new-e'), f1(PT.s2.new));
setText($('#st-old-l'), f1(PT.lora.old)); setText($('#st-old-e'), f1(PT.s2.old));
setText($('#instr-text'), D.scenes.new.instruction);
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.reveal').forEach(e => io.observe(e));
const bar = $('#bar'), navLinks = $$('#nav a'), secs = navLinks.map(a => $(a.getAttribute('href')));
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  let cur = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
  navLinks.forEach((a, i) => a.classList.toggle('on', i === cur));
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- problem: task cards ---------- */
(() => {
  const info = { new: ['New task', 'learned', 'Same instruction, objects swapped.', 'new'], a: ['Old task a', 'guarded', 'Same instruction, original layout.', 'guard'],
    b1: ['Old task b1', 'hidden'], b2: ['Old task b2', 'hidden'], c: ['Old task c', 'hidden'], d: ['Old task d', 'hidden · control'] };
  const T = R.tiers;
  for (const k of ['new', 'a', 'b1', 'b2', 'c', 'd']) {
    const [name, badge, cap, cls] = info[k], sc = D.scenes[k];
    const line = k === 'new' ? `π0.5 succeeds in ${f1(PT.base.new)}% of episodes` : `π0.5 ${T.base[k].toFixed(0)}% → LoRA <b style="display:inline;font:inherit;color:var(--terra)">${T.lora[k].toFixed(0)}%</b>`;
    const f = el('figure', 'task reveal ' + (cls || ''), `<img src="${sc.img}" alt="${name}: ${esc(sc.instruction)}" loading="lazy"><span class="badge">${badge}</span>
      <figcaption><b>${name}</b>${cap || '“' + esc(sc.instruction) + '”'}<br><span class="mono" style="font-size:11px;color:var(--mute)">${line}</span></figcaption>`);
    $('#tasks').appendChild(f); io.observe(f);
  }
})();

/* ---------- hero: a real factor A being edited into A' ---------- */
(() => {
  const cv = $('#hero-cv'); let vis = true, t0 = performance.now();
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(cv);
  const E = AP['0.5'];
  function frame(now) {
    if (vis || RM) {
      const { ctx, w, h } = fit(cv);
      const cell = Math.max(w / COLS, h / ROWS, 22), nc = Math.ceil(w / cell), nr = Math.ceil(h / cell);
      const T = 11, t = RM ? 4.2 : ((now - t0) / 1000) % T;
      const sweep = t < 5 ? ease(t / 5) * 1.08 - .04 : t < 8.5 ? 1.1 : 1.1;          // fraction of width already edited
      const fade = t < 8.5 ? 1 : 1 - clamp((t - 8.5) / 1.5);                          // edited layer fades back to A
      ctx.fillStyle = rgb(C.bg); ctx.fillRect(0, 0, w, h);
      const g = Math.max(2, cell * .12), rad = Math.min(5, cell * .16);
      for (let c = 0; c < nc; c++) {
        const edited = (c + .5) / nc < sweep, k = edited ? fade : 0, near = Math.abs((c + .5) / nc - sweep) < 1.2 / nc && t < 5;
        for (let r = 0; r < nr; r++) {
          const idx = (r % ROWS) * COLS + (c % COLS), va = A0[idx], ve = E[idx];
          const v = lerp(va, ve, k), pos = mix(C.terra, C.green, k);
          let col = factorColor(v, pos); if (near) col = mix(col, C.ink, .55);
          ctx.fillStyle = rgb(col);
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(c * cell + g / 2, r * cell + g / 2, cell - g, cell - g, rad) : ctx.rect(c * cell + g / 2, r * cell + g / 2, cell - g, cell - g); ctx.fill();
        }
      }
      if (t < 5 && !RM) { const x = sweep * w, gr = ctx.createLinearGradient(x - 90, 0, x + 8, 0); gr.addColorStop(0, 'rgba(47,196,141,0)'); gr.addColorStop(1, 'rgba(47,196,141,.35)'); ctx.fillStyle = gr; ctx.fillRect(x - 90, 0, 98, h); ctx.fillStyle = rgb(C.ink, .9); ctx.fillRect(x, 0, 2, h); }
    }
    if (!RM) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame); if (RM) addEventListener('resize', () => requestAnimationFrame(frame));
})();

/* ---------- python highlighting (escape first, then wrap) ---------- */
function py(src) {
  return esc(src).replace(/(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(import|from|def|for|in|if|else|continue|return|as|not|and|or|lambda|print)\b|\b(\d+(?:\.\d+)?(?:e-?\d+)?)\b|\b(solve|eigh|eye|trace|astype|ACTS|S_LORA_A|S_LORA_B|write_adapter)\b/gm,
    (m, c, s, k, n, f) => c ? `<span class="c">${c}</span>` : s ? `<span class="s">${s}</span>` : k ? `<span class="k">${k}</span>` : n ? `<span class="nu">${n}</span>` : `<span class="f">${f}</span>`);
}

/* ================= PROCESS: six scenes ================= */
const SCN = ['learn', 'read', 'write', 'edit', 'verify', 'deploy'];
const SC_META = { learn: ['Learn', 'gradient LoRA', 'terra'], read: ['Read', 'input moments', 'blue'], write: ['Write', 'the program', 'purple'],
  edit: ['Edit', 'A → A′', 'green'], verify: ['Verify', 'practice rollouts', 'purple'], deploy: ['Deploy', 'held-out', 'green'] };
const scenes = {};

/* 1 learn */
(() => {
  $('#im-new').src = D.scenes.new.img; $('#im-a').src = D.scenes.a.img;
  const ms = $$('#sc-learn .meter').map(m => { const k = m.dataset.k; return { fill: $('.fill', m), num: $('.num span', m), ghost: $('.ghost', m), from: PT.base[k], to: PT.lora[k] }; });
  ms.forEach(m => { m.ghost.style.left = m.from + '%'; });
  const T = R.tiers;
  $('#learn-chips').innerHTML = `<span class="chip">old task a: ${T.base.a.toFixed(0)}% → <b class="terra">${T.lora.a.toFixed(0)}%</b></span><span class="chip">old task c: ${T.base.c.toFixed(0)}% → <b class="terra">${T.lora.c.toFixed(0)}%</b></span><span class="chip">both share the new task's motion</span>`;
  /* bars move; numbers never count through values that were not measured: π0.5 value, then cross-fade to the LoRA value */
  scenes.learn = { draw(t) { const k = ease((t - .7) / 2); ms.forEach(m => { m.fill.style.width = lerp(m.from, m.to, k) + '%'; setText(m.num, f1(k < .5 ? m.from : m.to)); m.num.parentNode.style.opacity = clamp(Math.abs(2 * k - 1) * 2.2 + .05); }); } };
})();

/* 2 read */
(() => {
  const a = $('#cv-cn'), b = $('#cv-cg');
  setText($('#read-mod'), M.name);
  function heat(cv, img, p, col) {
    const x = cv.getContext('2d'), n = cv.width; x.imageSmoothingEnabled = false;
    x.fillStyle = rgb(C.bg); x.fillRect(0, 0, n, n);
    const rows = Math.round(p * BLK);
    if (rows > 0) x.drawImage(img, 0, 0, BLK, rows, 0, 0, n, n * rows / BLK);
    if (p > 0 && p < 1) { x.fillStyle = rgb(col, .9); x.fillRect(0, n * rows / BLK, n, 3); x.fillStyle = rgb(col, .12); x.fillRect(0, n * rows / BLK - 40, n, 40); }
  }
  scenes.read = { draw(t) { heat(a, IMG_CN, ease((t - .3) / 2.2), C.blue); heat(b, IMG_CG, ease((t - 1) / 2.2), C.gold); } };
})();

/* 3 write */
(() => {
  const sub = S05.steps.find(s => s.tool === 'submit');
  const all = sub.code.split('\n');
  const i0 = all.findIndex(l => l.includes('for key in MODULES')), i1 = all.findIndex(l => l.includes('out[key] = (B, Ap'));
  const lines = all.slice(i0, i1 + 1).map(l => l.replace(/^ {4}/, ''));
  const box = $('#write-code');
  const hot = [/C = Cn \+ 0\.5 \* Cg/, /C \+= np\.eye/, /Ap = solve/];
  const lit = [[/Cn = ACTS/, '.fn'], [/Cg = ACTS/, '.fg'], [/C = Cn \+ 0\.5 \* Cg/, '.fs'], [/C \+= np\.eye/, '.fm'], [/Ap = solve/, '.fo,.fa,.fp']];
  const els = lines.map(l => { const e = el('span', 'ln' + (hot.some(h => h.test(l)) ? ' hot' : ''), py(l) || ' '); box.appendChild(e); return e; });
  const F = $('#write-formula');
  const when = lit.map(([re, sel]) => [lines.findIndex(l => re.test(l)), $$(sel, F)]);
  setText($('#write-quote'), S05.steps.find(s => s.type === 'msg').text);
  scenes.write = { draw(t) {
    const n = Math.floor((t - .5) / .26);
    els.forEach((e, i) => e.classList.toggle('show', i <= n));
    when.forEach(([i, sp]) => sp.forEach(s => s.classList.toggle('lit', n >= i)));
  } };
})();

/* 4 edit */
(() => {
  const ca = $('#cv-a'), cg = $('#cv-gain'), E = AP['0.5'], [K, Q] = gainCounts(0.5);
  setText($('#edit-mod'), M.name + ' · B and the rank stay unchanged');
  scenes.edit = { draw(t) {
    const p = ease((t - .9) / 2.8), cut = p * COLS;
    const { ctx, h, cw } = drawFactor(ca, c => c < cut ? [E, C.green] : [A0, C.terra]);
    if (p > 0 && p < 1) { ctx.fillStyle = rgb(C.ink); ctx.fillRect(cut * cw - 1, 0, 2, h); }
    setText($('#edit-state'), p <= 0 ? 'A · gradient LoRA' : p < 1 ? 'editing…' : 'A′ · deployed bit for bit');
    const q = ease((t - 1.4) / 2.6);
    drawGain(cg, 0.5, q);
    setText($('#edit-keep'), String(K)); setText($('#edit-sq'), String(Q)); $('#edit-keep').parentNode.style.opacity = clamp(q * 3 - 2);
  } };
})();

/* 5 verify */
(() => {
  const st = S05.steps;
  const rolls = st.filter(s => s.rollout).map(s => s.rollout);                       // P60 @0.5, P60 @2, confirm 60, confirm 20
  const rows = [['s = 0.5', 'fixed 60-episode set', [rolls[0]]], ['s = 2', 'same 60 episodes', [rolls[1]]], ['s = 0.5', '80 unused episodes', [rolls[2], rolls[3]]]];
  const box = $('#ver-rows'), items = [];
  let start = 0;
  rows.forEach(([a, b, rs], ri) => {
    const row = el('div', 'rrow', `<div class="rl">${a}<small>${b}</small></div>`), dots = el('div', 'dots');
    const eps = rs.flatMap(r => r.eps), groups = [];
    for (const g of ['n', 'a', 'k']) {
      const ge = eps.filter(e => e[0] === g); if (!ge.length) continue;
      const grp = el('span', 'grp'); dots.appendChild(grp);
      const cells = ge.map(e => { const d = el('i', e[1] ? 'ok' : 'no'); grp.appendChild(d); return d; });
      const cnt = el('em', '', `<b>${ge.filter(e => e[1]).length}</b>/${ge.length}`); cnt.style.opacity = 0; grp.appendChild(cnt);
      groups.push({ cells, cnt });
    }
    row.appendChild(dots); box.appendChild(row);
    items.push({ row, groups, n: eps.length, t0: .5 + ri * 1.9, start }); start += eps.length;
  });
  const sub = st.find(s => s.tool === 'submit');
  $('#ver-hash').innerHTML = `submit → <b>accepted</b> · sha256 ${sub.sha}… = rebuilt ${sub.rebuilt}… <b>✓ bit-identical</b>`;
  scenes.verify = { draw(t) {
    let used = 0;
    items.forEach(it => {
      it.row.classList.toggle('show', t >= it.t0 - .2);
      const shown = Math.round(clamp((t - it.t0) / 1.4) * it.n); used += shown; let k = 0;
      it.groups.forEach(g => { g.cells.forEach(c => { c.classList.toggle('p', k < shown); k++; }); g.cnt.style.opacity = k <= shown ? 1 : 0; });
    });
    $('#ver-bud').style.width = used / 2 + '%'; setText($('#ver-budn'), String(used));
    $('#ver-hash').classList.toggle('show', t > 6.4);
  } };
})();

/* 6 deploy */
(() => {
  const T = R.tiers, box = $('#dep-tiers'), cols = [];
  for (const k of ['a', 'b1', 'b2', 'c', 'd']) {
    const e = el('div', 'tier', `<div class="cols"><div class="col l"><span>${T.lora[k].toFixed(0)}</span></div><div class="col e"><span>${T.agent[k].toFixed(0)}</span></div></div><b>${k}</b>`);
    box.appendChild(e); cols.push([$('.l', e), T.lora[k]], [$('.e', e), T.agent[k]]);
  }
  $('#dep-new-c').innerHTML = `LoRA <b>${f1(PT.lora.new)}</b> · π0.5 ${f1(PT.base.new)}`;
  $('#dep-old-c').innerHTML = `LoRA <b>${f1(PT.lora.old)}</b> · π0.5 ${f1(PT.base.old)}`;
  scenes.deploy = { draw(t) {
    const k = ease((t - .6) / 2);
    for (const [id, key] of [['#dep-new', 'new'], ['#dep-old', 'old']]) { const e = $(id); setText(e, f1(k < .5 ? PT.lora[key] : PT.s2[key])); e.parentNode.style.opacity = clamp(Math.abs(2 * k - 1) * 2.2 + .05); e.parentNode.style.color = k < .5 ? 'var(--terra)' : ''; }
    const on = t > .5; cols.forEach(([e, v]) => { const hgt = on ? v + '%' : '0%'; if (e.style.height !== hgt) e.style.height = hgt; });
  } };
})();

/* scene engine */
(() => {
  const rail = $('#rail'), stage = $('#stage'), steps = $$('.step');
  const btns = SCN.map((k, i) => { const [name, sub, col] = SC_META[k]; const b = el('button', '', `${i + 1} · ${name}<small>${sub}</small>`); b.style.setProperty('--c', `var(--${col})`); b.type = 'button'; b.setAttribute('role', 'tab');
    b.addEventListener('click', () => { stopPlay(); gotoStep(i); }); rail.appendChild(b); return b; });
  const narrow = matchMedia('(max-width: 860px)');
  /* on narrow screens the stage is pinned above the text, so a step is "current" when it sits just below the stage */
  function gotoStep(i) {
    const beh = RM ? 'auto' : 'smooth';
    if (!narrow.matches) return steps[i].scrollIntoView({ behavior: beh, block: 'center' });
    scrollTo({ top: steps[i].getBoundingClientRect().top + scrollY - stage.getBoundingClientRect().height - 56 - 6, behavior: beh });
  }
  let active = null, t0 = 0, stageVis = false;
  function activate(k) {
    if (active === k) return; active = k; t0 = performance.now();
    const idx = SCN.indexOf(k);
    $$('.scene', stage).forEach(s => s.classList.toggle('on', s.id === 'sc-' + k));
    steps.forEach(s => s.classList.toggle('on', s.dataset.scene === k));
    btns.forEach((b, i) => { b.classList.toggle('on', i === idx); b.classList.toggle('done', i < idx); b.setAttribute('aria-selected', i === idx); });
    stage.style.setProperty('--glow', `color-mix(in srgb, var(--${SC_META[k][2]}) 16%, transparent)`);
    if (RM) scenes[k].draw(1e3);
  }
  let so = null;
  function observe() {
    if (so) so.disconnect();
    so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) activate(e.target.dataset.scene); }), { rootMargin: narrow.matches ? '-74% 0px -22% 0px' : '-48% 0px -48% 0px' });
    steps.forEach(s => so.observe(s));
  }
  observe(); narrow.addEventListener('change', observe);
  new IntersectionObserver(e => { stageVis = e[0].isIntersecting; }).observe(stage);
  activate('learn');
  function loop(now) { if (active && stageVis) scenes[active].draw((now - t0) / 1000); requestAnimationFrame(loop); }
  if (!RM) requestAnimationFrame(loop); else addEventListener('resize', () => scenes[active].draw(1e3));
  /* play all */
  const pb = $('#playall'); let timer = null;
  function stopPlay() { if (timer) { clearTimeout(timer); timer = null; pb.textContent = '▶ Play all six steps'; } }
  function go(i) { if (i >= steps.length) return stopPlay(); gotoStep(i); timer = setTimeout(() => go(i + 1), i === 4 ? 9000 : 6500); }
  pb.addEventListener('click', () => { if (timer) return stopPlay(); pb.textContent = '■ Stop'; go(0); });
  ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, stopPlay, { passive: true }));
  window.__wsp = Object.assign(window.__wsp || {}, { activate, scenes, gotoStep });
})();

/* ================= STRENGTH LAB ================= */
(() => {
  const range = $('#s-range'), vOf = s => Math.round((Math.log10(s) + 1) / 2 * 1000);
  /* log scale 0.1..10; within one slider step of a computed strength, use that strength exactly */
  const sOf = v => { const s = Math.pow(10, -1 + 2 * v / 1000), n = M.s_list.find(x => Math.abs(vOf(x) - v) <= 4); return n || s; };
  const fmtS = s => s >= 9.95 ? '10' : s >= 1 ? s.toFixed(s % 1 < .05 || s % 1 > .95 ? 0 : 1) : s.toFixed(2).replace(/0$/, '');
  const key = s => String(s);
  const measured = [ // only measured held-out points
    { s: 0, label: 'LoRA (no edit)', kind: 'lora', p: PT.lora },
    ...R.path.map(p => ({ s: p.s, label: `ALTER-R, s = ${p.s}`, kind: 'path', p })),
    ...R.points.filter(p => p.group === 'agent').map(p => ({ s: p.s, label: `agent session, s = ${p.s}`, kind: 'agent', p })),
  ].sort((a, b) => a.s - b.s);
  const mS = [...new Set(measured.filter(m => m.s > 0).map(m => m.s))];
  const ticks = $('#s-ticks');
  for (const s of M.s_list) {
    const isM = R.path.some(p => p.s === s), isA = measured.some(m => m.kind === 'agent' && m.s === s);
    const b = el('button', (isA ? 'star' : isM ? 'm' : '') + (s === 0.2 || s === 2 ? ' hide-s' : ''), (isA ? '★ ' : '') + s); b.type = 'button';
    b.style.left = vOf(s) / 10 + '%'; b.title = isA ? 'submitted by an agent session' : isM ? 'measured (ALTER-R)' : 'computed for this layer';
    b.setAttribute('aria-label', 'set s to ' + s); b.addEventListener('click', () => { range.value = vOf(s); update(); }); ticks.appendChild(b);
  }
  setText($('#lab-slist'), 's = ' + M.s_list.join(', '));
  const tb = $('#lab-table tbody');
  const rowsEl = measured.map(m => { const tr = el('tr', '', `<td>${m.kind === 'agent' ? '<span class="st">★</span> ' : ''}${m.label}</td><td>${f1(m.p.new)}</td><td>${f1(m.p.old)}</td>`); tb.appendChild(tr); return tr; });
  const gc = $('#lab-gain'), ac = $('#lab-a'), pc = $('#lab-plane');
  function plane(s, nearS) {
    const { ctx, w, h } = fit(pc); ctx.clearRect(0, 0, w, h);
    const L = 38, B = 30, T = 10, Rr = 12, X = v => L + (v - 10) / 75 * (w - L - Rr), Y = v => T + (1 - (v - 10) / 92) * (h - T - B);
    ctx.font = MONO; ctx.fillStyle = rgb(C.mute); ctx.strokeStyle = rgb(C.line, .7); ctx.lineWidth = 1;
    for (const v of [20, 40, 60, 80]) { ctx.beginPath(); ctx.moveTo(X(v) + .5, T); ctx.lineTo(X(v) + .5, h - B); ctx.stroke(); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(v, X(v), h - B + 5); }
    for (const v of [20, 40, 60, 80, 100]) { ctx.beginPath(); ctx.moveTo(L, Y(v) + .5); ctx.lineTo(w - Rr, Y(v) + .5); ctx.stroke(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(v, L - 6, Y(v)); }
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText('new-task success (%) →', w - Rr, h - 2);
    ctx.save(); ctx.translate(11, T); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText('old-task success (%) →', 0, 0); ctx.restore();
    const path = [PT.lora, ...R.path];
    ctx.strokeStyle = rgb(C.green, .8); ctx.lineWidth = 2; ctx.beginPath(); path.forEach((p, i) => i ? ctx.lineTo(X(p.new), Y(p.old)) : ctx.moveTo(X(p.new), Y(p.old))); ctx.stroke();
    ctx.fillStyle = rgb(C.mute); ctx.fillRect(X(PT.base.new) - 4, Y(PT.base.old) - 4, 8, 8); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('π0.5', X(PT.base.new) + 9, Y(PT.base.old));
    for (const m of measured) {
      const x = X(m.p.new), y = Y(m.p.old), near = m.s === nearS, col = m.kind === 'lora' ? C.terra : m.kind === 'agent' ? C.purple : C.green;
      if (near) { ctx.strokeStyle = rgb(C.ink); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.stroke(); }
      ctx.fillStyle = rgb(col);
      if (m.kind === 'agent') star(ctx, x, y, near ? 9 : 7); else { ctx.beginPath(); ctx.arc(x, y, m.kind === 'lora' ? 6 : 4.5, 0, 7); ctx.fill(); }
      if (m.kind !== 'agent' || near) { ctx.fillStyle = rgb(near ? C.ink : C.mute); ctx.textAlign = m.kind === 'lora' ? 'right' : 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(m.kind === 'lora' ? 'LoRA' : 's=' + m.s, x + (m.kind === 'lora' ? -10 : 13), y + (m.kind === 'path' ? 12 : 0)); }
    }
  }
  function update() {
    const s = sOf(+range.value), ls = Math.log10(s);
    setText($('#s-val'), s < 1 ? s.toFixed(2) : s < 9.95 ? s.toFixed(1) : '10');
    range.setAttribute('aria-valuetext', 's = ' + fmtS(s));
    const [k, q] = gainCounts(s); setText($('#ro-keep'), String(k)); setText($('#ro-sq'), String(q));
    drawGain(gc, s, 1, { strip: true });
    const sc = M.s_list.reduce((a, b) => Math.abs(Math.log10(b) - ls) < Math.abs(Math.log10(a) - ls) ? b : a);
    drawFactor(ac, () => [AP[key(sc)], C.green]);
    setText($('#lab-as'), 'computed at s = ' + sc); setText($('#ro-en'), (M.en[key(sc)] * 100).toFixed(1) + '%'); setText($('#ro-eg'), (M.eg[key(sc)] * 100).toFixed(1) + '%');
    const nearS = mS.reduce((a, b) => Math.abs(Math.log10(b) - ls) < Math.abs(Math.log10(a) - ls) ? b : a), exact = Math.abs(Math.log10(nearS) - ls) < .035;
    const lo = Math.max(...mS.filter(x => x <= s * 1.0001), -1), hi = Math.min(...mS.filter(x => x >= s / 1.0001), 99);
    measured.forEach((m, i) => { rowsEl[i].classList.toggle('near', exact && m.s === nearS); rowsEl[i].classList.toggle('adj', !exact && (m.s === lo || m.s === hi)); });
    const desc = m => `${m.label}: <b>${f1(m.p.new)}%</b> new, <b>${f1(m.p.old)}%</b> old`;
    $('#lab-measured').innerHTML = exact ? 'Measured here — ' + measured.filter(m => m.s === nearS).map(desc).join(' · ')
      : `No held-out measurement at s = ${fmtS(s)}. Nearest measured strengths: ${[lo, hi].filter(x => x > 0 && x < 99).map(x => 's = ' + x).join(' and ')} (highlighted below).`;
    plane(s, exact ? nearS : null);
    $('#s-desc').innerHTML = s < .25 ? 'Light touch: almost every direction keeps its gain, and so does most of the forgetting.' : s < .8 ? 'The region the best session chose: old-task directions are squeezed while the new skill survives.' : s < 2.5 ? 'More protection: old tasks recover further and the new task starts to pay.' : 'Conservative: old tasks are nearly intact, and much of the new skill is given up.';
  }
  range.addEventListener('input', update); addEventListener('resize', update);
  range.value = vOf(0.5);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { update(); o.disconnect(); } }).observe(gc);
  window.__wsp = Object.assign(window.__wsp || {}, { setS: s => { range.value = vOf(s); update(); } });
})();
function star(ctx, x, y, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; ctx.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } ctx.closePath(); ctx.fill(); }

/* ================= AGENT SESSION REPLAY ================= */
(() => {
  const tabs = $('#sess-tabs'), log = $('#sess-log'), scrub = $('#sess-scrub'), bud = $('#sess-bud'), meta = $('#sess-meta'), playB = $('#sess-play');
  let cur = 1, shown = 0, timer = null, sb = [];
  const tabEls = D.sessions.map((s, i) => { const b = el('button', '', `<b><span class="math">s</span> = ${s.s}</b><span>held-out: ${f1(s.heldout.new)} new · ${f1(s.heldout.old)} old</span>`); b.type = 'button'; b.setAttribute('role', 'tab'); b.addEventListener('click', () => select(i)); tabs.appendChild(b); return b; });
  const budKeys = [['rollout_episodes', 'practice episodes', 'rollout_episodes'], ['probes', 'probes', 'probes'], ['kernel_runs', 'kernel runs', 'kernel_runs'], ['turns', 'tool calls', 'turns']];
  const budEls = budKeys.map(([k, lab]) => { const d = el('div', '', `<span>${lab}</span><b></b><i><u></u></i>`); bud.appendChild(d); return d; });
  const msgHtml = t => esc(t).replace(/\\\(|\\\)/g, '').replace(/R_\{\\text\{guard\}\}/g, 'R_guard').replace(/`([^`]+)`/g, '<code>$1</code>');
  const tierName = { n: 'new task', a: 'old task a', k: 'anchors' };
  function dotsHtml(r) {
    let h = '<div class="dots">';
    for (const g of ['n', 'a', 'k']) { const ge = r.eps.filter(e => e[0] === g); if (!ge.length) continue; h += '<span class="grp">' + ge.map(e => `<i class="p ${e[1] ? 'ok' : 'no'}"></i>`).join('') + `<em><b>${ge.filter(e => e[1]).length}</b>/${ge.length} ${tierName[g]}</em></span>`; }
    return h + '</div>';
  }
  function render(st, sess) {
    if (st.type === 'msg') return el('div', 'ev msg', `<img src="assets/img/astra.png" alt="agent"><div><div class="stepno">STEP ${st.i} · AGENT</div><div class="bub">${msgHtml(st.text)}</div></div>`);
    const e = el('div', 'ev tool');
    let th = `<span class="tn">${st.tool}</span>`;
    if (st.edit) th += `<span>edit: <b style="color:var(--ink)">${esc(st.edit)}</b></span>`;
    if (st.written.length) th += `<span>wrote: <b style="color:var(--green)">${st.written.map(esc).join(', ')}</b></span>`;
    if (st.status !== 'completed') th += `<span class="err">in flight when the conversation was interrupted; a fresh conversation picked up</span>`;
    th += `<span class="r">step ${st.i}${st.dur ? ' · ' + (+st.dur).toFixed(1) + ' s' : ''}</span>`;
    let tb = '';
    if (st.tool === 'submit') { tb += `<pre>${py(st.code)}</pre><div class="kv"><span class="chip">${st.accepted ? '<b class="ok">accepted ✓</b>' : 'rejected'}</span><span class="chip">sha256 ${st.sha}…</span><span class="chip">rebuilt ${st.rebuilt}… <b class="ok">${st.sha === st.rebuilt ? 'bit-identical' : ''}</b></span></div>`; }
    else if (st.code) tb += `<pre>${py(st.code)}</pre>`;
    if (st.stdout && st.stdout.trim()) tb += `<pre class="out">${esc(st.stdout.trim())}${st.stdout.length >= 700 ? ' …' : ''}</pre>`;
    if (st.probe) tb += `<div class="kv"><span class="chip">loss change on guard frames: <b>${st.probe.dL_guard.toFixed(3)}</b> (LoRA: ${st.probe.dL_guard_S.toFixed(3)})</span><span class="chip">new-task loss gain: <b>${st.probe.gain.toFixed(3)}</b> (LoRA: ${st.probe.gain_S.toFixed(3)})</span></div>`;
    if (st.error) tb += `<div class="err mono" style="font-size:12px">${esc(st.error)}</div>`;
    if (st.rollout) { const c = st.rollout.counts; tb += dotsHtml(st.rollout) + '<div class="kv">' + Object.entries(c).map(([k, v]) => `<span class="chip">${k === 'new' ? 'new task' : k === 'a' ? 'old task a' : 'anchors'}: <b>${v.edit}/${v.n}</b> · LoRA ${v.S} · π0.5 ${v.v044}</span>`).join('') + '</div>'; }
    if (st.note) tb += `<pre class="out" style="max-height:150px">${esc(st.note)}</pre>`;
    e.innerHTML = `<div class="th">${th}</div>` + (tb ? `<div class="tb">${tb}</div>` : '');
    return e;
  }
  function setBudget(sess) {
    let b = { rollout_episodes: 0, probes: 0, kernel_runs: 0, turns: 0 };
    for (let i = 0; i < shown; i++) { const x = sess.steps[i].budget; for (const k in b) if (x[k] != null) b[k] = Math.max(b[k], x[k]); }
    budKeys.forEach(([k], i) => { const lim = sess.limits[k]; $('b', budEls[i]).textContent = `${b[k]} / ${lim}`; $('u', budEls[i]).style.width = clamp(b[k] / lim) * 100 + '%'; });
  }
  function showTo(n, sess = D.sessions[cur]) {
    n = clamp(n, 0, sess.steps.length);
    if (n < shown) { log.innerHTML = ''; shown = 0; }
    while (shown < n) { log.appendChild(render(sess.steps[shown], sess)); shown++; }
    if (shown === sess.steps.length && !$('.final', log)) {
      const h = sess.heldout; log.appendChild(el('div', 'ev tool final', `<div class="th"><span class="tn" style="color:var(--green)">held-out evaluation</span><span>run after the session; never visible to the agent</span></div><div class="tb"><div class="kv"><span class="chip">new task <b class="ok">${f1(h.new)}%</b></span><span class="chip">old tasks <b class="ok">${f1(h.old)}%</b></span><span class="chip">a ${h.a.toFixed(0)} · b1 ${h.b1.toFixed(0)} · b2 ${h.b2.toFixed(0)} · c ${h.c.toFixed(0)} · d ${h.d.toFixed(0)}</span></div></div>`));
    }
    sb.forEach((b, i) => { b.classList.toggle('done', i < shown); b.classList.toggle('cur', i === shown - 1); });
    setBudget(sess);
    log.scrollTo({ top: log.scrollHeight, behavior: RM ? 'auto' : 'smooth' });
  }
  function stop() { if (timer) { clearTimeout(timer); timer = null; } playB.textContent = '▶ Play'; }
  function tick() {
    const sess = D.sessions[cur]; if (shown >= sess.steps.length) return stop();
    showTo(shown + 1); const st = sess.steps[shown - 1];
    timer = setTimeout(tick, st.type === 'msg' ? 1700 + st.text.length * 9 : st.rollout ? 2000 : 1300);
  }
  function play() { if (timer) return stop(); if (shown >= D.sessions[cur].steps.length) showTo(0); playB.textContent = '❚❚ Pause'; tick(); }
  function select(i) {
    stop(); cur = i; shown = 0; log.innerHTML = ''; const s = D.sessions[i];
    tabEls.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
    scrub.innerHTML = ''; sb = s.steps.map((st, j) => { const b = el('button', st.type === 'msg' ? 'msg' : ''); b.type = 'button'; b.title = `step ${st.i}: ${st.type === 'msg' ? 'agent message' : st.tool}`; b.setAttribute('aria-label', b.title); b.addEventListener('click', () => { stop(); showTo(j + 1); }); scrub.appendChild(b); return b; });
    const t = s.by_tool;
    meta.innerHTML = `<b>${s.tool_calls}</b> tool calls · <b>${(s.wall_hours * 60).toFixed(0)} min</b> wall time<br>kernel ${t.kernel_exec} · probe ${t.probe} · rollout ${t.rollout} · submit ${t.submit}<br>objective: <b>${esc(s.objective)}</b>`;
    showTo(RM ? s.steps.length : 0);
  }
  playB.addEventListener('click', play);
  $('#sess-step').addEventListener('click', () => { stop(); showTo(shown + 1); });
  $('#sess-all').addEventListener('click', () => { stop(); showTo(1e3); });
  $('#sess-reset').addEventListener('click', () => { stop(); showTo(0); });
  select(1);
  if (!RM) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (!shown) play(); } }, { threshold: .35 }).observe(log);
  window.__wsp = Object.assign(window.__wsp || {}, { sessSelect: select, sessShow: showTo });
})();

/* ================= RESULTS PLANE ================= */
(() => {
  const cv = $('#plane-cv'), tip = $('#tip');
  const G = { base: ['π0.5 (no update)', C.mute], lora: ['LoRA', C.terra], train: ['training-time continual learning', C.ink], scale: ['data-free scaling', C.mute], program: ['fixed weight programs', C.green], agent: ['ALTER sessions', C.purple] };
  const off = new Set(); let hover = null, prog = RM ? 1 : 0, geo = null;
  for (const [k, [lab, col]] of Object.entries(G)) { const b = el('button', '', `<i></i>${lab}`); b.type = 'button'; b.style.setProperty('--c', rgb(col)); b.setAttribute('aria-pressed', 'true');
    b.addEventListener('click', () => { off.has(k) ? off.delete(k) : off.add(k); b.classList.toggle('off', off.has(k)); b.setAttribute('aria-pressed', !off.has(k)); draw(); }); $('#filters').appendChild(b); }
  const short = { base: 'π0.5', lora: 'LoRA', ewc: 'EWC', olora: 'O-LoRA', inflora: 'InfLoRA', kl: 'KL', replay: 'replay', klrep: 'KL+replay+0.8B', sc50: '×0.5', sc75: '×0.75', altr: 'ALTER-R (s=0.3)', altn: 'ALTER-N', s2: 'agent, s=0.5' };
  const lpos = { lora: [12, 6, 'left'], ewc: [0, -14, 'center'], olora: [-10, 12, 'right'], inflora: [11, 0, 'left'], kl: [11, 0, 'left'], replay: [10, -10, 'left'], klrep: [4, 15, 'center'], base: [11, 0, 'left'], sc50: [0, 14, 'center'], sc75: [0, 14, 'center'], altr: [-12, 9, 'right'], altn: [12, 3, 'left'], s2: [0, -18, 'center'] };
  function draw() {
    const { ctx, w, h } = fit(cv); ctx.clearRect(0, 0, w, h);
    const L = 46, B = 40, T = 14, Rr = 16, X = v => L + (v - 12) / 80 * (w - L - Rr), Y = v => T + (1 - (v - 10) / 96) * (h - T - B);
    geo = { X, Y };
    ctx.fillStyle = rgb(C.green, .07); ctx.fillRect(X(62), Y(106), X(92) - X(62), Y(84) - Y(106));
    ctx.font = MONO.replace('11px', '12px');
    ctx.fillStyle = rgb(C.green, .9); ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('KEEP BOTH', X(92) - 8, Y(106) + 8);
    ctx.strokeStyle = rgb(C.line, .7); ctx.lineWidth = 1; ctx.fillStyle = rgb(C.mute);
    for (const v of [20, 40, 60, 80]) { ctx.beginPath(); ctx.moveTo(X(v) + .5, T); ctx.lineTo(X(v) + .5, h - B); ctx.stroke(); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(v, X(v), h - B + 7); }
    for (const v of [20, 40, 60, 80, 100]) { ctx.beginPath(); ctx.moveTo(L, Y(v) + .5); ctx.lineTo(w - Rr, Y(v) + .5); ctx.stroke(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(v, L - 8, Y(v)); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText('New-task success (%)', L + (w - L - Rr) / 2, h - 3);
    ctx.save(); ctx.translate(12, T + (h - T - B) / 2); ctx.rotate(-Math.PI / 2); ctx.textBaseline = 'middle'; ctx.fillText('Old-task success (%)', 0, 0); ctx.restore();
    const e = ease(prog);
    if (!off.has('program')) { const path = [PT.lora, ...R.path]; ctx.strokeStyle = rgb(C.green, .75); ctx.lineWidth = 2; ctx.setLineDash([1, 0]); ctx.beginPath();
      const n = (path.length - 1) * e; for (let i = 0; i <= Math.floor(n); i++) { const p = path[i]; i ? ctx.lineTo(X(p.new), Y(p.old)) : ctx.moveTo(X(p.new), Y(p.old)); }
      if (n < path.length - 1) { const i = Math.floor(n), f = n - i; ctx.lineTo(X(lerp(path[i].new, path[i + 1].new, f)), Y(lerp(path[i].old, path[i + 1].old, f))); } ctx.stroke();
      if (e >= 1) R.path.forEach(p => { ctx.fillStyle = rgb(C.green); ctx.beginPath(); ctx.arc(X(p.new), Y(p.old), 3.5, 0, 7); ctx.fill(); if (p.s === 0.3) return; ctx.fillStyle = rgb(C.green, .9); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('s=' + p.s, X(p.new), Y(p.old) - 13); }); }
    if (!off.has('scale')) { ctx.strokeStyle = rgb(C.mute, .6); ctx.setLineDash([2, 4]); ctx.beginPath(); [PT.sc50, PT.sc75, PT.lora].forEach((p, i) => i ? ctx.lineTo(X(p.new), Y(p.old)) : ctx.moveTo(X(p.new), Y(p.old))); ctx.stroke(); ctx.setLineDash([]); }
    if (!off.has('lora') && !off.has('agent') && e >= 1) { const x = X(84.5); ctx.strokeStyle = rgb(C.green); ctx.fillStyle = rgb(C.green); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, Y(PT.lora.old + 4)); ctx.lineTo(x, Y(PT.s2.old - 7)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 6, Y(PT.s2.old - 7) + 9); ctx.lineTo(x, Y(PT.s2.old - 7)); ctx.lineTo(x + 6, Y(PT.s2.old - 7) + 9); ctx.fill();
      ctx.font = MONO.replace('500 11px', '700 13px'); ctx.textBaseline = 'middle'; const gain = `+${(PT.s2.old - PT.lora.old).toFixed(0)} pts`, ym = Y((PT.lora.old + PT.s2.old) / 2);
      if (X(92) - x < 84) { ctx.save(); ctx.translate(x + 13, ym); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText(gain + ' old tasks', 0, 0); ctx.restore(); }   /* narrow plot: write along the arrow */
      else { ctx.textAlign = 'left'; ctx.fillText(gain, x + 9, ym - 8); ctx.font = MONO; ctx.fillText('old tasks', x + 9, ym + 8); } }
    R.points.forEach((p, i) => {
      if (off.has(p.group)) return;
      const k = ease(clamp(prog * 1.6 - i * .04)); if (k <= 0) return;
      const x = X(p.new), y = Y(p.old) - (1 - k) * 24, col = G[p.group][1], hv = hover === p; ctx.globalAlpha = k;
      if (hv) { ctx.strokeStyle = rgb(C.ink); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.stroke(); }
      ctx.fillStyle = rgb(col); ctx.strokeStyle = rgb(col); ctx.lineWidth = 2;
      if (p.group === 'agent') star(ctx, x, y, p.key === 's2' ? 12 : 8);
      else if (p.group === 'train') { ctx.fillStyle = rgb(C.bg); ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.fill(); ctx.stroke(); }
      else if (p.group === 'scale') { ctx.beginPath(); ctx.moveTo(x - 4.5, y - 4.5); ctx.lineTo(x + 4.5, y + 4.5); ctx.moveTo(x + 4.5, y - 4.5); ctx.lineTo(x - 4.5, y + 4.5); ctx.stroke(); }
      else if (p.group === 'program') { ctx.fillStyle = rgb(C.bg); ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 7); ctx.lineTo(x - 7, y); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      else if (p.group === 'base') ctx.fillRect(x - 5.5, y - 5.5, 11, 11);
      else { ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill(); }
      const lp = lpos[p.key]; if (lp && short[p.key] && w > 420) { ctx.font = p.key === 's2' || p.key === 'lora' ? MONO.replace('500 11px', '700 12px') : MONO; ctx.fillStyle = rgb(p.key === 's2' ? C.green : p.key === 'lora' ? C.terra : C.ink, .9); ctx.textAlign = lp[2]; ctx.textBaseline = 'middle'; ctx.fillText(short[p.key], x + lp[0], y + lp[1]); }
      ctx.globalAlpha = 1;
    });
    if (!off.has('agent') && e >= 1 && w > 420) { ctx.font = MONO; ctx.fillStyle = rgb(C.purple); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('other sessions (s = 3–4)', X(49), Y(89.5) + 14); }
  }
  function pick(ev) {
    if (!geo) return; const r = cv.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top; let best = null, bd = 22;
    for (const p of R.points) { if (off.has(p.group)) continue; const d = Math.hypot(geo.X(p.new) - mx, geo.Y(p.old) - my); if (d < bd) { bd = d; best = p; } }
    if (best !== hover) { hover = best; draw(); }
    if (best) { tip.innerHTML = `<b>${best.label}</b>new ${f1(best.new)}% · old ${f1(best.old)}%<br>a ${best.a.toFixed(0)} · b1 ${best.b1.toFixed(0)} · b2 ${best.b2.toFixed(0)} · c ${best.c.toFixed(0)} · d ${best.d.toFixed(0)}`;
      const px = clamp(geo.X(best.new) + 16, 100, r.width - 70); tip.style.left = px + 'px'; tip.style.top = geo.Y(best.old) + 16 + 'px'; tip.classList.add('show'); } else tip.classList.remove('show');
  }
  cv.addEventListener('pointermove', pick); cv.addEventListener('pointerdown', pick); cv.addEventListener('pointerleave', () => { hover = null; tip.classList.remove('show'); draw(); });
  addEventListener('resize', draw);
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); if (RM) return draw();
    const t0 = performance.now(); (function f(now) { prog = clamp((now - t0) / 1600); draw(); if (prog < 1) requestAnimationFrame(f); })(t0); }, { threshold: .3 }).observe(cv);
  draw();
  window.__wsp = Object.assign(window.__wsp || {}, { planeDone: () => { prog = 1; draw(); } });
})();

/* ================= ROLLOUTS ================= */
(() => {
  const vl = $('#v-lora'), ve = $('#v-edit'), box = $('#epis'); let cur = 0, rate = 2, inView = false;
  const names = { a: 'Old task a', b1: 'Old task b1 · hidden', c: 'Old task c · hidden', new: 'New task' };
  let nNew = 0;
  const btns = D.episodes.map((ep, i) => { const lab = ep.tier === 'new' ? `New task · layout ${++nNew}` : names[ep.tier];
    const b = el('button', '', `<b>${lab}</b>`); b.type = 'button'; b.setAttribute('role', 'tab'); b.addEventListener('click', () => { load(i); playBoth(); }); box.appendChild(b); return b; });
  const arms = [[vl, 'lora', $('#o-lora'), $('#sc-lora')], [ve, 'edit', $('#o-edit'), $('#sc-edit2')]];
  function outcome(ep, k, o) { const r = ep[k]; o.className = 'out show ' + (r.success ? 'ok' : 'no'); o.textContent = r.success ? `✓ success at step ${r.steps}` : `✗ no success within ${r.steps} steps`; }
  function load(i) {
    cur = i; const ep = D.episodes[i];
    btns.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
    setText($('#roll-instr'), `“${ep.instruction}”`);
    arms.forEach(([v, k, o, s]) => { v.src = `assets/clips/${k}.${ep.stem}.mp4`; v.load(); o.className = 'out'; setText(s, 'step 0'); if (RM) outcome(ep, k, o); });
  }
  function playBoth() { arms.forEach(([v, k, o]) => { o.className = 'out'; v.currentTime = 0; v.playbackRate = rate; const p = v.play(); if (p) p.catch(() => {}); }); }
  arms.forEach(([v, k, o, s]) => {
    v.addEventListener('timeupdate', () => setText(s, 'step ' + Math.min(D.episodes[cur][k].steps, Math.round(v.currentTime * 20))));
    v.addEventListener('ended', () => { setText(s, 'step ' + D.episodes[cur][k].steps); outcome(D.episodes[cur], k, o); });
    v.addEventListener('loadedmetadata', () => { v.playbackRate = rate; });
  });
  $('#roll-play').addEventListener('click', playBoth);
  $('#roll-speed').addEventListener('click', e => { rate = rate === 2 ? 1 : 2; e.target.textContent = rate === 2 ? '2× speed' : '1× speed'; arms.forEach(([v]) => v.playbackRate = rate); });
  load(0);
  new IntersectionObserver(e => { const on = e[0].isIntersecting; if (on && !inView && !RM) playBoth(); if (!on) arms.forEach(([v]) => v.pause()); inView = on; }, { threshold: .4 }).observe($('.vs'));
})();

/* ---------- copy bibtex ---------- */
$('#copy').addEventListener('click', e => { const t = $('#bibtex').textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { e.target.textContent = 'Copied'; setTimeout(() => e.target.textContent = 'Copy', 1500); }).catch(() => { const r = document.createRange(); r.selectNodeContents($('#bibtex')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }); });
})();
