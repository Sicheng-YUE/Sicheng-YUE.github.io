/* Interactive background for the homepage. Original implementation, Canvas 2D only,
   no dependencies, no network.

   The effect is chosen with <html data-field="...">; the toolbar button switches between
   the first two and remembers the choice (localStorage "ys-field"):
     neural  (default) a "trustworthy" spiking network. The cursor stimulates nearby
             neurons; spikes run along axons for at most three synapses, fading each hop,
             so the response stays around the cursor. Every neuron carries a dashed
             uncertainty halo that tightens only where cursor-evoked evidence arrives,
             then slowly relaxes back.
     cells             soft cells on a hexagonal packing. The cursor pushes them aside
             (they stretch along their motion) and stains the nuclei it passes, like a
             histology slide under a probe.
     vortex            the earlier field of short strokes that swirl around the cursor.
     off               no canvas.

   Colours come from the theme tokens --ink-rgb / --warm-rgb and the overall strength
   from --field-alpha, so each theme can tune the background without touching this file.
   The animation pauses while the tab is hidden; with prefers-reduced-motion a single
   static frame is drawn and the cursor is ignored. Touch: tap or drag to stimulate. */
(function () {
  "use strict";

  var root = document.documentElement;
  if (!document.body || !window.requestAnimationFrame) return;
  var canvas = document.createElement("canvas");
  var ctx = canvas.getContext && canvas.getContext("2d");
  if (!ctx) return;
  canvas.className = "bg-field";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, document.body.firstChild);

  var TAU = Math.PI * 2;
  var MODES = /^(neural|cells|vortex|off)$/;
  var motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  /* shared stage state read by the effects */
  var S = {
    w: 0, h: 0, ctx: ctx,
    c: { ink: [182, 247, 220], warm: [255, 196, 138], a: 1 },
    p: { x: -1e4, y: -1e4, s: 0, vx: 1, vy: 0 },   // smoothed pointer, s = strength 0..1
    animate: true
  };
  var real = { x: -1e4, y: -1e4, on: false };
  var mode = "", effect = null, rafId = 0, last = 0, clock = 0;

  /* ---------------- helpers ---------------- */
  function prng(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      var x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c1, c2, t) { return [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t]; }
  function rgba(c, a) { return "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + clamp(a * S.c.a, 0, 1).toFixed(3) + ")"; }
  function parseRgb(v, fb) {
    var m = String(v || "").match(/\d+(\.\d+)?/g);
    return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : fb;
  }
  function readColors() {
    var cs = getComputedStyle(root);
    S.c.ink = parseRgb(cs.getPropertyValue("--ink-rgb"), S.c.ink);
    S.c.warm = parseRgb(cs.getPropertyValue("--warm-rgb"), S.c.warm);
    var a = parseFloat(cs.getPropertyValue("--field-alpha"));
    S.c.a = isFinite(a) && a > 0 ? a : 1;
  }

  var EFFECTS = {};

  /* ======================= neural: trustworthy spiking network ======================= */
  EFFECTS.neural = function () {
    var nodes = [], edges = [], adj = [], pulses = [];
    var MAX_HOP = 3, HOP_DECAY = 0.62, R = 80;
    function resize() {
      var rnd = prng(31), sp = S.w < 600 ? 58 : 70, row = 0;
      nodes = []; edges = []; adj = []; pulses = [];
      for (var y = sp * 0.45; y < S.h + sp * 0.5; y += sp * 0.87, row++) {
        for (var x = row % 2 ? sp / 2 : 0; x < S.w + sp * 0.5; x += sp) {
          nodes.push({ x: x + (rnd() - 0.5) * sp * 0.62, y: y + (rnd() - 0.5) * sp * 0.62, v: 0, ref: 0, e: 0, rg: 0, u0: 0.65 + rnd() * 0.35 });
          adj.push([]);
        }
      }
      // wire each neuron to its three nearest neighbours (grid buckets keep this O(n))
      var maxD = sp * 1.45, cell = maxD, cols = Math.ceil(S.w / cell) + 2, grid = {};
      nodes.forEach(function (n, i) {
        var key = Math.floor(n.y / cell) * cols + Math.floor(n.x / cell);
        (grid[key] || (grid[key] = [])).push(i);
      });
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i], gx = Math.floor(n.x / cell), gy = Math.floor(n.y / cell), near = [];
        for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) {
          var list = grid[(gy + oy) * cols + gx + ox];
          if (!list) continue;
          for (var q = 0; q < list.length; q++) {
            var j = list[q];
            if (j === i) continue;
            var dx = nodes[j].x - n.x, dy = nodes[j].y - n.y, d = Math.sqrt(dx * dx + dy * dy);
            if (d < maxD) near.push([d, j]);
          }
        }
        near.sort(function (a, b) { return a[0] - b[0]; });
        for (var k = 0; k < Math.min(3, near.length); k++) {
          var jj = near[k][1];
          if (adj[i].indexOf(jj) < 0) { adj[i].push(jj); adj[jj].push(i); edges.push([i, jj, near[k][0]]); }
        }
      }
    }
    function dist(a, b) { var dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y; return Math.sqrt(dx * dx + dy * dy); }
    // gain: brightness 0..1; hop: synapses from the stimulus; ev: evidence carried
    function fire(i, gain, hop, ev) {
      var n = nodes[i];
      if (n.ref > 0) return;
      n.v = Math.max(n.v, 0.3 + 0.7 * gain); n.ref = 1.0 + Math.random() * 0.5;
      n.rg = ev > 0 ? gain : 0;                 // spontaneous flickers get no ring and no warm colour
      if (ev > n.e) n.e = ev;
      if (hop >= MAX_HOP) return;
      for (var k = 0; k < adj[i].length; k++) {
        if (Math.random() < 0.8 && pulses.length < 600) {
          pulses.push({ a: i, b: adj[i][k], t: 0, len: dist(i, adj[i][k]), g: gain * HOP_DECAY, hop: hop + 1, ev: ev * HOP_DECAY });
        }
      }
    }
    function step(dt) {
      var p = S.p;
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.v *= Math.exp(-dt * 2.6);
        n.ref -= dt;
        n.e *= Math.exp(-dt * 0.28);
        if (Math.random() < dt * 0.004) fire(i, 0.2, MAX_HOP, 0);   // spontaneous: local flicker only
        if (p.s > 0.05) {
          var dx = n.x - p.x, dy = n.y - p.y;
          if (dx * dx + dy * dy < R * R && Math.random() < dt * 7 * p.s) fire(i, 1, 0, 1);
        }
      }
      for (var q = pulses.length - 1; q >= 0; q--) {
        var pu = pulses[q];
        pu.t += dt * 190 / pu.len;
        if (pu.t >= 1) {
          if (Math.random() < 0.7) fire(pu.b, pu.g, pu.hop, pu.ev);
          else nodes[pu.b].e = Math.max(nodes[pu.b].e, pu.ev * 0.5);
          pulses.splice(q, 1);
        }
      }
    }
    function draw() {
      var c = ctx, C = S.c, i, n;
      c.lineWidth = 1;
      c.strokeStyle = rgba(C.ink, 0.075);
      c.beginPath();
      for (var k = 0; k < edges.length; k++) {
        var a = nodes[edges[k][0]], b = nodes[edges[k][1]];
        c.moveTo(a.x, a.y); c.lineTo(b.x, b.y);
      }
      c.stroke();
      c.lineCap = "round";
      for (var q = 0; q < pulses.length; q++) {
        var pu = pulses[q], A = nodes[pu.a], B = nodes[pu.b], t0 = Math.max(0, pu.t - 0.3), t1 = pu.t;
        c.strokeStyle = rgba(C.warm, 0.3 + 0.6 * pu.g);
        c.lineWidth = 1 + 0.8 * pu.g;
        c.beginPath();
        c.moveTo(A.x + (B.x - A.x) * t0, A.y + (B.y - A.y) * t0);
        c.lineTo(A.x + (B.x - A.x) * t1, A.y + (B.y - A.y) * t1);
        c.stroke();
      }
      // uncertainty halos: one path for the dashed (uncertain) ones is not possible because
      // alpha varies per node, so draw them individually; ~300 arcs is cheap.
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        var u = n.u0 * (1 - 0.85 * n.e);
        c.strokeStyle = rgba(C.ink, 0.05 + 0.3 * (1 - u));
        c.lineWidth = 1;
        c.setLineDash(u > 0.5 ? [2, 3] : []);
        c.beginPath(); c.arc(n.x, n.y, 3.5 + 13 * u, 0, TAU); c.stroke();
      }
      c.setLineDash([]);
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        if (n.v > 0.04 && n.rg > 0) {
          c.strokeStyle = rgba(C.warm, n.v * 0.45 * (0.4 + 0.6 * n.rg));
          c.lineWidth = 1.2;
          c.beginPath(); c.arc(n.x, n.y, 3 + (1 - n.v) * 16, 0, TAU); c.stroke();
        }
        c.fillStyle = rgba(mix(C.ink, C.warm, n.rg > 0 ? n.v * 0.85 : 0), 0.3 + 0.65 * Math.max(n.rg > 0 ? n.v : n.v * 0.4, n.e * 0.5));
        c.beginPath(); c.arc(n.x, n.y, 1.6 + 2.2 * n.v, 0, TAU); c.fill();
      }
    }
    return { resize: resize, step: step, draw: draw };
  };

  /* ======================= cells: tissue under a probe ======================= */
  EFFECTS.cells = function () {
    var cells = [], R = 105;
    function resize() {
      var rnd = prng(91), sp = S.w < 600 ? 28 : 32, row = 0;
      cells = [];
      for (var y = sp * 0.5; y < S.h + sp; y += sp * 0.87, row++) {
        for (var x = row % 2 ? sp / 2 : 0; x < S.w + sp; x += sp) {
          var hx = x + (rnd() - 0.5) * 6, hy = y + (rnd() - 0.5) * 6;
          cells.push({ hx: hx, hy: hy, x: hx, y: hy, vx: 0, vy: 0, r: sp * (0.36 + rnd() * 0.08), ph: rnd() * TAU, st: 0, nr: 0.3 + rnd() * 0.1 });
        }
      }
    }
    function step(dt, t) {
      var p = S.p;
      for (var i = 0; i < cells.length; i++) {
        var q = cells[i];
        var ax = (q.hx + 1.2 * Math.sin(t * 0.9 + q.ph) - q.x) * 26;
        var ay = (q.hy + 1.2 * Math.cos(t * 0.8 + q.ph * 1.3) - q.y) * 26;
        if (p.s > 0.02) {
          var dx = q.x - p.x, dy = q.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d < R) {
            var f = 1 - d / R;
            q.st = Math.max(q.st, f * p.s);
            f = f * f * 2600 * p.s;
            ax += dx / d * f; ay += dy / d * f;
          }
        }
        q.vx = (q.vx + ax * dt) * Math.exp(-dt * 7);
        q.vy = (q.vy + ay * dt) * Math.exp(-dt * 7);
        q.x += q.vx * dt; q.y += q.vy * dt;
        q.st *= Math.exp(-dt * 0.45);
      }
    }
    function draw() {
      var c = ctx, C = S.c;
      c.lineWidth = 1;
      for (var i = 0; i < cells.length; i++) {
        var q = cells[i], sp = Math.sqrt(q.vx * q.vx + q.vy * q.vy), str = Math.min(0.35, sp * 0.004);
        c.strokeStyle = rgba(C.ink, 0.1 + 0.35 * q.st);
        c.beginPath(); c.ellipse(q.x, q.y, q.r * (1 + str), q.r / (1 + str), Math.atan2(q.vy, q.vx), 0, TAU); c.stroke();
        c.fillStyle = rgba(mix(C.ink, C.warm, q.st), 0.14 + 0.6 * q.st);
        c.beginPath(); c.arc(q.x + Math.cos(q.ph) * 1.5, q.y + Math.sin(q.ph) * 1.5, q.r * q.nr, 0, TAU); c.fill();
      }
    }
    return { resize: resize, step: step, draw: draw };
  };

  /* ======================= vortex: drifting strokes (earlier default) ======================= */
  EFFECTS.vortex = function () {
    var parts = [];
    function ambient(x, y, t, ph) {
      return -0.55 + 0.9 * Math.sin(x * 0.0021 + t * 0.13 + ph * 0.15) + 0.7 * Math.cos(y * 0.0027 - t * 0.1);
    }
    function resize() {
      var gap = S.w < 600 ? 40 : 48, rnd = prng(20261207), row = 0;
      parts = [];
      for (var y = gap * 0.4; y < S.h + gap; y += gap, row++) {
        for (var x = row % 2 ? gap / 2 : 0; x < S.w + gap; x += gap) {
          var px = x + (rnd() - 0.5) * gap * 0.7, py = y + (rnd() - 0.5) * gap * 0.7, ph = rnd() * TAU;
          parts.push({ x: px, y: py, ph: ph, len: 5 + rnd() * 6, alpha: 0.14 + rnd() * 0.2, plus: rnd() < 0.08, a: ambient(px, py, 0, ph), ox: 0, oy: 0, inf: 0 });
        }
      }
    }
    var time = 0;
    function step(dt, t) { time = t; }
    function draw() {
      var c = ctx, C = S.c, p = S.p, R = S.w < 600 ? 140 : 210, k = S.animate ? 0.12 : 1;
      c.lineCap = "round";
      for (var i = 0; i < parts.length; i++) {
        var q = parts[i], amb = ambient(q.x, q.y, S.animate ? time : 0, q.ph);
        var tx = Math.cos(amb), ty = Math.sin(amb), inf = 0, ox = 0, oy = 0;
        if (p.s > 0.01) {
          var dx = q.x - p.x, dy = q.y - p.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < R) {
            var u = 1 - d / R;
            inf = u * u * (3 - 2 * u) * p.s;
            var rx = d > 0.5 ? dx / d : 1, ry = d > 0.5 ? dy / d : 0;
            var fx = -ry * 0.85 + rx * 0.4, fy = rx * 0.85 + ry * 0.4, fl = Math.sqrt(fx * fx + fy * fy) || 1;
            tx = tx * (1 - inf) + fx / fl * inf; ty = ty * (1 - inf) + fy / fl * inf;
            ox = rx * inf * 16; oy = ry * inf * 16;
          }
        }
        var delta = Math.atan2(ty, tx) - q.a;
        while (delta > Math.PI) delta -= TAU;
        while (delta < -Math.PI) delta += TAU;
        q.a += delta * k; q.ox += (ox - q.ox) * k; q.oy += (oy - q.oy) * k; q.inf += (inf - q.inf) * k;
        c.strokeStyle = rgba(mix(C.ink, C.warm, Math.min(1, q.inf * 1.4)), q.alpha + (0.95 - q.alpha) * q.inf * 0.9);
        var x = q.x + q.ox, y = q.y + q.oy, cs = Math.cos(q.a), sn = Math.sin(q.a);
        c.beginPath();
        if (q.plus) {
          var h = 2.8 * (1 + 0.7 * q.inf);
          c.lineWidth = 1.5;
          c.moveTo(x - cs * h, y - sn * h); c.lineTo(x + cs * h, y + sn * h);
          c.moveTo(x + sn * h, y - cs * h); c.lineTo(x - sn * h, y + cs * h);
        } else {
          var half = q.len * (1 + 1.5 * q.inf) / 2;
          c.lineWidth = 1.6;
          c.moveTo(x - cs * half, y - sn * half); c.lineTo(x + cs * half, y + sn * half);
        }
        c.stroke();
      }
    }
    return { resize: resize, step: step, draw: draw };
  };

  /* ---------------- stage ---------------- */
  function size() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    S.w = Math.max(1, window.innerWidth);
    S.h = Math.max(1, window.innerHeight);
    canvas.width = Math.round(S.w * dpr);
    canvas.height = Math.round(S.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (effect) effect.resize();
  }
  function frame() {
    ctx.clearRect(0, 0, S.w, S.h);
    if (effect) effect.draw();
  }
  function tick(now) {
    rafId = 0;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now; clock += dt;
    var p = S.p, ts = real.on ? 1 : 0;
    if (real.on) {
      if (p.s < 0.02) { p.x = real.x; p.y = real.y; }
      p.x += (real.x - p.x) * 0.16;
      p.y += (real.y - p.y) * 0.16;
    }
    p.s += (ts - p.s) * 0.06;
    S.animate = true;
    effect.step(dt, clock);
    frame();
    start();
  }
  function start() {
    if (rafId || !effect || document.hidden || motionQuery.matches) return;
    rafId = requestAnimationFrame(tick);
  }
  function stop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0; last = 0;
  }
  function staticFrame() {
    S.animate = false;
    S.p.s = 0;
    frame();
  }
  function refresh() {
    if (!effect) return;
    if (motionQuery.matches) staticFrame(); else start();
  }

  function readMode() {
    var m = root.getAttribute("data-field") || "neural";
    if (!MODES.test(m)) m = "neural";
    if (m === mode) return;
    mode = m;
    stop();
    effect = m === "off" ? null : EFFECTS[m]();
    canvas.style.display = effect ? "" : "none";
    root.classList.toggle("has-field", !!effect);
    if (effect) { effect.resize(); frame(); }
    refresh();
  }

  /* ---------------- input ---------------- */
  function point(e) { real.x = e.clientX; real.y = e.clientY; real.on = true; }
  window.addEventListener("pointermove", point, { passive: true });
  window.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") point(e); }, { passive: true });
  function release() { real.on = false; }
  window.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") release(); });
  window.addEventListener("pointercancel", release);
  document.addEventListener("pointerleave", release);
  root.addEventListener("mouseleave", release);
  window.addEventListener("blur", release);

  /* ---------------- lifecycle ---------------- */
  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { size(); frame(); refresh(); }, 120);
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(); else refresh();
  });
  if (motionQuery.addEventListener) motionQuery.addEventListener("change", function () { stop(); refresh(); });
  new MutationObserver(function () {
    readColors();
    readMode();
    if (!rafId && effect) frame();
  }).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-field"] });

  readColors();
  size();
  readMode();
})();
