/* ==========================================================
   HAKKU LABO, K.K. — from the main visual into Why HackLab: the light gathers (2026-12-19, fourth version)
   A sibling of the opening (js/intro.js), where pieces of glass fly in from all round, meet in the light and the
   page opens from the middle: here the glass and the light gather over the page being left, and the next one
   opens from where they meet. Fourth version, refined from the third (a pane of tiles): one gesture each way,
   played forward both ways, softer and calmer.
   - Gather: the light of the page closes in from the edges toward the middle as an ellipse of the screen's own
     shape with a soft, faintly lit edge, slowly at first, then drawn in faster. About seventy slivers of clear
     glass ride its edge (fewer on a phone), all turning a little the same way and tumbling slowly, so their
     faces flash as they turn to the light; smaller as they go deeper, and gone into the light before the middle.
     The film recedes a little; the copy and the buttons go at once.
   - Meet: halfway, the light shuts in the middle with a soft glow; the main visual is switched off behind it.
   - Open: the next page opens from the middle, fast at first, then slowing to the corners, the light's edge
     catching the light as it goes. Why HackLab's entrances play as it opens.
   - Back up from Why HackLab the same gesture plays forward again, not in reverse: the glass and the light gather
     over Why HackLab, and the main visual opens from the middle, the film settling to its size and the copy back
     as it does.
   What draws: the light and the glass on one canvas fixed over the page (under the header), sized to what is on
   it. The main visual is never cut or masked (a mask redrawn every frame halves the frame rate on a machine
   without a GPU); nothing is moved but the film (a little farther); no blur, no backdrop filter.
   How it is driven (since 2026-12-19, kept from the second version): the first scroll down at the main visual
   (wheel, touch, keys, the SCROLL link) starts the pass and it plays through on its own, in a set time, to Why
   HackLab; the first scroll up from the top of Why HackLab plays the way back. The script scrolls the page for
   it frame by frame; the main visual is pinned and the sections below it are held where the pass ends
   (scroll-linked CSS animations in css/hero-pass.css, keyframes written here in pixels), so the page keeps its
   layout and anchors, and all that follows the scroll still does. Input that comes while it plays (and the rest
   of the same flick once it lands) is ignored.
   Nothing runs with reduced motion or without scroll-linked animations: the page then scrolls as before.
   Undo: copy js/hero-pass.js, css/hero-pass.css, js/main.js and index.html back from
   previous/hero-glass-before-2026-12-19/ (the third version, a pane of tiles), or from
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
  const content = hero.querySelector(".hero__content");
  // what fades as the pass starts: the copy, the film's buttons, the SCROLL cue
  const controls = [...hero.querySelectorAll(".hero__ctrls, .hero__scroll")];
  if (!hero.querySelector(".hero__ctrls")) controls.push(...hero.querySelectorAll(".hero__vbtn"));
  const fades = [content, ...controls].filter(Boolean);

  // the glass and the light: one canvas fixed over the page, under the header
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.className = "hv-glass";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  const sheet = document.createElement("style");
  sheet.id = "hv-keyframes";
  document.head.appendChild(sheet);

  // the next sections' entrances wait for the pass (js/main.js): Why HackLab's start as it opens in the light
  // ("hv:open"), the counting numbers once it is mostly open ("hv:arrive")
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
  const DURATION = 1300; // ms, played on its own
  const MEET = 0.5; // the light and the glass meet in the middle: the main visual before, Why HackLab after
  // The clear opening in the light is an ellipse of the screen's own shape, measured in shares of the half
  // diagonal along it (1: through the corners). It is open past the corners at either end of the pass.
  const H_OUT = 1.02;
  const H_SHUT = -0.08; // and how far past shut it goes at the meeting (shut there for a frame or two)
  const SWIRL = 0.7; // how far round the glass turns on its way in (radians)

  // the opening at the pass's time e: closing on the middle before the meeting, opening from it after; fastest at
  // the meeting (drawn in, then let go), calm at either end
  const opening = (e) => {
    const u = e < MEET ? (MEET - e) / MEET : (e - MEET) / (1 - MEET);
    const g = 0.45 * outPow(u, 2) + 0.55 * clamp(u);
    return H_SHUT + (H_OUT - H_SHUT) * g;
  };
  // the light's soft edge, in the same shares: wide while the opening is wide, crisper as it nears shut, so the
  // last of the page closes like an iris rather than blurring away
  const softAt = (h) => 0.17 * (0.3 + 0.7 * clamp(h / 0.7));

  /* ---------- colours ---------- */
  // clear glass in the brand's light blues (as the opening's, lighter: this is a way into a light page)
  const DEEP = [10, 98, 196], ACC = [36, 144, 243], CYAN = [0, 199, 241], LIGHT = [124, 192, 255], PALE = [214, 233, 255], ICE = [236, 245, 255];
  const GLASS = [[ICE, 0.34], [PALE, 0.32], [LIGHT, 0.22], [ACC, 0.08], [CYAN, 0.03], [DEEP, 0.01]];
  const EDGE = "rgb(206 233 255)"; // the glass's edges, catching the light
  const RIM = [176, 216, 255]; // the light's edge
  let HOME = [247, 251, 255]; // the page's own light (read from it): the light that closes in
  let HOME_C = "247 251 255";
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
  let cx = 0, cy = 0; // the middle of the main visual
  let AX = 1, AY = 1; // the opening's half axes for a share of 1
  let held = []; // the held sections and where they stand on the screen during the pass
  let shards = []; // the pieces of glass, far to near
  let E = 0; // the pass's own time where the page stands
  let way = 1; // which way the page is going through the pass: the glass comes in over the page being left
  let passing = false;
  let thru = false;
  let past = false; // past the meeting: the main visual is switched off (Why HackLab opens in the light)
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

  /* ---------- the glass ---------- */
  // About seventy slivers (fewer on a phone), evenly round the screen with some scatter. Each rides the light's
  // edge at its own depth into it (some ahead of it over the page still seen, most in it), turning a little with
  // the others, tumbling slowly, so it flashes as a face turns to the light.
  const build = () => {
    const rnd = seeded(SEED);
    cx = W / 2;
    cy = H / 2;
    AX = cx * Math.SQRT2;
    AY = cy * Math.SQRT2;
    const n = Math.round(clamp((W + H) / 30, 36, 96));
    const base = Math.sqrt(W * H);
    shards = [];
    for (let i = 0; i < n; i++) {
      const r = [rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd()];
      // three points round its middle, at uneven angles and lengths, stretched along one way: a sliver
      const size = base * (0.016 + 0.05 * r[0] * r[0]);
      const st = 1.6 + 1.6 * rnd(), sa = TAU * rnd(), sc = Math.cos(sa), ss = Math.sin(sa);
      const p = [];
      let a = TAU * rnd();
      for (let m = 0; m < 3; m++) {
        const l = size * (0.55 + 0.45 * rnd());
        const x = Math.cos(a) * l, y = Math.sin(a) * l;
        const u = (x * sc + y * ss) * st, w = -x * ss + y * sc;
        p.push(u * sc - w * ss, u * ss + w * sc);
        a += 1.7 + 0.9 * rnd();
      }
      const gx = (p[0] + p[2] + p[4]) / 3, gy = (p[1] + p[3] + p[5]) / 3;
      const v = [p[0] - gx, p[1] - gy, p[2] - gx, p[3] - gy, p[4] - gx, p[5] - gy];
      shards.push({
        v,
        rad: Math.max(Math.hypot(v[0], v[1]), Math.hypot(v[2], v[3]), Math.hypot(v[4], v[5])),
        th: (TAU * (i + 0.8 * r[1])) / n,
        k: 0.84 + 0.46 * Math.pow(r[2], 1.4), // its depth into the light: < 1 ahead of its edge
        turn: SWIRL * (0.75 + 0.5 * r[3]),
        near: r[4], // how near the camera it starts
        rz: TAU * r[5],
        spin: sign(rnd) * (0.5 + 1.2 * r[6]),
        rx: 0.45 + 0.8 * r[7],
        ry: 0.45 + 0.8 * r[8],
        ph: TAU * r[9],
        ph2: TAU * rnd(),
        col: pick(rnd, GLASS),
        alpha: 0.26 + 0.2 * rnd(),
        x: 0, y: 0, s: 1, a: 0, trz: 0, trx: 0, try: 0,
      });
    }
    shards.sort((a, b) => a.near - b.near);
  };

  // where a piece is, cl of the way in (0 at the far end of the pass, 1 at the meeting), with the opening at h
  const pose = (c, cl, h) => {
    const rho = Math.max(0, h) * c.k;
    const a = c.th + c.turn * Math.pow(cl, 1.5);
    c.x = cx + rho * AX * Math.cos(a);
    c.y = cy + rho * AY * Math.sin(a);
    // smaller as it goes deeper toward the middle; the nearest ones start much nearer the camera (larger, clearer)
    const near = c.near * c.near * (1 - cl) * (1 - cl);
    c.s = (0.35 + 0.65 * clamp(h / H_OUT)) * (1 + 1.3 * near);
    c.trz = c.rz + c.spin * cl;
    c.trx = c.rx * Math.sin(2.6 * cl + c.ph);
    c.try = c.ry * Math.sin(2.1 * cl + c.ph2);
    // in as it comes on, and gone into the light as the opening shuts
    c.a = (c.alpha / (1 + 0.9 * near)) * smooth(cl / 0.1) * smooth((h + 0.02) / 0.24);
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

  const drawn = []; // the pieces on screen this frame
  const paint = () => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const grow = (x, y, r) => {
      if (x - r < x0) x0 = x - r;
      if (y - r < y0) y0 = y - r;
      if (x + r > x1) x1 = x + r;
      if (y + r > y1) y1 = y + r;
    };
    const h = opening(E);
    const m = Math.min(W, H);
    // the light: from the corners in (h < 1), until it has gone past them again
    const fog = passing && h < 1;
    const sf = softAt(h);
    // its edge, catching the light; fading as it shuts and as it leaves the corners
    const rc = h + 0.3 * sf, rw = 0.33 * sf;
    const ra = passing ? 0.26 * smooth((rc + rw) / 0.08) * smooth((H_OUT + 0.02 - h) / 0.18) : 0;
    // a soft light where they meet
    const q = Math.abs(E - MEET);
    const ga = passing ? 0.3 * (1 - smooth(q / 0.14)) : 0;
    const gr = m * (0.2 + 0.4 * q);
    // the glass, over the page being left
    drawn.length = 0;
    const leaving = way > 0 ? E < MEET : E > MEET;
    if (passing && leaving) {
      const cl = 1 - (E < MEET ? (MEET - E) / MEET : (E - MEET) / (1 - MEET));
      for (const c of shards) {
        pose(c, cl, h);
        if (c.a < 0.004) continue;
        const r = c.rad * c.s * 1.4 + 2;
        if (c.x + r < 0 || c.y + r < 0 || c.x - r > W || c.y - r > H) continue;
        grow(c.x, c.y, r);
        drawn.push(c);
      }
    }
    if (fog) grow(cx, cy, 2 * Math.max(W, H));
    if (ga > 0.004) grow(cx, cy, gr);
    if (!place(x0, y0, x1, y1)) return;
    const k = dpr;

    if (fog) {
      // drawn round the middle with the screen's shape: one unit is the opening's share of 1
      ctx.setTransform(k * AX, 0, 0, k * AY, (cx - bx) * k, (cy - by) * k);
      ctx.globalAlpha = 1;
      const ex = cx / AX + 0.01, ey = cy / AY + 0.01;
      const r1 = h + sf;
      ctx.beginPath();
      ctx.rect(-ex, -ey, 2 * ex, 2 * ey);
      if (r1 <= 0) {
        ctx.fillStyle = `rgb(${HOME_C})`;
        ctx.fill();
      } else {
        // clear inside the opening (not drawn at all), the page's light outside it, a soft edge between
        const r0 = Math.max(0, h);
        const g = ctx.createRadialGradient(0, 0, r0, 0, 0, r1);
        for (let i = 0; i <= 6; i++) {
          const t = i / 6;
          g.addColorStop(t, `rgb(${HOME_C} / ${smooth((r0 + (r1 - r0) * t - h) / sf).toFixed(3)})`);
        }
        ctx.fillStyle = g;
        if (r0 > 0) {
          ctx.moveTo(r0, 0);
          ctx.arc(0, 0, r0, 0, TAU);
        }
        ctx.fill("evenodd");
      }
      if (ra > 0.004 && rc + rw > 0) {
        const i0 = Math.max(0, rc - rw), o = rc + rw;
        const g = ctx.createRadialGradient(0, 0, i0, 0, 0, o);
        const L = `${RIM[0]} ${RIM[1]} ${RIM[2]}`;
        g.addColorStop(0, `rgb(${L} / 0)`);
        g.addColorStop(clamp((rc - i0) / (o - i0), 0.01, 0.99), `rgb(${L} / ${ra.toFixed(3)})`);
        g.addColorStop(1, `rgb(${L} / 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, o, 0, TAU);
        if (i0 > 0) {
          ctx.moveTo(i0, 0);
          ctx.arc(0, 0, i0, 0, TAU, true);
        }
        ctx.fill();
      }
    }

    // the glass: two facets, each lit by how the piece is turned, and its edges catching the light
    for (const c of drawn) {
      const rz = Math.cos(c.trz), sz = Math.sin(c.trz), sx = Math.cos(c.try) * c.s * k, sy = Math.cos(c.trx) * c.s * k;
      ctx.setTransform(rz * sx, sz * sx, -sz * sy, rz * sy, (c.x - bx) * k, (c.y - by) * k);
      const v = c.v;
      ctx.globalAlpha = c.a;
      ctx.fillStyle = rgb(lit(c.col, c.trx, c.try));
      ctx.beginPath();
      ctx.moveTo(v[0], v[1]);
      ctx.lineTo(v[2], v[3]);
      ctx.lineTo(v[4], v[5]);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = Math.min(1, c.a * 2);
      ctx.lineWidth = 1 / c.s;
      ctx.lineJoin = "round";
      ctx.strokeStyle = EDGE;
      ctx.stroke();
      // (the second facet only a little off the first: glass, not a folded paper dart)
      ctx.globalAlpha = c.a;
      ctx.fillStyle = rgb(lit(c.col, c.trx + 0.35, c.try - 0.25));
      ctx.beginPath();
      ctx.moveTo(v[0], v[1]);
      ctx.lineTo(v[2], v[3]);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
    }

    if (ga > 0.004) {
      ctx.setTransform(k, 0, 0, k, -bx * k, -by * k);
      ctx.globalAlpha = 1;
      const L = `${LIGHT[0]} ${LIGHT[1]} ${LIGHT[2]}`;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, gr);
      g.addColorStop(0, `rgb(${L} / ${ga.toFixed(3)})`);
      g.addColorStop(0.45, `rgb(${L} / ${(ga * 0.35).toFixed(3)})`);
      g.addColorStop(1, `rgb(${L} / 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, gr, 0, TAU);
      ctx.fill();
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
    HOME_C = HOME.map(Math.round).join(" ");
    if (sized || d !== dpr || !shards.length) {
      dpr = d;
      build();
    }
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
    thru = past = false;
    hero.classList.remove("hv-pass", "hv-thru", "hv-gone");
    fades.forEach((el) => { el.style.opacity = ""; });
    if (film) film.style.scale = "";
    paint(); // the canvas empties
  };

  const step = (p) => {
    const e = clamp((p - T0) / (T1 - T0));
    // (moved some other way than the pass's own move, the scroll bar: its way is the page's)
    if (!auto && Math.abs(e - E) > 1e-4) way = e > E ? 1 : -1;
    E = e;
    // the copy and the buttons: gone at once on the way in; back as the film settles on the way back
    const f = (1 - smooth(e / 0.14)).toFixed(3);
    fades.forEach((el) => { el.style.opacity = f; });
    const off = e > 0.14;
    if (off !== thru) { thru = off; hero.classList.toggle("hv-thru", off); }
    // the film: a little farther as the light closes in round it (settling back as it opens, on the way back)
    if (film) film.style.scale = (1 - 0.06 * smooth(e / MEET)).toFixed(4);
    // past the meeting the main visual is switched off: the light covers the screen there
    const on = e >= MEET;
    if (on !== past) {
      past = on;
      hero.classList.toggle("hv-gone", on);
    }
    paint();
    // Why HackLab's entrances start as it opens; the numbers count once it is mostly open
    if (on) open();
    if (e >= MEET + 0.6 * (1 - MEET)) arrive();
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
    way = dir;
    // (the header stays as it is while the pass plays: js/main.js)
    root.classList.add("hv-move");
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
    root.classList.remove("hv-move");
  };
  // a link taken meanwhile, or the pass torn down: the move stops where it is
  const stop = () => {
    if (!auto) return;
    if (auto.raf) cancelAnimationFrame(auto.raf);
    auto = null;
    clearTimeout(quietTimer);
    quietTill = 0;
    lock(false);
    root.classList.remove("hv-move");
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
    sheet.remove();
    [...main.children].forEach((el) => { el.classList.remove("hv-held"); el.style.removeProperty("--hv-z"); });
    fades.forEach((el) => el.classList.remove("hv-fade"));
    root.classList.remove("hv-on", "hv-ready", "hv-move");
    arrive();
  }
  reduce.addEventListener?.("change", () => { if (reduce.matches) teardown(); });
})();
