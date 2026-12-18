/* Footer backdrop, v2 (2026-12-14): an LED dot board.
   - A fine grid of faint dots covers the footer, like an unlit LED display.
   - A slanted band of light sweeps across it from left to right (from top to bottom when the footer is taller
     than wide, as on phones), with a short bright front and a long soft tail.
   - Every other sweep "writes" 0x48 (the H of the domain, in the shape of the logo's characters) into the free
     spot nearest the right edge of the content: each dot of the mark latches on as the band passes it, and the
     next sweep wipes it away again (about every 14 s; visible for about 7 s).
   - A few dots glint now and then; with a mouse, the dots near the pointer brighten.
   - Dots under the texts stay dim, so the light never runs through the words.
   Drawing: the faint grid is drawn once per size on a canvas kept aside; each frame copies it in (one pass,
   instead of clearing) and stamps only the lit dots, from 32 small pictures made in advance (one per brightness; only the
   brighter ones carry a soft glow), so the cost follows the number of lit dots, not the size of the footer.
   Runs only while the footer is on screen; for visitors who ask for less motion, one still frame with the mark.
   The photo drift below is unchanged.
   Undo: previous/footer-v4-2026-12-14/ (the turning network of dots and cubes). */
(() => {
  "use strict";
  const footer = document.querySelector(".tf");
  if (!footer) return;
  /* While the opening plays, the page is not laid out yet (css/intro.css, js/main.js): measuring the footer then
     would force it, and give wrong places. So everything here is set up once the page is laid out. */
  const held = () =>
    document.documentElement.classList.contains("js") &&
    document.body.classList.contains("is-loading") &&
    !document.body.classList.contains("is-staged");
  if (held()) {
    const mo = new MutationObserver(() => {
      if (held()) return;
      mo.disconnect();
      setup();
    });
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  } else setup();

  function setup() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------- the LED board ---------------- */
  const canvas = footer.querySelector(".tf__canvas");
  const ctx = canvas && canvas.getContext("2d");
  if (ctx) {
    const MAX_FPS = 30;

    /* the mark, 5 x 7 dots a character, one dot between characters */
    const GLYPHS = {
      0: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
      x: [".....", ".....", "#...#", ".#.#.", "..#..", ".#.#.", "#...#"],
      4: ["#....", "#....", "#..#.", "#..#.", "#####", "...#.", "...#."],
      8: [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
    };
    const MARK = []; // [column, row, character]
    let MARK_W = 0;
    [..."0x48"].forEach((ch, k) => {
      GLYPHS[ch].forEach((row, y) => [...row].forEach((v, x) => v === "#" && MARK.push([MARK_W + x, y, k])));
      MARK_W += 6;
    });
    MARK_W -= 1;
    const MARK_H = 7;

    /* light */
    const SLANT = 0.35; // the band leans: position along the sweep is x + SLANT * y (y + SLANT * x when tall)
    const FRONT = 36; // its bright front, px; the soft tail is set per width (TAIL)
    const GAP = 1.6; // s between two sweeps
    const RGB = "236,250,255";
    const LEVELS = 32;

    /* the faint grid, drawn once per size and copied in at the start of every frame */
    const base = document.createElement("canvas");

    let W = 0, H = 0, dpr = 1, pitch = 12, cols = 0, rows = 0, ox = 0, oy = 0, TAIL = 120, sprites = [], tall = false;
    let X, Y, U, dim, markOn, glint, glintRate, phase, uMax = 0, speed = 300, sweep = 1, period = 1;
    let markGlow = null; // per character: { cv, x, y }
    const markMean = [0, 0, 0, 0], mSum = [0, 0, 0, 0], mN = [0, 0, 0, 0];
    let clock = 0, raf = 0, last = 0, onScreen = false;
    const cursor = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, a: 0, ta: 0 };

    const ease = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));

    const textRects = () => {
      const box = canvas.getBoundingClientRect();
      const words = [], blocks = [];
      const rel = (r) => ({ l: r.left - box.left, t: r.top - box.top, r: r.right - box.left, b: r.bottom - box.top });
      footer.querySelectorAll(".tf__tagline, .tf__colTitle, .tf__cols a, .tf__bottom p, .tf__bottom a").forEach((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        for (const r of range.getClientRects()) if (r.width > 0 && r.height > 0) words.push(rel(r));
      });
      footer.querySelectorAll(".tf__brand, .tf__btn").forEach((el) => words.push(rel(el.getBoundingClientRect())));
      /* the two thin rules: the mark should not sit across them */
      const bottom = footer.querySelector(".tf__bottom");
      if (bottom) {
        const r = rel(bottom.getBoundingClientRect());
        blocks.push({ l: r.l, t: r.t - 1, r: r.r, b: r.t + 1 });
      }
      const nav = footer.querySelector(".tf__cols");
      if (nav && parseFloat(getComputedStyle(nav).borderLeftWidth) > 0) {
        const r = rel(nav.getBoundingClientRect());
        blocks.push({ l: r.l - 1, t: r.t, r: r.l + 1, b: r.b });
      }
      /* the content box (inside the gutters): the mark stays within it */
      const wrap = footer.querySelector(".tf__container");
      let area = { l: 0, r: W };
      if (wrap) {
        const r = rel(wrap.getBoundingClientRect()), cs = getComputedStyle(wrap);
        area = { l: r.l + parseFloat(cs.paddingLeft), r: r.r - parseFloat(cs.paddingRight) };
      }
      return { words, blocks, area };
    };

    /* the free spot for the mark, inside the content box, as near as possible to its right edge, or none */
    const placeMark = (words, blocks, area) => {
      markOn.fill(0);
      markGlow = null;
      const stops = (pad) => {
        const s = new Uint8Array(cols * rows);
        for (const q of words.concat(blocks)) {
          const c0 = Math.max(0, Math.ceil((q.l - pad - ox) / pitch)), c1 = Math.min(cols - 1, Math.floor((q.r + pad - ox) / pitch));
          const r0 = Math.max(0, Math.ceil((q.t - pad - oy) / pitch)), r1 = Math.min(rows - 1, Math.floor((q.b + pad - oy) / pitch));
          for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) s[r * cols + c] = 1;
        }
        return s;
      };
      for (const pad of [pitch * 2, pitch * 1.25, pitch * 0.6]) {
        const s = stops(pad);
        /* summed table, to test a rectangle of cells at once */
        const sum = new Uint32Array((cols + 1) * (rows + 1));
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++)
            sum[(r + 1) * (cols + 1) + c + 1] = s[r * cols + c] + sum[r * (cols + 1) + c + 1] + sum[(r + 1) * (cols + 1) + c] - sum[r * (cols + 1) + c];
        const busy = (c0, r0, w, h) =>
          sum[(r0 + h) * (cols + 1) + c0 + w] - sum[r0 * (cols + 1) + c0 + w] - sum[(r0 + h) * (cols + 1) + c0] + sum[r0 * (cols + 1) + c0];
        let best = null, bestD = Infinity;
        const goalX = area.r - ((MARK_W - 1) * pitch) / 2, goalY = 0.42 * H;
        const cMin = Math.max(1, Math.ceil((area.l - ox) / pitch)), cMax = Math.min(cols - 1, Math.floor((area.r - ox) / pitch) + 1);
        for (let r0 = 1; r0 + MARK_H < rows; r0++) {
          for (let c0 = cMin; c0 + MARK_W <= cMax; c0++) {
            if (busy(c0, r0, MARK_W, MARK_H)) continue;
            const mx = ox + (c0 + (MARK_W - 1) / 2) * pitch - goalX, my = oy + (r0 + (MARK_H - 1) / 2) * pitch - goalY;
            const d = mx * mx + 4 * my * my;
            if (d < bestD) (bestD = d), (best = [c0, r0]);
          }
        }
        if (best) {
          for (const [x, y, k] of MARK) markOn[(best[1] + y) * cols + best[0] + x] = k + 1;
          /* a soft haze in the shape of each character, drawn once, faded in and out with its dots */
          const G = 15;
          markGlow = [0, 1, 2, 3].map((k) => {
            const cv = document.createElement("canvas");
            cv.width = Math.ceil((4 * pitch + 2 * G) * dpr);
            cv.height = Math.ceil(((MARK_H - 1) * pitch + 2 * G) * dpr);
            const hg = cv.getContext("2d");
            for (const [x, y, kk] of MARK) {
              if (kk !== k) continue;
              const cx = (G + (x - 6 * k) * pitch) * dpr, cy = (G + y * pitch) * dpr;
              const grad = hg.createRadialGradient(cx, cy, 0, cx, cy, G * dpr);
              grad.addColorStop(0, `rgba(${RGB},0.13)`);
              grad.addColorStop(1, `rgba(${RGB},0)`);
              hg.fillStyle = grad;
              hg.fillRect(cx - G * dpr, cy - G * dpr, 2 * G * dpr, 2 * G * dpr);
            }
            return { cv, x: (ox + (best[0] + 6 * k) * pitch - G) * dpr, y: (oy + best[1] * pitch - G) * dpr };
          });
          return;
        }
      }
    };

    const layout = () => {
      if (!cols) return;
      const { words, blocks, area } = textRects();
      dim.fill(1);
      for (const q of words) {
        const c0 = Math.max(0, Math.ceil((q.l - 3 - ox) / pitch)), c1 = Math.min(cols - 1, Math.floor((q.r + 3 - ox) / pitch));
        const r0 = Math.max(0, Math.ceil((q.t - 3 - oy) / pitch)), r1 = Math.min(rows - 1, Math.floor((q.b + 3 - oy) / pitch));
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) dim[r * cols + c] = 0.28;
      }
      placeMark(words, blocks, area);
    };

    const fit = () => {
      W = canvas.offsetWidth;
      H = canvas.offsetHeight;
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      pitch = W >= 1240 ? 12 : W >= 768 ? 11 : W >= 380 ? 10 : W >= 360 ? 9 : 8;
      cols = Math.max(0, Math.floor(W / pitch));
      rows = Math.max(0, Math.floor(H / pitch));
      tall = H > W;
      ox = Math.round((W - (cols - 1) * pitch) / 2);
      oy = Math.round((H - (rows - 1) * pitch) / 2);
      const n = cols * rows;
      X = new Float32Array(n); Y = new Float32Array(n); U = new Float32Array(n); dim = new Float32Array(n);
      markOn = new Uint8Array(n); glint = new Float32Array(n); glintRate = new Float32Array(n); phase = new Float32Array(n);
      for (let r = 0, i = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++, i++) {
          X[i] = ox + c * pitch;
          Y[i] = oy + r * pitch;
          U[i] = tall ? Y[i] + SLANT * X[i] : X[i] + SLANT * Y[i];
          phase[i] = Math.random() * Math.PI * 2;
          if (Math.random() < 0.035) {
            glint[i] = 0.32 + Math.random() * 0.2;
            glintRate[i] = (Math.PI * 2) / (3.5 + Math.random() * 5);
          }
        }
      }
      TAIL = Math.min(120, Math.max(70, W * 0.2));
      uMax = tall ? H + SLANT * W : W + SLANT * H;
      speed = Math.min(420, Math.max(220, W * 0.28));
      sweep = (uMax + 3 * FRONT + 3 * TAIL) / speed;
      period = sweep + GAP;

      /* the faint grid */
      base.width = canvas.width;
      base.height = canvas.height;
      const g = base.getContext("2d");
      g.fillStyle = "rgba(255,255,255,0.12)";
      g.beginPath();
      for (let i = 0; i < n; i++) {
        g.moveTo((X[i] + 0.9) * dpr, Y[i] * dpr);
        g.arc(X[i] * dpr, Y[i] * dpr, 0.9 * dpr, 0, Math.PI * 2);
      }
      g.fill();

      /* one picture of a lit dot per brightness: a solid core; the brighter ones with a soft glow around it */
      sprites = [];
      for (let l = 0; l < LEVELS; l++) {
        const b = l / (LEVELS - 1), glow = ease((b - 0.3) / 0.55);
        const core = 1.2 * dpr, reach = core + 3.6 * glow * dpr;
        const half = Math.ceil(reach) + 1;
        const cv = document.createElement("canvas");
        cv.width = cv.height = half * 2;
        const sg = cv.getContext("2d");
        if (glow > 0) {
          const grad = sg.createRadialGradient(half, half, core, half, half, reach);
          grad.addColorStop(0, `rgba(${RGB},${0.5 * b * glow})`);
          grad.addColorStop(0.3, `rgba(${RGB},${0.16 * b * glow})`);
          grad.addColorStop(1, `rgba(${RGB},0)`);
          sg.fillStyle = grad;
          sg.fillRect(0, 0, half * 2, half * 2);
        }
        sg.fillStyle = `rgba(${RGB},${b})`;
        sg.beginPath();
        sg.arc(half, half, core, 0, Math.PI * 2);
        sg.fill();
        sprites.push({ cv, half });
      }
      layout();
    };

    const draw = (dt) => {
      if (!cols || !rows) return;
      const still = dt === null;
      if (!still) clock += dt;
      const t = clock;
      const k = Math.floor(t / period), cycle = k % 2;
      const tp = t - k * period;
      const pos = -3 * FRONT + speed * Math.min(tp, sweep);

      if (!still) {
        const f = 1 - Math.exp(-dt * 12);
        cursor.x += (cursor.tx - cursor.x) * f;
        cursor.y += (cursor.ty - cursor.y) * f;
        cursor.a += (cursor.ta - cursor.a) * (1 - Math.exp(-dt * 6));
      }
      const R = 120, R2 = R * R;

      ctx.globalCompositeOperation = "copy"; // replaces the last frame in one pass
      ctx.drawImage(base, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      /* the haze of the mark (at the strength of the last frame: one frame behind, not visible; full in the
         still frame) */
      if (markGlow) {
        for (let k = 0; k < 4; k++) {
          const haze = still ? 1 : markMean[k];
          if (haze > 0.004) {
            ctx.globalAlpha = haze;
            ctx.drawImage(markGlow[k].cv, markGlow[k].x, markGlow[k].y);
          }
        }
        ctx.globalAlpha = 1;
      }
      mSum.fill(0);
      mN.fill(0);
      for (let i = 0, n = cols * rows; i < n; i++) {
        let off = 1; // product of (1 - light) of every source
        if (!still) {
          const d = U[i] - pos;
          const w = d >= 0 ? Math.exp(-(d * d) / (FRONT * FRONT)) : Math.exp(-(d * d) / (TAIL * TAIL));
          if (w > 0.004) off *= 1 - w * 0.62 * (0.8 + 0.2 * Math.sin((tall ? X[i] : Y[i]) * 0.011 + t * 0.9));
          if (glint[i]) {
            const s = Math.sin(t * glintRate[i] + phase[i]);
            if (s > 0) off *= 1 - glint[i] * s ** 8;
          }
          if (cursor.a > 0.003) {
            const dx = X[i] - cursor.x, dy = Y[i] - cursor.y, q = dx * dx + dy * dy;
            if (q < R2) {
              const g = 1 - q / R2;
              off *= 1 - 0.5 * cursor.a * g * g;
            }
          }
        }
        if (markOn[i]) {
          let m;
          if (still) m = 1;
          else if (cycle === 0) m = ease((pos - U[i]) / 90);
          else m = 1 - ease((pos - U[i] - 60) / 120);
          if (m > 0) off *= 1 - 0.8 * m * (0.93 + 0.07 * Math.sin(t * 1.7 + phase[i]));
          mSum[markOn[i] - 1] += m;
          mN[markOn[i] - 1]++;
        }
        const l = ((1 - off) * dim[i] * (LEVELS - 1) + 0.5) | 0;
        if (l > 1) { // the two faintest steps look the same as an unlit dot
          const s = sprites[l];
          ctx.drawImage(s.cv, X[i] * dpr - s.half, Y[i] * dpr - s.half);
        }
      }
      for (let k = 0; k < 4; k++) markMean[k] = mN[k] ? mSum[k] / mN[k] : 0;
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (last && now - last < 1000 / MAX_FPS - 1) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      draw(dt);
    };
    const running = () => !reduce.matches && onScreen;
    const restart = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (running()) raf = requestAnimationFrame(tick);
      else draw(reduce.matches ? null : 0);
    };

    fit();
    draw(reduce.matches ? null : 0);
    new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      restart();
    }).observe(canvas);
    const refit = () => {
      fit();
      if (!running()) draw(reduce.matches ? null : 0);
    };
    window.addEventListener("resize", refit);
    /* also when the footer itself changes height (e.g. once the web fonts arrive) */
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        if (W !== canvas.offsetWidth || H !== canvas.offsetHeight) refit();
      }).observe(canvas);
    }
    /* the texts may move without the footer changing size once the fonts are in */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        layout();
        if (!running()) draw(reduce.matches ? null : 0);
      });
    }
    reduce.addEventListener("change", restart);

    /* the pointer (mouse or pen only) */
    footer.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const box = canvas.getBoundingClientRect();
      cursor.tx = e.clientX - box.left;
      cursor.ty = e.clientY - box.top;
      if (cursor.ta === 0) (cursor.x = cursor.tx), (cursor.y = cursor.ty);
      cursor.ta = 1;
    }, { passive: true });
    footer.addEventListener("pointerleave", () => (cursor.ta = 0), { passive: true });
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
  }
})();
