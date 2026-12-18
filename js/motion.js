/* ==========================================================
   HAKKU LABO, K.K. — motion details (2026-12-18)
   Two entrances that need script; the rest are in css/motion.css and css/company.css.
   - Company: the corporate number rolls into place, digit by digit, as the card comes in.
   - The closing banner: the paper plane flies its orbit once, the trail growing behind it.
   Both start when js/main.js marks their card as revealed (.is-in) and leave the markup as it was when they end.
   Nothing runs for visitors who prefer reduced motion.
   ========================================================== */
(() => {
  "use strict";

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const $ = (s, root = document) => root.querySelector(s);

  // fn runs once, as soon as js/main.js adds .is-in to el (or right away if it already has)
  const whenIn = (el, fn) => {
    if (el.classList.contains("is-in")) return void fn();
    const mo = new MutationObserver(() => {
      if (!el.classList.contains("is-in")) return;
      mo.disconnect();
      fn();
    });
    mo.observe(el, { attributes: true, attributeFilter: ["class"] });
  };

  /* ---------- Company: the corporate number rolls into place ---------- */
  // Each digit gets a short strip (0–9, then 0 up to the digit) in a one-line window; the strips roll up one after
  // another. The number stays readable for screen readers (.corp-sr), and the plain text is put back at the end.
  const card = $("#company .corp__card");
  const num = card && $("[data-roll]", card);
  if (num && /^\d+$/.test(num.textContent.trim())) {
    const text = num.textContent.trim();
    whenIn(card, () => {
      const sr = document.createElement("span");
      sr.className = "corp-sr";
      sr.textContent = text;
      const roll = document.createElement("span");
      roll.className = "corp-roll";
      roll.setAttribute("aria-hidden", "true");
      [...text].forEach((ch, k) => {
        const to = 10 + +ch;
        const win = document.createElement("span");
        win.className = "corp-roll__d";
        const strip = document.createElement("span");
        strip.className = "corp-roll__s";
        strip.style.setProperty("--to", to);
        strip.style.setProperty("--k", k);
        for (let i = 0; i <= to; i++) {
          const d = document.createElement("span");
          d.textContent = i % 10;
          strip.appendChild(d);
        }
        win.appendChild(strip);
        roll.appendChild(win);
      });
      // the line is still hidden here (css/company.css fades it in a moment later), so the swap does not show
      num.replaceChildren(sr, roll);
      setTimeout(() => {
        roll.classList.add("is-rolling");
        setTimeout(() => { num.textContent = text; }, 1100 + text.length * 30 + 150);
      }, 400);
    });
  }

  /* ---------- the closing banner: the paper plane flies its orbit ---------- */
  // The markup holds the end state (the plane on the top of the ellipse, the trail drawn up to it). Where the trail
  // is shown (from 768 px), the plane is moved to the trail's start (in the orbit's faded left end) shortly before
  // the banner comes into view, and flies along it once the banner is in.
  const band = $(".cta-band__card");
  const orbit = band && $(".cta-band__orbit", band);
  const trail = orbit && $(".cta-band__trail", orbit);
  const craft = orbit && $(".cta-band__craft", orbit);
  const plane = orbit && $(".cta-band__plane", orbit);
  if (trail && craft && plane) {
    let total = 0;
    let state = "idle"; // idle → ready → flying → done
    const place = (f) => {
      const s = total * f;
      const p = trail.getPointAtLength(s);
      const a0 = trail.getPointAtLength(Math.max(s - 1, 0));
      const a1 = trail.getPointAtLength(Math.min(s + 1, total));
      const deg = (Math.atan2(a1.y - a0.y, a1.x - a0.x) * 180) / Math.PI;
      craft.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      plane.setAttribute("transform", `rotate(${(deg + 45).toFixed(1)})`); // the icon's nose points up and right
      trail.style.strokeDasharray = `${s.toFixed(1)} ${(total + 1).toFixed(1)}`;
    };
    const prepare = () => {
      if (state !== "idle" || !trail.getClientRects().length) return false;
      try { total = trail.getTotalLength(); } catch (_) { total = 0; }
      if (!(total > 0)) return false;
      place(0);
      orbit.classList.add("is-flying"); // its own layer while it moves (css/motion.css)
      state = "ready";
      return true;
    };
    const fly = () => {
      if (state !== "ready") return;
      state = "flying";
      const dur = 2500;
      const ease = (x) => 1 - Math.pow(1 - x, 3);
      let t0 = 0;
      const step = (now) => {
        if (!t0) t0 = now;
        const x = Math.min((now - t0) / dur, 1);
        place(ease(x));
        if (x < 1) return void requestAnimationFrame(step);
        state = "done";
        orbit.classList.add("is-landed");
        setTimeout(() => orbit.classList.remove("is-flying"), 1400); // after the landing halo
      };
      requestAnimationFrame(step);
    };
    // get ready a little before the banner scrolls into view
    const early = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      early.disconnect();
      if (!band.classList.contains("is-in")) prepare();
    }, { rootMargin: "0px 0px 35% 0px" });
    early.observe(band);
    whenIn(band, () => {
      if (state === "idle" && !prepare()) return;
      setTimeout(fly, 350);
    });
  }
})();
