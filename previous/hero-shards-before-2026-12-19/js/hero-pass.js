/* ==========================================================
   HAKKU LABO, K.K. — from the main visual into Why HackLab: through the full stop (2026-12-18, second version)
   After keitodaze.jp, where the camera flies at the hero word and through the hole of its last letter, and comes
   out in the next scene. Here the word is the main visual's own title, 丁寧に作り、長く守る。, and the hole is
   the full stop that ends it: a ring in the title's sky blue.
   Over the first screen of scrolling (the main visual is pinned, the sections behind it held where the pass
   ends: scroll-linked CSS animations in css/hero-pass.css, keyframes written here in pixels):
   - the camera moves in on the full stop and turns to face it; the rest of the copy falls away, the title's
     letters glide past and dissolve, the film comes a little nearer and the shade over it lifts;
   - light opens inside the full stop: Why HackLab, live and in place, seen through it, smaller for being
     farther away; the ring grows and drifts to the middle of the screen;
   - the camera passes through the ring: its face goes past the edges of the screen, then its inner wall,
     lit from the far end, until the far rim leaves too and Why HackLab is in its place.
   One camera drives it all (positions on a line toward the ring, each layer scaled by its depth), at an even
   rate of zoom of the ring's far rim, easing in at the start and slowing a little through the ring.
   What draws: the title and the ring on one canvas, sized to what is on it (hidden outside the pass); the
   held sections, moved and scaled as one plane and cut to the opening by a circle; the film and the copy,
   moved as layers. No blur, no backdrop filter, and the film is never cut (that halves the frame rate here
   without a GPU): it is covered by the ring, then hidden.
   The scroll distance is the main visual's own height, so the page keeps its layout and anchors. Nothing runs
   with reduced motion, without scroll-linked animations, or if the title does not end in 。: the page then
   scrolls as before.
   One move, not a scrub (2026-12-19): the pass no longer follows the scroll bit by bit. The first scroll down
   at the main visual (wheel, touch, keys, the SCROLL link) starts it, and it plays through on its own, in a set
   time, to Why HackLab; the first scroll up from the top of Why HackLab plays it back to the main visual. The
   script scrolls the page for it, frame by frame, so all that follows the scroll above still does. Input that
   comes while it plays (and the rest of the same flick once it lands) is ignored. Undo: copy js/hero-pass.js,
   css/hero-pass.css and index.html back from previous/hero-snap-before-2026-12-19/.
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
  const title = hero.querySelector(".hero__title");
  if (!content || !title || !/。\s*$/.test(title.textContent)) return;
  const copy = [...content.children].filter((el) => el !== title);
  const controls = [...hero.querySelectorAll(".hero__vbtn, .hero__scroll")];

  // the title and the ring: one canvas over the film and its shade, under the copy
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.className = "hv-dot";
  canvas.setAttribute("aria-hidden", "true");
  if (shade) shade.after(canvas);
  else hero.prepend(canvas);

  const sheet = document.createElement("style");
  sheet.id = "hv-keyframes";
  document.head.appendChild(sheet);

  // the next sections' entrances wait for the pass (js/main.js): Why HackLab's start with it ("hv:open"),
  // the rest once the camera is through ("hv:arrive")
  root.classList.add("hv-on", "hv-hold");
  // what fades as the camera moves in (named, so the pass's styles reach them without restyling the whole page)
  [...copy, ...controls].forEach((el) => el.classList.add("hv-fade"));

  /* ---------- helpers ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const rgb = (c, a = 1) => `rgb(${Math.round(c[0])} ${Math.round(c[1])} ${Math.round(c[2])}${a < 1 ? ` / ${a.toFixed(3)}` : ""})`;
  const parseRGB = (s) => (String(s).match(/[\d.]+/g) || [255, 255, 255]).slice(0, 3).map(Number);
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

  /* ---------- timing (shares of the pinned distance) ---------- */
  const T0 = 0.012; // the camera starts after the first pixels of scrolling
  // The ring's far rim leaves the screen at T1 (measured): a little before the place where a link to the next
  // section lands (the pin's end, less the header's scroll padding), so the SCROLL cue and a link from another
  // page arrive with the camera through. From there to the pin's end nothing moves.
  let T1 = 0.955;
  const IRIS = 0.07; // the light opens inside the full stop over this
  // The ring's depth, against the camera's distance from it when its hole first fills the screen: how long the
  // inner wall is seen. 1.25: the far rim is at 45 % of the screen when the face leaves it.
  const TUBE = 1.25;
  const FILM_DEPTH = 12; // the film, behind the title, in camera distances: it comes 8 % nearer by the end

  // The camera's pace: an even rate of zoom of the ring's far rim, eased in over the first 22 %, and 40 %
  // slower by the end (the pass through the ring is the moment to dwell on). As a table: share of the zoom
  // done against share of the time.
  const PACE = (() => {
    const n = 512;
    const acc = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n;
      acc[i + 1] = acc[i] + smooth(x / 0.22) * (1 - 0.4 * smooth((x - 0.58) / 0.42));
    }
    return acc.map((a) => a / acc[n]);
  })();
  const pace = (x) => {
    x = clamp(x) * 512;
    const i = Math.min(511, Math.floor(x));
    return PACE[i] + (PACE[i + 1] - PACE[i]) * (x - i);
  };
  // pace, the other way: the share of the time at which the camera has done e of its zoom
  const unpace = (e) => {
    e = clamp(e);
    let lo = 0, hi = 512;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (PACE[m] <= e) lo = m;
      else hi = m;
    }
    const d = PACE[hi] - PACE[lo];
    return (lo + (d > 0 ? clamp((e - PACE[lo]) / d) : 0)) / 512;
  };

  // Played on its own (below), the pass takes DURATION, and the camera's zoom follows MOVE over it, in place of
  // the scroll: under way at once (eased in over the first 16 % of the time), even, then a long, soft landing
  // from 40 % on (the pass through the ring, and Why HackLab settling, are what it slows for).
  const DURATION = 1300; // ms
  const MOVE = (() => {
    const n = 256;
    const acc = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n;
      acc[i + 1] = acc[i] + smooth(x / 0.16) * (1 - smooth((x - 0.4) / 0.6));
    }
    return acc.map((a) => a / acc[n]);
  })();
  const move = (x) => {
    x = clamp(x) * 256;
    const i = Math.min(255, Math.floor(x));
    return MOVE[i] + (MOVE[i + 1] - MOVE[i]) * (x - i);
  };

  /* ---------- colours ---------- */
  // the face takes the full stop's own colour (read from the page); the inner wall is lit from the far end,
  // by the page beyond, and darkens toward the front lip
  let FACE = [168, 220, 255];
  const WHITE = [255, 255, 255];
  const LIP_FRONT = [90, 152, 222];
  const INK = [6, 18, 38]; // the main visual's ink, for the ring's shadow on the film
  const WALL_MID = [146, 200, 246];
  const LIP_BACK = [242, 249, 255];
  const wallTone = (d) => (d < 0.55 ? mix(LIP_FRONT, WALL_MID, smooth(d / 0.55)) : mix(WALL_MID, LIP_BACK, smooth((d - 0.55) / 0.45)));
  let GROUND = [247, 251, 255]; // the page's own ground (body), under the parts of the sections with none

  /* ---------- state ---------- */
  let R = 0; // pinned distance = the main visual's height
  let W = 0;
  let H = 0;
  let dpr = 1;
  let held = []; // the held sections and where they stand on the screen during the pass
  let G = null; // the title as drawn: glyphs, the full stop's ring, the copy's box
  let K = null; // the camera's constants for this screen and title
  let FOCUS = 0; // how far below its place the page beyond is seen at first, so its title is in the ring
  let passing = false;
  let thru = false;
  let covered = false;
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

  /* ---------- layout ---------- */
  const measure = () => {
    const h = hero.offsetHeight;
    const w = hero.offsetWidth;
    if (!h || !w) return false;
    if (h !== R || w !== W) {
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
    const was = new Set(held.map((h) => h.el));
    held = [];
    [...main.children].forEach((el) => {
      if (el === hero) return;
      if (!el.classList.contains("hv-held") && !skip.has(el) && getComputedStyle(el).animationName !== "none") skip.add(el);
      const [x, y] = offsetIn(el, main);
      const z = zoomOf(el);
      const on = !skip.has(el) && y - hy < 2 * R + 80 && y - hy + el.offsetHeight * z > R;
      el.classList.toggle("hv-held", on);
      if (!on && was.has(el)) { el.style.transform = ""; el.style.clipPath = ""; el.style.removeProperty("--hv-z"); }
      // during the pass a held section stands where it will be when the pass ends, one screen up
      if (on) {
        el.style.setProperty("--hv-z", z);
        held.push({ el, z, ex: x - hx, ey: y - hy - R, w: el.offsetWidth * z, h: el.offsetHeight * z });
      }
    });
    // the first section is the one seen through the ring; the others (and the sky layer) only show once the ring
    // covers the screen (css): until then there is nothing of theirs to see in the opening, and each cut layer
    // costs the compositor a pass of its own
    const lead = held.find((h) => h.el.tagName === "SECTION");
    [...main.children].forEach((el) => el.classList.toggle("hv-lead", !!lead && el === lead.el));
    // the pass ends a little before a link to that section lands (see T1)
    const pad = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + (lead ? (parseFloat(getComputedStyle(lead.el).scrollMarginTop) || 0) * lead.z : 0);
    T1 = clamp((R + (lead ? lead.ey : 0) - pad) / R - 0.015, 0.85, 0.955);
    // The ring ends in the middle of the screen; what is seen through it on the way is the next section's
    // title (the page beyond starts lower by FOCUS, and rises into its place as the opening widens).
    const head = lead && lead.el.querySelector("h2");
    FOCUS = 0;
    if (head) {
      const [, ty] = offsetIn(head, lead.el);
      FOCUS = clamp(H / 2 - (lead.ey + ty + (head.offsetHeight * zoomOf(head)) / 2), 0, H / 2);
    }
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    GROUND = parseRGB(getComputedStyle(document.body).backgroundColor);
    G = K = null; // the title is measured again on the next frame drawn
    root.classList.add("hv-ready");
    return true;
  };

  // Where the full stop's ring is in its glyph, and its radii, from the glyph itself, drawn large.
  const ringOf = (font, size) => {
    const S = 240;
    const c = document.createElement("canvas");
    c.width = c.height = 2 * S;
    const x = c.getContext("2d", { willReadFrequently: true });
    if (!x) return null;
    x.font = font.replace(/[\d.]+px/, `${S}px`);
    x.textBaseline = "alphabetic";
    x.fillStyle = "#000";
    const ox = S / 2, oy = 1.5 * S;
    x.fillText("。", ox, oy);
    const d = x.getImageData(0, 0, 2 * S, 2 * S).data;
    const on = (i, j) => i >= 0 && j >= 0 && i < 2 * S && j < 2 * S && d[(j * 2 * S + i) * 4 + 3] >= 128;
    let x0 = Infinity, x1 = -1, y0 = Infinity, y1 = -1;
    for (let j = 0; j < 2 * S; j++) {
      for (let i = 0; i < 2 * S; i++) {
        if (!on(i, j)) continue;
        if (i < x0) x0 = i;
        if (i > x1) x1 = i;
        if (j < y0) y0 = j;
        if (j > y1) y1 = j;
      }
    }
    if (x1 < 0) return null;
    const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2;
    const rOut = (x1 - x0 + 1 + y1 - y0 + 1) / 4;
    // the hole: from the middle outward, the first ink in each of four directions
    const ci = Math.floor(cx), cj = Math.floor(cy);
    let r = 0, n = 0;
    for (let i = ci; i <= x1; i++) if (on(i, cj)) { r += i - cx; n++; break; }
    for (let i = ci; i >= x0; i--) if (on(i, cj)) { r += cx - (i + 1); n++; break; }
    for (let j = cj; j <= y1; j++) if (on(ci, j)) { r += j - cy; n++; break; }
    for (let j = cj; j >= y0; j--) if (on(ci, j)) { r += cy - (j + 1); n++; break; }
    const rIn = n === 4 ? r / 4 : 0;
    if (!(rIn > rOut * 0.3 && rIn < rOut * 0.95)) return null; // not a ring
    const k = size / S;
    return { x: (cx - ox) * k, y: (cy - oy) * k, rIn: rIn * k, rOut: rOut * k };
  };

  // The title, as the canvas draws it: each letter where the page draws it (its box; the baseline of its
  // line from a probe sitting on it), in its colour; the full stop as its ring.
  // the title's letters, if they are still rising in, are put where they end: the canvas draws them there
  const settle = () => title.getAnimations?.({ subtree: true }).forEach((a) => { try { a.finish(); } catch (_) { /* endless */ } });
  const measureTitle = () => {
    settle();
    const chars = [...title.querySelectorAll(".char")];
    const dot = chars[chars.length - 1];
    if (!dot || dot.textContent !== "。") return null;
    const keep = content.style.transform;
    content.style.transform = "none";
    const hb = hero.getBoundingClientRect();
    const probe = document.createElement("i");
    probe.style.cssText = "display:inline-block;width:0;height:0;margin:0;padding:0;vertical-align:baseline";
    const lines = new Map();
    const glyphs = chars.map((c) => {
      const b = c.getBoundingClientRect();
      const key = Math.round(b.top);
      if (!lines.has(key)) {
        c.appendChild(probe);
        lines.set(key, probe.getBoundingClientRect().bottom - hb.top);
        probe.remove();
      }
      return { ch: c.textContent, x: b.left - hb.left, y: lines.get(key), color: getComputedStyle(c).color };
    });
    const tb = title.getBoundingClientRect();
    const cb = content.getBoundingClientRect();
    content.style.transform = keep;
    const cs = getComputedStyle(dot);
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const ring = ringOf(font, parseFloat(cs.fontSize));
    if (!ring) return null;
    const d = glyphs.pop();
    FACE = parseRGB(d.color);
    return {
      font,
      glyphs,
      gx: d.x + ring.x,
      gy: d.y + ring.y,
      rIn: ring.rIn,
      rOut: ring.rOut,
      box: [tb.left - hb.left - 4, tb.top - hb.top - 4, tb.right - hb.left + 4, tb.bottom - hb.top + 4],
      ex: cb.left - hb.left,
      ey: cb.top - hb.top,
    };
  };

  /* ---------- the camera ---------- */
  // Distances in units of the camera's distance from the title at the start; the title (and the ring's face)
  // at depth 0, the ring's far rim at depth K.T, the held sections at K.zw. Something at depth z, with the
  // camera at depth c, is drawn at 1 / (z - c) of its size, about the camera's axis.
  const setup = () => {
    const reach = Math.hypot(W / 2, H / 2) * 1.04; // from the middle of the screen to past its corners
    const T = TUBE * (G.rIn / reach);
    const sEnd = reach / G.rIn; // the far rim's scale when it leaves the screen
    const cEnd = T - 1 / sEnd;
    K = { T, zw: 1 + cEnd, ln0: -Math.log(1 + T), ln1: Math.log(sEnd) };
  };

  const camera = (t) => {
    const e = pace((t - T0) / (T1 - T0));
    const sb = Math.exp(K.ln0 + (K.ln1 - K.ln0) * e); // the far rim
    const c = K.T - 1 / sb; // where the camera is
    const sf = c < 0 ? -1 / c : Infinity; // the title and the ring's face
    const sw = 1 / (K.zw - c); // the held sections
    // the camera turns to the ring as it nears it: the ring drifts from its place in the title to the middle
    const lag = sf === Infinity ? 0 : 1 / (sf * sf);
    const cx = G.gx + (W / 2 - G.gx) * lag;
    const cy = G.gy + (H / 2 - G.gy) * lag;
    return {
      e, c, sb, sf, sw, cx, cy,
      sv: (1 + FILM_DEPTH) / (FILM_DEPTH - c), // the film
      // the ring's centre at its face and at its far rim
      fx: W / 2 + (sf === Infinity ? 0 : sf * (G.gx - cx)),
      fy: H / 2 + (sf === Infinity ? 0 : sf * (G.gy - cy)),
      bx: W / 2 + sb * (G.gx - cx),
      by: H / 2 + sb * (G.gy - cy),
    };
  };

  /* ---------- drawing ---------- */
  // The canvas covers only the box with something on it (whole CSS pixels; its size in steps, so it is seldom
  // resized), and is moved there: a canvas the size of the screen costs every frame, however little is on it.
  const STEP = 96;
  const LOW_RES = 0.75;
  let cbox = [0, 0, -1, -1, 1];
  const place = (x0, y0, x1, y1, q = 1) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1));
    const w = x1 > x0 ? Math.min(W, Math.ceil((x1 - x0) / STEP) * STEP) : 0;
    const h = y1 > y0 ? Math.min(H, Math.ceil((y1 - y0) / STEP) * STEP) : 0;
    const x = Math.round(clamp(x0 - (w - (x1 - x0)) / 2, 0, W - w));
    const y = Math.round(clamp(y0 - (h - (y1 - y0)) / 2, 0, H - h));
    const d = dpr * q;
    if (w !== cbox[2] || h !== cbox[3] || q !== cbox[4]) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    if (x !== cbox[0] || y !== cbox[1]) canvas.style.transform = `translate(${x}px, ${y}px)`;
    cbox = [x, y, w, h, q];
    if (!w || !h) return false;
    ctx.setTransform(d, 0, 0, d, -x * d, -y * d); // the drawing stays in screen pixels
    ctx.clearRect(x, y, w, h);
    return true;
  };

  const circle = (x, y, r) => { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 2 * Math.PI); };
  // distance from (x, y) to the farthest corner of the screen
  const farthest = (x, y) => Math.hypot(Math.max(x, W - x), Math.max(y, H - y));

  const draw = (s, t) => {
    const rb = G.rIn * s.sb; // the far rim (the opening)
    const ra = rb * smooth((t - T0) / IRIS); // the light in it, opening
    const front = s.c < 0;
    const rf = front ? G.rIn * s.sf : Infinity; // the face's inner and outer edges
    const ro = front ? G.rOut * s.sf : Infinity;
    const ga = 1 - smooth((s.sf - 1.3) / (2.6 - 1.3)); // the title's letters, dissolving as they pass
    // Flat at the start, exactly like the letter; once it is large, the face is rounded by the light (bright
    // round its hole, where the light from beyond reaches, a little deeper at its outer edge) and casts a faint
    // shadow on the film round it.
    const k = front ? smooth((s.sf - 3) / 18) : 0;
    const rs = ro + (0.05 * ro + 6) * k; // the shadow's outer edge
    const rEdge = front ? rf : farthest(W / 2, H / 2) + 2; // the wall's outer edge
    // past the face, with the far rim at the corners, nothing is left to draw: no canvas at all
    if (!front && rEdge <= rb + 0.4) return void place(0, 0, 0, 0);

    // the box
    let x0, y0, x1, y1;
    if (!front || rs >= farthest(s.fx, s.fy)) { x0 = 0; y0 = 0; x1 = W; y1 = H; }
    else { x0 = s.fx - rs - 2; y0 = s.fy - rs - 2; x1 = s.fx + rs + 2; y1 = s.fy + rs + 2; }
    if (ga > 0) {
      const k = s.sf;
      x0 = Math.min(x0, W / 2 + k * (G.box[0] - s.cx)); y0 = Math.min(y0, H / 2 + k * (G.box[1] - s.cy));
      x1 = Math.max(x1, W / 2 + k * (G.box[2] - s.cx)); y1 = Math.max(y1, H / 2 + k * (G.box[3] - s.cy));
    }
    // Once the letters are gone and the ring fills most of the screen, it is drawn at a lower resolution and
    // scaled up: its edges are then wide, soft curves, and its pixels (each filled, then copied for the
    // compositor every frame) are what this costs without a GPU.
    const big = ga === 0 && (Math.min(x1, W) - Math.max(x0, 0)) * (Math.min(y1, H) - Math.max(y0, 0)) > 0.4 * W * H;
    if (!place(x0, y0, x1, y1, big ? LOW_RES : 1)) return;

    // under the opening, the page's ground (the sections here have none of their own: the page's light shows
    // through them), while the film is still there behind
    if (!covered && ra > 0.5) {
      ctx.fillStyle = rgb(GROUND);
      ctx.beginPath();
      circle(s.bx, s.by, ra + 1.5);
      ctx.fill();
    }

    // the inner wall, between the far rim and the face's inner edge (or the screen's edges once the camera is
    // past the face), shaded by depth: each point of it drawn at the radius its depth gives. One centre for the
    // shading (a two-centre gradient is far slower to fill without a GPU; the far rim's centre is off by less
    // than a pixel by the time the wall is wide)
    if (rEdge > rb + 0.4) {
      const sEdge = rEdge / G.rIn;
      const dLo = front ? 0 : clamp((s.c + 1 / sEdge) / K.T);
      const ex = front ? s.fx : W / 2, ey = front ? s.fy : H / 2;
      const g = ctx.createRadialGradient(ex, ey, rb, ex, ey, rEdge);
      const N = 5;
      for (let i = 0; i <= N; i++) {
        const d = 1 - (1 - dLo) * (i / N); // 1 at the far rim
        const sd = 1 / (K.T * d - s.c);
        g.addColorStop(clamp((sd - s.sb) / (sEdge - s.sb)), rgb(wallTone(d)));
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      circle(ex, ey, rEdge + (front ? 0.5 : 0));
      circle(s.bx, s.by, rb);
      ctx.fill("evenodd");
    }

    // the face
    if (front && rf < farthest(s.fx, s.fy) + 1) {
      if (k > 0 && rs - ro > 0.5) {
        const g = ctx.createRadialGradient(s.fx, s.fy, ro, s.fx, s.fy, rs);
        g.addColorStop(0, rgb(INK, 0.24 * k));
        g.addColorStop(0.35, rgb(INK, 0.09 * k));
        g.addColorStop(1, rgb(INK, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        circle(s.fx, s.fy, rs);
        circle(s.fx, s.fy, ro - 0.5);
        ctx.fill("evenodd");
      }
      if (k > 0) {
        const g = ctx.createRadialGradient(s.fx, s.fy, rf, s.fx, s.fy, ro);
        g.addColorStop(0, rgb(mix(FACE, WHITE, 0.5 * k)));
        g.addColorStop(0.3, rgb(mix(FACE, WHITE, 0.12 * k)));
        g.addColorStop(0.68, rgb(FACE));
        g.addColorStop(1, rgb(mix(FACE, LIP_FRONT, 0.22 * k)));
        ctx.fillStyle = g;
      } else ctx.fillStyle = rgb(FACE);
      ctx.beginPath();
      circle(s.fx, s.fy, ro);
      circle(s.fx, s.fy, rf);
      ctx.fill("evenodd");
      if (k > 0) {
        // a fine bright edge where the face turns in
        ctx.strokeStyle = rgb(WHITE, 0.7 * k);
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        circle(s.fx, s.fy, rf + 0.7);
        ctx.stroke();
      }
    }

    // the title's letters
    if (ga > 0) {
      ctx.save();
      ctx.translate(W / 2 - s.sf * s.cx, H / 2 - s.sf * s.cy);
      ctx.scale(s.sf, s.sf);
      ctx.font = G.font;
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "left";
      ctx.globalAlpha = ga;
      for (const g of G.glyphs) {
        ctx.fillStyle = g.color;
        ctx.fillText(g.ch, g.x, g.y);
      }
      ctx.restore();
    }
  };

  /* ---------- the pass ---------- */
  const begin = () => {
    passing = true;
    settle();
    hero.classList.add("hv-pass");
    root.classList.add("hv-pass");
    if (film) film.style.transformOrigin = `${G.gx.toFixed(1)}px ${G.gy.toFixed(1)}px`;
    open();
  };
  const end = () => {
    passing = false;
    thru = covered = false;
    hero.classList.remove("hv-pass", "hv-thru");
    root.classList.remove("hv-pass", "hv-covered");
    place(0, 0, 0, 0);
    content.style.transform = "";
    [...copy, ...controls].forEach((el) => { el.style.opacity = ""; });
    if (shade) shade.style.opacity = "";
    if (film) { film.style.scale = ""; film.style.visibility = ""; film.style.transformOrigin = ""; }
    held.forEach((h) => { h.el.style.transform = ""; h.el.style.clipPath = ""; });
  };

  const step = (t) => {
    const s = camera(t);

    // the copy: on the title's plane (it moves with it), gone before the title's letters are
    const k = s.sf;
    if (k < 8) content.style.transform = `translate(${(W / 2 + k * (G.ex - s.cx) - G.ex).toFixed(2)}px, ${(H / 2 + k * (G.ey - s.cy) - G.ey).toFixed(2)}px) scale(${k.toFixed(5)})`;
    const fade = (1 - smooth((k - 1.02) / 0.5)).toFixed(3);
    copy.forEach((el) => { el.style.opacity = fade; });
    const c = (1 - smooth((k - 1) / 0.08)).toFixed(3);
    controls.forEach((el) => { el.style.opacity = c; });
    const off = k > 1.55;
    if (off !== thru) { thru = off; hero.classList.toggle("hv-thru", off); }
    if (shade) shade.style.opacity = (1 - 0.7 * smooth((k - 1) / 3)).toFixed(3);
    if (film) film.style.scale = s.sv.toFixed(5);

    // once the ring covers the screen the film is not seen: hidden, so it costs nothing
    const cover = s.c >= 0 || G.rOut * s.sf >= farthest(s.fx, s.fy);
    if (cover !== covered) {
      covered = cover;
      root.classList.toggle("hv-covered", cover);
      if (film) film.style.visibility = cover ? "hidden" : "";
    }

    // the held sections: one plane behind the ring, seen only through the opening
    const rb = G.rIn * s.sb;
    const ra = rb * smooth((t - T0) / IRIS);
    const full = ra >= farthest(s.bx, s.by);
    const ox = W / 2 + s.sw * (G.gx - s.cx - W / 2);
    let oy = H / 2 + s.sw * (G.gy - s.cy - H / 2);
    // the page beyond starts lower, its title in the ring, and rises into place as the opening widens (never so
    // low that the opening would show past its top edge)
    const top = held.find((h) => h.el.classList.contains("hv-lead"));
    let lift = FOCUS * (1 - smooth((rb / (H / 2) - 0.3) / 0.5));
    if (top) lift = Math.min(lift, Math.max(0, (s.by - ra - 1 - oy) / s.sw - top.ey));
    oy += s.sw * lift;
    // (lengths written to a section are in its own zoomed units: screen pixels / z)
    const cut = top && !full && !covered
      ? `circle(${(ra / s.sw / top.z).toFixed(2)}px at ${(((s.bx - ox) / s.sw - top.ex) / top.z).toFixed(2)}px ${(((s.by - oy) / s.sw - top.ey) / top.z).toFixed(2)}px)`
      : "none";
    for (const h of held) {
      // on the screen: (ox, oy) + sw · (where it stands when the pass ends), as a transform from its own corner
      const tx = ox + s.sw * h.ex - h.ex;
      const ty = oy + s.sw * h.ey - h.ey;
      h.el.style.transform = `translate(${(tx / h.z).toFixed(2)}px, ${(ty / h.z).toFixed(2)}px) scale(${s.sw.toFixed(5)})`;
      // once the ring covers the screen the canvas lies over them with the opening left clear (css), so they
      // need no cut: a cut costs the compositor a pass of its own per section
      h.el.style.clipPath = h === top ? cut : "none";
    }

    draw(s, t);
    if (full && t > T0 + IRIS) arrive();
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
    if (!G) {
      G = measureTitle();
      if (!G) return void teardown(); // no ring to go through: plain scrolling
      setup();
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

  // The title is measured ahead, while the page is idle and once its letters have risen in, so that the first
  // frame of the pass need not (if the scroll comes first, that frame measures it)
  let ahead = 0;
  let tries = 0;
  let gone = false;
  const premeasure = () => {
    ahead = 0;
    if (gone || G || passing || !R || scrollY > 0 || !isReady()) return;
    if (title.getAnimations?.({ subtree: true }).some((a) => a.playState === "running")) return void later(600);
    G = measureTitle();
    if (G) setup();
  };
  const later = (ms) => {
    if (gone || ahead || ++tries > 12) return;
    ahead = setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(premeasure, { timeout: 1000 }) : premeasure()), ms);
  };
  const ahead0 = () => { tries = 0; later(300); };
  // (and a page opened partway through the pass plays it on: onRest, below)
  const afterPaint = () => requestAnimationFrame(() => requestAnimationFrame(() => { restart(); ahead0(); onRest(); }));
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
  // scrolled for it each frame along the camera's course (unpace, from the time's share of the zoom, MOVE), and
  // drawn in the same frame. It ends where the pin ends (the next section in its place) or at the top.
  let auto = null; // the move under way
  let quietTill = 0; // after it lands, wheel and touch input is ignored until this time …
  let quietMax = 0; // … pushed on by more of it (the rest of a flick), up to this time
  let quietTimer = 0;
  let locked = false;
  let rest = scrollY; // where the page last came to rest outside the pass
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
  const eAt = (y) => pace((y / R - T0) / (T1 - T0)); // the camera's share of its zoom with the page at y
  const yAt = (e) => R * (T0 + (T1 - T0) * unpace(e));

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
    const P = move(x);
    let y;
    if (x >= 1) y = m.dir > 0 ? R : 0;
    else if (P < m.s1) y = m.y0 + (R - m.y0) * (P / m.s1);
    else y = yAt(m.e0 + (m.e1 - m.e0) * (m.s1 ? (P - m.s1) / (1 - m.s1) : P));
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
    ahead0();
  });
  ro.observe(hero);
  // the title's face arriving changes the letters' places and the ring
  const refont = () => { G = K = null; drawnAt = -1; queue(); ahead0(); };
  document.fonts?.addEventListener?.("loadingdone", refont);

  // back to plain scrolling: with reduced motion switched on while the page is open, or with no ring to pass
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
    document.fonts?.removeEventListener?.("loadingdone", refont);
    ro.disconnect();
    mo?.disconnect();
    if (raf) cancelAnimationFrame(raf);
    gone = true;
    arm(); // (gone: the wheel and touch handlers come off)
    clearTimeout(ahead);
    if (passing) end();
    canvas.remove();
    sheet.remove();
    [...main.children].forEach((el) => el.classList.remove("hv-held", "hv-lead"));
    [...copy, ...controls].forEach((el) => el.classList.remove("hv-fade"));
    root.classList.remove("hv-on", "hv-ready", "hv-pass", "hv-covered");
    arrive();
  }
  reduce.addEventListener?.("change", () => { if (reduce.matches) teardown(); });
})();
