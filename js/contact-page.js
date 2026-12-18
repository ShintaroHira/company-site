/* ==========================================================
   HAKKU LABO, K.K. — the inquiry page (contact/), 2026-12-18
   This page's own script: the header, the menu, the entrances, the magnetic buttons, the paper plane's flight
   round the heading, and the form (moved here from js/main.js with the section), plus:
   - links from the top page can choose the form's topic (?topic=…, the value of one of the options) or name an
     industry (?industry=…, written into the message as 【業界】…, as the top page did before);
   - a ring round step 01 fills as the three required fields are completed, and the send button lights up once
     they all are; after sending, step 01 is ticked and step 02 (担当者よりご連絡) glows.
   ========================================================== */
(() => {
  "use strict";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.body.classList.add("is-ready");

  /* ---------- Stagger indexes & delays ---------- */
  $$('[data-anim="stagger"]').forEach((group) => {
    [...group.children].forEach((child, i) => child.style.setProperty("--i", i));
  });
  $$("[data-delay]").forEach((el) => el.style.setProperty("--d", `${el.dataset.delay}ms`));

  /* ---------- Entrances ---------- */
  // The heading and the card are in view when the page opens, so they come in one after another (their
  // data-delay); anything lower comes in as it scrolls into view. Fully clipped elements never report an
  // intersection, so "reveal" targets are watched via their parent.
  const watched = new Map();
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const t = watched.get(e.target) || e.target;
        t.classList.add("is-in");
        io.unobserve(e.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  $$("[data-anim]").forEach((el) => {
    const target = el.dataset.anim === "reveal" ? el.parentElement : el;
    if (target !== el) watched.set(target, el);
    io.observe(target);
  });

  /* ---------- Header: the floating islands from the start (no film behind it here), hidden while scrolling down ---------- */
  const header = $("#header");
  const progress = $("#scrollProgress");
  header.classList.add("is-scrolled");
  let lastY = scrollY;
  let ticking = false;
  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (!document.body.classList.contains("is-open")) {
      header.classList.toggle("is-hidden", y > lastY && y > 600);
    }
    lastY = y;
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

  /* ---------- The orbit round the heading (from 1200 px) ---------- */
  // The markup already holds the end state (the plane at 47.5 % of the ellipse, the trail drawn up to it). If the
  // orbit is shown and motion is welcome, the plane starts at the left end once the title is in and flies there
  // over the top, the trail growing behind it.
  const orbit = $(".cp-orbit");
  if (orbit && !reduceMotion && orbit.getClientRects().length) {
    const path = $(".cp-orbit__path", orbit);
    const trails = $$(".cp-orbit__trail, .cp-orbit__glow", orbit);
    const plane = $(".cp-orbit__plane", orbit);
    const icon = $(".cp-orbit__icon", orbit);
    const END = 0.475;
    let total = 0;
    try { total = path.getTotalLength(); } catch (_) { /* geometry not available: keep the end state */ }
    if (total > 0) {
      const place = (f) => {
        const s = total * END * f;
        const p = path.getPointAtLength(s);
        const q = path.getPointAtLength(Math.min(s + 2, total));
        const a = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
        plane.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
        icon.setAttribute("transform", `rotate(${(a + 45).toFixed(1)})`); // the icon's nose points up and right
        trails.forEach((t) => (t.style.strokeDasharray = `${s.toFixed(1)} ${total.toFixed(1)}`));
      };
      place(0);
      orbit.classList.add("is-flying");
      const ease = (x) => 1 - Math.pow(1 - x, 3);
      const fly = () => {
        const dur = 2600;
        const t0 = performance.now();
        const step = (now) => {
          const x = Math.min((now - t0) / dur, 1);
          place(ease(x));
          if (x < 1) requestAnimationFrame(step);
          else orbit.classList.remove("is-flying");
        };
        requestAnimationFrame(step);
      };
      setTimeout(fly, 700);
    }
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
    const flow = $(".cx-flow");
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

    // a ring round step 01 that fills as the required fields are completed; the send button lights up at 3 of 3
    const step1 = $(".cx-flow__steps li b");
    let ring = null;
    if (step1) {
      step1.insertAdjacentHTML(
        "beforeend",
        '<svg class="cx-ring" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle class="cx-ring__track" cx="20" cy="20" r="18.5"/><circle class="cx-ring__fill" cx="20" cy="20" r="18.5" pathLength="100"/></svg>'
      );
      ring = $(".cx-ring__fill", step1);
    }
    const progressOf = () => Object.keys(checks).filter((id) => checks[id]($("#" + id).value)).length;
    const showProgress = () => {
      const n = progressOf();
      if (ring) ring.style.strokeDasharray = `${(n / 3) * 100} 100`;
      box.classList.toggle("is-complete", n === 3);
    };

    Object.keys(checks).forEach((id) => {
      const input = $("#" + id);
      // validate after the first blur, then live while typing
      input.addEventListener("blur", () => { input.dataset.touched = "1"; validate(input); });
      input.addEventListener("input", () => { if (input.dataset.touched) validate(input); showProgress(); });
    });

    msg.addEventListener("input", () => { counter.textContent = msg.value.length; });

    // from the top page: a chosen topic, or an industry written into the message
    const params = new URLSearchParams(location.search);
    const topic0 = params.get("topic");
    const industry = params.get("industry");
    if (topic0) {
      const radio = $$('input[name="topic"]', form).find((r) => r.value === topic0);
      if (radio) radio.checked = true;
    }
    if (industry && /^[^\n]{1,40}$/.test(industry)) {
      const line = `【業界】${industry}`;
      msg.value = msg.value.startsWith("【業界】")
        ? msg.value.replace(/^【業界】.*$/m, line)
        : `${line}\n${msg.value}`;
      msg.dispatchEvent(new Event("input"));
    }
    // browsers that restore form fields on back / forward fill them before this runs
    showProgress();
    counter.textContent = msg.value.length;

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
            "[contact] Web3Forms access key is not set in contact/index.html — this message was recorded " +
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
        showProgress();
        form.hidden = true;
        done.hidden = false;
        flow?.classList.add("is-sent");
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
      flow?.classList.remove("is-sent");
      $("#cf-name").focus();
    });
  }

  if (reduceMotion || !finePointer) return;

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
})();
