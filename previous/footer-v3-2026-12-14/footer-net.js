/* Footer network (2026-12-14)
   A slowly turning cloud of dots, joined by thin lines when they come close, and a few wireframe cubes, drawn on
   one canvas over the footer's two backgrounds: blue on the light sky, white on the navy band.
   Kept light for machines without a GPU: about 30 frames a second, it stops while the footer is off screen or the
   tab is hidden, and it draws one still frame for visitors who ask for less motion. */
(() => {
  "use strict";
  const footer = document.querySelector(".footer.ft");
  const canvas = footer && footer.querySelector(".ft__net");
  const ctx = canvas && canvas.getContext && canvas.getContext("2d");
  if (!ctx) return;
  const bar = footer.querySelector(".ft__bar");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* the same cloud on every visit */
  let seed = 48;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const FOCAL = 1100;
  const dots = Array.from({ length: 96 }, () => ({ x: rand() - 0.5, y: rand() - 0.5, z: rand() - 0.5 }));
  /* cubes: centre as a share of the footer's width and height, depth, edge, spin speeds, phase */
  const cubes = [
    { x: 0.36, y: -0.3, z: -80, s: 180, a: 0.55, b: 0.8, p: 0 },
    { x: -0.44, y: 0.04, z: -60, s: 112, a: 0.9, b: 0.5, p: 1.2 },
    { x: 0.31, y: 0.41, z: 60, s: 66, a: 1.1, b: 0.7, p: 2.4 },
    { x: -0.19, y: 0.43, z: 110, s: 58, a: 0.65, b: 1, p: 0.8 },
    { x: 0.06, y: -0.08, z: -450, s: 190, a: 0.22, b: 0.3, p: 3.5 },
  ];
  const corners = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
  ];
  const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];

  /* the two tones: [line, dot, cube] alpha ceilings and the rgb */
  const SKY = { rgb: "22,104,204", line: 0.26, dot: 0.5, cube: 0.14 };
  const NAVY = { rgb: "255,255,255", line: 0.34, dot: 0.9, cube: 0.3 };

  let W = 0, H = 0, dpr = 1, split = 0, t = 1.2;
  let raf = 0, last = 0, onScreen = false;

  const size = () => {
    const r = footer.getBoundingClientRect();
    W = Math.round(r.width);
    H = Math.round(r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    split = bar ? bar.offsetTop : H;
  };

  const project = (x, y, z) => {
    const k = FOCAL / (FOCAL + z);
    return { x: x * k + W / 2, y: y * k + H / 2, k };
  };
  /* turn around the vertical axis, then around the horizontal one */
  const turn = (x, y, z, ay, ax) => {
    const x1 = x * Math.cos(ay) - z * Math.sin(ay);
    const z1 = x * Math.sin(ay) + z * Math.cos(ay);
    const y1 = y * Math.cos(ax) - z1 * Math.sin(ax);
    const z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
    return [x1, y1, z2];
  };
  /* lines fade in over the footer's first 90 px so nothing is cut at the arch */
  const topFade = (y) => (y >= 90 ? 1 : y <= 0 ? 0 : (y / 90) * (y / 90) * (3 - 2 * (y / 90)));

  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!W || !H) return;
    const sx = W / 1440, sy = H / 900;
    const unit = Math.max(0.5, Math.min(sx, sy, 1.25));
    const reach = 165 * Math.max(0.6, Math.min(1.25, Math.sqrt(sx * sy)));

    const pts = dots.map((d) => {
      const [x, y, z] = turn(d.x * 1900 * sx, d.y * 1150 * sy, d.z * 900, 0.45 * t, 0.27 * t);
      return project(x, y, z);
    });
    const boxes = cubes.map((c) => {
      const h = (c.s * unit) / 2;
      return corners.map(([a, b, e]) => {
        const [x, y, z] = turn(a * h, b * h, e * h, t * c.a + c.p, t * c.b + 0.6 * c.p);
        return project(x + c.x * W, y + c.y * H, z + c.z * unit);
      });
    });

    /* each tone in its own part of the footer */
    for (const [tone, y0, y1] of [[SKY, 0, split], [NAVY, split, H]]) {
      if (y1 <= y0) continue;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y0, W, y1 - y0);
      ctx.clip();

      ctx.lineWidth = 0.7;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          if ((p.y < y0 && q.y < y0) || (p.y > y1 && q.y > y1)) continue;
          const dx = p.x - q.x, dy = p.y - q.y;
          if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist >= reach) continue;
          const a = (1 - dist / reach) * tone.line * topFade((p.y + q.y) / 2);
          if (a < 0.01) continue;
          ctx.strokeStyle = `rgba(${tone.rgb},${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }

      for (const p of pts) {
        if (p.x < -10 || p.x > W + 10 || p.y < y0 - 10 || p.y > y1 + 10) continue;
        const a = Math.min(1, tone.dot * p.k) * topFade(p.y);
        if (a < 0.01) continue;
        ctx.fillStyle = `rgba(${tone.rgb},${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.6, 2.1 * p.k), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.lineWidth = 0.9;
      for (const box of boxes) {
        for (const [m, n] of edges) {
          const p = box[m], q = box[n];
          if ((p.y < y0 && q.y < y0) || (p.y > y1 && q.y > y1)) continue;
          const a = tone.cube * ((p.k + q.k) / 2) * topFade((p.y + q.y) / 2);
          if (a < 0.01) continue;
          ctx.strokeStyle = `rgba(${tone.rgb},${Math.min(1, a).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  };

  const FRAME = 1000 / 30;
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (last && now - last < FRAME - 1) return;
    const step = last ? Math.min(4, (now - last) / (1000 / 60)) : 1;
    last = now;
    t += 0.004 * step;
    draw();
  };
  const update = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    if (onScreen && !reduce.matches) raf = requestAnimationFrame(tick);
    else draw();
  };

  size();
  draw();
  new ResizeObserver(() => {
    size();
    draw();
  }).observe(footer);
  new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    update();
  }, { rootMargin: "120px 0px" }).observe(footer);
  if (reduce.addEventListener) reduce.addEventListener("change", update);
})();
