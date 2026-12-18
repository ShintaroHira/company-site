/* ==========================================================
   HAKKU LABO, K.K. — interactions & motion
   ========================================================== */
(() => {
  "use strict";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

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

  // Each character paints its own slice of one shared gradient (offsetLeft ignores transforms)
  const measureChars = () => {
    $$("[data-split]").forEach((el) => {
      const chars = $$(".char", el);
      const x0 = chars[0]?.offsetLeft || 0;
      chars.forEach((c) => c.style.setProperty("--x", `${c.offsetLeft - x0}px`));
    });
  };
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

  const startPage = () => {
    document.body.classList.remove("is-loading");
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
    // js/intro.js: the logo breaks apart first, on the still stage, and the page opens 0.3 s later behind the
    // flying pieces (the page's own start, its video above all, costs frames on machines without a GPU)
    if (window.hlIntro?.exit()) setTimeout(open, 300 * timeScale);
    else open();
  };

  if (reduceMotion) {
    loader.classList.add("is-hidden");
    // run after the rest of this script has initialised (video, …)
    queueMicrotask(startPage);
  } else {
    // The opening starts once the page behind it has settled (web fonts in, images loaded, then a few smooth
    // frames): laying out the long page blocks the browser for over a second on slow machines, and the
    // logo's pieces must not stutter. The stage and the counter show meanwhile; at most 4 s of waiting.
    const whenSettled = (go) => {
      let fired = false;
      const fire = () => {
        if (fired || exited) return;
        fired = true;
        go();
      };
      setTimeout(fire, 4000);
      const loaded = document.readyState === "complete"
        ? Promise.resolve()
        : new Promise((resolve) => addEventListener("load", resolve, { once: true }));
      Promise.all([loaded, document.fonts ? document.fonts.ready : null]).then(() => {
        let prev = 0, calm = 0;
        const since = performance.now();
        const watch = (now) => {
          calm = prev && now - prev < 50 ? calm + 1 : 0;
          prev = now;
          if (calm >= 3 || now - since > 800) fire();
          else if (!fired) requestAnimationFrame(watch);
        };
        requestAnimationFrame(watch);
      });
    };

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
  // Three encodes of the same seamless loop: a portrait crop for portrait screens, 1080p for large screens,
  // 720p for the rest. The file starts buffering during the opening animation and plays once the page is shown.
  const heroVideo = $("#heroVideo");
  const videoBtn = $("#heroVideoToggle");
  let startHeroVideo = () => {};
  if (heroVideo) {
    const wrap = heroVideo.parentElement;
    const portrait = matchMedia("(max-aspect-ratio: 4/5)");
    const saveData = navigator.connection?.saveData;
    let userPaused = reduceMotion || saveData; // motion-sensitive / data-saving visitors get the still frame
    let inView = true;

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
    const update = () => {
      if (!userPaused && inView && !document.hidden && document.body.classList.contains("is-ready")) {
        load();
        heroVideo.play().then(() => wrap.classList.add("is-playing")).catch(() => {});
      } else {
        heroVideo.pause();
      }
    };

    startHeroVideo = update;
    if (!userPaused) load(); // buffer while the opening animation runs
    syncBtn();
    videoBtn.addEventListener("click", () => {
      userPaused = !userPaused;
      syncBtn();
      update();
    });
    // turning a phone or tablet: switch to the file cut for the new orientation
    portrait.addEventListener("change", () => { if (heroVideo.getAttribute("src")) { load(); update(); } });
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; update(); }).observe(wrap);
    document.addEventListener("visibilitychange", update);
  }

  /* ---------- Scroll reveal ---------- */
  // Fully clipped elements never report an intersection, so "reveal" targets are watched via their parent.
  const watched = new Map();
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const t = watched.get(e.target) || e.target;
        t.classList.add("is-in");
        io.unobserve(e.target);
        if (t.dataset.anim === "stagger") {
          // once the staggered entrance has finished, hand transforms over to hover effects
          setTimeout(() => t.classList.add("is-settled"), 1100 + t.children.length * 110);
        }
        $$("[data-count]", t).forEach(countUp);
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
    const r = el.getBoundingClientRect();
    const vh = innerHeight;
    return clamp((vh * start - r.top) / (r.height + vh * (start - end)));
  };

  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    header.classList.toggle("is-scrolled", y > 40);
    if (!document.body.classList.contains("is-open")) {
      header.classList.toggle("is-hidden", y > lastY && y > 600);
    }
    lastY = y;

    if (!reduceMotion) {
      sbgs.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        // -1 … 1 as the section travels through the viewport
        const t = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight / 2 + r.height / 2);
        img.style.setProperty("--sbg-y", `${(t * -6).toFixed(2)}%`);
      });
      parallax.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        el.style.transform = `translateX(${(r.top - innerHeight / 2) * +el.dataset.parallax}px)`;
      });
    }


    if (timeline) {
      timelineFill.style.setProperty("--p", progressOf(timeline, 0.7, 0.5));
    }

    // active nav link
    let current = null;
    sections.forEach((sec) => {
      if (sec.getBoundingClientRect().top < innerHeight * 0.4) current = sec;
    });
    navLinks.forEach((a) => a.classList.toggle("is-active", current && a.getAttribute("href") === "#" + current.id));

    ticking = false;
  };

  addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  addEventListener("resize", onScroll);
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

    // "相談する" pre-fills the contact form with the chosen industry
    $$(".ind__cta", ind).forEach((a) => {
      a.addEventListener("click", () => {
        const msg = $("#cf-msg");
        if (!msg) return;
        const line = `【業界】${a.dataset.industry}`;
        msg.value = msg.value.startsWith("【業界】")
          ? msg.value.replace(/^【業界】.*$/m, line)
          : `${line}\n${msg.value}`;
        msg.dispatchEvent(new Event("input"));
      });
    });
  }

  /* ---------- Contact form → e-mail (Web3Forms) + the existing Google Form ---------- */
  const MAIL_ENDPOINT = "https://api.web3forms.com/submit";
  const MAIL_KEY_PLACEHOLDER = "PASTE_WEB3FORMS_ACCESS_KEY";

  const form = $("#contactForm");
  if (form) {
    const box = $("#cform");
    const done = $("#cf-done");
    const status = $("#cf-status");
    const msg = $("#cf-msg");
    const counter = $("#cf-msg-count b");
    const submit = $(".cform__submit", form);
    const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

    const checks = {
      "cf-name": (v) => v.trim().length > 0,
      "cf-email": (v) => emailOk(v.trim()),
      "cf-msg": (v) => v.trim().length > 0,
    };
    const validate = (input) => {
      const ok = checks[input.id](input.value);
      input.closest(".cfield").classList.toggle("is-invalid", !ok);
      input.setAttribute("aria-invalid", String(!ok));
      return ok;
    };

    Object.keys(checks).forEach((id) => {
      const input = $("#" + id);
      // validate after the first blur, then live while typing
      input.addEventListener("blur", () => { input.dataset.touched = "1"; validate(input); });
      input.addEventListener("input", () => { if (input.dataset.touched) validate(input); });
    });

    msg.addEventListener("input", () => { counter.textContent = msg.value.length; });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.textContent = "";
      const inputs = Object.keys(checks).map((id) => $("#" + id));
      inputs.forEach((i) => (i.dataset.touched = "1"));
      const bad = inputs.filter((i) => !validate(i));
      if (bad.length) { bad[0].focus(); return; }

      const topic = form.querySelector('input[name="topic"]:checked')?.value || "";
      const name = $("#cf-name").value.trim();
      const org = $("#cf-org").value.trim();
      const email = $("#cf-email").value.trim();
      const text = msg.value.trim();

      // the selected topic is prepended to the message (the Google Form has a single text field)
      const body = new URLSearchParams();
      body.set("emailAddress", email);
      body.set("entry.508185143", name);
      body.set("entry.279623463", org);
      body.set("entry.846002261", (topic ? `【ご相談の種類】${topic}\n\n` : "") + text);
      body.set("fvv", "1");
      body.set("pageHistory", "0");

      // Google Forms does not send CORS headers: the response is opaque, so it can only
      // be fired off. The mail below is what the submission is actually judged on.
      const record = fetch(form.action, { method: "POST", mode: "no-cors", body }).catch(() => {});

      const mail = async () => {
        const key = $("#cf-key")?.value.trim();
        if (!key || key === MAIL_KEY_PLACEHOLDER) {
          console.warn(
            "[contact] Web3Forms access key is not set in index.html — this message was recorded " +
            "in the Google Form but no notification mail was sent."
          );
          return;
        }
        const res = await fetch(MAIL_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: key,
            subject: `【サイトお問い合わせ】${name} 様${topic ? ` / ${topic}` : ""}`,
            from_name: "0x48lab コーポレートサイト",
            replyto: email,
            botcheck: form.querySelector('input[name="botcheck"]')?.checked || false,
            "お名前": name,
            "会社名・団体名": org || "（未記入）",
            "メールアドレス": email,
            "ご相談の種類": topic || "（未選択）",
            "お問い合わせ内容": text,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) throw new Error(data.message || `HTTP ${res.status}`);
      };

      box.classList.add("is-sending");
      submit.disabled = true;
      try {
        await Promise.all([record, mail()]);
        form.reset();
        counter.textContent = "0";
        form.hidden = true;
        done.hidden = false;
        done.focus();
      } catch (err) {
        console.error("[contact]", err);
        status.textContent = "送信できませんでした。通信状況をご確認のうえ再度お試しいただくか、下記リンクのフォームをご利用ください。";
      } finally {
        box.classList.remove("is-sending");
        submit.disabled = false;
      }
    });

    $("#cf-again").addEventListener("click", () => {
      done.hidden = true;
      form.hidden = false;
      $("#cf-name").focus();
    });
  }

  if (reduceMotion) return;

  if (!finePointer) return;

  /* ---------- Magnetic buttons ---------- */
  $$(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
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
      const r = card.getBoundingClientRect();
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
