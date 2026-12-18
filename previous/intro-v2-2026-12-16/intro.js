/* Opening, v2 (2026-12-16): glass fragments fly in on a swirl and lock together into the logo "0x48 HackLab" in
   the centre of the screen; when the page opens, the logo breaks apart again and the pieces are carried off.
   In the spirit of the opening of intloop.com (shards in a vortex, a title built from pieces), drawn live on a
   canvas with this site's own logo and colours.
   - The logo (the SVG in the loader, same shapes and colours) is cut into about 200 triangles of mixed sizes.
     Each piece starts far out on a spiral, tumbling in 3D (lit as tinted glass), and lands in its place; the
     glass clears as it lands and shows its part of the logo. Pieces land roughly from left to right, so the
     mark reads 0x48 → Hack → Lab. Once all are down, the crisp SVG logo takes over (pixel-identical).
   - Loose shards and three thin ribbons stream through the same vortex and fade out.
   - On exit (called by main.js), every piece tumbles outwards on the swirl as the page opens behind it.
   Timing follows main.js (its time scale: full on the first visit of a session, half afterwards). Not run for
   visitors who ask for less motion (main.js hides the loader). Everything is random but seeded once per visit,
   so a resize rebuilds the same pieces.
   Undo: previous/intro-2026-12-16/ (index.html and main.js before this change); remove this file, css/intro.css
   and their two tags. */
