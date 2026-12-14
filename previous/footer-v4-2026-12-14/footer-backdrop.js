/* Footer backdrop (2026-12-14), built to behave exactly like the footer of tectory-seven.vercel.app:
   - a canvas the size of the footer (in CSS pixels) with 75 dots spread through a 1900 x 1100 x 900 box that
     slowly turns (0.45 and 0.27 of the clock around the two axes), seen in perspective (focal length 1100);
     dots closer than 170 px (scaled with the footer) are joined by white lines, and five wireframe cubes turn
     at their own speeds; at most 60 frames a second, only while the footer is on screen, one still frame for
     visitors who ask for less motion;
   - the photo layer drifts with the scroll: it moves down 0 to 8 % and shrinks from 1.06 to 1.03 as the footer
     comes into view, eased towards the scroll position. */
(() => {
  "use strict";
  const footer = document.querySelector(".tf");
  if (!footer) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------- the network ---------------- */
  const canvas = footer.querySelector(".tf__canvas");
  const ctx = canvas && canvas.getContext("2d");
  if (ctx) {
    const MAX_FPS = 60;
    const cubes = [
      { cx: 640, cy: -210, cz: -80, s: 170, rsx: 0.55, rsy: 0.8, ph: 0 },
      { cx: -680, cy: 140, cz: -60, s: 115, rsx: 0.9, rsy: 0.5, ph: 1.2 },
      { cx: 160, cy: 320, cz: 90, s: 75, rsx: 1.1, rsy: 0.7, ph: 2.4 },
      { cx: -260, cy: -310, cz: 130, s: 95, rsx: 0.65, rsy: 1, ph: 0.8 },
      { cx: 0, cy: 0, cz: -450, s: 240, rsx: 0.22, rsy: 0.3, ph: 3.5 },
    ];
    const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    const dots = Array.from({ length: 75 }, () => ({
      x: (Math.random() - 0.5) * 1900,
      y: (Math.random() - 0.5) * 1100,
      z: (Math.random() - 0.5) * 900,
    }));
    /* turn in the x-z plane, then in the y-z plane */
    const turnY = (x, z, a) => ({ x: x * Math.cos(a) - z * Math.sin(a), z: x * Math.sin(a) + z * Math.cos(a) });
    const turnX = (y, z, a) => ({ y: y * Math.cos(a) - z * Math.sin(a), z: y * Math.sin(a) + z * Math.cos(a) });
    const project = (p) => {
      const k = 1100 / (1100 + p.z);
      return { sx: p.x * k + canvas.width / 2, sy: p.y * k + canvas.height / 2, s: k };
    };

    let clock = 0, raf = 0, last = 0, onScreen = false;

    const fit = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    const draw = (step = 1) => {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      clock += 0.004 * step;
      const fx = w / 1440, fy = h / 900;
      const unit = Math.max(0.45, Math.min(fx, fy));
      const reach = 170 * Math.max(0.55, Math.sqrt(fx * fy));

      const pts = dots.map((d) => {
        const a = turnY(d.x * fx, d.z, 0.45 * clock);
        const b = turnX(d.y * fy, a.z, 0.27 * clock);
        return project({ x: a.x, y: b.y, z: b.z });
      });

      ctx.lineWidth = 0.7;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dist = Math.hypot(pts[i].sx - pts[j].sx, pts[i].sy - pts[j].sy);
          if (dist < reach) {
            ctx.strokeStyle = `rgba(255,255,255,${(1 - dist / reach) * 0.35})`;
            ctx.beginPath();
            ctx.moveTo(pts[i].sx, pts[i].sy);
            ctx.lineTo(pts[j].sx, pts[j].sy);
            ctx.stroke();
          }
        }
      }

      for (const p of pts) {
        if (p.sx < -60 || p.sx > w + 60 || p.sy < -60 || p.sy > h + 60) continue;
        ctx.fillStyle = `rgba(255,255,255,${Math.min(1, 0.9 * p.s)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(0.5, 2.2 * p.s), 0, 2 * Math.PI);
        ctx.fill();
      }

      for (const c of cubes) {
        const ay = clock * c.rsx + c.ph;
        const ax = clock * c.rsy + 0.6 * c.ph;
        const half = (c.s * unit) / 2;
        const ox = c.cx * fx, oy = c.cy * fy, oz = c.cz * unit;
        const corners = [
          [-half, -half, -half], [half, -half, -half], [half, half, -half], [-half, half, -half],
          [-half, -half, half], [half, -half, half], [half, half, half], [-half, half, half],
        ].map(([x, y, z]) => {
          const a = turnY(x, z, ay);
          const b = turnX(y, a.z, ax);
          return project({ x: a.x + ox, y: b.y + oy, z: b.z + oz });
        });
        for (const [m, n] of edges) {
          ctx.strokeStyle = `rgba(255,255,255,${0.25 * ((corners[m].s + corners[n].s) / 2)})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(corners[m].sx, corners[m].sy);
          ctx.lineTo(corners[n].sx, corners[n].sy);
          ctx.stroke();
        }
      }
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (last && now - last < 1000 / MAX_FPS - 1) return;
      const step = last ? Math.min(4, (now - last) / (1000 / 60)) : 1;
      last = now;
      draw(step);
    };
    const running = () => !reduce.matches && onScreen;
    const restart = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (running()) raf = requestAnimationFrame(tick);
      else draw(0);
    };

    fit();
    draw(0);
    new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      restart();
    }).observe(canvas);
    const refit = () => {
      fit();
      if (!running()) draw(0);
    };
    window.addEventListener("resize", refit);
    /* also when the footer itself changes height (e.g. once the web fonts arrive), so the drawing is never
       stretched */
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        if (canvas.width !== canvas.offsetWidth || canvas.height !== canvas.offsetHeight) refit();
      }).observe(canvas);
    }
    reduce.addEventListener("change", restart);
  }

  /* ---------------- the photo's scroll drift ---------------- */
  const photo = footer.querySelector(".tf__drift");
  if (photo) {
    let shown = 0, raf = 0, prev = 0, visible = false;
    const target = () => {
      const r = footer.getBoundingClientRect();
      return Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
    };
    const apply = (v) => {
      photo.style.transform = `translateY(${8 * v}%) scale(${1.06 - 0.03 * v})`;
    };
    const step = (now) => {
      const dt = prev ? Math.min(0.1, (now - prev) / 1000) : 0;
      prev = now;
      const goal = target();
      shown += (goal - shown) * Math.min(1, 4 * dt);
      apply(shown);
      if (Math.abs(goal - shown) > 5e-4) raf = requestAnimationFrame(step);
      else {
        shown = goal;
        apply(shown);
        raf = 0;
        prev = 0;
      }
    };
    const wake = () => {
      if (reduce.matches || !(visible || shown !== 0) || raf) return;
      raf = requestAnimationFrame(step);
    };
    shown = reduce.matches ? 0 : target();
    apply(shown);
    new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      wake();
    }).observe(footer);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
  }
})();
