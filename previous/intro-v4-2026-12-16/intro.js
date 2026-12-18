/* Opening, v4 (2026-12-16; v3 refined for a calmer, more polished look): glass fragments come together
   into the logo "0x48 HackLab" in the centre of the screen; when the page opens, the logo breaks apart again.
   In the spirit of the opening of intloop.com (shards in a vortex, a title built from pieces), drawn live on a
   canvas with this site's own logo and colours.
   - A quiet beat first (LEAD, 0.6 s, the same on every visit): the empty stage, a soft light gathering where
     the logo will be.
   - Everything turns in one vortex: a tilted disc around the logo, seen at an angle; whatever is on its near
     half is drawn larger.
   - The logo (the SVG in the loader, same shapes and colours) is cut into about 250 triangles. All set off
     together from all round the disc and spiral in (a soft start, a long glide, a calm settle), some close to
     the camera (larger, paler, more see-through), some far and small, tumbling in 3D as cut glass (two lit
     facets). The glass is clear blue far out and takes on the colour of its part of the logo nearing home,
     then clears as the logo shows through. Pieces land roughly from left to right, so the mark reads
     0x48 → Hack → Lab, the last at LOCK.
   - Around them: streams of small streaking shards on three spiral arms, a few loose tumbling shards, four
     fine trails of light, and a few soft out-of-focus shards passing close to the camera; all of it is gone
     by the time the caption rises.
   - Lock-in: the crisp SVG logo takes over (pixel-identical), with a flash of light, a horizontal flare, two
     faint rings spreading on the disc and a spray of fine sparks; the logo's own light sweep runs.
   - On exit (called by main.js), every piece tumbles outwards on the swirl as the page opens behind it.
   Timing follows main.js (its time scale: full on the first visit of a session, half afterwards; the quiet beat
   is not shortened). Not run for visitors who ask for less motion (main.js hides the loader). Everything is
   random but seeded once per visit, so a resize rebuilds the same pieces.
   Undo: previous/intro-v3-2026-12-16/ (v3), previous/intro-v2-2026-12-16/ (the first version of this opening),
   previous/intro-2026-12-16/ (before it); see README. */
