/* DriveSurgeon project page. Plain JS, no libraries. Data: data/{wsp,edit,forward,session,media}.json */
(function () {
  "use strict";
  var V = "26", C = { bg: "#081020", line: "#1E2A44", text: "#E8EDF7", mute: "#93A1BB", dim: "#5E6C88", blue: "#5B8DEF", teal: "#19C7A5", red: "#FF5D5D", amber: "#F2B24C", grey: "#A3A9B2" };
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function get(name) { var d = window.DS_DATA; return d && d[name] ? Promise.resolve(d[name]) : fetch("data/" + name + ".json?v=" + V).then(function (r) { return r.json(); }); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function hidpi(cv) { var r = window.devicePixelRatio || 1, w = cv.width, h = cv.height; if (!cv._w) { cv._w = w; cv._h = h; cv.width = w * r; cv.height = h * r; } var g = cv.getContext("2d"); g.setTransform(r, 0, 0, r, 0, 0); return g; }
  function onView(node, fn, opt) { if (!("IntersectionObserver" in window)) { fn(true, null); return; } var io = new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting, e); }); }, opt || { threshold: 0.25 }); io.observe(node); }
  function syncPair(a, b) {
    function play() { b.currentTime = Math.min(a.currentTime, b.duration || 1e9); a.play().catch(function () {}); b.play().catch(function () {}); }
    function pause() { a.pause(); b.pause(); }
    function restart() { a.currentTime = 0; b.currentTime = 0; play(); }
    return { play: play, pause: pause, restart: restart, playing: function () { return !a.paused || !b.paused; } };
  }

  /* ---------- reveal + counters ---------- */
  document.querySelectorAll("section h2, .lead, .card, .bignum, .stepper, .traceBox, .replay, .flow").forEach(function (n) {
    n.classList.add("reveal"); onView(n, function (v) { if (v) n.classList.add("in"); }, { threshold: 0 });
  });
  setTimeout(function () { document.querySelectorAll(".reveal").forEach(function (n) { var r = n.getBoundingClientRect(); if (r.top < window.innerHeight) n.classList.add("in"); }); }, 1500);
  window.addEventListener("scroll", function () { document.querySelectorAll(".reveal:not(.in)").forEach(function (n) { if (n.getBoundingClientRect().top < window.innerHeight) n.classList.add("in"); }); }, { passive: true });
  document.querySelectorAll(".count").forEach(function (n) {
    var to = +n.dataset.to, dec = +(n.dataset.dec || 0), done = false;
    onView(n, function (v) {
      if (!v || done) return; done = true; if (REDUCED) return;
      var t0 = performance.now();
      (function tick(now) { var t = Math.min(1, (now - t0) / 1300); n.textContent = (to * ease(t)).toFixed(dec); if (t < 1) requestAnimationFrame(tick); })(t0);
    });
  });

  /* ---------- hero: background network + centre glyph + synced clips ---------- */
  (function heroNet() {
    var cv = $("heroNet"); if (!cv) return; var g = cv.getContext("2d"), W, H, nodes = [], pulses = [], vis = true;
    function size() { var r = window.devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); build(); }
    function build() { nodes = []; var L = Math.max(5, Math.round(W / 190)); for (var l = 0; l < L; l++) { var n = 5 + (l * 3) % 4; for (var i = 0; i < n; i++) nodes.push({ l: l, x: (l + 0.5) / L * W, y: (i + 0.5 + ((l % 2) ? 0.3 : 0)) / (n + 0.3) * H * 0.62 + 30 }); } }
    function draw(ts) {
      if (vis) {
        g.clearRect(0, 0, W, H); g.lineWidth = 1;
        for (var i = 0; i < nodes.length; i++) for (var j = 0; j < nodes.length; j++) if (nodes[j].l === nodes[i].l + 1 && (i * 7 + j * 3) % 3 === 0) {
          g.strokeStyle = "rgba(91,141,239,0.10)"; g.beginPath(); g.moveTo(nodes[i].x, nodes[i].y); g.lineTo(nodes[j].x, nodes[j].y); g.stroke();
        }
        if (!REDUCED && Math.random() < 0.09) { var a = nodes[Math.floor(Math.random() * nodes.length)], bs = nodes.filter(function (n) { return n.l === a.l + 1; }); if (bs.length) pulses.push({ a: a, b: bs[Math.floor(Math.random() * bs.length)], t: 0 }); }
        pulses = pulses.filter(function (p) { p.t += 0.018; var x = lerp(p.a.x, p.b.x, p.t), y = lerp(p.a.y, p.b.y, p.t); g.fillStyle = "rgba(25,199,165," + (0.8 * (1 - p.t)) + ")"; g.beginPath(); g.arc(x, y, 2.2, 0, 6.3); g.fill(); return p.t < 1; });
        nodes.forEach(function (n) { g.fillStyle = "rgba(147,161,187,0.35)"; g.beginPath(); g.arc(n.x, n.y, 2.4, 0, 6.3); g.fill(); });
      }
      requestAnimationFrame(draw);
    }
    window.addEventListener("resize", size); size(); onView(cv, function (v) { vis = v; }, { threshold: 0 }); requestAnimationFrame(draw);
  })();
  (function heroMini() {
    var s = $("heroMini"); if (!s) return; var h = "", ins = [20, 50, 80, 110, 140, 170], hid = [40, 80, 120, 160];
    ins.forEach(function (y) { hid.forEach(function (hy, k) { var hot = k === 1; h += '<line x1="12" y1="' + y + '" x2="60" y2="' + hy + '" stroke="' + (hot ? C.teal : "#2A3A5E") + '" stroke-width="' + (hot ? 1.6 : 0.8) + '"' + (hot ? ' class="hot"' : "") + "/>"; }); });
    hid.forEach(function (hy, k) { [60, 100, 140].forEach(function (oy, m) { var hot = k === 1 && m === 0; if (k === 1 && m > 0) return; h += '<line x1="60" y1="' + hy + '" x2="108" y2="' + oy + '" stroke="' + (hot ? C.teal : "#2A3A5E") + '" stroke-width="' + (hot ? 2.2 : 0.8) + '"/>'; }); });
    ins.forEach(function (y) { h += '<circle cx="12" cy="' + y + '" r="4" fill="#3C5488"/>'; });
    hid.forEach(function (y, k) { h += '<circle cx="60" cy="' + y + '" r="' + (k === 1 ? 8 : 5) + '" fill="' + (k === 1 ? C.teal : "#3C5488") + '">' + (k === 1 && !REDUCED ? '<animate attributeName="r" values="7;10;7" dur="1.6s" repeatCount="indefinite"/>' : "") + "</circle>"; });
    [60, 100, 140].forEach(function (y, m) { h += '<circle cx="108" cy="' + y + '" r="5" fill="' + (m === 0 ? C.red : "#3C5488") + '"/>'; });
    h += '<text x="108" y="46" text-anchor="middle" font-size="10" fill="' + C.red + '" font-family="ui-monospace,Menlo,monospace">brake</text>';
    s.innerHTML = h;
  })();

  /* ---------- 1 READ: unit grid ---------- */
  function unitGrid(W) {
    var cv = $("unitGrid"), g = hidpi(cv), S = cv._w, n = 16, cell = S / n, fire = W.fire, mx = Math.max.apply(null, fire), prog = 0, hover = -1;
    $("rdFrames").textContent = W.n_frames.toLocaleString("en-US"); $("rdDead").textContent = W.dead;
    function draw() {
      g.clearRect(0, 0, S, S);
      for (var i = 0; i < 256; i++) {
        var x = (i % n) * cell, y = Math.floor(i / n) * cell, shown = i / 256 < prog * 1.6, dead = fire[i] <= 0, k = Math.pow(fire[i] / mx, 0.6);
        var phaseDead = prog > 0.62, phasePick = prog > 0.82;
        g.fillStyle = !shown ? "#0B1322" : dead ? (phaseDead ? C.amber : "#101A2E") : "rgb(" + Math.round(lerp(22, 91, k)) + "," + Math.round(lerp(35, 141, k)) + "," + Math.round(lerp(63, 239, k)) + ")";
        if (dead && phaseDead && i !== W.unit) g.globalAlpha = 0.55 + 0.45 * Math.sin(performance.now() / 260 + i);
        rr(g, x + 3, y + 3, cell - 6, cell - 6, 5); g.fill(); g.globalAlpha = 1;
        if (i === W.unit && phasePick) { g.strokeStyle = C.teal; g.lineWidth = 3; g.shadowColor = C.teal; g.shadowBlur = 18; rr(g, x + 1.5, y + 1.5, cell - 3, cell - 3, 6); g.stroke(); g.shadowBlur = 0; g.fillStyle = "#04241d"; g.font = "700 13px ui-monospace,Menlo,monospace"; g.textAlign = "center"; g.fillText("5", x + cell / 2, y + cell / 2 + 4.5); }
        if (i === hover) { g.strokeStyle = "#fff"; g.lineWidth = 1.5; rr(g, x + 2, y + 2, cell - 4, cell - 4, 5); g.stroke(); }
      }
    }
    cv.addEventListener("mousemove", function (e) { var r = cv.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / r.width * n) + n * Math.floor((e.clientY - r.top) / r.height * n); hover = i; if (i >= 0 && i < 256) $("rdOut").textContent = "unit " + i + ": active on " + fire[i].toFixed(1) + " % of frames" + (fire[i] <= 0 ? "  (never fires)" : ""); });
    cv.addEventListener("mouseleave", function () { hover = -1; });
    return { set: function (p) { prog = p; draw(); }, dur: 7000 };
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* ---------- 2 WRITE: weights morph ---------- */
  function writeViz(E) {
    var cw = $("wBars"), gw = hidpi(cw), co = $("outBars"), go = hidpi(co), ch = $("scoreHist"), gh = hidpi(ch), mix = 0, target = 1, manual = false;
    var wmax = Math.max.apply(null, E.w_after.map(Math.abs).concat(E.w_before.map(Math.abs)));
    function draw() {
      var W = cw._w, H = cw._h, mid = H / 2, bw = (W - 40) / 256; gw.clearRect(0, 0, W, H);
      gw.strokeStyle = C.line; gw.beginPath(); gw.moveTo(34, mid); gw.lineTo(W, mid); gw.stroke();
      gw.fillStyle = C.dim; gw.font = "11px ui-monospace,Menlo,monospace"; gw.textAlign = "right"; gw.fillText("+" + wmax.toFixed(2), 30, 14); gw.fillText("0", 30, mid + 4); gw.fillText("-" + wmax.toFixed(2), 30, H - 4);
      for (var i = 0; i < 256; i++) { var v = lerp(E.w_before[i], E.w_after[i], mix), h = v / wmax * (mid - 6); gw.fillStyle = v >= 0 ? (mix > 0.5 ? C.teal : "#6B7A99") : (mix > 0.5 ? C.blue : "#4A5876"); gw.fillRect(36 + i * bw, h >= 0 ? mid - h : mid, Math.max(1, bw - 0.6), Math.abs(h)); }
      gw.textAlign = "left"; gw.fillStyle = C.mute; gw.fillText("bias b = " + lerp(E.b_before, E.b_after, mix).toFixed(3), 40, H - 6);
      // outgoing weights
      var Wo = co._w, Ho = co._h; go.clearRect(0, 0, Wo, Ho); var ow = (Wo - 20) / 8, omax = 60;
      for (var k = 0; k < 8; k++) { var ov = lerp(E.out_before[k], E.out_after[k], mix), oh = Math.max(1.5, Math.abs(ov) / omax * (Ho - 52)); go.fillStyle = k === 0 ? C.red : "#33415F"; rr(go, 12 + k * ow, Ho - 30 - oh, ow - 8, oh, 3); go.fill();
        go.fillStyle = C.dim; go.font = "10.5px ui-monospace,Menlo,monospace"; go.textAlign = "center"; go.fillText(k === 0 ? "stop" : E.classes[k].toFixed(0), 12 + k * ow + (ow - 8) / 2, Ho - 14); if (k === 0) { go.fillStyle = C.text; go.fillText(ov.toFixed(ov > 1 ? 0 : 2), 12 + (ow - 8) / 2, Ho - 36 - oh); } }
      go.fillStyle = C.dim; go.textAlign = "right"; go.fillText("target speed (m/s)", Wo - 4, Ho - 1);
      // histogram
      var Wh = ch._w, Hh = ch._h, ed = E.hist.edges, nb = ed.length - 1, gr = E.hist.groups, x0 = ed[0], x1 = ed[nb]; gh.clearRect(0, 0, Wh, Hh);
      function X(v) { return 8 + (v - x0) / (x1 - x0) * (Wh - 16); }
      [["ordinary", C.grey, 0.5], ["scenario_other", C.amber, 0.55], ["cutin", C.blue, 0.9]].forEach(function (s) {
        var a = gr[s[0]].counts, m = Math.max.apply(null, a); gh.globalAlpha = s[2] * mix + 0.0; gh.fillStyle = s[1];
        for (var b = 0; b < nb; b++) { var hh = a[b] / m * (Hh - 50); gh.fillRect(X(ed[b]), Hh - 28 - hh, X(ed[b + 1]) - X(ed[b]) - 1, hh); }
      }); gh.globalAlpha = 1;
      gh.strokeStyle = C.red; gh.setLineDash([4, 3]); gh.beginPath(); gh.moveTo(X(E.thresh), 6); gh.lineTo(X(E.thresh), Hh - 28); gh.stroke(); gh.setLineDash([]);
      gh.fillStyle = C.red; gh.font = "10.5px ui-monospace,Menlo,monospace"; gh.textAlign = "left"; gh.fillText("threshold 0.6", X(E.thresh) + 5, 16);
      gh.fillStyle = C.dim; gh.textAlign = "center"; [-0.4, 0, 0.6, 1.2].forEach(function (v) { gh.fillText(v.toFixed(1), X(v), Hh - 14); });
      gh.textAlign = "left"; gh.fillStyle = C.grey; gh.fillText("ordinary", 10, Hh - 1); gh.fillStyle = C.amber; gh.fillText("scenario, other", 78, Hh - 1); gh.fillStyle = C.blue; gh.fillText("cut-in windows", 196, Hh - 1);
    }
    var btns = $("wrToggle").querySelectorAll("button");
    function mark() { btns.forEach(function (b) { b.classList.toggle("on", +b.dataset.m === target); }); }
    btns.forEach(function (b) { b.addEventListener("click", function () { manual = true; target = +b.dataset.m; mark(); var m0 = mix, t0 = performance.now(); (function tk(now) { var t = Math.min(1, (now - t0) / 700); mix = lerp(m0, target, ease(t)); draw(); if (t < 1) requestAnimationFrame(tk); })(t0); }); });
    return { set: function (p) { if (manual && p > 0.02) { draw(); return; } manual = false; mix = p < 0.18 ? 0 : ease(Math.min(1, (p - 0.18) / 0.45)); target = mix > 0.5 ? 1 : 0; mark(); draw(); }, dur: 8000 };
  }

  /* ---------- 3 VERIFY: ledger ---------- */
  function ledger(W) {
    var box = $("ledger"), rows = [];
    box.appendChild(el("div", "lrow head", "<span>Candidate</span><span>Brake decisions flipped</span><span>Check</span><span>Cut-in routes</span><span>Ordinary</span>"));
    function dots(v) { if (!v) return '<small style="color:#5E6C88">not run</small>'; var s = ""; for (var i = 0; i < v[1]; i++) s += '<i class="dot ' + (i < v[0] ? "ok" : "ko") + '"></i>'; return s + "<small>" + v[0] + "/" + v[1] + "</small>"; }
    W.cands.forEach(function (c) {
      var ordTxt = c.ord ? '<small style="font:12px ui-monospace,Menlo,monospace;color:' + C.mute + '">' + c.ord[0] + "/" + c.ord[1] + "</small>" : '<small style="color:#5E6C88">not run</small>';
      var r = el("div", "lrow" + (c.submitted ? " sub" : ""), '<span class="nm">' + esc(c.name) + (c.submitted ? ' <span class="teal">&#10003; submitted</span>' : "") + '</span><span class="flip"><i style="background:' + (c.flip > 2 ? C.red : C.blue) + '"></i><u style="left:' + (2 / 2.6 * 100) + '%"></u><em>' + c.flip.toFixed(2) + ' %</em></span><span class="badge ' + (c.regress ? "pass" : "fail") + '">' + (c.regress ? "PASS" : "FAIL") + '</span><span class="dots">' + dots(c.cut) + "</span><span>" + ordTxt + "</span>");
      r._w = Math.min(100, c.flip / 2.6 * 100); box.appendChild(r); rows.push(r);
    });
    return { set: function (p) { rows.forEach(function (r, i) { var on = p * 1.25 >= (i + 0.4) / rows.length; r.classList.toggle("in", on); r.querySelector(".flip i").style.width = on ? r._w + "%" : "0"; }); }, dur: 8000 };
  }

  /* ---------- stepper ---------- */
  function stepper(stages) {
    var tabs = document.querySelectorAll(".steptab"), panels = document.querySelectorAll(".steppanel"), cur = 0, t = 0, playing = !REDUCED, vis = false, last = 0;
    function show(i) { cur = i; t = 0; tabs.forEach(function (b, k) { b.classList.toggle("on", k === i); b.querySelector(".bar span").style.width = k < i ? "100%" : "0"; }); panels.forEach(function (p, k) { p.classList.toggle("on", k === i); }); stages[i].set(REDUCED ? 1 : 0); }
    tabs.forEach(function (b) { b.addEventListener("click", function () { show(+b.dataset.s); }); });
    $("stepPlay").addEventListener("click", function () { playing = !playing; this.textContent = playing ? "Pause" : "Play"; });
    onView($("stepper"), function (v) { vis = v; }, { threshold: 0 });
    function tick(now) {
      var dt = Math.min(60, now - last); last = now;
      if (vis && playing) { t += dt; var p = Math.min(1, t / stages[cur].dur); stages[cur].set(p); tabs[cur].querySelector(".bar span").style.width = (p * 100) + "%"; if (t > stages[cur].dur + 1600) show((cur + 1) % 3); }
      else if (vis) stages[cur].set(Math.min(1, t / stages[cur].dur));
      requestAnimationFrame(tick);
    }
    show(0); stages.forEach(function (st) { st.set(1); }); requestAnimationFrame(tick);
  }

  /* ---------- neuron: traces linked to the two clips ---------- */
  function traces(F) {
    var cv = $("traces"), g = hidpi(cv), W = cv._w, H = cv._h, a = $("fwA"), b = $("fwB"), pair = syncPair(a, b), L = 150, R = 14;
    var tmax = Math.max(F.base.t[F.base.t.length - 1], F.edit.t[F.edit.t.length - 1]);
    var rows = [
      { k: "act", lab: "Unit 5 activation", max: Math.max.apply(null, F.edit.act) * 1.15, ghost: true },
      { k: "p_stop", lab: "P(stop)", max: 1.05, ref: F.brake, refl: "brake above 0.9" },
      { k: "speed", lab: "Speed (m/s)", max: Math.max.apply(null, F.base.speed.concat(F.edit.speed)) * 1.1 },
      { k: "gap", lab: "Gap to the other car (m)", max: 20 }
    ], rh = (H - 34) / rows.length;
    function X(t) { return L + t / tmax * (W - L - R); }
    function line(D, key, y0, max, col, lw, dash, fn) { g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(dash || []); g.beginPath(); var pen = false; for (var i = 0; i < D.t.length; i++) { var v = fn ? fn(i) : D[key][i]; if (v == null || isNaN(v)) { pen = false; continue; } var y = y0 + rh - 12 - Math.min(1, Math.max(0, v / max)) * (rh - 26); if (pen) g.lineTo(X(D.t[i]), y); else g.moveTo(X(D.t[i]), y); pen = true; } g.stroke(); g.setLineDash([]); }
    function draw(now) {
      g.clearRect(0, 0, W, H);
      rows.forEach(function (r, n) {
        var y0 = n * rh; g.fillStyle = n % 2 ? "rgba(255,255,255,0.015)" : "rgba(255,255,255,0.035)"; g.fillRect(L, y0 + 4, W - L - R, rh - 8);
        g.fillStyle = C.mute; g.font = "12.5px Inter,Arial,sans-serif"; g.textAlign = "right"; g.fillText(r.lab, L - 12, y0 + rh / 2 + 4);
        if (r.ref) { var yr = y0 + rh - 12 - r.ref / r.max * (rh - 26); g.strokeStyle = "rgba(255,93,93,.5)"; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(L, yr); g.lineTo(W - R, yr); g.stroke(); g.setLineDash([]); g.fillStyle = C.red; g.font = "10.5px ui-monospace,Menlo,monospace"; g.textAlign = "left"; g.fillText(r.refl, L + 6, yr - 4); }
        if (r.ghost) line(F.base, null, y0, r.max, C.blue, 1.3, [4, 4], function (i) { return Math.max(0, F.base.score[i] - F.thresh); });
        else line(F.base, r.k, y0, r.max, C.grey, 1.8);
        line(F.edit, r.k, y0, r.max, C.blue, 2.4);
        [[F.base, C.grey], [F.edit, C.blue]].forEach(function (p) { if (r.ghost && p[0] === F.base) return; var D = p[0], i = Math.min(D.t.length - 1, Math.round(now * F.hz)), v = D[r.k][i]; if (v == null || isNaN(v)) return; var y = y0 + rh - 12 - Math.min(1, Math.max(0, v / r.max)) * (rh - 26); g.fillStyle = p[1]; g.beginPath(); g.arc(X(D.t[i]), y, 4, 0, 6.3); g.fill(); });
      });
      [[F.base.cut_t, "lane change starts", C.amber], [F.base.col_t, "original: collision", C.red]].forEach(function (m, k) { if (m[0] == null) return; g.strokeStyle = m[2]; g.globalAlpha = 0.7; g.beginPath(); g.moveTo(X(m[0]) + k, 4); g.lineTo(X(m[0]) + k, H - 30); g.stroke(); g.globalAlpha = 1; });
      g.fillStyle = C.red; g.font = "10.5px ui-monospace,Menlo,monospace"; g.textAlign = "left"; if (F.base.col_t != null) g.fillText("cut-in, collision of the original", X(F.base.col_t) + 6, 16);
      g.strokeStyle = "#fff"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(now), 0); g.lineTo(X(now), H - 30); g.stroke();
      g.fillStyle = C.dim; g.font = "11px ui-monospace,Menlo,monospace"; g.textAlign = "center"; for (var s = 0; s <= tmax; s += 4) g.fillText(s + " s", X(s), H - 10);
      $("fwClock").textContent = now.toFixed(1) + " s";
      var ie = Math.min(F.edit.t.length - 1, Math.round(now * F.hz));
      $("fwChipB").classList.toggle("hide", !(F.edit.act[ie] > 0)); $("fwChipA").classList.toggle("hide", !(F.base.col_t != null && now >= F.base.col_t));
    }
    function loop() { draw(Math.min(tmax, b.currentTime || 0)); requestAnimationFrame(loop); }
    function seek(e) { var r = cv.getBoundingClientRect(), t = Math.max(0, Math.min(tmax, ((e.clientX - r.left) / r.width * W - L) / (W - L - R) * tmax)); a.currentTime = Math.min(t, (a.duration || 1e9) - 0.05); b.currentTime = Math.min(t, (b.duration || 1e9) - 0.05); }
    var drag = false; cv.addEventListener("mousedown", function (e) { drag = true; pair.pause(); $("fwPlay").textContent = "Play"; seek(e); }); window.addEventListener("mousemove", function (e) { if (drag) seek(e); }); window.addEventListener("mouseup", function () { drag = false; });
    $("fwPlay").addEventListener("click", function () { if (pair.playing()) { pair.pause(); this.textContent = "Play"; } else { if (b.ended || b.currentTime > tmax - 0.2) { a.currentTime = 0; b.currentTime = 0; } pair.play(); this.textContent = "Pause"; } });
    b.addEventListener("ended", function () { $("fwPlay").textContent = "Play"; });
    onView(cv, function (v) { if (!v && pair.playing()) { pair.pause(); $("fwPlay").textContent = "Play"; } }, { threshold: 0.05 });
    loop();
  }

  /* ---------- hero clips ---------- */
  (function hero() {
    var a = $("heroA"), b = $("heroB"), pair = syncPair(a, b), user = false, btn = $("heroToggle"), chA = $("heroChipA"), chB = $("heroChipB");
    chA.classList.add("hide"); chB.classList.add("hide");
    b.addEventListener("timeupdate", function () { chA.classList.toggle("hide", b.currentTime < 7.1); chB.classList.toggle("hide", b.currentTime < 7.1); });
    b.addEventListener("ended", function () { setTimeout(function () { if (!user) pair.restart(); }, 1400); });
    btn.addEventListener("click", function () { if (pair.playing()) { user = true; pair.pause(); btn.textContent = "Play"; } else { user = false; pair.play(); btn.textContent = "Pause"; } });
    if (REDUCED) { user = true; btn.textContent = "Play"; return; }
    onView($("heroStage"), function (v) { if (user) return; if (v) pair.play(); else pair.pause(); }, { threshold: 0.3 });
  })();

  /* ---------- session replay ---------- */
  function replay(S) {
    var line = $("rpLine"), term = $("rpTerm"), T = S.t_end, t = 0, playing = false, last = 0, fi = 0, vis = false, SPEED = T / 75;
    var h0 = S.start_clock.split(":").map(Number), base = h0[0] * 3600 + h0[1] * 60 + h0[2];
    var charged = S.requests.filter(function (r) { return r.type === "rollout" || r.type === "regress" || r.type === "declare" || r.type === "submit"; });
    S.requests.forEach(function (r) { var d = el("div", "rq " + r.type); d.style.left = (r.t_req / T * 100) + "%"; d.title = r.type + ": " + (r.label || ""); line.appendChild(d); });
    var events = S.feed.filter(function (f) { return f.k === "say" || f.k === "run" || f.k === "user"; }).map(function (f) { return { t: f.t, k: f.k, x: f.k === "run" ? (f.x || []).join("  &&  ") : f.x }; });
    S.requests.forEach(function (r) { var res = r.type === "rollout" && r.n ? "  ->  " + r.strict + "/" + r.n + " routes passed" : ""; events.push({ t: r.t_req, k: "req", x: r.type + "  " + (r.label || "") + res }); });
    S.markers.forEach(function (m) { if (m.quote) events.push({ t: m.quote_t || m.t, k: "quote", x: "“" + m.quote + "”" }); });
    events.sort(function (p, q) { return p.t - q.t; });
    S.markers.forEach(function (m) { var b = el("button", "mk", esc(m.label)); b.type = "button"; b.addEventListener("click", function () { jump(Math.max(0, m.t - 30)); if (!playing) toggle(); }); m._b = b; $("rpMarkers").appendChild(b); });
    function clock(s) { s = Math.floor(s); var p = function (n) { return (n < 10 ? "0" : "") + n; }; return p(Math.floor(s / 3600)) + ":" + p(Math.floor(s % 3600 / 60)) + ":" + p(s % 60); }
    function push(e) { var d = el("div", "tl " + e.k); d.textContent = e.x.length > 330 ? e.x.slice(0, 330) + " …" : e.x; term.appendChild(d); while (term.children.length > 14) term.removeChild(term.firstChild); }
    function render() {
      while (fi < events.length && events[fi].t <= t) push(events[fi++]);
      $("rpFill").style.width = (t / T * 100) + "%"; $("rpHead").style.left = (t / T * 100) + "%"; $("rpClock").textContent = clock(t);
      var rq = 0, eps = 0, cand = "original weights"; S.requests.forEach(function (r) { if (r.t_req <= t) { if (r.req_used != null) rq = Math.max(rq, r.req_used); if (r.eps_used != null) eps = Math.max(eps, r.eps_used); if (r.label) cand = r.label; } });
      $("rpReq").textContent = rq; $("rpEps").textContent = eps; $("rpCand").textContent = cand;
      S.markers.forEach(function (m) { m._b.classList.toggle("on", Math.abs(t - m.t) < T / 40); });
    }
    function jump(to) { t = to; term.innerHTML = ""; fi = 0; var k = 0; while (k < events.length && events[k].t <= t) k++; fi = Math.max(0, k - 8); render(); }
    function toggle() { playing = !playing; $("rpPlay").textContent = playing ? "Pause" : "Play"; if (playing && t >= T) jump(0); }
    $("rpPlay").addEventListener("click", toggle);
    line.addEventListener("click", function (e) { var r = line.getBoundingClientRect(); jump((e.clientX - r.left) / r.width * T); });
    onView($("replay"), function (v) { vis = v; }, { threshold: 0 });
    (function tick(now) { var dt = Math.min(60, now - last) / 1000; last = now; if (playing && vis) { t = Math.min(T, t + dt * SPEED); render(); if (t >= T) { playing = false; $("rpPlay").textContent = "Replay"; } } requestAnimationFrame(tick); })(0);
    jump(0);
  }

  /* ---------- results ---------- */
  (function results() {
    function bars(id, rows) {
      var box = $(id); rows.forEach(function (r) {
        var d = el("div", "brow" + (r.ours ? " ours" : ""), "<span>" + r.name + '</span><span class="btrack">' + r.seg.map(function (s) { return '<i data-w="' + s[0] + '" style="background:' + s[1] + '"></i>'; }).join("") + '</span><span class="val">' + r.val + "</span>"); box.appendChild(d);
      });
      onView(box, function (v) { if (v) box.querySelectorAll("i").forEach(function (i) { i.style.width = i.dataset.w + "%"; }); }, { threshold: 0.3 });
    }
    bars("barsF", [
      { name: "Original policy", seg: [[25, C.grey]], val: "3/12" },
      { name: "Random search", seg: [[16.7, "#6B7A99"]], val: "2/12 (0 / 1)" },
      { name: "WSP, scenario only", seg: [[50, C.amber]], val: "6/12 (3 / 0)" },
      { name: "Cheaper editor", seg: [[58.3, "#7FA3E8"]], val: "7/12 (4 / 0)" },
      { name: "DriveSurgeon", seg: [[83.3, C.teal]], val: "10/12 (7 / 0)", ours: true }]);
    bars("barsK", [
      { name: "Original policy", seg: [[100, C.grey]], val: "141/141*" },
      { name: "WSP, scenario only", seg: [[70.9, C.amber], [29.1, "rgba(255,93,93,.55)"]], val: "100/141" },
      { name: "Cheaper editor", seg: [[95.0, "#7FA3E8"], [5.0, "#33415F"]], val: "134/141" },
      { name: "DriveSurgeon", seg: [[93.6, C.teal], [6.4, "#33415F"]], val: "132/141", ours: true }]);
    $("barsK").parentNode.querySelector(".note").insertAdjacentHTML("beforeend", " *By selection of the routes.");
    // MetaDrive scatter: clean success (x) against drifted success (y), per session (test pool)
    var cv = $("mdScatter"), g = hidpi(cv), W = cv._w, H = cv._h, L = 56, B = 46, T = 16, R = 18;
    var E2 = [[82, 66.7], [82, 67.0], [68, 51.3], [56, 47.7], [69, 49.3], [64, 56.3], [61, 53.3]], E8 = [[69, 63.0], [66, 55.3], [77, 57.3]], E9 = [[100, 46.3], [97, 43.7], [98, 50.0], [99, 33.0], [100, 41.3]];
    function X(v) { return L + (v - 50) / 52 * (W - L - R); } function Y(v) { return H - B - v / 80 * (H - B - T); }
    function draw(p) {
      g.clearRect(0, 0, W, H); g.fillStyle = "rgba(25,199,165,0.07)"; g.fillRect(X(98), T, X(102) - X(98), H - B - T);
      g.strokeStyle = C.line; g.fillStyle = C.dim; g.font = "11px ui-monospace,Menlo,monospace"; g.textAlign = "center";
      [50, 60, 70, 80, 90, 100].forEach(function (v) { g.beginPath(); g.moveTo(X(v), T); g.lineTo(X(v), H - B); g.stroke(); g.fillText(v, X(v), H - B + 16); });
      g.textAlign = "right"; [0, 20, 40, 60, 80].forEach(function (v) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillText(v, L - 8, Y(v) + 4); });
      g.fillStyle = C.mute; g.font = "12px Inter,Arial,sans-serif"; g.textAlign = "center"; g.fillText("Clean success (%)", (L + W - R) / 2, H - 8); g.save(); g.translate(14, (T + H - B) / 2); g.rotate(-Math.PI / 2); g.fillText("Drifted success (%)", 0, 0); g.restore();
      g.fillStyle = C.teal; g.font = "10.5px ui-monospace,Menlo,monospace"; g.fillText("clean kept", X(100), T + 12);
      function pts(a, col, r) { a.forEach(function (q, i) { var k = Math.max(0, Math.min(1, p * a.length - i)); if (k <= 0) return; g.globalAlpha = k; g.fillStyle = col; g.beginPath(); g.arc(X(lerp(100, q[0], ease(k))), Y(lerp(21, q[1], ease(k))), r, 0, 6.3); g.fill(); }); g.globalAlpha = 1; }
      pts(E2, C.amber, 6); pts(E8, "#8D9BB5", 6); pts(E9, C.teal, 7.5);
      g.fillStyle = C.grey; g.beginPath(); g.arc(X(100), Y(21), 7, 0, 6.3); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.stroke(); g.lineWidth = 1;
      g.fillStyle = C.grey; g.textAlign = "right"; g.fillText("original 21.0", X(100) - 12, Y(21) + 16);
    }
    var done = false; draw(REDUCED ? 1 : 0);
    onView(cv, function (v) { if (!v || done || REDUCED) return; done = true; var t0 = performance.now(); (function tk(now) { var t = Math.min(1, (now - t0) / 2200); draw(t); if (t < 1) requestAnimationFrame(tk); })(t0); }, { threshold: 0.35 });
  })();

  /* ---------- gallery ---------- */
  function gallery(M) {
    var grid = $("galleryGrid"), cur = null;
    M.gallery.forEach(function (it) {
      var fail = /failure of the edit/i.test(it.caption), ret = it.kind === "retention";
      var c = el("div", "gcard", '<div class="pair"><div class="vcard ' + (ret ? "bad" : "bad") + '"><div class="vtag"><b>' + esc(it.left_label || "Original") + '</b></div><video muted playsinline preload="none" poster="' + it.base.replace(".mp4", ".jpg") + '" src="' + it.base + '"></video></div><div class="vcard good"><div class="vtag"><b>' + esc(it.right_label || "DriveSurgeon") + '</b></div><video muted playsinline preload="none" poster="' + it.edit.replace(".mp4", ".jpg") + '" src="' + it.edit + '"></video></div></div><h4>' + esc(it.route) + "<span" + (fail ? ' class="f"' : "") + ">" + (ret ? "ordinary route" : fail ? "failure case" : "held-out cut-in") + "</span></h4><p>" + esc(it.caption) + "</p>");
      var v = c.querySelectorAll("video"), pair = syncPair(v[0], v[1]);
      c.addEventListener("click", function () { if (cur && cur !== pair) cur.pause(); if (pair.playing()) pair.pause(); else { if (v[0].ended || v[1].ended) { v[0].currentTime = 0; v[1].currentTime = 0; } pair.play(); cur = pair; } });
      grid.appendChild(c);
    });
  }

  /* ---------- overview figure, built up step by step ---------- */
  (function flow() {
    var box = $("flow"); if (!box) return;
    var items = box.querySelectorAll("#flowSteps li"), layers = [].slice.call(box.querySelectorAll("img.ly")), btn = $("flowPlay"),
        N = items.length, k = N - 1, playing = !REDUCED, vis = false, timer = null, pend = [], GAP = 480;
    function perStep(n) { return layers.filter(function (l) { return +l.dataset.k === n; }).length; }
    function clearPend() { pend.forEach(clearTimeout); pend = []; }
    // show step n: earlier steps appear at once, step n's elements come in one by one (as in a slide build), later ones hide
    function show(n, animate) {
      clearPend(); k = n;
      items.forEach(function (li, i) { li.classList.toggle("on", i === n); li.classList.toggle("done", i < n); });
      layers.forEach(function (l) {
        var s = +l.dataset.k, i = +l.dataset.i;
        if (s < n || (s === n && !animate)) { l.classList.add("now"); l.classList.add("on"); void l.offsetWidth; l.classList.remove("now"); }
        else if (s > n) { l.classList.add("now"); l.classList.remove("on"); void l.offsetWidth; l.classList.remove("now"); }
        else { l.classList.add("now"); l.classList.remove("on"); void l.offsetWidth; l.classList.remove("now");
               pend.push(setTimeout(function () { l.classList.add("on"); }, 150 + i * GAP)); }
      });
    }
    function dwell(n) { return 150 + perStep(n) * GAP + (n === N - 1 ? 3600 : 1500); }
    function next() { clearTimeout(timer); if (!playing || !vis) return; timer = setTimeout(function () { show((k + 1) % N, true); next(); }, dwell(k)); }
    items.forEach(function (li) { li.addEventListener("click", function () { playing = false; btn.textContent = "Play"; clearTimeout(timer); show(+li.dataset.k, !REDUCED); }); });
    btn.addEventListener("click", function () { playing = !playing; btn.textContent = playing ? "Pause" : "Play"; if (playing) { show(0, true); next(); } else { clearTimeout(timer); } });
    show(N - 1, false); if (REDUCED) { btn.textContent = "Play"; return; }
    var started = false;
    onView(box.querySelector(".flowFig"), function (v) { vis = v; if (v && playing) { if (!started) { started = true; show(0, true); } next(); } else clearTimeout(timer); }, { threshold: 0.35 });
  })();

  $("bibCopy").addEventListener("click", function () { var b = this; (navigator.clipboard ? navigator.clipboard.writeText($("bib").textContent) : Promise.reject()).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1400); }, function () {}); });

  Promise.all([get("wsp"), get("edit")]).then(function (d) { stepper([unitGrid(d[0]), writeViz(d[1]), ledger(d[0])]); });
  get("forward").then(traces); get("session").then(replay); get("media").then(gallery);
})();
