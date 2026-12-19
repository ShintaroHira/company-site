/* ==========================================================
   HAKKU LABO, K.K. — interactions & motion
   ========================================================== */
(() => {
  "use strict";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // The sections below the main visual may be drawn smaller with CSS zoom (css/compact.css). Chrome and Firefox
  // give getBoundingClientRect() in screen pixels; engines with the older zoom (Safari) give it in the element's
  // own zoomed units. rectOf always gives screen pixels, comparable with innerHeight and the pointer's position.
  const legacyZoom = (() => {
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;left:-999px;top:0;width:100px;height:1px;zoom:0.5;visibility:hidden;pointer-events:none";
    document.body.appendChild(probe);
    const w = probe.getBoundingClientRect().width;
    probe.remove();
    return w > 75;
  })();
  const zoomOf = (el) => {
    let z = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) z *= parseFloat(getComputedStyle(n).zoom) || 1;
    return z;
  };
  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    const z = legacyZoom ? zoomOf(el) : 1;
    if (z === 1) return r;
    return { left: r.left * z, top: r.top * z, right: r.right * z, bottom: r.bottom * z, width: r.width * z, height: r.height * z };
  };

  /* ---------- Split headings into characters ---------- */
  $$("[data-split]").forEach((el) => {
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.textContent = "";
    [...text].forEach((ch, i) => {
      const span = document.createElement("span");
      span.className = "char";
      span.setAttribute("aria-hidden", "true");
      span.style.setProperty("--i", i + (el.closest(".line")?.previousElementSibling ? 7 : 0));
      span.textContent = ch;
      el.appendChild(span);
    });
  });

  // Each character paints its own slice of one shared gradient (offsetLeft ignores transforms). Not while the
  // opening keeps the page from being laid out (css/intro.css): measuring would force it; it runs again when
  // the page is laid out (stage) or opened (startPage).
  const pageHeld = () =>
    document.documentElement.classList.contains("js") &&
    document.body.classList.contains("is-loading") &&
    !document.body.classList.contains("is-staged");
  const measureChars = () => {
    if (pageHeld()) return;
    $$("[data-split]").forEach((el) => {
      const chars = $$(".char", el);
      const x0 = chars[0]?.offsetLeft || 0;
      chars.forEach((c) => c.style.setProperty("--x", `${c.offsetLeft - x0}px`));
    });
  };
  // what has to wait for the page to be laid out runs here (from the opening, below)
  const whenLaidOut = [measureChars];
  const laidOut = () => whenLaidOut.forEach((fn) => fn());
  measureChars();
  document.fonts?.ready.then(measureChars);
  addEventListener("resize", measureChars);

  /* ---------- Stagger indexes & delays ---------- */
  $$('[data-anim="stagger"]').forEach((group) => {
    [...group.children].forEach((child, i) => child.style.setProperty("--i", i));
  });
  $$("[data-delay]").forEach((el) => el.style.setProperty("--d", `${el.dataset.delay}ms`));

  /* ---------- Opening sequence ---------- */
  const loader = $("#loader");
  const count = $("#loaderCount");
  const bar = $("#loaderBar");

  // Full-length intro on the first visit of a session, a shorter one afterwards.
  let timeScale = 1;
  try {
    if (sessionStorage.getItem("hl-intro-seen")) timeScale = 0.5;
    sessionStorage.setItem("hl-intro-seen", "1");
  } catch (_) { /* storage unavailable: always play the full intro */ }
  loader.style.setProperty("--t", timeScale);

  // tagline → characters
  const tagline = $("#loaderTagline");
  [...tagline.textContent].forEach((ch, i, all) => {
    if (i === 0) tagline.textContent = "";
    const span = document.createElement("span");
    span.className = "char";
    span.style.setProperty("--i", i);
    span.textContent = ch;
    tagline.appendChild(span);
  });

  // runs go once the browser is free (a few smooth frames in a row), at most maxMs after its next frame
  const afterCalm = (go, maxMs, hardMs = maxMs + 400) => {
    let prev = 0, calm = 0, since = 0, done = false;
    const fire = () => {
      if (done) return;
      done = true;
      go();
    };
    setTimeout(fire, hardMs); // in case no frames come at all (a hidden tab)
    const watch = (now) => {
      if (done) return;
      if (!since) since = now;
      calm = prev && now - prev < 50 ? calm + 1 : 0;
      prev = now;
      if (calm >= 3 || now - since > maxMs) fire();
      else requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  };

  // The page behind the opening, in steps, each where it costs nothing visible (css/intro.css):
  // 1. stage: it is laid out (.is-staged), once the logo stands still (see below);
  // 2. reveal: it is drawn, still under the closed stage, and its video starts (.is-revealing), so that its
  //    first, costly paint happens behind the finished logo and not as the stage opens;
  // 3. startPage: the stage opens onto it.
  // A link from another page to one of the sections (../#works from the inquiry page, …): the browser cannot
  // scroll to it while the opening keeps the page from being laid out, so it is done once the page is laid out,
  // still under the closed stage, which then opens onto that section.
  const toLinkedSection = () => {
    let target = null;
    try { target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (_) { /* malformed */ }
    if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
  };
  const stage = () => {
    if (document.body.classList.contains("is-staged")) return;
    document.body.classList.add("is-staged");
    laidOut();
    toLinkedSection();
  };
  const reveal = () => {
    if (!document.body.classList.contains("is-loading")) return; // the page is open already
    stage();
    if (document.body.classList.contains("is-revealing")) return;
    document.body.classList.add("is-revealing");
    startHeroVideo();
  };
  const startPage = () => {
    document.body.classList.remove("is-loading", "is-revealing");
    laidOut();
    document.body.classList.add("is-ready");
    // hero reveals fire as the iris opens
    $$(".hero [data-anim]").forEach((el) => el.classList.add("is-in"));
    startHeroVideo();
  };

  let exited = false;
  const exitIntro = () => {
    if (exited) return;
    exited = true;
    count.textContent = "0x64";
    bar.style.width = "100%";
    const open = () => {
      loader.classList.add("is-done");
      startPage();
      setTimeout(() => loader.classList.add("is-hidden"), 2300 * timeScale);
    };
    // the logo and its caption lift a little and fade (.is-leaving; CSS, so it runs on even while the browser is
    // busy) and js/intro.js fades what is left on its canvas; the page is drawn under the stage (already done,
    // unless the visitor skipped early), and once the browser is free again the stage opens onto it
    loader.classList.add("is-leaving");
    const leaving = window.hlIntro?.exit();
    reveal();
    afterCalm(() => (leaving ? setTimeout(open, 160 * timeScale) : open()), 600);
  };

  if (reduceMotion) {
    loader.classList.add("is-hidden");
    // run after the rest of this script has initialised (video, …)
    queueMicrotask(startPage);
  } else {
    // The opening starts as soon as the stage is on screen and the browser is free: a few smooth frames in a
    // row (laying out the long page can block it for a while on slow machines, and the logo's pieces must not
    // stutter), at most 0.6 s after the first frame and 2.5 s in all. It no longer waits for the page's
    // images (the load event), which on a slow connection kept the stage empty for seconds.
    const whenSettled = (go) => afterCalm(() => exited || go(), 600, 2500);

    // The page behind is laid out (stage) as soon as nothing driven by script moves any more: the logo in, its
    // lock-in light and light sweep over (js/intro.js, the SVG); then drawn (reveal). The caption is still writing
    // itself then, but CSS animations of opacity and transform keep running while the browser works. On a slow
    // machine this can outlast the hold; the counter, and so the exit, simply waits for it. Meanwhile the web
    // fonts of the header and hero are fetched, so they are in by then (the page's own text does not ask for
    // them while it is not laid out).
    const warmFonts = () => {
      if (!document.fonts?.load) return;
      const text = $$("header, .hero").map((el) => el.textContent).join("").replace(/\s+/g, "");
      [400, 500, 700, 900].forEach((w) => document.fonts.load(`${w} 16px "Noto Sans JP"`, text).catch(() => {}));
    };
    const fontCss = $('link[rel="stylesheet"][href*="fonts.googleapis.com"]');
    if (!fontCss || fontCss.media === "all") warmFonts();
    else fontCss.addEventListener("load", () => setTimeout(warmFonts), { once: true });

    whenSettled(() => {
      // js/intro.js opens with a quiet beat (the same on every visit), then the glass fragments fly in and form
      // the logo; it also runs the logo's light sweep the moment the last piece lands. The tagline's timing in
      // css/intro.css counts from the end of the beat (--lead).
      const lead = (window.hlIntro?.lead || 0) * 1000;
      loader.style.setProperty("--lead", `${lead}ms`);
      if (!window.hlIntro) {
        setTimeout(() => {
          $$("#intro-shine-x1, #intro-shine-x2").forEach((a) => a.beginElement?.());
        }, 2300 * timeScale);
      }

      loader.classList.add("is-running");
      // when the logo's light sweep (an SVG animation, which a busy browser would stop mid-way) has ended; the
      // timer only in case it never runs
      let staged = false;
      const staging = () => {
        if (staged || exited) return; // once; after a skip, exitIntro does it
        staged = true;
        stage();
        afterCalm(reveal, 800);
      };
      $("#intro-shine-x2")?.addEventListener("endEvent", () => setTimeout(staging, 60), { once: true });
      setTimeout(staging, lead + Math.max(4000 * timeScale, 2200 * timeScale + 1600)); // after the 1 s sweep
      window.hlIntro?.start(timeScale);
      const duration = lead + 3700 * timeScale;
      const hold = 700 * timeScale;
      const t0 = performance.now();
      const tick = (now) => {
        if (exited) return;
        const p = Math.min((now - t0) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 2.2);
        const v = Math.round(eased * 100);
        count.textContent = "0x" + v.toString(16).toUpperCase().padStart(2, "0");
        bar.style.width = `${v}%`;
        if (p < 1) return requestAnimationFrame(tick);
        setTimeout(exitIntro, hold);
      };
      requestAnimationFrame(tick);
    });

    // let impatient visitors skip
    loader.addEventListener("click", exitIntro);
    addEventListener("keydown", exitIntro, { once: true });
  }

  /* ---------- Hero background video ---------- */
  // Three encodes of the same 10-second loop, each with the film's sound (since 2026-12-19): a portrait crop for
  // portrait screens, 1080p for large screens, 720p for the rest. The file starts buffering during the opening
  // animation and plays once the page is shown; it pauses while the main visual is out of view (once its sound
  // has faded, below) or the tab is hidden.
  const heroVideo = $("#heroVideo");
  const videoBtn = $("#heroVideoToggle");
  let startHeroVideo = () => {};
  if (heroVideo) {
    const wrap = heroVideo.parentElement;
    const portrait = matchMedia("(max-aspect-ratio: 4/5)");
    const saveData = navigator.connection?.saveData;
    let userPaused = reduceMotion || saveData; // motion-sensitive / data-saving visitors get the still frame
    let inView = true;
    let update = () => {};

    /* The film's sound (2026-12-19). It is heard while the main visual is on screen on its own. Once another
       section comes into view it holds for 0.5 s, then fades out (the film plays on until it has), and it comes
       back as the main visual does. With the pass into Why HackLab (js/hero-pass.js) that is the moment the page
       starts to move, as the light starts closing in on the main visual at once; on the way back, the moment the
       page starts back up.
       Browsers let a page start sound only after a click, tap or key press on it (a scroll does not count), so
       until then the film plays muted; the first one anywhere lets the sound on (a page of this site reached by
       a link counts too in Chrome: asked of the browser at the start). The SOUND button, left of BG VIDEO, turns
       it on or off for the visit.
       The fades run on a Web Audio gain: exact to the sample however busy the page is, and the only way to fade
       on iPhones, where a film's volume cannot be set. Once the film is wired to it, the film runs on the audio
       context's clock, so the context is never suspended (Chrome rests a silent one on its own). */
    const sound = (() => {
      const btn = $("#heroSoundToggle");
      const hero = $("#hero");
      const html = document.documentElement;
      const KEY = "hl-mv-sound"; // "off": switched off with the button, for the rest of the visit
      const HOLD = 0.5; // s, another section on screen before the fade starts
      const OUT = 0.5; // s, time constant of the fade out (−8.7 dB every half second) …
      const OUT_END = 2.5; // s … all but silent by here (−43 dB): the film may pause
      const IN = 0.3; // s, time constant of the fade in (95 % after 0.9 s)
      const QUICK = 0.06; // s, switched off, the film paused or the tab hidden
      // 50 ms of silence, to ask whether the browser would let sound start now
      const SILENT = "data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACA" + "gICA".repeat(133);
      let want = true; // the visitor's choice (the button)
      try { want = sessionStorage.getItem(KEY) !== "off"; } catch (_) { /* storage blocked */ }
      let unlocked = false; // the browser lets the page sound
      let ctx = null;
      let gain = null;
      let up = false; // the gain going to, or at, full
      let tailTill = 0; // the fade out under way: the film plays on until then
      let tailTimer = 0;
      let near = true; // the main visual on screen on its own
      let lastY = -1;
      let heroTop = 0;
      let heroH = 0; // 0 until the page is laid out (the opening)

      const ready = () => document.body.classList.contains("is-ready");
      const audible = () => want && unlocked && near && !userPaused && !document.hidden && ready();
      const tail = () => tailTill > performance.now();
      const clearTail = () => { clearTimeout(tailTimer); tailTill = 0; };
      const ramp = (to, at, tc) => {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setTargetAtTime(to, at, tc); // (from wherever it is then, so a fade can turn back smoothly)
      };

      const sync = () => {
        btn?.setAttribute("aria-pressed", String(want && unlocked));
        // (also while the audio context is held, as iOS does during a call: the next click or tap resumes it)
        arm(want && (!unlocked || (!!ctx && ctx.state !== "running")));
        if (!unlocked) return;
        const on = audible();
        if (!gain) return void (heroVideo.muted = !on); // (no Web Audio: on or off, without fades)
        if (on) {
          clearTail();
          if (ctx.state !== "running") ctx.resume().catch(() => {});
          if (!up) { up = true; ramp(1, ctx.currentTime, IN); }
          return;
        }
        if (!up) return;
        up = false;
        if (want && !near && !userPaused && !document.hidden) {
          // another section came into view: hold, then fade (and silence at its end); the film plays on meanwhile
          ramp(0, ctx.currentTime + HOLD, OUT);
          gain.gain.setValueAtTime(0, ctx.currentTime + HOLD + OUT_END);
          clearTimeout(tailTimer);
          tailTill = performance.now() + (HOLD + OUT_END) * 1000;
          tailTimer = setTimeout(() => { tailTill = 0; update(); }, (HOLD + OUT_END) * 1000);
        } else {
          ramp(0, ctx.currentTime, QUICK);
        }
      };

      // the main visual on screen on its own? With the pass: at the top, or on the way back up into it; without:
      // its foot at or below the screen's (at the top always: it may be shorter than the screen)
      const measure = () => {
        if (!heroH) return false;
        const y = scrollY;
        let n;
        if (html.classList.contains("hv-on") && html.classList.contains("hv-ready")) {
          if (y < 1) n = true;
          else if (y >= heroH) n = false;
          else n = y < lastY ? true : y > lastY ? false : near;
        } else {
          n = y <= Math.max(0, heroTop + heroH - innerHeight) + 2;
        }
        lastY = y;
        if (n === near) return false;
        near = n;
        return true;
      };
      let raf = 0;
      const onScroll = () => {
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (measure()) update(); }); // (scrollY read in a frame)
      };
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", onScroll);
      if (hero && window.ResizeObserver) {
        new ResizeObserver(() => { heroTop = hero.offsetTop; heroH = hero.offsetHeight; if (measure()) update(); }).observe(hero);
      }

      // let on: the film's sound wired to the gain (once), the film unmuted; after a click elsewhere, what is heard
      // is settled a moment later, once that click has done its own work (BG VIDEO pausing the film, say)
      const unlock = (later) => {
        if (!unlocked) {
          unlocked = true;
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC && !ctx) {
            try {
              ctx = new AC();
              gain = ctx.createGain();
              gain.gain.value = 0;
              gain.connect(ctx.destination);
              ctx.createMediaElementSource(heroVideo).connect(gain);
              ctx.addEventListener?.("statechange", sync);
            } catch (_) {
              ctx?.close?.().catch?.(() => {});
              ctx = gain = null; // (the film's own sound, then)
            }
          }
          heroVideo.muted = false;
          // (Safari lets a film go on with sound only if play() was called in the click, tap or key too)
          if (!heroVideo.paused) heroVideo.play().catch(() => {});
        }
        if (ctx && ctx.state !== "running") ctx.resume().catch(() => {});
        if (later) setTimeout(sync);
        else sync();
      };

      // the visitor's first click, tap or key anywhere (the SOUND button handles its own)
      const GESTURES = ["pointerdown", "keydown", "touchend", "click"];
      const onGesture = (e) => {
        if (!e.isTrusted || (btn && btn.contains(e.target))) return;
        // a press on a button or link: its click follows
        if (e.type !== "click" && e.type !== "keydown" && e.target instanceof Element && e.target.closest("a, button, [role=button]")) return;
        // only input that lets a page start sound (a tap that became a scroll does not); browsers without the
        // userActivation API: clicks and keys
        const may = navigator.userActivation ? navigator.userActivation.isActive : e.type === "click" || e.type === "keydown";
        if (may) unlock(true);
      };
      let armed = false;
      function arm(on) {
        if (on === armed) return;
        armed = on;
        GESTURES.forEach((t) => (on ? addEventListener : removeEventListener)(t, onGesture, { capture: true, passive: true }));
      }

      btn?.addEventListener("click", () => {
        if (want && unlocked) want = false;
        else { want = true; unlock(); }
        try { sessionStorage.setItem(KEY, want ? "on" : "off"); } catch (_) { /* storage blocked */ }
        update();
      });

      // where the browser already lets the page sound, it starts without waiting for a click
      if (want) {
        let ask = null;
        try { if (navigator.getAutoplayPolicy) ask = Promise.resolve(navigator.getAutoplayPolicy("mediaelement") === "allowed"); } catch (_) { /* older form of the API */ }
        if (!ask) {
          const probe = new Audio(SILENT);
          ask = probe.play().then(() => { probe.pause(); return true; }, () => false);
        }
        ask.then((ok) => { if (ok && want && !unlocked) unlock(); });
      }
      sync();

      return {
        sync,
        tail,
        measure,
        // a play() the browser refused because of the sound (Safari, if the sound was let on otherwise than by
        // a click): muted again, the film goes on, and the next click lets the sound on
        refused() {
          if (heroVideo.muted) return;
          heroVideo.muted = true;
          unlocked = false;
          up = false;
          if (gain) { gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setValueAtTime(0, ctx.currentTime); }
          sync();
          heroVideo.play().then(() => wrap.classList.add("is-playing")).catch(() => {});
        },
      };
    })();

    const pickSrc = () => {
      if (portrait.matches) return heroVideo.dataset.srcPortrait;
      const hd = innerWidth >= 1100 && innerWidth * Math.min(devicePixelRatio || 1, 2) > 1280;
      return hd ? heroVideo.dataset.srcHd : heroVideo.dataset.srcSd;
    };
    const load = () => {
      const src = pickSrc();
      if (heroVideo.getAttribute("src") === src) return;
      const t = heroVideo.currentTime || 0;
      heroVideo.preload = "auto";
      heroVideo.src = src;
      if (t) heroVideo.addEventListener("loadedmetadata", () => { heroVideo.currentTime = t; }, { once: true });
    };
    const syncBtn = () => {
      videoBtn.setAttribute("aria-pressed", String(userPaused));
      videoBtn.setAttribute("aria-label", userPaused ? "背景動画を再生" : "背景動画を一時停止");
    };
    update = () => {
      sound.sync(); // (first: a sound fading out keeps the film playing)
      const shown = document.body.classList.contains("is-ready") || document.body.classList.contains("is-revealing");
      if (!userPaused && (inView || sound.tail()) && !document.hidden && shown) {
        load();
        heroVideo.play().then(() => wrap.classList.add("is-playing")).catch((e) => { if (e?.name === "NotAllowedError") sound.refused(); });
      } else {
        heroVideo.pause();
      }
    };

    startHeroVideo = () => update();
    if (!userPaused) load(); // buffer while the opening animation runs
    syncBtn();
    videoBtn.addEventListener("click", () => {
      userPaused = !userPaused;
      syncBtn();
      update();
    });
    // turning a phone or tablet: switch to the file cut for the new orientation
    portrait.addEventListener("change", () => { if (heroVideo.getAttribute("src")) { load(); update(); } });
    // (where the main visual stands is read again with it, so a jump far down the page fades the sound rather than
    // pausing the film under it; the screen taken 1 px in, as after the pass into Why HackLab the film's foot
    // lies exactly on the screen's top edge, which counts as in view: it played on there unseen until 2026-12-19)
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; sound.measure(); update(); }, { rootMargin: "-1px 0px" }).observe(wrap);
    document.addEventListener("visibilitychange", update);
  }

  /* ---------- Scroll reveal ---------- */
  // Fully clipped elements never report an intersection, so "reveal" targets are watched via their parent.
  // While the main visual is pinned for the pass into the next section (js/hero-pass.js, html.hv-hold), the
  // sections behind it are held where the pass ends, so they count as on screen although nothing of them shows
  // yet. Their entrances wait: Why HackLab's play as it opens in the light ("hv:open", html.hv-open), the
  // counting numbers once it is mostly open ("hv:arrive").
  const watched = new Map();
  const waiting = new Set();
  const enter = (t) => {
    t.classList.add("is-in");
    if (t.dataset.anim === "stagger") {
      // once the staggered entrance has finished, hand transforms over to hover effects
      setTimeout(() => t.classList.add("is-settled"), 1100 + t.children.length * 110);
    }
    $$("[data-count]", t).forEach(countUp);
  };
  const counts = (t) => !!t.querySelector("[data-count]");
  const mustWait = (t) => {
    const cl = document.documentElement.classList;
    return cl.contains("hv-hold") && (!cl.contains("hv-open") || counts(t));
  };
  const release = (all) => {
    [...waiting].forEach((t) => {
      if (!all && counts(t)) return;
      waiting.delete(t);
      enter(t);
    });
  };
  document.addEventListener("hv:open", () => release(false));
  document.addEventListener("hv:arrive", () => release(true));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const t = watched.get(e.target) || e.target;
        io.unobserve(e.target);
        if (mustWait(t)) waiting.add(t);
        else enter(t);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  $$("[data-anim]").forEach((el) => {
    if (el.closest(".hero")) return;
    const target = el.dataset.anim === "reveal" ? el.parentElement : el;
    if (target !== el) watched.set(target, el);
    io.observe(target);
  });

  /* ---------- Strengths: swipeable row (below 1200 px) ---------- */
  // Below 1200 px the six cards sit in one row with CSS scroll snap. This keeps the counter, the steps and the
  // previous / next buttons in step with the row. From 1200 px up the row is a grid and the controls are hidden.
  const sxTrack = $("#sxTrack");
  const sxNav = $(".sx-nav");
  if (sxTrack && sxNav) {
    const cards = $$(".sx__card", sxTrack);
    const steps = $$(".sx-nav__step", sxNav);
    const cur = $(".sx-nav__cur", sxNav);
    const prev = $(".sx-nav__btn--prev", sxNav);
    const next = $(".sx-nav__btn--next", sxNav);
    let ticking = false;
    const inset = () => parseFloat(getComputedStyle(sxTrack).scrollPaddingLeft) || 0;
    const maxScroll = () => sxTrack.scrollWidth - sxTrack.clientWidth;
    // where the row has to scroll to so that card i starts at the left edge of the text column
    const targetOf = (i) => Math.max(0, Math.min(cards[i].offsetLeft - inset(), maxScroll()));
    const go = (i) => sxTrack.scrollTo({ left: targetOf(i), behavior: reduceMotion ? "auto" : "smooth" });
    const sync = () => {
      ticking = false;
      if (pageHeld()) return; // runs again once the page is laid out
      const max = maxScroll();
      if (max <= 2) {
        sxTrack.removeAttribute("tabindex");
        return;
      }
      sxTrack.tabIndex = 0; // arrow keys scroll the row once it has focus
      const x = sxTrack.scrollLeft;
      let i = 0;
      if (x >= max - 2) {
        i = cards.length - 1; // at the end the last card counts as current, even if it never reaches the left edge
      } else {
        let best = Infinity;
        cards.forEach((c, k) => {
          const d = Math.abs(targetOf(k) - x);
          if (d < best) { best = d; i = k; }
        });
      }
      cur.textContent = String(i + 1).padStart(2, "0");
      steps.forEach((s, k) => s.setAttribute("aria-current", String(k === i)));
      prev.disabled = x <= 2;
      next.disabled = x >= max - 2;
    };
    whenLaidOut.push(sync);
    const queue = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(sync); }
    };
    sxTrack.addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    addEventListener("load", queue);
    steps.forEach((s, k) => s.addEventListener("click", () => go(k)));
    prev.addEventListener("click", () => {
      const x = sxTrack.scrollLeft;
      for (let k = cards.length - 1; k >= 0; k--) if (targetOf(k) < x - 2) return go(k);
    });
    next.addEventListener("click", () => {
      const x = sxTrack.scrollLeft;
      for (let k = 0; k < cards.length; k++) if (targetOf(k) > x + 2) return go(k);
    });
    sync();
  }

  /* ---------- Counters ---------- */
  function countUp(el) {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = target; return; }
    // hold the final number's width while counting, so the centred figure and its "+" don't shift
    el.textContent = target;
    el.style.minWidth = getComputedStyle(el).width; // layout width, unaffected by the entrance scale
    const t0 = performance.now();
    const dur = 2000;
    const run = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(run);
      else el.style.minWidth = "";
    };
    requestAnimationFrame(run);
  }

  /* ---------- Scroll-driven effects ---------- */
  const header = $("#header");
  const progress = $("#scrollProgress");
  const parallax = $$("[data-parallax]");
  const sbgs = $$(".sbg img");
  const timeline = $("#timeline");
  const timelineFill = $("#timelineFill");
  const navLinks = $$('.nav ul a');
  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  let lastY = 0;
  let ticking = false;

  const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
  // 0 when the element's top hits `start` of viewport, 1 when its bottom passes `end`
  const progressOf = (el, start = 0.75, end = 0.6) => {
    const r = rectOf(el);
    const vh = innerHeight;
    return clamp((vh * start - r.top) / (r.height + vh * (start - end)));
  };

  const onScroll = () => {
    if (pageHeld()) return void (ticking = false); // runs again once the page is laid out
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    header.classList.toggle("is-scrolled", y > 40);
    // (only when the page has moved: the pass into Why HackLab scrolls the page from a script, so this can run a
    // second time on the same place, which read as "not going down" and brought the header back; 2026-12-19)
    // While the pass plays on its own (html.hv-move, js/hero-pass.js) the header is not sent away: it stays as a
    // steady frame round the move rather than sliding off halfway through it (2026-12-19, later).
    if (y !== lastY && !document.body.classList.contains("is-open")) {
      header.classList.toggle("is-hidden", y > lastY && y > 600 && !document.documentElement.classList.contains("hv-move"));
    }
    lastY = y;

    if (!reduceMotion) {
      sbgs.forEach((img) => {
        const r = rectOf(img.parentElement);
        if (r.bottom < 0 || r.top > innerHeight) return;
        // -1 … 1 as the section travels through the viewport
        const t = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight / 2 + r.height / 2);
        img.style.setProperty("--sbg-y", `${(t * -6).toFixed(2)}%`);
      });
      parallax.forEach((el) => {
        const r = rectOf(el.parentElement);
        el.style.transform = `translateX(${(r.top - innerHeight / 2) * +el.dataset.parallax}px)`;
      });
    }


    if (timeline) {
      timelineFill.style.setProperty("--p", progressOf(timeline, 0.7, 0.5));
    }

    // active nav link
    let current = null;
    sections.forEach((sec) => {
      if (rectOf(sec).top < innerHeight * 0.4) current = sec;
    });
    navLinks.forEach((a) => a.classList.toggle("is-active", current && a.getAttribute("href") === "#" + current.id));

    ticking = false;
  };

  addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  addEventListener("resize", onScroll);
  whenLaidOut.push(onScroll);
  onScroll();

  /* ---------- Mobile menu ---------- */
  const toggle = $("#menuToggle");
  const setMenu = (open) => {
    document.body.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!document.body.classList.contains("is-open")));
  $$("#nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Industries: tabs with photo stage ---------- */
  const ind = $("#industries");
  if (ind) {
    const tabs = $$(".ind__tab", ind);
    const panels = tabs.map((t) => $("#" + t.getAttribute("aria-controls")));
    let current = 0;
    let autoplay = !reduceMotion;

    const show = (i, { focus = false } = {}) => {
      if (i === current) return;
      tabs[current].setAttribute("aria-selected", "false");
      tabs[current].tabIndex = -1;
      panels[current].classList.remove("is-active");
      panels[current].hidden = true;

      current = (i + tabs.length) % tabs.length;
      const tab = tabs[current];
      tab.setAttribute("aria-selected", "true");
      tab.tabIndex = 0;
      panels[current].hidden = false;
      // reflow so the entrance animations restart
      void panels[current].offsetWidth;
      panels[current].classList.add("is-active");
      if (focus) tab.focus();

      // keep the active chip visible in the horizontal (mobile) list
      const list = tab.parentElement;
      if (list.scrollWidth > list.clientWidth) {
        list.scrollTo({ left: tab.offsetLeft - list.offsetLeft - 20, behavior: reduceMotion ? "auto" : "smooth" });
      }
      // warm up the next photo
      const next = panels[(current + 1) % panels.length]?.querySelector("img");
      if (next) next.loading = "eager";
    };

    const stopAutoplay = () => {
      autoplay = false;
      ind.classList.remove("is-autoplay");
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => { stopAutoplay(); show(i); });
      tab.addEventListener("keydown", (e) => {
        const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
        if (e.key in keys) { e.preventDefault(); stopAutoplay(); show(current + keys[e.key], { focus: true }); }
        if (e.key === "Home") { e.preventDefault(); stopAutoplay(); show(0, { focus: true }); }
        if (e.key === "End") { e.preventDefault(); stopAutoplay(); show(tabs.length - 1, { focus: true }); }
      });
      // the progress bar drives autoplay, so pausing the animation pauses the rotation too
      $(".ind__tab-bar", tab).addEventListener("animationend", () => {
        if (autoplay) show(current + 1);
      });
    });

    // autoplay only while the section is on screen and not hovered
    const setPaused = (paused) => ind.classList.toggle("is-paused", paused);
    new IntersectionObserver(([e]) => {
      if (!autoplay) return;
      ind.classList.add("is-autoplay");
      setPaused(!e.isIntersecting);
    }, { threshold: 0.35 }).observe(ind);
    ind.addEventListener("pointerenter", () => setPaused(true));
    ind.addEventListener("pointerleave", () => setPaused(false));
    // "…について相談する" opens the inquiry page with the industry in its query (contact/?industry=…);
    // js/contact-page.js writes it into the message there
  }

  /* ---------- Contact form: moved with the contact section to the inquiry page (contact/, js/contact-page.js) ---------- */

  if (reduceMotion) return;

  if (!finePointer) return;

  /* ---------- Magnetic buttons ---------- */
  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = rectOf(btn);
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });

  /* ---------- 3D tilt + spotlight ---------- */
  $$(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (!card.parentElement.classList.contains("is-in")) return;
      const r = rectOf(card);
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.classList.add("is-tilting");
      card.style.setProperty("--ry", `${(px - 0.5) * 14}deg`);
      card.style.setProperty("--rx", `${(0.5 - py) * 14}deg`);
      card.style.setProperty("--mx", `${px * 100}%`);
      card.style.setProperty("--my", `${py * 100}%`);
    });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("is-tilting");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });

})();