(() => {
  "use strict";
  const loader = document.getElementById("loader");
  const svg = loader && loader.querySelector(".intro-logo");
  if (!loader || !svg || !window.Path2D) return;

  const LEAD = 0.6; // s of stillness before the pieces come (real time)
  const LOCK = 2.2; // s after it (× the time scale): every piece is home, the last ones snap in together
  const VB_W = 167;
  const PI = Math.PI, TAU = PI * 2;
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smooth = (a, b, v) => {
    const x = clamp01((v - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
  const outPow = (p, k) => 1 - Math.pow(1 - clamp01(p), k);
  const seeded = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const SEED = (Math.random() * 4294967296) >>> 0;
  const sign = (r) => (r() < 0.5 ? -1 : 1);

  /* the brand's blues */
  const DEEP = [10, 98, 196], ACC = [36, 144, 243], NAVY = [19, 74, 139], CYAN = [0, 199, 241], LIGHT = [124, 192, 255], PALE = [214, 233, 255];
  const GLASS = [[DEEP, 0.2], [ACC, 0.3], [NAVY, 0.04], [CYAN, 0.1], [LIGHT, 0.22], [PALE, 0.14]];
  const SPECK = [[CYAN, 0.3], [ACC, 0.35], [LIGHT, 0.17], [DEEP, 0.18]];
  const SPARK = [[ACC, 0.34], [CYAN, 0.3], [DEEP, 0.18], [LIGHT, 0.18]];
  const pick = (r, pal) => {
    let v = r();
    for (const [c, w] of pal) if ((v -= w) <= 0) return c;
    return pal[0][0];
  };
  const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mix = (c1, c2, t) => [0, 1, 2].map((i) => Math.round(c1[i] + (c2[i] - c1[i]) * t));
  /* the pieces' way in: a soft start at the edge, a long glide, a calm settle */
  const glide = (p) => 1 - Math.pow(1 - Math.pow(clamp01(p), 1.6), 3);

  /* light for the glass: from the upper left, towards the viewer */
  const norm = (x, y, z) => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  };
  const L = norm(-0.35, -0.55, 0.76);
  const HV = norm(L[0], L[1], L[2] + 1);
  const shade = (c, rx, ry) => {
    const cx = Math.cos(rx), nx = Math.sin(ry) * cx, ny = -Math.sin(rx), nz = Math.cos(ry) * cx;
    const diff = Math.abs(nx * L[0] + ny * L[1] + nz * L[2]);
    const spec = Math.pow(Math.abs(nx * HV[0] + ny * HV[1] + nz * HV[2]), 24) * 0.9;
    const k = (0.7 + 0.4 * diff) * (nz < 0 ? 0.86 : 1);
    const ch = (v) => Math.min(255, Math.round(v * k + 255 * spec));
    return `rgb(${ch(c[0])},${ch(c[1])},${ch(c[2])})`;
  };

  const canvas = document.createElement("canvas");
  canvas.className = "loader__shards";
  canvas.setAttribute("aria-hidden", "true");
  loader.querySelector(".loader__inner").before(canvas);
  const ctx = canvas.getContext("2d");

  /* the logo's shapes, from the SVG itself (the light sweep is not part of it) */
  const shapes = [...svg.querySelectorAll(":scope > path")].map((el) => ({ el, path: new Path2D(el.getAttribute("d")) }));
  const shine = () => svg.querySelectorAll("#intro-shine-x1, #intro-shine-x2").forEach((a) => a.beginElement?.());

  let W = 0, H = 0, dpr = 1, C = { x: 0, y: 0 }, diag = 1, halfW = 1, wk = 1;
  /* the vortex turns in one plane seen at an angle: a flattened, slightly rolled disc around the logo (rounder
     on tall screens); whatever is on its near half is drawn larger */
  const ROLL = -0.18, CR = Math.cos(ROLL), SR = Math.sin(ROLL);
  let TILT = 0.5;
  const disc = (r, a) => {
    const x = Math.cos(a) * r, y = Math.sin(a) * r * TILT;
    return [C.x + x * CR - y * SR, C.y + x * SR + y * CR];
  };
  let frags = [], specks = [], debris = [], fgs = [], ribbons = [], rings = [], sparks = [], lastLand = 0;
  let glow = null, flare = null;
  let T = 1, t0 = 0, raf = 0, started = false, formed = false, exitAt = -1, exitEnd = 0, finished = false;

  const sprite = (w, h, paint) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    paint(c.getContext("2d"), c.width, c.height);
    return c;
  };

  const build = () => {
    const rnd = seeded(SEED);
    W = loader.clientWidth;
    H = loader.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    diag = Math.hypot(W, H) / 2;
    wk = Math.max(0.6, Math.min(1, W / 1200)); // line widths and spark sizes: a little lighter on phones
    TILT = W > H ? 0.5 : 0.75;

    const box = svg.getBoundingClientRect();
    const k = box.width / VB_W; // CSS px per logo unit
    const lbox = loader.getBoundingClientRect();
    const left = box.left - lbox.left, top = box.top - lbox.top;
    C = { x: left + 83.25 * k, y: top + 24.7 * k }; // the middle of the mark itself
    halfW = 75.25 * k;

    /* the three arms of the vortex */
    const th0 = rnd() * TAU;
    const arms = [th0, th0 + TAU / 3, th0 + (2 * TAU) / 3];

    /* the logo, painted on the device-pixel grid at the same sub-pixel offset Chrome draws the SVG
       (tested: no shift of ±⅛ or ±¼ px matches the vector logo better) */
    const gx = Math.floor(left * dpr), gy = Math.floor(top * dpr);
    const ox = left * dpr - gx, oy = top * dpr - gy;
    const sc = k * dpr; // device px per logo unit
    const lw = Math.ceil(box.width * dpr + ox) + 2, lh = Math.ceil(box.height * dpr + oy) + 2;
    const logo = document.createElement("canvas");
    logo.width = lw;
    logo.height = lh;
    const lx = logo.getContext("2d");
    lx.setTransform(sc, 0, 0, sc, ox, oy);
    for (const s of shapes) {
      lx.fillStyle = getComputedStyle(s.el).fill;
      lx.fill(s.path);
    }
    const px = lx.getImageData(0, 0, lw, lh).data;

    /* cut it: a jittered grid of triangles, some split again, so the pieces vary in size */
    const U0 = 7, U1 = 159.5, V0 = 7, V1 = 42, CELL = 8.2;
    const cols = Math.round((U1 - U0) / CELL), rows = Math.round((V1 - V0) / CELL);
    const cw = (U1 - U0) / cols, ch = (V1 - V0) / rows;
    const grid = [];
    for (let j = 0; j <= rows; j++) {
      grid.push([]);
      for (let i = 0; i <= cols; i++) {
        const jx = i > 0 && i < cols ? (rnd() - 0.5) * 0.62 * cw : 0;
        const jy = j > 0 && j < rows ? (rnd() - 0.5) * 0.62 * ch : 0;
        grid[j].push([U0 + i * cw + jx, V0 + j * ch + jy]);
      }
    }
    const tris = [];
    const split = (t, depth) => {
      if (rnd() >= ([0.72, 0.42, 0.12][depth] || 0)) return void tris.push(t);
      let e = 0, best = -1;
      for (let m = 0; m < 3; m++) {
        const a = t[m], b = t[(m + 1) % 3], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (d > best) (best = d), (e = m);
      }
      const a = t[e], b = t[(e + 1) % 3], c = t[(e + 2) % 3], s = 0.36 + 0.28 * rnd();
      const m = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
      split([a, m, c], depth + 1);
      split([m, b, c], depth + 1);
    };
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i + 1], d = grid[j + 1][i];
        if (rnd() < 0.5) split([a, b, c], 0), split([a, c, d], 0);
        else split([a, b, d], 0), split([b, c, d], 0);
      }
    }

    frags = [];
    lastLand = 0;
    const toPx = (p) => [ox + p[0] * sc, oy + p[1] * sc];
    /* every pixel of the logo belongs to exactly one piece (the first whose triangle holds the pixel's centre),
       so at rest the pieces add up to the logo exactly: no seams, no edges drawn twice */
    const owner = new Int32Array(lw * lh).fill(-1);
    const edge = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    tris.forEach((t, ti) => {
      const v = t.map(toPx);
      const area = edge(v[0], v[1], v[2][0], v[2][1]), sg = area > 0 ? 1 : -1, eps = -1e-6;
      const x0 = Math.max(0, Math.floor(Math.min(v[0][0], v[1][0], v[2][0]))), x1 = Math.min(lw - 1, Math.ceil(Math.max(v[0][0], v[1][0], v[2][0])));
      const y0 = Math.max(0, Math.floor(Math.min(v[0][1], v[1][1], v[2][1]))), y1 = Math.min(lh - 1, Math.ceil(Math.max(v[0][1], v[1][1], v[2][1])));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * lw + x;
          if (owner[i] !== -1) continue;
          const qx = x + 0.5, qy = y + 0.5;
          if (sg * edge(v[1], v[2], qx, qy) < eps || sg * edge(v[2], v[0], qx, qy) < eps || sg * edge(v[0], v[1], qx, qy) < eps) continue;
          owner[i] = ti;
        }
      }
    });

    /* a pixel whose centre falls exactly on an edge can be missed by both triangles: give it to a neighbour */
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < lh; y++) {
        for (let x = 0; x < lw; x++) {
          const i = y * lw + x;
          if (owner[i] !== -1 || !px[i * 4 + 3]) continue;
          const nb = [x > 0 ? owner[i - 1] : -1, x < lw - 1 ? owner[i + 1] : -1, y > 0 ? owner[i - lw] : -1, y < lh - 1 ? owner[i + lw] : -1];
          const got = nb.find((o) => o >= 0);
          if (got !== undefined) owner[i] = got;
        }
      }
    }

    tris.forEach((t, ti) => {
      const v = t.map(toPx);
      const cx = (v[0][0] + v[1][0] + v[2][0]) / 3, cy = (v[0][1] + v[1][1] + v[2][1]) / 3;
      const x0 = Math.max(0, Math.floor(Math.min(v[0][0], v[1][0], v[2][0]))), x1 = Math.min(lw - 1, Math.ceil(Math.max(v[0][0], v[1][0], v[2][0])));
      const y0 = Math.max(0, Math.floor(Math.min(v[0][1], v[1][1], v[2][1]))), y1 = Math.min(lh - 1, Math.ceil(Math.max(v[0][1], v[1][1], v[2][1])));
      /* how much of the logo it holds */
      let n = 0, sa = 0, mr = 0, mg = 0, mb = 0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const o = y * lw + x;
          if (owner[o] !== ti) continue;
          n++;
          const al = px[o * 4 + 3];
          sa += al;
          mr += px[o * 4] * al;
          mg += px[o * 4 + 1] * al;
          mb += px[o * 4 + 2] * al;
        }
      }
      /* the random values are drawn for every triangle, kept or not, so a rebuild gives the same pieces */
      const r = [];
      for (let m = 0; m < 11; m++) r.push(rnd());
      const sg = [sign(rnd), sign(rnd), sign(rnd)];
      const col = pick(rnd, GLASS);
      if (!sa) return; // nothing of the logo in it

      /* the piece: exactly its own pixels of the logo */
      const bx = x0, by = y0, bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      const spr = document.createElement("canvas");
      spr.width = bw;
      spr.height = bh;
      const sx = spr.getContext("2d");
      const img = sx.createImageData(bw, bh);
      for (let y = 0; y < bh; y++) {
        for (let x = 0; x < bw; x++) {
          const o = (by + y) * lw + bx + x;
          if (owner[o] !== ti) continue;
          const i = o * 4, j = (y * bw + x) * 4;
          img.data[j] = px[i];
          img.data[j + 1] = px[i + 1];
          img.data[j + 2] = px[i + 2];
          img.data[j + 3] = px[i + 3];
        }
      }
      sx.putImageData(img, 0, 0);

      const cov = sa / 255 / Math.max(1, n);
      const fx = (gx + cx) / dpr - C.x, fy = (gy + cy) / dpr - C.y; // rest place, from the centre (CSS px)
      const ux = fx * CR + fy * SR, uy = (-fx * SR + fy * CR) / TILT; // the rest place on the disc
      const order = clamp01(((cx - ox) / sc - U0) / (U1 - U0));
      const near = r[4] < 0.22; // close to the camera: larger, paler, from nearer the middle
      /* all the pieces set off together, from all round the disc, so the vortex is full and even; they land
         roughly from left to right, so the mark reads 0x48 → Hack → Lab, the last at LOCK */
      const start = 0.02 + 0.36 * r[0];
      const land = Math.min(LOCK, 1.2 + 0.9 * order + 0.1 * r[1]);
      /* clear blue glass far out; nearing home it takes on the colour of its part of the logo, so the pieces
         about to land already read as the mark */
      const far = near ? mix(col, [255, 255, 255], 0.3) : col;
      const home = mix(col, [mr / sa, mg / sa, mb / sa], 0.25 + 0.6 * cov);
      const f = {
        x: (gx + cx) / dpr, y: (gy + cy) / dpr, // rest place (CSS px)
        tri: [v[0][0] - cx, v[0][1] - cy, v[1][0] - cx, v[1][1] - cy, v[2][0] - cx, v[2][1] - cy],
        spr, sox: bx - cx, soy: by - cy,
        hx: gx + bx, hy: gy + by, // its place at rest, in whole device pixels
        col: far, home, cov, near,
        faint: smooth(0, 12, sa / 255), // pieces with only a few pixels of the logo: hardly any glass
        rf: Math.hypot(ux, uy), af: Math.atan2(uy, ux),
        turn: (1.0 + 0.9 * r[5]) * PI, // how far round the disc it travels, always the same way
        r0: (near ? 0.4 + 0.35 * r[6] : 0.75 + 0.4 * r[6]) * diag,
        zs: near ? 2.2 + 1.8 * r[7] : 0.35 + 0.45 * r[7],
        start,
        dur: land - start,
        rz: sg[0] * (0.5 + 1.1 * r[8]) * PI,
        rx: sg[1] * (0.6 + 1.6 * r[9]) * PI,
        ry: sg[2] * (0.6 + 1.6 * r[10]) * PI,
      };
      lastLand = Math.max(lastLand, f.start + f.dur);
      frags.push(f);
    });

    /* streams of small streaking shards along the arms; all of an arm's shards follow the same spiral,
       whenever they set off, so together they draw it */
    const nS = Math.round(Math.min(520, Math.max(200, (W * H) / 2600)));
    specks = [];
    for (let i = 0; i < nS; i++) {
      const size = (1.3 + 2.8 * rnd() * rnd() + 0.7 * rnd()) * Math.max(0.8, wk);
      specks.push({
        a0: arms[i % 3] + (rnd() - 0.5) * 0.12, lat: rnd() - 0.5,
        t: -0.05 + 1.4 * rnd(), life: 0.75 + 0.4 * rnd(), // all gone soon after LOCK, before the caption
        r0: (1.0 + 0.12 * rnd()) * diag, r1: (0.05 + 0.1 * rnd()) * diag,
        sweep: (1.1 + 0.08 * rnd()) * PI,
        len: size * (1.8 + 1.6 * rnd()), wid: size * 0.5,
        fill: rgb(pick(rnd, SPECK)),
      });
    }

    /* loose shards tumbling in on the arms */
    const nD = Math.round(Math.min(90, Math.max(36, (W * H) / 15000)));
    debris = [];
    for (let i = 0; i < nD; i++) {
      const q = rnd();
      const size = q < 0.75 ? 4 + 6 * rnd() : q < 0.96 ? 10 + 9 * rnd() : 20 + 14 * rnd();
      const flat = rnd() < 0.4 ? 0.3 + 0.4 * rnd() : 1;
      const tri = [];
      const b0 = rnd() * TAU;
      for (let m = 0; m < 3; m++) {
        const a = b0 + m * (TAU / 3) + (rnd() - 0.5) * 1.1, rr = size * (0.5 + 0.5 * rnd());
        tri.push(Math.cos(a) * rr * dpr, Math.sin(a) * rr * flat * dpr);
      }
      debris.push({
        tri, col: pick(rnd, GLASS),
        t: 1.15 * rnd(), life: 1.0 + 0.45 * rnd(),
        a0: arms[i % 3] + (rnd() - 0.5) * 0.7, sweep: (0.9 + 0.4 * rnd()) * PI,
        r0: (0.9 + 0.45 * rnd()) * diag, r1: (0.12 + 0.3 * rnd()) * diag,
        zs: rnd() < 0.08 ? 1.6 + 0.8 * rnd() : 0.5 + 1.0 * rnd(),
        rz: rnd() * TAU, rx: rnd() * TAU, ry: rnd() * TAU,
        wz: sign(rnd) * (1.5 + 3.5 * rnd()), wx: sign(rnd) * (1.5 + 3.5 * rnd()), wy: sign(rnd) * (1.5 + 3.5 * rnd()),
      });
    }

    /* a few large shards passing close to the camera, out of focus (blurred once, here, not on every frame) */
    const nF = W >= 700 ? 3 : 2;
    fgs = [];
    for (let i = 0; i < nF; i++) {
      const S = (0.14 + 0.12 * rnd()) * Math.min(W, H) * (W < 700 ? 1.3 : 1);
      const blur = 5 + 3 * rnd(); // in sprite px (the sprite is drawn at half size, then scaled up): well out of focus
      const ptsN = 3, b0 = rnd() * TAU, flat = 0.45 + 0.4 * rnd();
      const pts = [];
      for (let m = 0; m < ptsN; m++) {
        const a = b0 + m * (TAU / ptsN) + (rnd() - 0.5) * 0.8, rr = S * (0.6 + 0.4 * rnd());
        pts.push([Math.cos(a) * rr * 0.5, Math.sin(a) * rr * flat * 0.5]);
      }
      const half = S * 0.5 + blur * 3;
      const spr = sprite(half * 2, half * 2, (g, w, h) => {
        g.translate(w / 2, h / 2);
        if ("filter" in g) g.filter = `blur(${blur}px)`;
        const gr = g.createLinearGradient(-S * 0.5, -S * 0.5, S * 0.5, S * 0.5);
        gr.addColorStop(0, rgb(ACC, 0.9));
        gr.addColorStop(0.55, rgb(LIGHT, 0.8));
        gr.addColorStop(1, rgb(PALE, 0.7));
        g.fillStyle = gr;
        g.beginPath();
        pts.forEach((p, m) => g[m ? "lineTo" : "moveTo"](p[0], p[1]));
        g.closePath();
        g.fill();
        /* a lighter facet, as on the other shards */
        g.fillStyle = "rgba(255,255,255,0.22)";
        g.beginPath();
        g.moveTo(pts[0][0], pts[0][1]);
        g.lineTo(pts[1][0], pts[1][1]);
        g.lineTo(0, 0);
        g.closePath();
        g.fill();
      });
      /* a curve across the screen that stays clear of the middle */
      const ph0 = arms[i % 3] + (rnd() - 0.5) * 0.8, ph1 = ph0 + (0.55 + 0.3 * rnd()) * PI;
      const R = 1.25 * diag + S;
      const P0 = [C.x + Math.cos(ph0) * R, C.y + Math.sin(ph0) * R], P1 = [C.x + Math.cos(ph1) * R, C.y + Math.sin(ph1) * R];
      const phm = (ph0 + ph1) / 2, rm = (0.42 + 0.2 * rnd()) * diag;
      const Bm = [C.x + Math.cos(phm) * rm, C.y + Math.sin(phm) * rm], M = [(P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2];
      fgs.push({
        spr, P0, P1, Pc: [2 * Bm[0] - M[0], 2 * Bm[1] - M[1]],
        t: 0.1 + (1.1 * i) / nF + 0.15 * rnd(), life: 0.9 + 0.35 * rnd(),
        rot: rnd() * TAU, spin: sign(rnd) * (0.4 + 0.5 * rnd()),
        alpha: 0.4 + 0.15 * rnd(),
      });
    }

    /* fine trails of light on the arms, tapering at both ends, kept outside the logo (drawRibbon) */
    ribbons = [
      [ACC, CYAN, 5],
      [DEEP, ACC, 3.2],
      [CYAN, LIGHT, 2.4],
      [ACC, LIGHT, 1.8],
    ].map(([c1, c2, w], i) => {
      const tS = 0.05 + 0.3 * rnd();
      return {
        c1, c2, w: Math.max(1.4, w * wk),
        a0: arms[i % 3] + (rnd() - 0.5) * 0.5 + (i === 3 ? PI / 3 : 0), sweep: (1.15 + 0.3 * rnd()) * PI,
        r0: (1.05 + 0.1 * rnd()) * diag, r1: Math.max(halfW * 1.3, (0.36 + 0.12 * rnd()) * diag),
        len: 1.1 + 0.4 * rnd(), tS, tE: tS + 1.6 + 0.3 * rnd(),
      };
    });

    /* lock-in: two rings, a spray of sparks from the letters, a flash and a flare */
    rings = [
      { d: 0, dur: 1.2, w: 1.6, col: ACC, A: 0.38, reach: 0.8 * diag },
      { d: 0.12, dur: 1.35, w: 1, col: CYAN, A: 0.3, reach: 1.0 * diag },
    ];
    const nK = W >= 700 ? 40 : 26;
    sparks = [];
    for (let i = 0; i < nK; i++) {
      const sx0 = C.x + (rnd() * 2 - 1) * halfW * 0.95, sy0 = C.y + (rnd() * 2 - 1) * halfW * 0.17;
      const dir = Math.atan2((sy0 - C.y) * 3, sx0 - C.x) + (rnd() - 0.5) * 0.7;
      sparks.push({
        x: sx0, y: sy0, dir, dist: (0.12 + 0.3 * rnd()) * diag,
        d: 0.08 * Math.abs(sx0 - C.x) / halfW, dur: 0.7 + 0.5 * rnd(),
        size: (1 + 1.4 * rnd()) * Math.max(0.8, wk), fill: rgb(pick(rnd, SPARK)),
      });
    }
    /* the glow, at its full drawn size (a small picture stretched this far shows bands): white in the middle, a
       touch of pale blue further out, white again at the edge so it has no outline; fading on a bell curve */
    glow = sprite(halfW * 4.4 * dpr, halfW * 2 * dpr, (g, w, h) => {
      g.setTransform(1, 0, 0, h / w, 0, 0);
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, a = Math.exp(-3.4 * t * t) * (1 - Math.pow(t, 6));
        const m = 0.4 * Math.pow(Math.sin(PI * t), 1.5); // pale blue in the middle of the halo, white at its edge
        gr.addColorStop(t, `rgba(${Math.round(255 - 85 * m)},${Math.round(255 - 47 * m)},${Math.round(255 - 5 * m)},${a.toFixed(3)})`);
      }
      g.fillStyle = gr;
      g.fillRect(0, 0, w, w);
    });
    flare = sprite(256, 32, (g, w, h) => {
      g.setTransform(1, 0, 0, h / w, 0, 0);
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(0.25, "rgba(150,225,255,0.85)");
      gr.addColorStop(0.6, "rgba(36,144,243,0.25)");
      gr.addColorStop(1, "rgba(36,144,243,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, w, w);
    });
  };

  const place = (x, y, rz, rx, ry, s) => {
    const c = Math.cos(rz), sn = Math.sin(rz), sx = Math.cos(ry) * s, sy = Math.cos(rx) * s;
    ctx.setTransform(c * sx, sn * sx, -sn * sy, c * sy, x * dpr, y * dpr);
  };

  /* a shard of glass: the whole triangle in one light, a facet (one edge to the middle) in another */
  const glass = (t, col, rx, ry, a) => {
    ctx.globalAlpha = a;
    ctx.fillStyle = shade(col, rx, ry);
    ctx.beginPath();
    ctx.moveTo(t[0], t[1]);
    ctx.lineTo(t[2], t[3]);
    ctx.lineTo(t[4], t[5]);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shade(col, rx + 0.75, ry - 0.55);
    ctx.beginPath();
    ctx.moveTo(t[0], t[1]);
    ctx.lineTo(t[2], t[3]);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
  };

  const drawRibbon = (rb, tau, fade) => {
    const q = (tau - rb.tS) / (rb.tE - rb.tS);
    if (q <= 0 || q >= 1) return q <= 0;
    const A = 0.75 * smooth(0, 0.15, q) * (1 - smooth(0.55, 1, q)) * fade;
    if (A < 0.004) return true;
    const head = rb.sweep * outPow(q, 1.4);
    const N = 40, side1 = [], side2 = [];
    let tx = 0, ty = 0, hx = 0, hy = 0;
    for (let i = 0; i <= N; i++) {
      const u = i / N, off = head - rb.len * (1 - u);
      const v = clamp01(off / rb.sweep);
      const r = rb.r0 + (rb.r1 - rb.r0) * v, a = rb.a0 + Math.max(0, off);
      const [x, y] = disc(r, a);
      // a crescent, fuller near the head, wider on the near half of the disc
      const w = (rb.w * Math.pow(Math.sin(PI * u), 0.9) * (0.4 + 0.6 * u) * (1 + 0.45 * Math.sin(a))) / 2;
      const dl = Math.hypot(x - C.x, y - C.y) || 1, nx = (x - C.x) / dl, ny = (y - C.y) / dl; // across: away from the middle
      side1.push(x + nx * w, y + ny * w);
      side2.push(x - nx * w, y - ny * w);
      if (i === 0) (tx = x), (ty = y);
      if (i === N) (hx = x), (hy = y);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.beginPath();
    for (let i = 0; i < side1.length; i += 2) ctx[i ? "lineTo" : "moveTo"](side1[i], side1[i + 1]);
    for (let i = side2.length - 2; i >= 0; i -= 2) ctx.lineTo(side2[i], side2[i + 1]);
    ctx.closePath();
    const g = ctx.createLinearGradient(tx, ty, hx, hy);
    g.addColorStop(0, rgb(rb.c1, 0));
    g.addColorStop(0.45, rgb(rb.c1, 0.9));
    g.addColorStop(1, rgb(rb.c2, 1));
    ctx.globalAlpha = A;
    ctx.fillStyle = g;
    ctx.fill();
    return true;
  };

  /* a speck on its arm: v is how far along the spiral it is */
  const onArm = (s, v) => disc((s.r0 + (s.r1 - s.r0) * v) * (1 + s.lat * 0.12), s.a0 + s.sweep * v);

  const frame = (now) => {
    raf = 0;
    const lt = (now - t0) / 1000 - LEAD; // real seconds since the quiet beat ended
    const tau = lt / T;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let busy = lt < 0;
    const exitT = exitAt < 0 ? -1 : tau - exitAt;
    const after = exitT < 0 ? 1 : 1 - smooth(0, 0.35, exitT); // everything but the pieces clears on exit
    const sinceLand = formed ? tau - lastLand : -1;

    /* the light where the logo will be: gathers in the quiet beat, flares at lock-in */
    let gA = 0.5 * smooth(-0.55, -0.05, lt);
    if (sinceLand >= 0) gA += 0.5 * smooth(0, 0.08, sinceLand) * (1 - smooth(0.08, 1, sinceLand));
    gA *= after;
    if (sinceLand >= 0 && sinceLand < 1) busy = true;
    if (gA > 0.003) {
      ctx.globalAlpha = Math.min(1, gA);
      ctx.drawImage(glow, Math.round((C.x - halfW * 2.2) * dpr), Math.round((C.y - halfW * 1.0) * dpr));
    }
    if (exitT >= 0 && exitT < 0.35) busy = true;

    if (lt >= 0) {
      for (const rb of ribbons) if (drawRibbon(rb, tau, after)) busy = true;

      const items = [];
      for (const s of specks) {
        const q = (tau - s.t) / s.life;
        if (q < 1) busy = true;
        if (q <= 0 || q >= 1) continue;
        const a = 0.9 * smooth(0, 0.08, q) * (1 - smooth(0.78, 1, q)) * after;
        if (a < 0.004) continue;
        const v = 0.6 * q + 0.4 * q * q; // drawn in faster and faster
        const p = onArm(s, v), p2 = onArm(s, v + 0.01);
        const k = 1 + 0.4 * Math.sin(s.a0 + s.sweep * v);
        items.push({ z: k, k, speck: s, x: p[0], y: p[1], dir: Math.atan2(p2[1] - p[1], p2[0] - p[0]), a });
      }

      for (const d of debris) {
        const q = (tau - d.t) / d.life;
        if (q < 1) busy = true;
        if (q <= 0 || q >= 1) continue;
        const a = 0.95 * smooth(0, 0.12, q) * (1 - smooth(0.55, 1, q)) * after;
        if (a < 0.004) continue;
        const ang = d.a0 + d.sweep * outPow(q, 1.6), r = d.r0 + (d.r1 - d.r0) * outPow(q, 1.4);
        const sec = tau - d.t, [x, y] = disc(r, ang), z = d.zs * (1 + 0.5 * Math.sin(ang));
        items.push({
          z, x, y,
          rz: d.rz + d.wz * sec, rx: d.rx + d.wx * sec, ry: d.ry + d.wy * sec, s: z,
          o: d, ga: 0.92, pa: 0, gl: 0, a,
        });
      }

      if (exitAt < 0) {
        if (!formed && tau >= lastLand) {
          formed = true;
          loader.classList.add("is-formed");
          setTimeout(shine, 60);
          busy = true;
        }
        if (!formed) {
          busy = true;
          for (const f of frags) {
            const st = arrive(f, tau);
            if (st) items.push(st);
          }
        }
      } else {
        for (const f of frags) {
          const b = f.burst;
          if (!b) continue;
          const q = (exitT - b.delay) / b.dur;
          if (q >= 1) continue;
          busy = true;
          const s0 = b.from;
          if (q <= 0) {
            items.push(s0);
            continue;
          }
          const e = 0.3 * q + 0.7 * q * q; // moving at once, then faster
          const r = b.len + b.travel * e, ang = b.ang + b.swirl * e;
          items.push({
            z: s0.s + (b.zs - s0.s) * e, x: C.x + Math.cos(ang) * r, y: C.y + Math.sin(ang) * r, c: s0.c || f.home,
            rz: s0.rz + b.wz * e, rx: s0.rx + b.wx * e, ry: s0.ry + b.wy * e, s: s0.s + (b.zs - s0.s) * e,
            o: f, ga: Math.max(s0.ga, smooth(0, 0.25, q) * (0.7 + 0.3 * f.cov) * f.faint), pa: s0.pa * (1 - smooth(0.05, 0.35, q)),
            gl: 0, a: s0.a * (1 - smooth(0.4, 1, q)),
          });
        }
      }

      items.sort((p, q) => p.z - q.z);
      for (const it of items) {
        if (it.speck) {
          const s = it.speck, c = Math.cos(it.dir) * it.k * dpr, sn = Math.sin(it.dir) * it.k * dpr;
          ctx.setTransform(c, sn, -sn, c, it.x * dpr, it.y * dpr);
          ctx.globalAlpha = it.a;
          ctx.fillStyle = s.fill;
          ctx.beginPath();
          ctx.moveTo(s.len, 0);
          ctx.lineTo(-s.len * 0.5, s.wid);
          ctx.lineTo(-s.len * 0.5, -s.wid);
          ctx.closePath();
          ctx.fill();
          continue;
        }
        const o = it.o;
        if (it.rest) {
          /* at rest: straight onto the pixel grid, so the pieces match the vector logo exactly */
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalAlpha = it.a;
          ctx.drawImage(o.spr, o.hx, o.hy);
          continue;
        }
        place(it.x, it.y, it.rz, it.rx, it.ry, it.s);
        if (it.ga > 0.003) glass(o.tri, it.c || o.col, it.rx, it.ry, it.ga * it.a);
        if (o.spr && it.pa > 0.003) {
          ctx.globalAlpha = it.pa * it.a;
          ctx.drawImage(o.spr, o.sox, o.soy);
        }
        if (it.gl > 0.003) {
          const t = o.tri;
          ctx.globalAlpha = it.gl * it.a;
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.moveTo(t[0], t[1]);
          ctx.lineTo(t[2], t[3]);
          ctx.lineTo(t[4], t[5]);
          ctx.closePath();
          ctx.fill();
        }
      }

      /* the large shards close to the camera, in front of everything */
      for (const g of fgs) {
        const q = (tau - g.t) / g.life;
        if (q < 1) busy = true;
        if (q <= 0 || q >= 1) continue;
        const a = g.alpha * smooth(0, 0.15, q) * (1 - smooth(0.85, 1, q)) * after;
        if (a < 0.004) continue;
        const e = 0.35 * q + 0.65 * q * q * (3 - 2 * q), m = 1 - e;
        const x = m * m * g.P0[0] + 2 * m * e * g.Pc[0] + e * e * g.P1[0], y = m * m * g.P0[1] + 2 * m * e * g.Pc[1] + e * e * g.P1[1];
        const rot = g.rot + g.spin * (tau - g.t), c = Math.cos(rot) * 2 * dpr, sn = Math.sin(rot) * 2 * dpr; // the sprite is half size
        ctx.setTransform(c, sn, -sn, c, x * dpr, y * dpr);
        ctx.globalAlpha = a;
        ctx.drawImage(g.spr, -g.spr.width / 2, -g.spr.height / 2);
      }

      /* lock-in: flare, rings and sparks (behind the vector logo, which lies above the canvas) */
      if (sinceLand >= 0) {
        const fq = sinceLand / 0.9;
        if (fq < 1) {
          const fa = 0.9 * smooth(0, 0.08, fq) * (1 - smooth(0.12, 1, fq)) * after, fw = halfW * 2 * (0.7 + 1.1 * outPow(fq, 3));
          if (fa > 0.004) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.globalAlpha = fa;
            ctx.drawImage(flare, C.x - fw / 2, C.y - halfW * 0.13, fw, halfW * 0.26);
          }
        }
        for (const rg of rings) {
          const q = (sinceLand - rg.d) / rg.dur;
          if (q < 1) busy = true;
          if (q <= 0 || q >= 1) continue;
          const a = rg.A * Math.pow(1 - q, 1.6) * after;
          if (a < 0.004) continue;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.globalAlpha = a;
          ctx.strokeStyle = rgb(rg.col);
          ctx.lineWidth = rg.w * wk * (1 - 0.7 * q);
          const R = halfW * 1.08 + rg.reach * outPow(q, 3);
          ctx.beginPath();
          ctx.ellipse(C.x, C.y, R, R * TILT, ROLL, 0, TAU);
          ctx.stroke();
        }
        for (const s of sparks) {
          const q = (sinceLand - s.d) / s.dur;
          if (q < 1) busy = true;
          if (q <= 0 || q >= 1) continue;
          const a = smooth(0, 0.05, q) * (1 - smooth(0.5, 1, q)) * after;
          if (a < 0.004) continue;
          const dd = s.dist * outPow(q, 3), c = Math.cos(s.dir), sn = Math.sin(s.dir);
          const len = s.size + 14 * wk * Math.pow(1 - q, 2); // a streak while it is fast, a point as it stops
          ctx.setTransform(c * dpr, sn * dpr, -sn * dpr, c * dpr, (s.x + c * dd) * dpr, (s.y + sn * dd) * dpr);
          ctx.globalAlpha = a;
          ctx.fillStyle = s.fill;
          ctx.beginPath();
          ctx.moveTo(s.size, 0);
          ctx.lineTo(-len, s.size * 0.45);
          ctx.lineTo(-len, -s.size * 0.45);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;

    if (exitAt >= 0 && exitT >= exitEnd) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      finished = true;
      return;
    }
    if (busy) raf = requestAnimationFrame(frame);
  };

  /* a piece on its way in (null before it starts) */
  const arrive = (f, tau) => {
    const p = (tau - f.start) / f.dur;
    if (p <= 0) return null;
    if (p >= 1) return { z: 1, x: f.x, y: f.y, rz: 0, rx: 0, ry: 0, s: 1, o: f, ga: 0, pa: 1, gl: 0, a: 1, rest: true };
    const u = 1 - glide(p);
    const r = f.rf + (f.r0 - f.rf) * u, ang = f.af - f.turn * u;
    const [x, y] = disc(r, ang);
    const s = (1 + (f.zs - 1) * u) * (1 + 0.45 * Math.sin(ang) * u);
    /* close to the camera, glass is softer and lets more light through */
    const depth = s > 1 ? 1 / (1 + 0.42 * (s - 1)) : 1;
    return {
      z: s, x, y, c: mix(f.col, f.home, smooth(0.3, 0.8, p)),
      rz: f.rz * u, rx: f.rx * u, ry: f.ry * u, s,
      o: f,
      /* the glass clears as the piece nears home and its part of the logo shows through */
      ga: (0.45 + 0.55 * f.cov) * f.faint * (1 - smooth(0.55, 0.9, p)) * depth,
      pa: smooth(0.5, 0.86, p),
      gl: 0.3 * smooth(0.8, 0.9, p) * (1 - smooth(0.9, 1, p)),
      a: smooth(0, 0.14, p),
    };
  };

  const kick = () => {
    if (!raf && !finished) raf = requestAnimationFrame(frame);
  };

  let resizeTimer = 0;
  addEventListener("resize", () => {
    if (!started || exitAt >= 0) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      build();
      kick();
    }, 80);
  });

  window.hlIntro = {
    lead: LEAD,
    start(timeScale = 1) {
      if (started) return;
      started = true;
      T = timeScale;
      build();
      t0 = performance.now();
      kick();
    },
    /* returns true when there are pieces to break away (main.js then opens the page a moment later) */
    exit() {
      if (!started || exitAt >= 0) return false;
      const now = performance.now(), tau = ((now - t0) / 1000 - LEAD) / T;
      exitAt = tau;
      exitEnd = 0.4;
      let any = false;
      for (const f of frags) {
        const from = formed ? arrive(f, Infinity) : arrive(f, tau);
        if (!from || from.a < 0.01) continue;
        any = true;
        const dx = from.x - C.x, dy = from.y - C.y, len = Math.hypot(dx, dy);
        const b = {
          from, len, ang: Math.atan2(dy, dx), // from where it is drawn now, so nothing jumps
          travel: (0.55 + 0.7 * Math.random()) * diag,
          swirl: 0.25 + 0.5 * Math.random(),
          delay: 0.12 * Math.min(1, len / halfW) + 0.06 * Math.random(),
          dur: 1.0 + 0.45 * Math.random(),
          zs: Math.random() < 0.3 ? 1.6 + 1.6 * Math.random() : 0.4 + 0.5 * Math.random(),
          wz: (Math.random() < 0.5 ? -1 : 1) * (2 + 4 * Math.random()),
          wx: (Math.random() < 0.5 ? -1 : 1) * (3 + 5 * Math.random()),
          wy: (Math.random() < 0.5 ? -1 : 1) * (3 + 5 * Math.random()),
        };
        exitEnd = Math.max(exitEnd, b.delay + b.dur);
        f.burst = b;
      }
      /* draw the pieces in place before the SVG logo goes, so nothing flickers */
      cancelAnimationFrame(raf);
      raf = 0;
      frame(now);
      loader.classList.remove("is-formed");
      loader.classList.add("is-shattering");
      return any;
    },
  };
})();