(() => {
  "use strict";
  const loader = document.getElementById("loader");
  const svg = loader && loader.querySelector(".intro-logo");
  if (!loader || !svg || !window.Path2D) return;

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

  /* the brand's blues for the loose shards and ribbons */
  const PALETTE = [
    [[36, 144, 243], 0.34], // accent
    [[10, 98, 196], 0.24], // deep
    [[19, 74, 139], 0.1], // navy
    [[0, 199, 241], 0.16], // cyan
    [[124, 192, 255], 0.1], // light
    [[214, 233, 255], 0.06], // pale
  ];
  const pick = (r) => {
    let v = r();
    for (const [c, w] of PALETTE) if ((v -= w) <= 0) return c;
    return PALETTE[0][0];
  };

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
    const spec = Math.pow(Math.abs(nx * HV[0] + ny * HV[1] + nz * HV[2]), 36) * 0.8;
    const k = (0.5 + 0.5 * diff) * (nz < 0 ? 0.82 : 1);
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

  let W = 0, H = 0, dpr = 1, C = { x: 0, y: 0 }, diag = 1, halfW = 1;
  let frags = [], debris = [], ribbons = [], lastLand = 0;
  let T = 1, t0 = 0, raf = 0, started = false, formed = false, exitAt = -1, exitEnd = 0, finished = false;

  const triPath = (t) => {
    ctx.beginPath();
    ctx.moveTo(t[0], t[1]);
    ctx.lineTo(t[2], t[3]);
    ctx.lineTo(t[4], t[5]);
    ctx.closePath();
  };

  const build = () => {
    const rnd = seeded(SEED);
    W = loader.clientWidth;
    H = loader.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    diag = Math.hypot(W, H) / 2;

    const box = svg.getBoundingClientRect();
    const k = box.width / VB_W; // CSS px per logo unit
    const lbox = loader.getBoundingClientRect();
    const left = box.left - lbox.left, top = box.top - lbox.top;
    C = { x: left + 83.25 * k, y: top + 24.7 * k }; // the middle of the mark itself
    halfW = 75.25 * k;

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
    const U0 = 7, U1 = 159.5, V0 = 7, V1 = 42, CELL = 9.6;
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
      /* how much of the logo it holds, and its average colour */
      let n = 0, sa = 0, sr = 0, sg = 0, sb = 0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const o = y * lw + x;
          if (owner[o] !== ti) continue;
          n++;
          const i = o * 4, al = px[i + 3];
          if (!al) continue;
          sa += al;
          sr += px[i] * al;
          sg += px[i + 1] * al;
          sb += px[i + 2] * al;
        }
      }
      /* the random values are drawn for every triangle, kept or not, so a rebuild gives the same pieces */
      const r = [rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), sign(rnd), sign(rnd), sign(rnd)];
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
      const col = [sr / sa, sg / sa, sb / sa];
      const fx = (gx + cx) / dpr - C.x, fy = (gy + cy) / dpr - C.y; // rest place, from the centre (CSS px)
      const order = ((cx - ox) / sc - U0) / (U1 - U0);
      const f = {
        x: (gx + cx) / dpr, y: (gy + cy) / dpr, // rest place (CSS px)
        tri: [v[0][0] - cx, v[0][1] - cy, v[1][0] - cx, v[1][1] - cy, v[2][0] - cx, v[2][1] - cy],
        spr, sox: bx - cx, soy: by - cy,
        hx: gx + bx, hy: gy + by, // its place at rest, in whole device pixels
        col: cov > 0.6 ? col : [col[0] * 0.6 + 36 * 0.4, col[1] * 0.6 + 144 * 0.4, col[2] * 0.6 + 243 * 0.4], // thin letter parts: bluer glass
        cov, faint: smooth(0, 12, sa / 255), // pieces with only a few pixels of the logo: hardly any glass
        rf: Math.hypot(fx, fy), af: Math.atan2(fy, fx),
        start: 0.12 + 0.7 * clamp01(order) + 0.18 * r[0],
        dur: 1.0 + 0.2 * r[1],
        swirl: (0.5 + 0.55 * r[2]) * PI,
        r0: (0.75 + 0.55 * r[3]) * diag,
        zs: r[4] < 0.28 ? 1.5 + 1.7 * r[5] : 0.25 + 0.6 * r[5],
        rz: r[9] * (0.5 + 1.1 * r[6]) * PI,
        rx: r[10] * (0.6 + 1.6 * r[7]) * PI,
        ry: r[11] * (0.6 + 1.6 * r[8]) * PI,
      };
      lastLand = Math.max(lastLand, f.start + f.dur);
      frags.push(f);
    });

    /* loose shards streaming through the vortex */
    const nDebris = Math.round(Math.min(150, Math.max(60, (W * H) / 9000)));
    debris = [];
    for (let i = 0; i < nDebris; i++) {
      const q = rnd();
      const size = q < 0.75 ? 3 + 7 * rnd() : q < 0.96 ? 10 + 18 * rnd() : 30 + 36 * rnd();
      const flat = rnd() < 0.4 ? 0.3 + 0.4 * rnd() : 1;
      const tri = [];
      const a0 = rnd() * TAU;
      for (let m = 0; m < 3; m++) {
        const a = a0 + m * (TAU / 3) + (rnd() - 0.5) * 1.1, rr = size * (0.5 + 0.5 * rnd());
        const x = Math.cos(a) * rr, y = Math.sin(a) * rr * flat;
        tri.push(x * dpr, y * dpr);
      }
      debris.push({
        tri, col: pick(rnd), cov: 1,
        t: 1.45 * rnd(), life: 1.1 + 0.7 * rnd(),
        a0: rnd() * TAU, sweep: (0.7 + 0.9 * rnd()) * PI,
        r0: (0.85 + 0.5 * rnd()) * diag, r1: (0.18 + 0.35 * rnd()) * diag,
        zs: 0.6 + 0.9 * rnd(),
        rz: rnd() * TAU, rx: rnd() * TAU, ry: rnd() * TAU,
        wz: sign(rnd) * (1.5 + 3.5 * rnd()), wx: sign(rnd) * (1.5 + 3.5 * rnd()), wy: sign(rnd) * (1.5 + 3.5 * rnd()),
      });
    }

    /* three thin ribbons on the same swirl */
    const wk = Math.max(0.6, Math.min(1, W / 1200));
    ribbons = [
      [[36, 144, 243], 16],
      [[0, 199, 241], 7],
      [[10, 98, 196], 3.5],
    ].map(([col, w]) => {
      const tS = 0.1 + 0.25 * rnd();
      return {
        col, w: w * wk,
        a0: rnd() * TAU, sweep: (1.3 + 0.5 * rnd()) * PI,
        r0: (0.95 + 0.15 * rnd()) * diag, r1: (0.22 + 0.12 * rnd()) * diag,
        len: 0.75 + 0.3 * rnd(), tS, tE: tS + 1.5 + 0.3 * rnd(),
      };
    });
  };

  const place = (x, y, rz, rx, ry, s) => {
    const c = Math.cos(rz), sn = Math.sin(rz), sx = Math.cos(ry) * s, sy = Math.cos(rx) * s;
    ctx.setTransform(c * sx, sn * sx, -sn * sy, c * sy, x * dpr, y * dpr);
  };

  const drawRibbon = (rb, tau, fade) => {
    const q = (tau - rb.tS) / (rb.tE - rb.tS);
    if (q <= 0 || q >= 1) return false;
    const A = 0.5 * smooth(0, 0.15, q) * (1 - smooth(0.62, 1, q)) * fade;
    if (A < 0.004) return true;
    const head = rb.sweep * outPow(q, 1.5);
    const N = 36, left = [], right = [];
    let tx = 0, ty = 0, hx = 0, hy = 0;
    for (let i = 0; i <= N; i++) {
      const u = i / N, off = head - rb.len * (1 - u);
      const v = Math.max(0, off / rb.sweep);
      const r = rb.r0 + (rb.r1 - rb.r0) * v, a = rb.a0 + off;
      const x = C.x + Math.cos(a) * r, y = C.y + Math.sin(a) * r;
      const w = (rb.w * 2.2 * Math.pow(u, 1.1) * Math.pow(1 - u, 0.35)) / 2; // a sharp tail, full near the head
      const nx = Math.cos(a), ny = Math.sin(a); // across the ribbon: the radial direction
      left.push(x + nx * w, y + ny * w);
      right.push(x - nx * w, y - ny * w);
      if (i === 0) (tx = x), (ty = y);
      if (i === N) (hx = x), (hy = y);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.beginPath();
    for (let i = 0; i < left.length; i += 2) ctx[i ? "lineTo" : "moveTo"](left[i], left[i + 1]);
    for (let i = right.length - 2; i >= 0; i -= 2) ctx.lineTo(right[i], right[i + 1]);
    ctx.closePath();
    const g = ctx.createLinearGradient(tx, ty, hx, hy);
    const [r, gg, b] = rb.col;
    g.addColorStop(0, `rgba(${r},${gg},${b},0)`);
    g.addColorStop(1, `rgba(${r},${gg},${b},1)`);
    ctx.globalAlpha = A;
    ctx.fillStyle = g;
    ctx.fill();
    return true;
  };

  const frame = (now) => {
    raf = 0;
    const tau = (now - t0) / 1000 / T;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let busy = false;
    const exitT = exitAt < 0 ? -1 : tau - exitAt;
    const after = exitT < 0 ? 1 : 1 - smooth(0, 0.35, exitT); // the loose shards and ribbons clear on exit

    for (const rb of ribbons) if (drawRibbon(rb, tau, after)) busy = true;

    const items = [];
    for (const d of debris) {
      const q = (tau - d.t) / d.life;
      if (q <= 0) {
        busy = true;
        continue;
      }
      if (q >= 1) continue;
      busy = true;
      const a = 0.95 * smooth(0, 0.12, q) * (1 - smooth(0.55, 1, q)) * after;
      if (a < 0.004) continue;
      const ang = d.a0 + d.sweep * outPow(q, 1.6), r = d.r0 + (d.r1 - d.r0) * outPow(q, 1.4);
      const sec = tau - d.t;
      items.push({
        z: d.zs, x: C.x + Math.cos(ang) * r, y: C.y + Math.sin(ang) * r,
        rz: d.rz + d.wz * sec, rx: d.rx + d.wx * sec, ry: d.ry + d.wy * sec, s: d.zs,
        o: d, ga: 0.9, pa: 0, gl: 0, a,
      });
    }

    if (exitAt < 0) {
      if (!formed && tau >= lastLand) {
        formed = true;
        loader.classList.add("is-formed");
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
          z: s0.s + (b.zs - s0.s) * e, x: C.x + Math.cos(ang) * r, y: C.y + Math.sin(ang) * r,
          rz: s0.rz + b.wz * e, rx: s0.rx + b.wx * e, ry: s0.ry + b.wy * e, s: s0.s + (b.zs - s0.s) * e,
          o: f, ga: Math.max(s0.ga, smooth(0, 0.25, q) * (0.62 + 0.38 * f.cov) * f.faint), pa: s0.pa * (1 - smooth(0.05, 0.35, q)),
          gl: 0, a: s0.a * (1 - smooth(0.4, 1, q)),
        });
      }
    }

    items.sort((p, q) => p.z - q.z);
    for (const it of items) {
      const o = it.o;
      if (it.rest) {
        /* at rest: straight onto the pixel grid, so the pieces match the vector logo exactly */
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = it.a;
        ctx.drawImage(o.spr, o.hx, o.hy);
        continue;
      }
      place(it.x, it.y, it.rz, it.rx, it.ry, it.s);
      if (it.ga > 0.003) {
        ctx.globalAlpha = it.ga * it.a;
        ctx.fillStyle = shade(o.col, it.rx, it.ry);
        triPath(o.tri);
        ctx.fill();
      }
      if (o.spr && it.pa > 0.003) {
        ctx.globalAlpha = it.pa * it.a;
        ctx.drawImage(o.spr, o.sox, o.soy);
      }
      if (it.gl > 0.003) {
        ctx.globalAlpha = it.gl * it.a;
        ctx.fillStyle = "#fff";
        triPath(o.tri);
        ctx.fill();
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
    const e = outPow(p, 3.4), u = 1 - e;
    const r = f.rf + (f.r0 - f.rf) * u, ang = f.af - f.swirl * u;
    const er = 1 - outPow(p, 3);
    const s = 1 + (f.zs - 1) * (1 - outPow(p, 3));
    return {
      z: s, x: C.x + Math.cos(ang) * r, y: C.y + Math.sin(ang) * r,
      rz: f.rz * er, rx: f.rx * er, ry: f.ry * er, s,
      o: f,
      ga: (0.62 + 0.38 * f.cov) * f.faint * (1 - smooth(0.76, 1, p)),
      pa: smooth(0.66, 0.96, p),
      gl: 0.28 * smooth(0.86, 0.95, p) * (1 - smooth(0.95, 1, p)),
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
      const now = performance.now(), tau = (now - t0) / 1000 / T;
      exitAt = tau;
      exitEnd = 0;
      for (const f of frags) {
        const from = formed ? arrive(f, Infinity) : arrive(f, tau);
        if (!from || from.a < 0.01) continue;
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
      exitEnd = Math.max(exitEnd, 0.4);
      /* draw the pieces in place before the SVG logo goes, so nothing flickers */
      cancelAnimationFrame(raf);
      raf = 0;
      frame(now);
      loader.classList.remove("is-formed");
      loader.classList.add("is-shattering");
      return true;
    },
  };
})();
