/* Main visual (#hero), 2026-12-18: a gentle magnetic pull on its two buttons.
   The button follows the pointer by a few pixels (at most 6 px across, 4 px up or down) and its label a little
   further (css/hero.css: the label and the arrow disc move 0.4× and 0.55× more), then everything eases back
   when the pointer leaves. It only sets two custom properties; the movement itself is a CSS transition on
   `translate`, so it is smooth however often the pointer reports. These two buttons no longer have the
   `magnetic` class: the site-wide pull in main.js is stronger and would fight this one.
   Not on touch screens or with reduced motion. */
(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll("#hero .hero-btn").forEach((btn) => {
    let x = 0;
    let y = 0;
    let frame = 0;
    const apply = () => {
      frame = 0;
      btn.style.setProperty("--mx", `${x.toFixed(2)}px`);
      btn.style.setProperty("--my", `${y.toFixed(2)}px`);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    btn.addEventListener("pointermove", (e) => {
      // measured from the button's own box, without the pull it already has
      const r = btn.getBoundingClientRect();
      const cx = r.left - x + r.width / 2;
      const cy = r.top - y + r.height / 2;
      x = Math.max(-1, Math.min(1, (e.clientX - cx) / (r.width / 2))) * 6;
      y = Math.max(-1, Math.min(1, (e.clientY - cy) / (r.height / 2))) * 4;
      queue();
    });
    btn.addEventListener("pointerleave", () => {
      x = 0;
      y = 0;
      queue();
    });
  });
})();
