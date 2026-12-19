/* ==========================================================
   HAKKU LABO, K.K. — from the main visual into Why HackLab: the glass gathers (2026-12-19, third version)
   A sibling of the opening (js/intro.js), where pieces of glass fly in from all round and build the logo: here
   they build the next section.
   - The screen is cut into about two hundred triangles (a jittered grid, some cells split again, so they vary in
     size), each one a piece of glass in the brand's light blues.
   - Gather: when the pass starts, they all set off together from beyond every edge of the screen, turning a
     little the same way, tumbling, nearer the camera at first (larger, more see-through), and converge on the
     middle. Each settles flat into its own triangle and takes on the page's own light, faintly tinted, its edges
     catching the light as it lands. They land from the edges inward, so a pane of the page's light closes in
     round the main visual, which recedes and darkens under it.
   - Lock-in: the last pieces meet in the middle; the pane is whole (the main visual is switched off behind it,
     unseen) and a soft light gathers where they met.
   - Open: a soft band of light spreads from there to past the corners, and the pane clears behind it (each piece
     lifting a little as it goes, its edges catching the light as the band passes), showing Why HackLab.
   What differs from the opening: the pieces come straight at the screen (no tilted disc), they make a pane of
   the page rather than a mark, and they land from the outside in.
   What draws: the pieces, the pane and the light on one canvas fixed over the page (under the header), sized to
   what is on it. The main visual is never cut or masked (a mask redrawn every frame halves the frame rate on a
   machine without a GPU); nothing is moved but the film (a little farther and darker); no blur, no backdrop
   filter.
   How it is driven (since 2026-12-19, kept from the second version): the first scroll down at the main visual
   (wheel, touch, keys, the SCROLL link) starts the pass and it plays through on its own, in a set time, to Why
   HackLab; the first scroll up from the top of Why HackLab plays it back (the pane closes again from the
   corners inward, then its pieces lift off from the middle outward and leave). The script scrolls the page for
   it frame by frame; the main visual is pinned and the sections below it are held where the pass ends
   (scroll-linked CSS animations in css/hero-pass.css, keyframes written here in pixels), so the page keeps its
   layout and anchors, and all that follows the scroll still does. Input that comes while it plays (and the rest
   of the same flick once it lands) is ignored.
   Nothing runs with reduced motion or without scroll-linked animations: the page then scrolls as before.
   Undo: copy js/hero-pass.js, css/hero-pass.css, js/main.js and index.html back from
   previous/hero-shards-before-2026-12-19/ (the second version, through the full stop).
   ========================================================== */
(() => {
  "use strict";

  const root = document.documentElement;
  const hero = document.getElementById("hero");
  const main = hero && hero.parentElement;
  if (!hero || !main) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches) return;
  if (!(window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()"))) return;

  const film = hero.querySelector(".hero__video");
  const shade = hero.querySelector(".hero__shade");
  const content = hero.querySelector(".hero__content");
  // what fades as the pass starts: the copy, the film's buttons, the SCROLL cue
  const controls = [...hero.querySelectorAll(".hero__ctrls, .hero__scroll")];
  if (!hero.querySelector(".hero__ctrls")) controls.push(...hero.querySelectorAll(".hero__vbtn"));
  const fades = [content, ...controls].filter(Boolean);

  // the pieces, the pane they make and the light: one canvas fixed over the page, under the header
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.className = "hv-glass";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  // the film darkens under a veil of the main visual's ink (the film itself made see-through would cost a pass of
  // its own every frame, and the page behind it could no longer be left undrawn)
  const veil = document.createElement("i");
  veil.className = "hv-veil";
  veil.setAttribute("aria-hidden", "true");
  if (shade) shade.after(veil);
  else if (film) film.after(veil);
  else hero.prepend(veil);

  const sheet = document.createElement("style");
  sheet.id = "hv-keyframes";
  document.head.appendChild(sheet);

  // the next sections' entrances wait for the pass (js/main.js): Why HackLab's start as the pane is whole and
  // about to open ("hv:open"), the counting numbers once it is half open ("hv:arrive")
  root.classList.add("hv-on", "hv-hold");
  // (named, so the pass's styles reach them without restyling the whole page)
  fades.forEach((el) => el.classList.add("hv-fade"));

  /* ---------- helpers ---------- */
  const PI = Math.PI, TAU = 2 * PI;
  const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const outPow = (x, k) => 1 - Math.pow(1 - clamp(x), k);
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const rgb = (c) => `rgb(${Math.round(c[0])} ${Math.round(c[1])} ${Math.round(c[2])})`;
  const parseRGB = (s) => (String(s).match(/[\d.]+/g) || [255, 255, 255]).slice(0, 3).map(Number);
  const seeded = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // random, but the same for every build of this visit (a resize cuts the same way)
  const SEED = (Math.random() * 4294967296) >>> 0;
  const sign = (r) => (r() < 0.5 ? -1 : 1);
  const pick = (r, pal) => {
    let v = r();
    for (const [c, w] of pal) if ((v -= w) <= 0) return c;
    return pal[0][0];
  };
  // The sections below the main visual may be drawn smaller with CSS zoom (css/compact.css): their offsets and
  // sizes come back in their own zoomed units, and lengths written to them are zoomed again. zoomOf turns the one
  // into screen pixels and back.
  const zoomOf = (el) => {
    if (typeof el.currentCSSZoom === "number") return el.currentCSSZoom || 1;
    let z = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) z *= parseFloat(getComputedStyle(n).zoom) || 1;
    return z;
  };
  const offsetIn = (el, anc) => {
    let x = 0, y = 0;
    for (let n = el; n && n !== anc; n = n.offsetParent) { const z = zoomOf(n); x += n.offsetLeft * z; y += n.offsetTop * z; }
    return [x, y];
  };

  /* ---------- timing ---------- */
  // The pass's own time, E, runs from 0 to 1 over the pinned distance up to T1, which is a little before the place
  // where a link to the next section lands (the pin's end, less the header's scroll padding): so the SCROLL cue and
  // a link from another page arrive at a finished page. From there to the pin's end nothing moves.
  const T0 = 0;
  let T1 = 0.955;
  const DURATION = 1400; // ms, played on its own
  // gather
  const LAUNCH = 0.04; // the pieces set off within this much of E (from just beyond the edges: on screen at once)
  const L_OUT = 0.13; // the pieces at the edges are home at this E …
  const L_IN = 0.58; // … those in the middle at this (with a little scatter, L_JIT, so the front is ragged)
  const L_JIT = 0.06;
  const SWIRL = 0.55; // how far round the pieces turn on their way in (radians, more for those going further)
  const GLINT_T = 0.08; // a piece's edges catch the light for this much of E as it lands
  // its place in the pane lightens from this far along its way in (q), so the last gaps round a piece arriving
  // close softly, not as dark cracks
  const SLOT = 0.68;
  // lock-in: the pane whole for this much of E (from the last piece home), the light gathering where they met
  const HOLD = 0.03;
  // open: the band of light goes out to this far (× the half diagonal) by E = 1, and a piece has cleared once it
  // is this far inside it
  const REACH = 1.36;
  const FADE = 0.22;
  const LIFT = 0.05; // how much larger a piece grows as it clears

  /* ---------- colours ---------- */
  // glass in the brand's light blues (as the opening's, lighter: this is a way into a light page)
  const DEEP = [10, 98, 196], ACC = [36, 144, 243], CYAN = [0, 199, 241], LIGHT = [124, 192, 255], PALE = [214, 233, 255], ICE = [236, 245, 255];
  const GLASS = [[PALE, 0.3], [LIGHT, 0.26], [ICE, 0.2], [ACC, 0.12], [CYAN, 0.08], [DEEP, 0.04]];
  const GLINT = "rgb(168 220 255)"; // a piece's edges catching the light: the main visual's sky blue
  let HOME = [247, 251, 255]; // the page's own light (read from it), which the glass takes on as it lands …
  const TINT = [0.035, 0.11]; // … with this much of its own colour left (from, to), so the pane reads as glass
  // Light for the glass, as in the opening: from the upper left, towards the viewer. A facet turned away from it
  // goes toward the brand's deeper blue rather than toward grey (pale glass darkened goes grey), and catches a
  // white highlight when it faces the light's reflection.
  const norm = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
  const LGT = norm(-0.35, -0.55, 0.76);
  const HV = norm(LGT[0], LGT[1], LGT[2] + 1);
  const SHADOW = [44, 112, 196];
  const WHITE = [255, 255, 255];
  const lit = (c, rx, ry) => {
    const cx = Math.cos(rx), nx = Math.sin(ry) * cx, ny = -Math.sin(rx), nz = Math.cos(ry) * cx;
    const diff = Math.abs(nx * LGT[0] + ny * LGT[1] + nz * LGT[2]);
    const spec = Math.pow(Math.abs(nx * HV[0] + ny * HV[1] + nz * HV[2]), 24) * 0.9;
    return mix(mix(c, SHADOW, 0.42 * (1 - diff) * (nz < 0 ? 1 : 0.8)), WHITE, Math.min(1, spec));
  };

  /* ---------- state ---------- */
  let R = 0; // pinned distance = the main visual's height
  let W = 0;
  let H = 0;
  let dpr = 1;
  let cx = 0, cy = 0, D = 1; // the middle of the main visual, and its half diagonal
  let held = []; // the held sections and where they stand on the screen during the pass
  let cells = []; // the pieces, in the order they land
  let lastLand = 0; // when the last piece is home: the pane is whole
  let LOCK = 0; // when it starts to open (lastLand + HOLD)
  let E = 0; // the pass's own time where the page stands
  let passing = false;
  let thru = false;
  let covered = false; // the pane whole (or opening): the main visual is switched off behind it
  let opened = false;
  let arrived = false;
  let raf = 0;
  let drawnAt = -1; // the scroll position last drawn
  const skip = new WeakSet(); // sections with an animation of their own are never held

  const open = () => {
    if (opened) return;
    opened = true;
    root.classList.add("hv-open");
    document.dispatchEvent(new Event("hv:open"));
  };
  const arrive = () => {
    if (arrived) return;
    arrived = true;
    open();
    root.classList.remove("hv-hold");
    document.dispatchEvent(new Event("hv:arrive"));
  };

  /* ---------- the pieces ---------- */
  const build = () => {
    const rnd = seeded(SEED);
    cx = W / 2;
    cy = H / 2;
    D = Math.hypot(cx, cy);
    // from the middle, along a direction, to the edge of the screen
    const edge = (a) => {
      const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
      return Math.min(c > 1e-6 ? cx / c : Infinity, s > 1e-6 ? cy / s : Infinity);
    };

    // a jittered grid of about 100 cells over the screen (its outer points stay on the edges), each cut in two
    // along one diagonal or the other, some of the triangles split again
    const S = clamp(Math.sqrt((W * H) / 100), 52, 170);
    const cols = Math.max(3, Math.round(W / S)), rows = Math.max(3, Math.round(H / S));
    const cw = W / cols, ch = H / rows;
    const grid = [];
    for (let j = 0; j <= rows; j++) {
      const row = [];
      for (let i = 0; i <= cols; i++) {
        const jx = i > 0 && i < cols ? (rnd() - 0.5) * 0.55 * cw : 0;
        const jy = j > 0 && j < rows ? (rnd() - 0.5) * 0.55 * ch : 0;
        row.push([i * cw + jx, j * ch + jy]);
      }
      grid.push(row);
    }
    const tris = [];
    const split = (t, depth) => {
      if (rnd() >= ([0.3, 0.12][depth] || 0)) return void tris.push(t);
      let e = 0, best = -1;
      for (let m = 0; m < 3; m++) {
        const a = t[m], b = t[(m + 1) % 3], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (d > best) { best = d; e = m; }
      }
      const a = t[e], b = t[(e + 1) % 3], c = t[(e + 2) % 3], s = 0.36 + 0.28 * rnd();
      const m = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
      split([a, m, c], depth + 1);
      split([m, b, c], depth + 1);
    };
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i + 1], d = grid[j + 1][i];
        if (rnd() < 0.5) { split([a, b, c], 0); split([a, c, d], 0); }
        else { split([a, b, d], 0); split([b, c, d], 0); }
      }
    }

    cells = tris.map((t) => {
      const gx = (t[0][0] + t[1][0] + t[2][0]) / 3, gy = (t[0][1] + t[1][1] + t[2][1]) / 3;
      const v = [t[0][0] - gx, t[0][1] - gy, t[1][0] - gx, t[1][1] - gy, t[2][0] - gx, t[2][1] - gy];
      const rad = Math.max(Math.hypot(v[0], v[1]), Math.hypot(v[2], v[3]), Math.hypot(v[4], v[5]));
      // how far out it lies: 0 in the middle, 1 in the corners, the edges' middles not far behind (a rounded
      // square, so the front follows the screen's shape as it closes in)
      const dx = Math.abs(gx - cx) / cx, dy = Math.abs(gy - cy) / cy;
      const d = clamp(Math.cbrt((dx * dx * dx + dy * dy * dy) / 2));
      const r = [rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd()];
      const sg = [sign(rnd), sign(rnd), sign(rnd)];
      const col = pick(rnd, GLASS);
      const land = L_IN - (L_IN - L_OUT) * d + (r[0] - 0.5) * L_JIT;
      const start = LAUNCH * r[1];
      // home, round the middle; it comes in from beyond the edge, further round (all turn the same way)
      const ah = Math.atan2(gy - cy, gx - cx), rh = Math.hypot(gx - cx, gy - cy);
      const turn = SWIRL * (0.6 + 0.5 * r[2]) * (0.55 + 0.45 * (1 - d));
      const zs = 1.18 + 0.6 * r[3]; // how much nearer the camera it starts
      return {
        gx, gy, v, rad, land, start, ah, rh, turn, zs,
        r0: edge(ah - turn) + rad * zs * 0.55 + 4 + 30 * r[4],
        rz: sg[0] * (0.25 + 0.8 * r[5]) * PI,
        rx: sg[1] * (0.4 + 1.1 * r[6]) * PI,
        ry: sg[2] * (0.4 + 1.1 * r[7]) * PI,
        col,
        alpha: 0.5 + 0.24 * r[8], // its glass on the way in
        tn: TINT[0] + (TINT[1] - TINT[0]) * r[9], // how much of its colour it keeps in the pane
        tcol: HOME, tc: "", // its colour in the pane (set by tint, from the page's light)
        // where it is now (set by pose)
        on: 0, q: 0, x: 0, y: 0, s: 1, trz: 0, trx: 0, try: 0, a: 1, z: 1, g: 0,
      };
    }).sort((a, b) => a.land - b.land);
    lastLand = cells.length ? cells[cells.length - 1].land : 0;
    LOCK = lastLand + HOLD;
    tint();
  };
  let HOME_S = rgb(HOME);
  const tint = () => {
    HOME_S = rgb(HOME);
    for (const c of cells) {
      c.tcol = mix(HOME, c.col, c.tn);
      c.tc = rgb(c.tcol);
    }
  };

  // where a piece is at the pass's time e: 0 not under way; 1 on its way in (c.a: how far its place in the pane
  // has lightened, as it nears); 2 home, in the pane (c.a: how much of it is left as the pane opens, c.z: how much
  // larger it has grown meanwhile, c.g: how much its edges catch the light); 3 home and cleared. (front: where the
  // band of light is, set for the frame before.)
  let front = 0;
  const pose = (c, e) => {
    if (e <= c.start) return (c.on = 0);
    if (e >= c.land) {
      const k = (e - c.land) / GLINT_T;
      let g = k < 1 ? 0.55 * Math.pow(1 - k, 3) : 0; // as it lands
      c.a = c.z = 1;
      if (e > LOCK) {
        const x = (front - c.rh) / (FADE * D); // the band's way past it: 0 at it, 1 cleared
        if (x >= 1) return (c.on = 3);
        const f = smooth(x);
        c.a = 1 - f;
        c.z = 1 + LIFT * f;
        g = Math.max(g, 0.4 * Math.sin(PI * clamp((x + 0.45) / 0.85))); // as the band passes over it
      }
      c.g = g;
      return (c.on = 2);
    }
    const q = (e - c.start) / (c.land - c.start);
    const u = 1 - outPow(q, 2.2); // under way at once (it starts just off the screen), a long calm settle
    const r = c.rh + (c.r0 - c.rh) * u, a = c.ah - c.turn * u;
    c.q = q;
    c.x = cx + r * Math.cos(a);
    c.y = cy + r * Math.sin(a);
    c.s = 1 + (c.zs - 1) * u;
    c.trz = c.rz * u;
    c.trx = c.rx * u;
    c.try = c.ry * u;
    c.a = smooth((q - SLOT) / (1 - SLOT));
    c.z = 1;
    c.g = 0;
    return (c.on = 1);
  };

  /* ---------- the light ---------- */
  // As the last pieces meet, a soft glow where they met; from the lock-in, a band of light (soft, not a line: it
  // passes over the text) spreading from there to past the corners, fading as it goes, the pane clearing behind
  // it. Both follow the pass's time, so played back they go the other way.
  let ga = 0, gr = 0; // the glow: how bright, how far
  let ba = 0, bw = 0; // the band: how bright, its half-width (its radius: front)
  const light = () => {
    const v = clamp((E - LOCK) / (1 - LOCK)); // how far the pane has opened
    front = D * (REACH * outPow(v, 1.5) - 0.02);
    const m = Math.min(W, H);
    const q = clamp((E - lastLand + 0.03) / 0.32);
    ga = passing && q > 0 && q < 1 ? 0.3 * smooth(q / 0.18) * (1 - smooth((q - 0.18) / 0.82)) : 0;
    gr = m * (0.2 + 0.08 * q);
    ba = passing && v > 0 && v < 1 ? 0.4 * smooth(v / 0.08) * Math.pow(1 - v, 1.2) : 0;
    bw = m * (0.035 + 0.035 * v);
  };

  /* ---------- drawing ---------- */
  // The canvas covers only the box with something on it (whole CSS pixels; its size in steps, so it is seldom
  // resized), and is moved there: a canvas the size of the screen costs every frame, however little is on it.
  const STEP = 96;
  let cbox = [0, 0, -1, -1, 1];
  let bx = 0, by = 0; // the canvas's corner on the screen
  const place = (x0, y0, x1, y1) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1));
    const w = x1 > x0 ? Math.min(W, Math.ceil((x1 - x0) / STEP) * STEP) : 0;
    const h = y1 > y0 ? Math.min(H, Math.ceil((y1 - y0) / STEP) * STEP) : 0;
    const x = Math.round(clamp(x0 - (w - (x1 - x0)) / 2, 0, W - w));
    const y = Math.round(clamp(y0 - (h - (y1 - y0)) / 2, 0, H - h));
    if (w !== cbox[2] || h !== cbox[3] || dpr !== cbox[4]) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    if (x !== cbox[0] || y !== cbox[1]) canvas.style.transform = `translate(${x}px, ${y}px)`;
    cbox = [x, y, w, h, dpr];
    if (!w || !h) return false;
    bx = x;
    by = y;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return true;
  };
  const triangle = (t) => {
    ctx.beginPath();
    ctx.moveTo(t[0], t[1]);
    ctx.lineTo(t[2], t[3]);
    ctx.lineTo(t[4], t[5]);
    ctx.closePath();
  };
  // a piece in the pane, in its place (grown by c.z round its middle), added to the path being made
  const tile = (c) => {
    const v = c.v, z = c.z;
    ctx.moveTo(c.gx + v[0] * z, c.gy + v[1] * z);
    ctx.lineTo(c.gx + v[2] * z, c.gy + v[3] * z);
    ctx.lineTo(c.gx + v[4] * z, c.gy + v[5] * z);
    ctx.closePath();
  };

  const flying = []; // the pieces on their way in, far to near
  const paint = () => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const grow = (x, y, r) => {
      if (x - r < x0) x0 = x - r;
      if (y - r < y0) y0 = y - r;
      if (x + r > x1) x1 = x + r;
      if (y + r > y1) y1 = y + r;
    };
    light();
    flying.length = 0;
    let home = 0; // pieces in the pane …
    let whole = 0; // … of them, wholly there
    if (passing) {
      for (const c of cells) {
        const st = pose(c, E);
        if (st === 1) {
          const r = c.rad * c.s + 2;
          if (c.x + r < 0 || c.y + r < 0 || c.x - r > W || c.y - r > H) { c.on = 0; continue; } // not on screen yet
          grow(c.x, c.y, r);
          flying.push(c);
          if (c.a > 0.004) { grow(c.gx, c.gy, c.rad + 2); home++; }
        } else if (st === 2) {
          grow(c.gx, c.gy, c.rad * c.z + 2);
          home++;
          if (c.a >= 1) whole++;
        }
      }
    }
    if (ga > 0.004) grow(cx, cy, gr);
    if (ba > 0.004 && front + bw > 0) grow(cx, cy, front + bw + 2);
    if (!place(x0, y0, x1, y1)) return;
    const k = dpr;

    // the pane
    if (home) {
      ctx.setTransform(k, 0, 0, k, -bx * k, -by * k);
      ctx.globalAlpha = 1;
      // the pieces wholly there, first as one shape in the page's light: so no seam between two of them shows
      // the film under the pane
      if (whole) {
        ctx.beginPath();
        for (const c of cells) if (c.on === 2 && c.a >= 1) tile(c);
        ctx.fillStyle = HOME_S;
        ctx.fill();
      }
      // each with its own faint tint of glass (those clearing, as much as is left of them; the places of those
      // arriving, as far as they have lightened)
      for (const c of cells) {
        if (!c.on || c.on > 2 || c.a < 0.004) continue;
        ctx.globalAlpha = c.a;
        ctx.fillStyle = c.tc;
        ctx.beginPath();
        tile(c);
        ctx.fill();
      }
      // their edges catching the light
      ctx.lineWidth = 1;
      ctx.lineJoin = "round";
      ctx.strokeStyle = GLINT;
      for (const c of cells) {
        if (c.on !== 2) continue;
        const g = c.g * c.a;
        if (g < 0.01) continue;
        ctx.globalAlpha = g;
        ctx.beginPath();
        tile(c);
        ctx.stroke();
      }
    }

    // the pieces on their way in: glass in two facets, each lit by how the piece is turned; nearing home it
    // flattens, settles to its own size and takes on its colour in the pane
    flying.sort((a, b) => a.s - b.s);
    for (const c of flying) {
      const m = smooth((c.q - 0.45) / 0.5);
      const near = c.s > 1 ? 1 / (1 + 0.35 * (c.s - 1)) : 1; // nearer the camera, more see-through
      // (opaque sooner than it takes the page's light: half-clear white glass over the dark film reads grey)
      const a = (c.alpha + (1 - c.alpha) * smooth((c.q - 0.3) / 0.5)) * near * smooth(c.q / 0.06);
      if (a < 0.004) continue;
      const rz = Math.cos(c.trz), sz = Math.sin(c.trz), sx = Math.cos(c.try) * c.s * k, sy = Math.cos(c.trx) * c.s * k;
      ctx.setTransform(rz * sx, sz * sx, -sz * sy, rz * sy, (c.x - bx) * k, (c.y - by) * k);
      ctx.globalAlpha = a;
      ctx.fillStyle = rgb(mix(lit(c.col, c.trx, c.try), c.tcol, m));
      triangle(c.v);
      ctx.fill();
      ctx.fillStyle = rgb(mix(lit(c.col, c.trx + 0.75, c.try - 0.55), c.tcol, m));
      ctx.beginPath();
      ctx.moveTo(c.v[0], c.v[1]);
      ctx.lineTo(c.v[2], c.v[3]);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
    }

    // the light: the glow where the last pieces met, the band going out
    if (ga > 0.004 || ba > 0.004) {
      ctx.setTransform(k, 0, 0, k, -bx * k, -by * k);
      ctx.globalAlpha = 1;
      const L = `${LIGHT[0]} ${LIGHT[1]} ${LIGHT[2]}`;
      if (ga > 0.004) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, gr);
        g.addColorStop(0, `rgb(${L} / ${ga.toFixed(3)})`);
        g.addColorStop(0.45, `rgb(${L} / ${(ga * 0.35).toFixed(3)})`);
        g.addColorStop(1, `rgb(${L} / 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, gr, 0, TAU);
        ctx.fill();
      }
      const r = front;
      if (ba > 0.004 && r + bw > 0) {
        const g = ctx.createRadialGradient(cx, cy, Math.max(0, r - bw), cx, cy, r + bw);
        g.addColorStop(0, `rgb(${L} / 0)`);
        g.addColorStop(0.55, `rgb(${L} / ${ba.toFixed(3)})`);
        g.addColorStop(1, `rgb(${L} / 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r + bw, 0, TAU);
        if (r - bw > 0) ctx.arc(cx, cy, r - bw, 0, TAU, true);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  /* ---------- layout ---------- */
  const measure = () => {
    const h = hero.offsetHeight;
    const w = hero.offsetWidth;
    if (!h || !w) return false;
    const sized = h !== R || w !== W;
    if (sized) {
      sheet.textContent =
        `@keyframes hv-pin{from{translate:0 0}to{translate:0 ${h}px}}` +
        `@keyframes hv-hold{from{translate:0 calc(${-h}px / var(--hv-z, 1))}to{translate:0 0}}` +
        // (a held section's scroll range is one of its lengths too: zoomed, unless divided back)
        `html.hv-on.hv-ready #hero{animation-range:0px ${h}px}` +
        `html.hv-on.hv-ready .hv-held{animation-range:0px calc(${h}px / var(--hv-z, 1))}`;
    }
    R = H = h;
    W = w;
    // everything that can be on screen when the pass ends is held: what reaches into the screen below the main
    // visual (the sections there, and the page-long layer of sky decorations under them)
    const [hx, hy] = offsetIn(hero, main);
    const was = new Set(held.map((x) => x.el));
    held = [];
    [...main.children].forEach((el) => {
      if (el === hero) return;
      if (!el.classList.contains("hv-held") && !skip.has(el) && getComputedStyle(el).animationName !== "none") skip.add(el);
      const [x, y] = offsetIn(el, main);
      const z = zoomOf(el);
      const on = !skip.has(el) && y - hy < 2 * R + 80 && y - hy + el.offsetHeight * z > R;
      el.classList.toggle("hv-held", on);
      if (!on && was.has(el)) el.style.removeProperty("--hv-z");
      if (on) {
        el.style.setProperty("--hv-z", z);
        held.push({ el, z, ex: x - hx, ey: y - hy - R });
      }
    });
    // the pass ends a little before a link to the first of them lands (see T1)
    const lead = held.find((x) => x.el.tagName === "SECTION");
    const pad = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + (lead ? (parseFloat(getComputedStyle(lead.el).scrollMarginTop) || 0) * lead.z : 0);
    T1 = clamp((R + (lead ? lead.ey : 0) - pad) / R - 0.015, 0.85, 0.955);
    const d = Math.min(window.devicePixelRatio || 1, 2);
    HOME = parseRGB(getComputedStyle(document.body).backgroundColor);
    if (sized || d !== dpr || !cells.length) {
      dpr = d;
      build();
    } else tint();
    root.classList.add("hv-ready");
    return true;
  };

  /* ---------- the pass ---------- */
  const begin = () => {
    passing = true;
    hero.classList.add("hv-pass");
  };
  const end = () => {
    passing = false;
    thru = covered = false;
    hero.classList.remove("hv-pass", "hv-thru", "hv-gone");
    fades.forEach((el) => { el.style.opacity = ""; });
    if (film) film.style.scale = "";
    veil.style.opacity = "";
    paint(); // the canvas empties
  };

  const step = (p) => {
    const e = (E = clamp((p - T0) / (T1 - T0)));
    // the copy and the buttons go at once
    const f = (1 - smooth(e / 0.1)).toFixed(3);
    fades.forEach((el) => { el.style.opacity = f; });
    const off = e > 0.1;
    if (off !== thru) { thru = off; hero.classList.toggle("hv-thru", off); }
    // the film: a little farther and darker as the pane closes in round it
    const g = Math.max(lastLand, 0.1);
    if (film) film.style.scale = (1 - 0.05 * smooth(e / g)).toFixed(4);
    veil.style.opacity = (0.5 * smooth((e - 0.04) / (g - 0.04))).toFixed(3);
    // the pane whole: the main visual is switched off behind it, unseen (and on again, played back, as the pane
    // starts to come apart)
    const all = e >= lastLand;
    if (all !== covered) {
      covered = all;
      hero.classList.toggle("hv-gone", all);
    }
    paint();
    // Why HackLab's entrances start behind the pane as it is about to open; the numbers count once it is half open
    if (all) open();
    if (e >= LOCK + 0.5 * (1 - LOCK)) arrive();
  };

  /* ---------- frame ---------- */
  // (drawn on a scroll, or straight after the move below scrolls the page, in the same frame)
  const render = () => {
    if (!R && !measure()) return;
    const p = clamp(scrollY / R);
    if (p === drawnAt) return; // where the page stands still (and anywhere below the pass) nothing is redone
    drawnAt = p;
    if (p >= 1) {
      arrive();
      if (passing) end();
      return;
    }
    if (p <= 0) {
      if (passing) end();
      return;
    }
    if (!passing) begin();
    step(p);
  };
  // (the wheel and touch handlers are put on or taken off here, not on the scroll event itself: reading the
  // scroll there makes the browser work out the page's styles an extra time in that frame)
  const frame = () => { raf = 0; arm(); render(); };
  const queue = () => { if (!raf) raf = requestAnimationFrame(frame); };

  /* ---------- links into the held sections ---------- */
  // The browser places a link's target by its box as drawn; while the pass is under way a held section is drawn
  // elsewhere than its place in the page (it waits behind the main visual), so a link to it (SCROLL → #intro)
  // would not move. Such links go where the browser would go without the hold: the target's place in the page,
  // less the scroll padding and its scroll margin.
  const isHeld = (el) => root.classList.contains("hv-ready") && !!el.closest(".hv-held");
  const byHash = (hash) => {
    if (hash.length < 2) return null;
    try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch (_) { return null; } // malformed
  };
  const placeOf = (el) => {
    const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const margin = (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) * zoomOf(el);
    const max = root.scrollHeight - innerHeight;
    return Math.round(clamp(offsetIn(el, document.body)[1] - pad - margin, 0, max));
  };
  const onLink = (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target instanceof Element && e.target.closest('a[href^="#"]');
    if (!a) return;
    stop(); // a link taken while the pass plays on its own goes where it says, from where the page is
    const el = byHash(a.hash);
    if (!el || !isHeld(el) || scrollY >= R) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, "", a.hash);
    const top = placeOf(el);
    // to the section the pass arrives at (SCROLL), from before its end: the pass, played through
    if (top <= R && scrollY < R * T1 - 1 && able()) return void play(1);
    scrollTo({ top, behavior: "smooth" });
  };
  document.addEventListener("click", onLink);
  // A fragment reached without a click (typed in the address bar, set by a script) is placed by the browser the
  // same wrong way, at once: corrected at once, if that left the page inside the pass (going back or forward to
  // an entry, the browser restores where it was: further down, that is left alone)
  const onHash = () => {
    const el = byHash(location.hash);
    if (!el || !isHeld(el) || scrollY >= R) return;
    const top = placeOf(el);
    if (Math.abs(scrollY - top) > 1) scrollTo({ top, behavior: "instant" });
  };
  addEventListener("hashchange", onHash);

  // The pin and the hold follow the scroll on the compositor only if the page's scroller is composited when they
  // start. While the opening keeps the page unlaid it is not, and the browser does not try again: they would run
  // on the main thread for good. So they are started afresh once the page is up; they take up the scroll where
  // it is, so nothing moves.
  let fresh = false;
  const restart = () => {
    if (fresh || !root.classList.contains("hv-ready")) return;
    fresh = true;
    root.classList.remove("hv-ready");
    void getComputedStyle(hero).animationName; // the style without them: the first ones end here
    root.classList.add("hv-ready");
  };
  const isReady = () => document.body.classList.contains("is-ready");
  // (and a page opened partway through the pass plays it on: onRest, below)
  const afterPaint = () => requestAnimationFrame(() => requestAnimationFrame(() => { restart(); onRest(); }));
  let mo = null;
  if (isReady()) afterPaint();
  else {
    mo = new MutationObserver(() => {
      if (!isReady()) return;
      mo.disconnect();
      afterPaint();
    });
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- one move, not a scrub (2026-12-19) ---------- */
  // A scroll that would go into the pass starts it, and the pass then plays through on its own: the page is
  // scrolled for it each frame, the pass's time E even in the move's (the pieces have their own easing), and drawn
  // in the same frame. It ends where the pin ends (the next section in its place) or at the top.
  let auto = null; // the move under way
  let quietTill = 0; // after it lands, wheel and touch input is ignored until this time …
  let quietMax = 0; // … pushed on by more of it (the rest of a flick), up to this time
  let quietTimer = 0;
  let locked = false;
  let rest = scrollY; // where the page last came to rest outside the pass
  let gone = false; // torn down
  const QUIET = 200; // ms
  const QUIET_MAX = 700; // ms
  const able = () => !gone && R > 0 && root.classList.contains("hv-ready") && isReady() && !document.body.classList.contains("is-open");
  const busy = () => !!auto || performance.now() < quietTill;
  // The page's own scrolling, stopped (html.hv-lock, css): only where input cannot be cancelled one event at a
  // time (a touch, which goes on into a fling once let go; a flick the browser has already let go of, or the
  // scroll bar, found when the page has moved under the pass). Otherwise the scroll bar stays as it is.
  const lock = (on) => {
    if (on === locked) return;
    locked = on;
    root.classList.toggle("hv-lock", on);
  };
  const eAt = (y) => clamp((y / R - T0) / (T1 - T0)); // the pass's time with the page at y
  const yAt = (e) => R * (T0 + (T1 - T0) * clamp(e));

  // dir 1: on to the next section; -1: back to the main visual
  const play = (dir) => {
    if (auto || !able()) return;
    const y0 = scrollY;
    const e0 = eAt(y0);
    const e1 = dir > 0 ? 1 : 0;
    // going back from a little way into the next section, the page first scrolls back to where the pass ends
    // (as part of the same move: its first share)
    const over = dir < 0 ? Math.max(0, y0 - R) : 0;
    const span = Math.abs(e1 - e0);
    auto = {
      dir, y0, e0, e1,
      s1: over > 0 ? over / (over + R * span) : 0,
      d: DURATION * (0.4 + 0.6 * clamp(span + over / R)), // from part of the way: a shorter move
      at: 0, // its own clock (ms)
      last: -1, // the last frame's time
      y: -1, // where it last put the page
      raf: 0,
    };
    clearTimeout(quietTimer);
    quietTill = 0;
    auto.raf = requestAnimationFrame(drive);
  };
  const drive = (now) => {
    const m = auto;
    if (!m) return;
    m.raf = 0;
    // Its own clock: the first frame already moves, and a frame that comes very late (a stall: there is more to
    // draw at some points of the pass, on a slow machine) moves it on by no more than 100 ms, so the pass slows
    // there for a moment rather than skipping a part of it.
    m.at = m.last < 0 ? 1000 / 60 : m.at + Math.min(now - m.last, 100);
    m.last = now;
    // moved meanwhile by something else (a flick the browser would not let go of, the scroll bar): the page's
    // own scrolling stops until the move is over
    if (m.y >= 0 && Math.abs(scrollY - m.y) > 2) lock(true);
    const x = clamp(m.at / m.d);
    let y;
    if (x >= 1) y = m.dir > 0 ? R : 0;
    else if (x < m.s1) y = m.y0 + (R - m.y0) * smooth(x / m.s1);
    else y = yAt(m.e0 + (m.e1 - m.e0) * (m.s1 ? (x - m.s1) / (1 - m.s1) : x));
    scrollTo({ top: y, behavior: "instant" });
    m.y = scrollY;
    render();
    if (auto !== m) return; // (torn down while drawing)
    if (x < 1) m.raf = requestAnimationFrame(drive);
    else land();
  };
  const land = () => {
    auto = null;
    rest = scrollY;
    const now = performance.now();
    quietTill = now + QUIET;
    quietMax = now + QUIET_MAX;
    clearTimeout(quietTimer);
    quietTimer = setTimeout(unquiet, QUIET);
  };
  const unquiet = () => {
    const left = quietTill - performance.now();
    if (left > 1) return void (quietTimer = setTimeout(unquiet, left));
    quietTimer = 0;
    lock(false);
  };
  // a link taken meanwhile, or the pass torn down: the move stops where it is
  const stop = () => {
    if (!auto) return;
    if (auto.raf) cancelAnimationFrame(auto.raf);
    auto = null;
    clearTimeout(quietTimer);
    quietTill = 0;
    lock(false);
  };

  // Which way a scroll of dy pixels from here would play the pass, if at all: down, from anywhere before the
  // pass's end; up, from anywhere it would end inside the pass (the top of Why HackLab, or a little below it).
  const wants = (dy) => {
    const y = scrollY;
    if (dy > 0) return y < R * T1 - 1 ? 1 : 0;
    if (dy < 0) return y > 0.5 && y + dy < R ? -1 : 0;
    return 0;
  };
  // a box of its own the scroll would go to first
  const scrollsInside = (el, dy) => {
    for (let n = el instanceof Element ? el : null; n && n !== document.body && n !== root; n = n.parentElement) {
      const oy = getComputedStyle(n).overflowY;
      if ((oy === "auto" || oy === "scroll") && n.scrollHeight > n.clientHeight + 1) {
        if (dy > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0) return true;
      }
    }
    return false;
  };
  const swallow = (e) => {
    if (e.cancelable) e.preventDefault();
    else lock(true);
    if (!auto) quietTill = Math.min(quietMax, performance.now() + QUIET);
  };

  const onWheel = (e) => {
    if (e.ctrlKey || !able()) return; // (ctrl: zooming)
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (busy()) return void swallow(e);
    const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? vh : 1);
    const dir = wants(dy);
    if (!dir || scrollsInside(e.target, dy)) return;
    if (e.cancelable) e.preventDefault();
    else lock(true);
    play(dir);
  };

  // the keys that scroll the page, and by how much (a share of the screen below 1)
  const KEYS = { ArrowDown: 40, ArrowUp: -40, PageDown: 0.875, PageUp: -0.875, " ": 0.875 };
  const onKey = (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !(e.key in KEYS)) return;
    const t = e.target instanceof Element ? e.target : null;
    if (t && t.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
    if (e.key === " " && t && t.closest('button, summary, [role="button"], [role="checkbox"], [role="switch"]')) return;
    if (!able()) return;
    if (auto) return void e.preventDefault();
    let dy = KEYS[e.key];
    if (Math.abs(dy) < 1) dy *= vh;
    if (e.key === " " && e.shiftKey) dy = -dy;
    const dir = wants(dy);
    if (!dir) return;
    e.preventDefault();
    play(dir);
  };

  let touch = null;
  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, ly: t.clientY, way: 0, el: e.target } : null;
  };
  const onTouchMove = (e) => {
    if (e.touches.length !== 1 || !able()) return;
    if (busy()) return void swallow(e);
    if (!touch) return;
    const t = e.touches[0];
    const dy = touch.ly - t.clientY; // since the last move (down the page: > 0)
    touch.ly = t.clientY;
    if (!touch.way) {
      const ax = Math.abs(t.clientX - touch.x), ay = Math.abs(t.clientY - touch.y);
      if (ax < 3 && ay < 3) return;
      touch.way = ay >= ax ? 1 : 2; // 1: up or down the page
    }
    if (touch.way !== 1) return;
    const dir = wants(dy);
    if (!dir || scrollsInside(touch.el, dy)) return;
    if (e.cancelable) e.preventDefault();
    lock(true); // a touch goes on into a fling once let go: stopped for the move
    play(dir);
  };

  // Wheel and touch handlers that may cancel make the browser wait for the page before it scrolls: they are
  // there only near the pass, not over the rest of the page.
  let armed = false;
  let vh = innerHeight; // the screen's height, kept from its last change (read on a scroll it costs a style pass)
  const onResize = () => { vh = innerHeight; };
  const arm = () => {
    const on = !gone && scrollY < R + vh;
    if (on === armed) return;
    armed = on;
    const how = on ? "addEventListener" : "removeEventListener";
    window[how]("wheel", onWheel, { passive: false });
    window[how]("touchmove", onTouchMove, { passive: false });
  };

  // The page come to rest inside the pass some other way (the scroll bar, a search on the page, a script): the
  // pass plays on from there, the way the page was going.
  const onRest = () => {
    if (auto || busy() || !able()) return;
    const y = scrollY;
    if (y > 0.5 && y < R * T1 - 1) return void play(y >= rest ? 1 : -1);
    rest = y;
  };
  let restTimer = 0;
  const onScroll = () => {
    queue();
    if (!("onscrollend" in window)) { clearTimeout(restTimer); restTimer = setTimeout(onRest, 160); }
  };
  addEventListener("resize", onResize);
  addEventListener("keydown", onKey);
  addEventListener("touchstart", onTouchStart, { passive: true });
  addEventListener("scrollend", onRest);
  arm();

  addEventListener("scroll", onScroll, { passive: true });
  const ro = new ResizeObserver(() => {
    // not laid out yet while the opening plays; if it never is, nothing may wait for the pass
    if (!measure()) return void (document.body.classList.contains("is-loading") || arrive());
    drawnAt = -1; // new size: draw again even where the page stands still
    queue();
    arm();
  });
  ro.observe(hero);

  // back to plain scrolling: with reduced motion switched on while the page is open
  function teardown() {
    stop();
    clearTimeout(quietTimer);
    quietTill = 0;
    lock(false);
    removeEventListener("scroll", onScroll);
    removeEventListener("resize", onResize);
    removeEventListener("keydown", onKey);
    removeEventListener("touchstart", onTouchStart);
    removeEventListener("scrollend", onRest);
    clearTimeout(restTimer);
    document.removeEventListener("click", onLink);
    removeEventListener("hashchange", onHash);
    ro.disconnect();
    mo?.disconnect();
    if (raf) cancelAnimationFrame(raf);
    gone = true;
    arm(); // (gone: the wheel and touch handlers come off)
    if (passing) end();
    canvas.remove();
    veil.remove();
    sheet.remove();
    [...main.children].forEach((el) => { el.classList.remove("hv-held"); el.style.removeProperty("--hv-z"); });
    fades.forEach((el) => el.classList.remove("hv-fade"));
    root.classList.remove("hv-on", "hv-ready");
    arrive();
  }
  reduce.addEventListener?.("change", () => { if (reduce.matches) teardown(); });
})();
