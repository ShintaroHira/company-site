# 0x48lab.com: exact replica (pre-renewal baseline)

A file-for-file copy of the live site of 株式会社ハックラボ (https://0x48lab.com/), taken on 2026-12-03.
It is the starting point for the renewal. Every page, stylesheet, script, image, video and PDF is the live file;
only the sandbox changes listed below were made.

## Run it

```bash
cd /home/ari/Documents/bu-company
python3 -m http.server 8765 --bind 127.0.0.1
# open http://127.0.0.1:8765/
```

Use a web server, not `file://`: the pages use folder URLs such as `lp/hoikunowa/`.
Fonts come from Google Fonts, as on the live site, so an internet connection is needed for the exact type.

## Pages (9)

| Path | Page | Styles |
|---|---|---|
| `/` | Corporate top page (hero, strengths, services, products, works, industries, history, team, company, contact) | `css/style.css`, `js/main.js` |
| `/privacy/` | Privacy policy (not listed in `sitemap.xml` on the live site) | inline |
| `/lp/hoikunowa/` | ほいくのわ (product LP, LINE-based nursery system) | `lp/hoikunowa/style.css`, `css/lp-contact.css` |
| `/lp/ai-diet-coach/` | AIダイエットコーチ (app LP, JA/EN toggle) | `lp/ai-diet-coach/style.css`, `css/lp-contact.css` |
| `/lp/php2shell/` | PHP2Shell countermeasures | `css/lp-ops.css`, `css/lp-contact.css` |
| `/lp/version-up/` | WordPress / PHP / Laravel / Node.js version upgrades, Cloudflare | `css/lp-ops.css`, `css/lp-contact.css` |
| `/lp/flutter/` | Flutter update service | `css/lp-ops.css`, `css/lp-contact.css` |
| `/lp/ai-development/` | AI-assisted contract development | root `style.css` + `lp/ai-development/style.css` |
| `/lp/hnavi-conference-2026/` | Conference talk announcement (12/16〜18) | `css/lp-ops.css` |

Shared assets: `assets/` (backgrounds, strengths, industries, team, brand, hero video), `images/lp/`,
`downloads/nursery-line-app.pdf`, `js/lp-contact.js` (product/service LP contact form).

## Intentional differences from the live site (all invisible)

The live forms send real enquiries to the company's inbox (Web3Forms) and its Google Form, and every page
reports to the company's Cloudflare Web Analytics. A copy must not do either.

1. **Analytics removed:** the Cloudflare Web Analytics `<script>` is deleted from all 9 pages.
2. **Forms sandboxed:** `js/replica-guard.js` (new) is loaded on the 6 pages with a contact form. It keeps the
   form requests inside the browser and returns a simulated success, so validation, the sending spinner and the
   thank-you screen behave as on the live site. No request reaches Web3Forms or Google.
3. **Top-page form `action`:** changed from the Google Form URL to `#`, so a submission with JavaScript off also stays local.
4. **`<meta name="robots" content="noindex, nofollow">`** added to all 9 pages, so a deployed copy is never indexed
   as a duplicate of the company's site.
5. **`CNAME` left out:** it contains `0x48lab.com` and would claim the company's domain if this folder were pushed to GitHub Pages.

Everything else is unchanged: `canonical` / `og:` URLs, the public Web3Forms key in the markup, external links
(8x9.jp, App Store, Google Play, Unsplash credits, the Google Form fallback link). (The Unsplash credits went with
the industry photos they named on 2026-12-19: see "Industries: new photos".)

Since 2026-12-18 the top page's form lives on its own page, `contact/index.html` (see "Inquiry page" below). Points 2–4
apply there in the same way: it loads `js/replica-guard.js`, its form `action` is `#`, and it has the `noindex` tag.
When the site goes live, the Google Form URL goes back into the `action` of `contact/index.html`.

## Verification (2026-12-03)

- **Files:** all 80 non-HTML files are byte-identical to the live server (SHA-256). The 9 HTML pages equal the
  live pages plus exactly the changes above (re-applied to a fresh download and compared).
- **Rendering:** all 9 pages at 1440 px and 390 px, live vs replica in headless Chrome.
  The 8 other pages were compared as full-page captures: 16/16 pixel-identical (maximum channel difference 0).
  The home page is taller than Chrome's 16,384 px capture limit (20,303 px PC, 26,308 px phone), so a full-page
  capture leaves its lower part blank; it was compared **section by section** instead (13 parts × 2 widths,
  fixed overlays hidden on both sides). All identical except the phone hero, where pixels in the frosted-glass
  blur area differ by at most 4/255 per channel (not visible).
- **Stateful views:** the three colour themes (空 / ミント / 朝日) and an industry tab switch match the live site
  (the 空 and 朝日 views each had 3 pixels 1/255 off on the cursor ring's anti-aliasing).
- **Behaviour (19/19 pass):** opening animation runs and ends, hero video loads and plays from the replica,
  terminal typing, video pause, theme choice remembered, industry tabs, mobile menu open/close,
  both form types (empty-submit errors, thank-you screen, zero POST requests sent), AI diet coach JA/EN toggle.
  No 404s, no failed requests, no script errors. The only outside requests are to Google Fonts.

## Redesign brief (2026-12-04)

`redesign-brief/00_overview.png` … `11_landing-pages.png`: 12 boards (2400 px wide) that show every element to
be redesigned: today's look with numbered pins, the text and functions that must stay, the measured problems
(in red), and what each board asks to be designed. Start with `00_overview.png`.
`redesign-brief/src/` holds the HTML each board was rendered from (open in Chrome to zoom or copy text).

## Renewal changes

The site is being redesigned section by section from the client's design images. The other pages and
sections are still the replica.

**Custom cursor removed (2026-12-07)**, at the client's request:

- The dot and trailing ring that followed the mouse (and grew over links and cards) are gone; the browser's own
  cursor is used everywhere. Removed: the `.cursor` element in `index.html`, the `.cursor` / `.cursor__dot` /
  `.cursor__ring` styles in `css/style.css`, and the "Custom cursor" block in `js/main.js` (pointer tracking, the
  per-frame loop that ran all the time, and the hover listeners on every link, button and card).
- Not part of the cursor and left as they were: the magnetic buttons (`.magnetic`) and the card tilt (`.tilt`).

**Colour switcher removed (2026-12-07)**, at the client's request:

- The fixed COLOR pill at the bottom left (空 / ミント / 朝日) is gone, and the site always uses the sky (空) palette.
  Removed: its markup in `index.html`, the `.theme-switch` styles, the mint and sunrise colour sets, the `.theme-anim`
  and view-transition rules (`css/style.css`), and the theme code in `js/main.js` (`setTheme`, the circular reveal,
  the saved choice in `localStorage` `hl-theme`, and the generated favicon).
- The palette now sits on `:root` alone. The head script only adds the `js` class. The tab icon is the static
  `assets/favicon.svg` and `theme-color` stays `#d3e7fb`; both are exactly what the sky theme had set, so nothing
  else changes on screen.

**Main visual (`#hero`, 2026-12-05)**, rebuilt around the client's film (since 2026-12-18 `assets/MV-vi.mp4`; see
"Film replaced" at the end of this entry):

- The film runs edge to edge behind the whole first screen. The copy sits on a dark stage (`.hero__shade`: gradients
  from the left, top and bottom in the site's dark navy `--inv-bg`), below the people at the top of the film and
  away from the typing hands on the right. The milky white wash, the particle network, the perspective grid and the
  floating terminal are gone (the film already shows code being typed).
- All text, links and functions are kept: the news pill, eyebrow, `丁寧に作り、／長く守る。` (letters still appear one
  by one), lead, both buttons, both product links, the BG VIDEO pause button and the SCROLL cue. Type is white;
  the second line and accents use a light tint of the accent blue. The copy is aligned with the header logo.
- While the header sits over the film it is transparent with white type; it returns to the normal light bar once
  the page is scrolled or the phone menu is open.
- Everything fits in the first screen at 1440 × 900 and 390 × 844, and also at 1280 × 720, 1366 × 768, 1536 × 864,
  1920 × 1080, 1024 × 768, 768 × 1024, 375 × 667, 360 × 740 and 414 × 896, without touching the colour switch,
  the scroll cue or the video button (checked by script). Only 320 × 568 is too short; the hero grows there.
- Video files (`assets/video/`), made from the client's film with ffmpeg: a **seamless 10.0 s loop**, no sound
  track, H.264, fast start.
  - `mv-1080.mp4`: 1920×1080, 3.7 MB, for screens ≥ 1100 px wide with more than 1280 device pixels.
  - `mv-720.mp4`: 1280×720, 1.4 MB, for other landscape screens.
  - `mv-portrait.mp4`: 810×1080, 1.4 MB, a full-resolution portrait crop around the monitor and keyboard (x = 744),
    for portrait screens (phones and upright tablets).
  Stills `mv-poster.webp` / `mv-poster-portrait.webp` show until the film plays and are preloaded per orientation.
  Only one file is downloaded per visit; turning a phone or tablet switches to the matching file at the same moment.
- `js/main.js`: the film starts buffering during the opening animation and plays when the page appears; it pauses
  when scrolled out of view or when the tab is hidden. Visitors with "reduce motion" or data saver get the still
  frame and no download until they press play. The typing-terminal and particle scripts are removed.
- Light on machines without a GPU: no backdrop blur, and the hero's letter animation has no blur (`hero-char-in`).
- `assets/MV-VIDEO.mp4` (14.8 MB, the client's original with a sound track) is not used by the page. Keep it as the
  source, but leave it out of the deployed copy. The old film `assets/video/hero-*.mp4` / `hero-poster.webp` is no
  longer used either (files kept).
- **Film replaced (2026-12-12)** with the client's new `assets/MV-VIDEO.mp4`: the same scene and framing (desk,
  monitor, typing hands), without the person walking in the background and with different code on the screen.
  - The five files above were re-made under the same names, so `index.html`, `css/style.css` and `js/main.js`
    needed no change (only the source name in two comments).
  - Settings are the same as before: x264 veryslow, CRF 26 (1080) / 27 (720, portrait), 2 s keyframes, bitrate
    capped at 4 / 2 Mbit/s. SSIM against the source is 0.98 for all three.
  - The new film already loops on its own: its last frame leads into its first like any other frame. So it is used
    whole, without the old 0.5 s cross-fade, and there's no ghosting at the loop point.
  - The stills are the film's first frame, so nothing jumps when playback starts.
  - Checked in Chrome at 1440×900, 1920×1080, 1280×720, 390×844 and 768×1024: the right file is chosen, only one is
    downloaded, it plays, and it wraps round from the end to the start.
  - The previous encodes are not in the project any more.
- **Film replaced again (2026-12-18)** with the client's `assets/MV-vi.mp4`: a presenter in a pink suit at a
  "System Architecture" screen, with an audience in the foreground; 1280×720, 24 fps, 10.0 s, with a sound track.
  Only the film changed; the markup, `js/main.js`, the opening and the button are as before.
  - New files under new names, so a browser that has the old film cached can't keep showing it:
    `mv-vi-720-hq.mp4` (large screens, CRF 22, 1.5 MB), `mv-vi-720.mp4` (other landscape screens, CRF 27, 0.8 MB),
    `mv-vi-portrait.mp4` (540×720 crop at x = 740, around the presenter, CRF 24, 0.65 MB), and the stills
    `mv-vi-poster.webp` / `mv-vi-poster-portrait.webp` (the film's first frame). Same x264 settings otherwise
    (veryslow, 2 s keyframes, 4 / 2 Mbit/s caps), no sound, fast start. SSIM against the source: 0.993 / 0.987 / 0.988.
  - The source is only 720p, so the "large screens" file is a cleaner 720p encode, not 1080p; upscaling would add
    bytes and decoding work without adding detail.
  - The film loops on its own (the last frame leads into the first like any other pair of frames), so it is used
    whole, without a cross-fade.
  - Changed: `index.html` (the three `data-src-*`, the two poster preloads, the `style.css` version, a comment) and
    `css/style.css` (the two poster URLs, a comment). The footer's faint backdrop still uses the old still
    `mv-poster.webp`, so the old `mv-*.mp4` / `mv-poster*.webp` files are kept.
  - Checked in Chrome at 1440×900, 1920×1080, 1024×768, 1280×720, 768×1024 and 390×844: the right file is chosen,
    only one film is downloaded, it plays, and it wraps from the end to the start; no console errors.
  - Undo: copy `index.html` and `css/style.css` back from `previous/mv-before-2026-12-18/`.
  - The same day the hero was redesigned around this film; see "Main visual redesigned for the new film
    (2026-12-18)" near the end of this file (new film copies `mv-vi2-*`).
- **Film replaced a third time (2026-12-19)** with the client's `assets/mv.mp4`, now played with its sound: see
  "Main visual: the client's new film, with its sound (2026-12-19)" near the end of this file (copies `mv-1219-*`).

**Section 01 "Why HackLab" (`#intro`, 2026-12-04)**, built from the 1672 px design image:

- Markup: `index.html`, `<section class="why">`; styles: `css/style.css`, block `.why` (it replaces the old `.intro__*` rules).
- From 1200 px up, every size is a multiple of one design pixel (`--u`, 1/1672 of the section width), so the
  section is the design scaled to the window. At 1672 px the label, title, paragraphs and cards land within
  1–3 px of the design, and the text colours are within 2/255. Below 1200 px it reflows into 2 columns (tablet)
  and then 1 column (phone).
- Text: all existing text is kept (label, title, both paragraphs, the four card titles). The card descriptions
  have no existing text, so they come from the design, matched by meaning to the existing titles.
  The hidden `01` stays in the markup.
- The two existing paragraphs are much longer than the design's, so (at the client's request, 2026-12-04) they sit in
  a two-column reading panel aligned with the card row. Each paragraph's first sentence is styled as a bold lead line;
  the existing bold phrases get a light blue highlighter. The text itself is unchanged.
- Background: `assets/backgrounds/why.webp` is the design's photo with the text and cards removed. The upper
  scene was made 180 px taller (content-aware) to fit the section, so the cards still sit over the same part of
  the photo as in the design. If the section height changes at 1672 px, the photo has to be rebuilt to match.
- Icons: `assets/icons/why-*.png` are alpha masks traced from the design and coloured in CSS.
- Fonts: Noto Sans JP (500/700/900) is added to the Google Fonts request; the label uses the already-loaded Archivo.
- `assets/backgrounds/intro.webp` is no longer used.

**Numbers band (after section 01, 2026-12-04)**, redesigned at the client's request so it reads as part of section 01:

- Markup: `index.html`, `<section class="numbers">`; styles: `css/style.css`, block `.numbers` / `.number*`.
- Light sky-blue band (`#d9ecfc` → `#e3f1fd`, client's request) instead of the old bright blue band with the code
  photo. Section 01's photo fades into the same sky blue at its bottom edge (`.why__bg::after`), so the two join
  without a seam. From 1200 px up the four figures sit on the same columns as the four cards above (same width
  and gap, sizes in `--u`); 2×2 below 1200 px.
- Type (client asked for a more refined font): figures and Latin captions in **Outfit** (Light 300 / Regular 400,
  added to the Google Fonts request); Japanese labels and captions in **Zen Kaku Gothic New** (already loaded).
  Navy figures with a slight blue-to-navy fill, blue `+`, a short blue rule, soft dividers.
- The `+` (and the `年` of 10年+) hang outside the figure, so the digits are centred over the rule; the text is
  unchanged (`10年+` is now `年` + `+` in a unit column).
- `js/main.js` count-up: the number keeps its final width while counting, so the centred figure does not shift.
- `assets/backgrounds/numbers.webp` and the `.sbg--duo`
  styles are no longer used (the file is kept).

**Section titles (all sections of the top page, 2026-12-04)**, made identical to section 01's title at the client's request:

- Strengths, Development & Support, Products, Works, Industries, History, Team, Company and Contact now use
  section 01's title style: centred uppercase Archivo label between two rules (the `[02]`-style numbers stay in the
  markup but are hidden, as in section 01), Noto Sans JP Black title with the accent phrase in blue (no yellow
  marker), and a blue bar under it (`<i class="title-rule">`, added after each title).
- Styles: `css/style.css`, block "Section titles — renewal" (`.section-label`, `.section-title`, `.title-rule`).
  `.section` is a size container so the sizes use the same `--u` as section 01; label, title and bar compute to
  exactly section 01's values at every width (checked at 390–1905 px).
- Colours: section 01's navy `#041f43` and blue `#0570fe` (`--title-ink`, `--title-accent`). On the dark Company section the title is light
  and has no glow (navy would not be readable there).
- Heads that sit in a column (History, Company, Contact) are centred within their column; the text right under
  them (description, Industries note, Contact intro) is centred to match.

**Section 02 "Our Strengths" (`#strengths`), second redesign 2026-12-07** (refined at the client's request):

- PC (from 1200 px): a bento of 4 columns in two rows, laid like brickwork, with the width of section 01's card row
  (1,862 px tall at 1440; it was 2,016). Row 1: 01 wide, 02, 03. Row 2: 04, 05 wide, 06.
  - 01 and 05 are "feature" cards: the photo runs edge to edge and the type is white on the hero's navy shade
    (`--inv-bg`), with a soft navy edge along the top so a bright photo keeps the card's outline. Both photos are
    free of faces, so the type never covers a person; they also carry the two strongest proofs.
  - 02, 03, 04 and 06 are white cards in section 01's language: the photo inset at the top (3:2), then
    `01 ——` + the English label in blue, the title, the paragraph, and the proof under a hairline at the bottom.
    Proofs in a row line up at the same height; every head and title is one line from 1200 px up.
  - Proof figures use the numbers band's Outfit 300 with its navy fill; the crossed-out "before" figure is smaller.
  - Entrance: each card rises into place and its photo is uncovered from the bottom (`clip-path`). No blur and no
    fading of whole cards, for machines without a GPU. With reduced motion everything is shown in place.
- Below 1200 px: the six cards form one swipeable row (CSS scroll snap). The first card lines up with the text
  column and the next one peeks in. Under the row: a `01 / 06` counter, six steps (buttons, `aria-current`) and
  previous / next buttons, kept in step by `js/main.js` ("Strengths: swipeable row"). The row takes arrow keys
  once focused; the page never scrolls sideways (checked at 320–1199 px).
- Photos: one gentle shared colour grade (a little less saturation, shadows towards the site's navy):
  `assets/strengths/*-tone.webp`. The original files are kept and no longer used.
- Markup: `index.html`, `<ol class="sx" id="sxTrack">` (`li.sx__card`, `li.sx__card--feature`) and `.sx-nav`;
  styles: `css/style.css`, block "Strengths (section 02) — renewal v2".
- Text: unchanged, letter for letter, including the alt texts (checked against the pre-change file); the heading
  block is untouched. Nothing outside the section changed.

**Section 02 "Our Strengths" (`#strengths`, 2026-12-04)**, first redesign (replaced by the one above):

- Before: a photo that stayed on the left while a list of six items scrolled past, with every item except the
  one in the middle faded to 28 %. The section was 4,000 px tall on PC.
- Now: six white cards in section 01's card language (rounded corners, soft blue shadow), 3 × 2 on PC (2,016 px
  tall at 1440), 2 columns below 1200 px, 1 column below 600 px. The grid has exactly the width of section 01's
  card row at every width. All six items are readable at once; nothing depends on scroll position.
- Each card: the strength's photo inset at the top (4:3, 16:10 on phones), a round number badge that overlaps
  the photo's lower edge, the English label in blue Archivo, the title (Noto Sans JP 700), the paragraph, and the
  proof line in a light-blue panel at the bottom. The proof panels in a row line up at the same height. The figures
  use Outfit (as in the numbers band), and the crossed-out "before" figure is drawn smaller so the result stands out.
- Markup: `index.html`, `<ol class="sx">` with `li.sx__card`; styles: `css/style.css`, block "Strengths (section 02)
  — renewal" (it replaces the old `.sx__stage` / `.sx__item` rules). The scroll-driven script in `js/main.js` is
  removed (nothing else used it). Cards fade up one after another as they enter the screen (`data-anim="rise"`,
  no blur, so it stays light on machines without a GPU).
- Text: unchanged, letter for letter (checked against the pre-change file), including the photo alt texts. The
  heading block is untouched. The `01 / 06` counter and progress line belonged to the old scrolling photo and are gone.
- Background: starts in the numbers band's sky blue and fades into the page colour, so the two join without a seam.
  The cards use the title colours (`--title-ink`, `--title-accent`).

**Section 03 "Development & Support" (`#services`, 2026-12-07)**, third version of the day, at the client's request:
bright, clean, and the whole section visible on one screen. The two earlier versions from the same day (premium
cards, then a 事業内容-style list) were rejected and are gone.

- Before: five flat outlined cards, 3 + 2 with an empty slot on PC, narrower than the sections above; the cards
  faded in with blur.
- Now, from 1200 px up: the five services side by side, in one row of white cards on a light sky band. The row
  has the width of section 01's card row. The section is 946 px tall at 1440 (the list version was 1,704).
  - Each card has a bright blue header strip with "SERVICE 01" and a line icon. Below it are the title and the
    paragraph. At the bottom are an 対応範囲 box and a rectangular 詳しく見る button (blue outline, chevron,
    fills blue on hover).
  - The strips, titles and bottoms (対応範囲 + buttons) line up across the five cards (CSS subgrid).
  - A card with one link can be clicked anywhere.
- 03, the urgent service:
  - It keeps its red 緊急 label.
  - It has a red strip and a faint red tint.
  - Its two links (PHP2Shell 対策 / Flutter の更新) sit in one red-bordered box, and each is clicked on its own.
- One screen: after a click on 「開発・保守」 in the header (or the hero button), the whole section is on screen
  at once: label, title, lead, the five cards and their buttons.
  - This was checked in 16 Chrome window sizes, with and without a bookmarks bar. They range from 1280×720 (150 %
    scaling) to 2560×1440 and include 1366×768, 1536×864, 1440×900 and 1920×1080.
  - In windows up to 700 px tall the heading's gaps tighten and the section lands 40 px from the top of the window.
    The header slides away on the way down. Coming from further down the page, the header covers only the small
    "03 DEVELOPMENT & SUPPORT" label.
- Smaller screens: 900–1199 px shows 3 + 2 cards with the second row centred; 600–899 px shows 2 + 2 + 1; below
  600 px there is one column. No item of an 対応範囲 list is ever split: each sits in its own `span`, so lines
  break only after a " /".
- Motion and accessibility:
  - Cards rise into place as they appear (`data-anim="rise"`, no blur, no fading).
  - With reduced motion, or without JavaScript, they are shown in place.
  - Each button is described by its card's title for screen readers.
- Code:
  - Markup is in `index.html`: an icon sprite (`#svc-dev` … `#svc-cloud`) and `<ul class="svc">` with
    `li.svc__card` (`--alert` for 03).
  - Styles are in `css/style.css`, block "Development & Support (section 03) — renewal v3". It replaces the old
    `.svc__item` / `.svc__lead` rules.
  - `js/main.js` is unchanged.
- Text and links are unchanged and in the same order (checked against the pre-change file). The "→" after each
  link text is now a drawn chevron. Added: the "SERVICE 01–05" numbers, the line icons and the 対応範囲 label.
  Nothing outside the section changed.

**Section 04 "Products" (`#products`, 2026-12-07)**, redesigned at the client's request: more modern and refined,
clean and calm to look at.

- Before:
  - Two open rows on the page background, each with a 300 px phone beside the text.
  - The phones floated and tilted without pause, with a blurred blue glow behind each one. The rows faded in
    with blur.
  - The checks were rotated borders, and the closing line had a blue left rule.
  - The section was 2,204 px tall at 1440.
- Now: two wide white cards, one per product, in the same width as the rows of sections 01–03. The section is
  1,820 px tall at 1440.
  - Each card has a tinted stage with the product's phone: warm peach for ほいくのわ, soft mint for
    AIダイエットコーチ, and a soft white disc behind the phone.
  - The phone stands still at every window size. Its top sits about 14 % below the top of the stage, and its
    bottom is cut by the stage's lower edge. The phone is drawn in its own unit, set by the stage's size.
  - Beside the stage are the OWN PRODUCT label, the app icon and name, the catch, the text, and the three points
    with round blue checks. Then come the 監修 line (ほいくのわ) or the store badges (AIダイエットコーチ), and the
    two links.
  - The stage alternates sides: right for ほいくのわ, left for AIダイエットコーチ.
  - As before, the messages in each phone pop in one by one when the card comes into view.
  - Below the cards, the closing line sits in a centred pill with a small loop icon.
- Window sizes:
  - From 1200 px, sizes scale with the section width, as in sections 01–03.
  - 900–1199 px: the same two-column cards (stage 42 %).
  - Below 900 px: the stage sits above the text, and the cards are at most 640 px wide.
  - Below 768 px: the closing line becomes a small centred card with the icon on top. A wrapped pill can't shrink
    to its text, so its sides would be uneven.
  - Below 600 px: tighter padding and full-width buttons.
  - Below 334 px: the points and the button label get slightly smaller (to about 13.4 px and 12.5 px), so
    「今の LINE 公式アカウントのまま」 and 「AIダイエットコーチを詳しく見る →」 still fit.
- Line breaks:
  - Japanese lines break only between phrases (`word-break: auto-phrase`), and short items are balanced.
  - Terms that must not split are kept together with `<span class="prd__nw">`, which has no visible effect:
    「LINE 公式アカウント」, 「LINE で」, 「保育士／」, 「Ray Kids school 代表」, 「無償化の提供証明書」, 「として、」,
    「記録も相談も、」, 「App Store」, 「Google Play で」, 「（iOS / Android）」 and 「運用で得た知見を、」.
  - Checked at 26 window widths from 320 to 2560 px. No line has one or two characters, no last line has four or
    fewer, and no line starts with 「／」, a closing bracket, or a particle cut from a Latin word.
  - Chat bubbles may now be 88 % of the chat column wide (82 % before). 「今日のお昼は何を食べましたか？」 now
    fits on one line, and the third message breaks after 「夕食は」 instead of between 「夕食」 and 「は」.
- Motion and accessibility:
  - Cards rise into place as they appear, with no blur and no fading. The phones no longer float or tilt. The
    only looping motion left is the small typing dots in each chat, as before.
  - With reduced motion the messages appear at once and the typing dots stand still. Without JavaScript
    everything is shown in place.
  - The links follow reading order and show visible focus rings.
- Code:
  - Markup is in `index.html`: the `#wa-mark` symbol, a new `#prd-loop` icon, and `<div class="prd">` with two
    `article.prd__card` elements (`--hoiku`, `--diet`). Each card holds a `.prd__stage` with the original phone
    markup and a `.prd__body`.
  - The ids `product-hoikunowa` (linked from Works) and `product-diet` are kept.
  - Styles are in `css/style.css`, block "Products (section 04) — renewal". It replaces the old `.product*`,
    `.phone*`, `.app-*` and `.chat*` rules and `@keyframes phone-float`.
  - `js/main.js` is unchanged.
- Text and links are unchanged and in the same order. This was checked against the pre-change file, and the phone
  markup is kept as it was. Added: the loop icon and the no-wrap spans. Nothing outside the section changed.

**Section 09 "Contact" (`#contact`, 2026-12-08)**, redesigned at the client's request: a clean, well-ordered layout
with careful styling.

- Before:
  - A white box on a washed-out street photo, with a blue glow behind it that pulsed without pause.
  - The heading sat in a narrow left column on 3 lines, with the points under it.
  - The form was a second bordered box on the right. It had square chips with small grey text, and name and
    company side by side.
  - Error messages were yellow (#ffc83d) on white and hard to read. Field text was 15 px, so iPhones zoomed in on
    focus.
  - The section was 1,512 px tall at 1440.
- Now: the heading is centred above the card, like every other section, at the same size as the Products title.
  The section is 1,726 px tall at 1440.
  - The background is plain light with a faint blue tint. The photo and the pulsing glow are gone.
  - Below the heading is one white card with a soft shadow. At the top of the card, a tinted strip holds the three
    points, each with a round blue check.
  - The form reads like a table. Each label sits on the left, with its 必須 / 任意 badge in one column, and its
    field sits on the right. Thin lines divide the rows. Each label is level with its field's first line.
  - The ご相談の種類 options are round pills with a ring, like radio buttons. The selected one turns deep blue with
    white text.
  - Fields are 48 px tall up to 1440 and grow with wide screens (64 px at 1920). Their text is 16 px or larger, so
    iPhones don't zoom. They have a light fill, and a blue ring on focus.
  - Errors are red (#c62f2f) with a small drawn「!」icon, a red border and a faint red fill.
  - The send button is centred, with the note centred under it. A failed send shows in a red box.
  - The thank-you panel fills the same card, with the same drawn check as before.
- Window sizes:
  - From 1200 px, sizes scale with the section width, as in the other sections.
  - 900–1199 px: the same table layout. The card is at most 880 px wide. The label column is at least 184 px, so
    「お問い合わせ内容」 and its badge stay on one line.
  - Below 900 px: each label sits above its field.
  - Below 600 px: the points stack, the button is full width, and the seven options become a one-column list of
    46 px rows (easier to tap).
- Line breaks:
  - Japanese lines break only between phrases (`word-break: auto-phrase`).
  - The three lead sentences are kept whole where they fit (`<span class="ct__sent">`).
  - The note under the options avoids a short last line, and 「お問い合わせは、」 is kept together
    (`<span class="ct__nw">`), so it doesn't split as 「お問い｜合わせ」 on 320–340 px phones. The thank-you text is
    balanced.
  - Checked at 24 window widths from 320 to 2560 px, including the error messages, the thank-you panel and the
    message placeholder. No line has one or two characters, no last line has four or fewer, and no line starts
    with closing punctuation or small kana.
- Motion and accessibility:
  - The card rises into place once as it appears, with no blur and no fading. Nothing in the section loops.
  - With reduced motion the card is shown at once. Without JavaScript everything is shown in place.
  - Tab order follows the page, every control shows a focus ring, and the arrow keys move through the options.
- Code:
  - Markup is in `index.html`, in the "Contact" block: `.section-head`, then `<div class="ct">` with
    `.ct__points` and the original `.cform`. Each field is a `.ct__row`. The old `.cform__row` wrapper is gone.
  - Styles are in `css/style.css`, block "Contact (section 09) — renewal". It replaces the old `.contact*`,
    `.cform*`, `.tag`, `.chip` and `.cfield*` rules.
  - `js/main.js` is unchanged. Every id, class and name it uses is kept.
  - No longer used, but left in place: `assets/backgrounds/contact.webp` (since 12-12 the source of
    `contact-tone.webp`), the `.sbg--wash` rules and `@keyframes glow-pulse`.
- Text, links and form attributes are unchanged and in the same order. This was checked against the pre-change
  file: 16 controls, 4 links, 13 labels and 14 ids, plus the two Web3Forms developer comments.
  - The 「✓」 before each point is now a drawn check.
  - Added: the `ct__sent` and `ct__nw` spans.
  - Nothing outside the section changed.
- The form still never sends anything from the replica (`js/replica-guard.js` answers locally).
  - Tested: an empty send flags the three required fields, the live checks, the counter, choosing an option,
    sending, the thank-you panel, 別の内容を送る, and the industry 相談する buttons that pre-fill the message.

**Section 09 "Contact", second redesign (`#contact`, 2026-12-12)**. The client found the 12-08 version (one
plain white form card) still far too weak, and asked for a much better look.

- Now: one wide card in the row width of the other sections, in two parts, in the same visual language as the
  Strengths feature cards. The section is 1,631 px tall at 1440 (1,726 before).
  - Left, a navy panel:
    - The section's own photo (business people crossing in front of an office building), graded towards the site
      navy, at the top. It fades into the navy behind the text, and no type sits over a face.
    - Under it, the three reassurances as large white rows. Each has a line icon in a soft blue tile (yen,
      light bulb, renewal arrows), with hairlines between the rows.
    - Then a short 「ご相談の流れ」 strip: 01 フォームを送信 › 02 担当者よりご連絡 › 03 ご相談・お見積り.
  - Right, the form:
    - Labels sit above the fields, with the 必須 / 任意 badges.
    - The seven types are round pills.
    - お名前 and 会社名・団体名 sit side by side, then the e-mail and the message.
    - A full-width send button, with the notes centred under it.
  - Errors stay red with the drawn「!」. The thank-you panel fills the form side, with the same drawn check.
- Window sizes:
  - From 1200 px, sizes scale with the section width, as in the other sections.
  - 900–1199 px: the same two parts side by side; the card is at most 1,080 px wide.
  - Up to 1,365 px, the three steps form a short numbered list. In tiles a third of the panel wide, each step
    would break over two lines.
  - Below 900 px: the panel sits on top of the form, with a 210 px photo strip and the steps as tiles. The card
    is at most 680 px wide.
  - Below 600 px: a 160 px photo strip, the steps as a list, and name and company stacked. The seven types become
    a one-column list of 46 px rows.
- New text (please check): the 「ご相談の流れ」 heading and the three step names. They only restate what the page
  already says: the thank-you text (「内容を確認のうえ、担当者よりご連絡いたします」) and the lead
  (「ご相談・お見積りは無料です」). Remove the `.ct__flow` block in `index.html` if they're not wanted. The icons
  are decorative and hidden from screen readers.
- Line breaks:
  - Each sentence of the send note is kept whole (`ct__sent`).
  - 「メールとして」 is kept together (`ct__nw`), and the note's two links don't wrap. On 320 px phones the note no
    longer breaks as 「メールと｜して」 or 「こちらの｜フォーム」.
  - Checked at 25 window widths from 320 to 2560 px: the title, lead, points, steps, labels, options, notes,
    errors, the placeholder and the thank-you text. Every step stays on one line, no line has one or two
    characters, no last line has four or fewer, and no line starts with closing punctuation or small kana.
- Motion: the card rises into place once, with no blur or fading, and nothing loops. With reduced motion, or
  without JavaScript, everything is shown in place.
- Code:
  - Markup: `index.html`, "Contact" block. `.ct` holds `.ct__aside` (`.ct__photo`, `.ct__points` with
    `.ct__ico`, and `.ct__flow` with `ol.ct__steps`) and the original `.cform`, with `.cf-pair` for name and
    company.
  - Styles: `css/style.css`, block "Contact (section 09) — renewal v2". It replaces the 12-08 block.
  - New photo: `assets/backgrounds/contact-tone.webp`, graded from `contact.webp` (less saturation, every tone
    moved towards the navy). `contact.webp` is kept as the source.
  - `js/main.js` is unchanged.
- Text, links and form attributes are unchanged and in the same order. This was checked against the 12-08 file:
  16 controls, 4 links, 13 labels and 14 ids, plus the two Web3Forms developer comments. The added spans have no
  visible effect, and nothing outside the section changed.
- Tested: an empty send flags the three required fields; the live checks; the counter; choosing an option;
  sending; the thank-you panel; 別の内容を送る; the industry 相談する buttons that pre-fill the message; tab order
  with focus rings; and the arrow keys moving through the options. Nothing was sent to Web3Forms or Google Forms.

**Section backgrounds (2026-12-13)**: a sky redesign of the whole top page was tried the same day and rejected.
At the client's request, only its section backgrounds were kept, and everything else is back to the design from
before it.

- What changed:
  - Each section now has a plain background, alternating:
    - white (Why, Products, Team, Contact)
    - pale sky `#f3f8fc` (Numbers, Strengths, Works, Company)
    - light sky `#e6f1f8` (Development & Support, History, footer)
  - Each join between sections is a wide soft curve.
  - The section photos stay where they were. History's photo now fades into the light sky.
  - Company and the footer were dark navy and are now light:
    - Company's photo sits under a pale sky wash, and its title, table and lines use the page's normal dark colours.
    - The footer text does the same.
- Code:
  - Everything is in `css/section-grounds.css`, loaded after `css/style.css`.
  - The only other change to `index.html` is that link. `style.css` and the scripts are unchanged.
  - To undo, remove the link.
- No blur, no shadows and no animation are added.
- Checked:
  - Every section at 390, 1024 and 1440 px.
  - No sideways scroll from 320 to 1920 px.
  - Tabs, the mobile menu, the Strengths row, the film (one file per screen) and the form (nothing sent).
  - Reduced motion and no JavaScript.
  - No script errors.

**Typography (2026-12-13)**: one everyday font, Mincho section titles, and slightly smaller text. Only the top
page is changed; the landing pages under `lp/` and the privacy page are untouched. No text was changed.
(A brush font for the titles, Yuji Syuku, was tried earlier the same day and replaced.)

- Everyday font: every text except the section titles is set in Noto Sans JP, the most widely used Japanese web
  font. This includes the English labels, the figures and the counters.
- Section titles: Shippori Mincho B1 ExtraBold (800). The client picked it from three options (Shippori Mincho
  B1, Kaisei Tokumin, Yuji Boku).
  - This covers the Why statement, every `.section-title` and the Works industry heading.
  - Colours, the white glow, the reveal and the blue rule under each title are unchanged.
- Sizes are a step smaller:
  - Every font size is 0.92 of what it was. For example, body text goes from 16 to 14.5 px and the titles from
    64/1672 of the section width to 59/1672 (tablets 44 to 40 px, phones 30 to 28 px).
  - Text never drops below 12 px because of this. Sizes of 12 px and less stay as they are.
  - Kept as they were: em sizes (they follow their parent), the phone pictures in Products (drawn to scale), and
    the form fields. These stay 16 px or more so that phones do not zoom in when a field is tapped.
- Title letter-spacing is 0.04em, 0.03em on tablets and 0.02em on phones. With these, every title breaks into
  the same lines as before at 17 widths from 320 to 1920 px. The one exception is 1199 px, where History takes
  one line fewer.
- Footer wordmark: in Noto Sans JP the crossbar of the A is a separate shape, and the outline drew it inside the
  letter. A copy of the word with an opaque fill now lies on top and hides that line.
- Code:
  - The font and size rules are in `css/typography.css`. Its size rules are generated from `style.css`, in the
    same order and media queries, so the same rule wins as before.
  - The title rules are in `css/section-titles.css`.
  - `index.html` loads both files after `css/section-grounds.css`. Its Google Fonts link now loads only Noto Sans JP
    (300 to 900) and Shippori Mincho B1 (800).
  - To undo, remove the two links and put back the earlier font link:
    `family=Archivo:wdth,wght@100..125,200..800&family=IBM+Plex+Mono:wght@400;600&family=Outfit:wght@300;400&family=Noto+Sans+JP:wght@500;700;900&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap`
- Checked:
  - Each element's size compared with the old page: 0.92, or kept as listed above.
  - Every text uses the intended font.
  - Every section at 390, 1024 and 1440 px, and the opening animation.
  - No sideways scroll from 320 to 1920 px.
  - The function tests above all pass.
  - The opening counter keeps one width.

**Works cards (2026-12-13)**: the seven cases under 「これまでの、開発実績。」 have a new look. A first bento version
the same day was rejected and replaced by this one. The markup, texts and links are as before, and the Industries
block below the cards is untouched.

- Ray Kids school is a showcase across the full width on deep navy with a soft blue light. Its contents:
  - text on the left: a white button for the first link and an underlined link for the second;
  - the 「約2週間」 figure in a light weight under a fine rule;
  - on the right, two real ほいくのわ screens in phone frames, running off the bottom edge.
- The screens are the same files as on the ほいくのわ page (`assets/works/raykids/parent-reserve.webp`,
  `parent-techo.webp`). They sit in a new `<figure class="work__visual" aria-hidden="true">` with empty alt
  text, so they add no text. This figure is the only markup added.
- The other six are white cards, two per row from 900 px and one per row below. Each has:
  - the figure in a light large weight over a fine rule; a blue line draws along that rule on hover;
  - 「02 —」 to 「07 —」 before the category, in the style of the Strengths cards. The numbers come from CSS and
    are not read aloud;
  - links with an underline that slides in on hover.
- On phones, the screens sit below the text and the first button spans the card. Tags and links break between
  phrases.
- The slide-in reveal is unchanged.
- Code: `css/works.css`, loaded last in `index.html`. To undo, remove that link and the `work__visual` figure.
- Checked:
  - card contents stay inside their cards at 18 widths from 320 to 1920 px;
  - the screens load at 320, 768, 1024 and 1440 px;
  - no sideways scroll, hover states, and the function tests above.

**Smaller text, second step (2026-12-14)**: the client found the text still too large. Only the top page is
changed, as before, and no text was changed.

- Large type shrinks more than body text. Measured from the original sizes, each size becomes:
  - 0.883 of the original up to 16 px;
  - easing down to 0.773 at 40 px and above.
- Against the first step this means headings about 16 % smaller and body text about 4 % smaller. For example:
  - section titles: 49.5/1672 of the section width (was 59), 34 px on tablets (was 40), 24.5 px on phones
    (was 28);
  - the Why heading at 1440 px: 51 → 43 px;
  - body text: 14.5 → 14 px; most card text 13 px.
- Floors: text that was over 13.5 px never goes below 13 px, so paragraphs stay readable. Nothing goes below
  12 px. Sizes of 12 px and less, the Products phone pictures and the form fields (16 px, against phone zoom)
  are kept.
- Code:
  - `css/typography.css`: the size block is regenerated from `style.css` with the new curve;
  - `css/section-titles.css` and `css/works.css` are edited by hand to the same curve.
- Two blocks now break between phrases with no lone last word: the company address (it left 「5階」 alone at
  360 px) and the History headings (「開校」 at 430 px).
- Checked:
  - every section at 1440 and 390 px;
  - no sideways scroll from 320 to 1920 px;
  - Works card contents fit at 18 widths;
  - short last lines compared with the first step at 10 widths, with none added;
  - the function tests above.

**Smaller layout to match the text (2026-12-14)**: everything around the text is a step smaller too:
spacing, card paddings, gaps, buttons, icons, pictures and corner radii. Text sizes are exactly as in the step
above. Only the top page is changed, and no text or link was changed.

- From 600 px, lengths are 0.9 of what they were. On phones they are 0.92, and values up to 20 px stay (side
  gutters, small gaps), so phone text keeps its room.
- Kept as they were, so lines of text keep their length:
  - every max-width;
  - the page width (`.container` 1240 px, 1449 units in the sections drawn in `--u`, 880 px on tablets).
- Also kept:
  - hairlines of 2 px and less, borders and shadows;
  - animation offsets;
  - the 40 px floor of the contact chips;
  - the form fields' 16 px text.
- The page is about 6 % shorter on desktop and about 4 % shorter on phones.
- How it works:
  - `css/layout-scale.css` (loaded last) is generated from the five stylesheets. Every spacing or size
    declaration is repeated in the same order and media queries, so the same rule wins as before.
  - The design unit `--u` is scaled there. Text uses `--uf`, the unscaled unit, in `typography.css` and
    `section-titles.css`, written as `var(--uf, var(--u))` so it still works without the new file.
- Undo: remove the `layout-scale.css` link.
- Checked:
  - text sizes identical to before at 5 widths;
  - no sideways scroll and no clipped text from 320 to 1920 px;
  - no new short last lines at 10 widths;
  - Works card contents fit;
  - every section at 1440, 1024 and 390 px;
  - the function tests above.

**Strengths in the client's own design (2026-12-14)**: 「私たちが、得意なこと。」 is rebuilt from the
client's mock-up. The section's texts and photos are its own.

- Ground: pale sky with soft white ribbons drawn as inline SVG backgrounds. The top starts in the colour of
  the band above it, so there is no seam.
- Heading:
  - the label is spaced out, with thin rules;
  - the title is all navy (the blue 「得意なこと。」 follows the mock-up's navy title);
  - a short blue rule and a spaced description.
- Cards: six equal white cards. Each has:
  - the photo across the top;
  - a round white badge with a blue line icon on the photo's lower edge: code, phone, layers, gear,
    refresh, graduation cap. These are decorative (`aria-hidden`) `<span class="sx__icon">` and the only
    markup added;
  - 「01 | title」;
  - the English label as a small line under the title;
  - the text;
  - a pale bar at the bottom, holding the card's own figure and caption where the mock-up shows keyword
    tags, which do not exist in the section's text.
- Columns:
  - from 1200 px, three across;
  - 900–1199 px, two across, so every title stays on one line;
  - below 900 px, the cards stay the swipeable row with its counter and buttons (`js/main.js`, unchanged).
- Code: `css/strengths.css`, loaded last. To undo, remove that link and the six `sx__icon` spans.
- Checked:
  - titles on one line from 390 px up;
  - nothing spills out of a card at 15 widths from 320 to 1920 px;
  - no sideways scroll;
  - the swipeable row's counter and buttons, and the function tests above.

**Development & Support in the client's own design (2026-12-14)**: 「開発も、保守も、頼めます。」 is rebuilt
from the client's mock-up. The texts, links and the order of the five cards are the section's own.

- Ground: pale sky with soft white ribbons and a blue wave in the bottom right corner, drawn as inline SVG
  backgrounds. The top and bottom edges keep the light sky (#e6f1f8) of the curves above and below, and
  the ribbons fade out towards both edges, so there is no seam.
- Heading: a smaller, lighter label between thin rules, the title with 「頼めます。」 in blue (its size is the
  one every section shares), a longer blue rule and a larger, spaced description.
- Cards: five white cards with large rounded corners and a soft shadow. Each has:
  - 「SERVICE 01」 in italics, and a pale blue wave in the top right corner;
  - an illustrated icon: laptop with code, stacked layers, shield with a lightning bolt, two servers,
    cloud with up and down arrows. These replace the old line icons (same `<symbol>` ids, now drawn in a
    120 × 90 box; the five `svc__icon` elements got `viewBox="0 0 120 90"`);
  - the title and the text;
  - the 対応範囲 bar, with the label as a small chip;
  - a rounded button: the label centred and a long arrow (the four single-link buttons got an arrow path in
    place of the chevron). A card with one link can still be clicked anywhere.
- 03, the urgent service, is orange: border, corner wave, 緊急 badge, shield, bar and its two separate
  rounded buttons with chevrons.
- Text breaks between phrases from 1600 px and below 1200 px; between 1200 and 1599 px the cards are narrow,
  so it breaks anywhere with balanced lines. 「PHP2Shell」や、 is held on one line
  (`<span class="svc__nb">`, the only other markup added).
- Columns as before: five across from 1200 px, 3 + 2 at 900–1199 px, 2 + 2 + 1 at 600–899 px, one below.
- Code: `css/services.css`, loaded last. To undo: remove that link, the `svc__nb` span, set the five
  `svc__icon` viewBoxes back to `0 0 24 24`, put the chevron path `M6 3.5 10.5 8 6 12.5` back in the four
  buttons, and replace the `<svg>` block at the top of the section with the old one:

  ```html
        <!-- line icons for the five services (drawn with currentColor) -->
        <svg width="0" height="0" style="position:absolute" aria-hidden="true">
          <symbol id="svc-dev" viewBox="0 0 24 24"><rect x="2.75" y="4.25" width="14.5" height="10.5" rx="1.6"/><path d="M7.25 19.25h5.5M10 14.75v4.5"/><rect x="15.25" y="9.25" width="6" height="10.5" rx="1.4" fill="#fff"/><path d="M17.6 17.4h1.3"/></symbol>
          <symbol id="svc-update" viewBox="0 0 24 24"><path d="M19.8 13.4A8 8 0 1 1 17.66 6.34"/><path d="M19.9 3.9v4.3h-4.3"/><path d="M12 16.2V9.3M9.2 12 12 9.2l2.8 2.8"/></symbol>
          <symbol id="svc-shield" viewBox="0 0 24 24"><path d="M12 2.9 4.6 5.8v5.7c0 4.6 3.1 8.2 7.4 9.6 4.3-1.4 7.4-5 7.4-9.6V5.8L12 2.9Z"/><path d="M12 7.9v5.2"/><path d="M12 16.3v.1"/></symbol>
          <symbol id="svc-legacy" viewBox="0 0 24 24"><rect x="2.75" y="4.25" width="18.5" height="15.5" rx="2.4"/><path d="m7 9.6 2.6 2.4L7 14.4"/><path d="M12 15h5"/></symbol>
          <symbol id="svc-cloud" viewBox="0 0 24 24"><path d="M7 18.75h10.4a4.1 4.1 0 0 0 .5-8.17 5.9 5.9 0 0 0-11.3-1.3A4.75 4.75 0 0 0 7 18.75Z"/><path d="m9.3 13.9 1.9 1.9 3.6-3.7"/></symbol>
        </svg>
  ```
- Checked: no sideways scroll and nothing clipped at 11 widths from 320 to 1920 px; every title, tag bar
  and label fits (no line of 03 starts with や、); links and click areas; contrast of every text colour
  (badge and orange label darkened from the mock-up's orange to pass 4.5:1); the function tests above.

**Products redesign (2026-12-14)** (replaced the same day by "Products in the client's own design" below; kept
in `previous/products-2026-12-14/`): 「自分たちでも、つくっています。」 rebuilt as two equal cards side by side,
in the card language of Strengths and Development & Support. The texts, phones, logos, store badges and links
are the section's own; no markup changed.

- Heading as in Strengths: the spaced label between thin rules, a short blue rule.
- Each card, top to bottom:
  - a stage in the product's tint (peach for ほいくのわ, mint for AIダイエットコーチ) with soft white
    ribbons and the phone rising out of its lower edge; the chat still pops in when the card appears;
  - the tag, the icon and name, the catch line and the text;
  - the three points in a pale box;
  - the supervisor line, or the store badges, in the same row;
  - a rounded button and a text link.
- The rows line up across both cards (CSS subgrid), so the points boxes and the buttons sit at the same height.
- The closing note is a pale bar under both cards.
- From 900 px two across; below 900 px one column, up to 600 px wide.
- Code: `css/products.css`, loaded last. To undo, remove that link.
- Checked: no sideways scroll and nothing clipped at 11 widths; every point on one line from 360 px up;
  nothing spills out of a card at 15 widths; the store badges side by side from 360 px; the chat pop-in;
  the links; the function tests above.

**Works in the client's own design (2026-12-14)**: 「これまでの、開発実績。」 is rebuilt from the client's mock-up.
It replaces the navy showcase of 2026-12-13. The texts, the two phone screens and the links are the section's own;
the Industries block below is unchanged.

- Ground: the pale sky as before, with soft blue ribbons in the top left corner and a faint pane in the top
  right (inline SVG). Both fade in from the top edge, so the curve from Products above has no seam.
- Heading: 「—— WORKS ——」, the title on one line from 600 px (the shared Mincho size), the description
  「企画・設計・開発・運用まで、一貫して手がけた事例をご紹介します。」 (new text, from the mock-up), then a short
  blue bar.
- Ray Kids school: a wide blue card.
  - Left: 「01 | 保育施設 / LINEアプリ・生成AI」, the title, the text, a white button and an underlined link on
    one row, a thin line, then a calendar icon with 「約2週間」 and its caption.
  - Right: the two real ほいくのわ screens in phone frames with a status bar, in front of a soft, out-of-focus
    room. The room is a new image, `assets/works/raykids/room-soft.webp` (28 KB), blurred once when it was
    made; the browser does no blur.
- The other six cases: white cards, two across from 1080 px, one per row below. Each has:
  - an icon tile (shield, refresh, layers, tablet, brain, nodes);
  - 「02 | category」, the number from CSS as before;
  - the case's figure as two chips (for example 「10年+」「大きなトラブルなく稼働」), where the mock-up shows
    tags;
  - the title, the text and, on 02 and 03, the links;
  - a round arrow in the top right corner. It is decoration only: four of the six cases have no page to
    link to.
- Below 900 px the phones sit under the Ray Kids text.
- Markup: the cases now use their own class names (`wk-…`), so the old `.work` rules in style.css,
  typography.css and layout-scale.css no longer reach them. The icons are `<symbol>`s at the top of the
  section, and the only new text is the description line.
- Code: `css/works.css` (now loaded last).
- To undo:
  1. Put back `previous/works-2026-12-13/works.css` as `css/works.css`.
  2. Move its `<link>` back to just after `section-titles.css`, with `?v=4`.
  3. In `index.html`, replace everything from the `<svg>` sprite at the top of the Works section to the
     end of `<div class="wk-list">` with `previous/works-2026-12-13/works-markup.html`.
  4. Delete `assets/works/raykids/room-soft.webp`.
- Checked:
  - nothing overlaps or leaves a card at 20 widths from 320 to 2560 px, and there is no sideways scroll;
  - the button and link share one row from 1200 px;
  - the texts, links and images are the same as before;
  - contrast: every text is at least 4.5:1 against what is really behind it, at 768, 1000, 1200 and 1920 px
    (the blue under the button row was kept a little darker than the mock-up for this);
  - the slide-in reveal;
  - no console errors;
  - the Industries block looks as before.

**Products in the client's own design (2026-12-14)**: 「自分たちでも、つくっています。」 is rebuilt from the client's
second Products mock-up. The texts, the two phone chats, the logos, the store badges and the links are the
section's own.

- Ground: the pale sky, soft blue ribbons in both top corners and soft waves at the bottom (inline SVG). The
  ribbons fade in from the top edge, so the curve from Development & Support above has no seam.
- Heading: 「—— PRODUCTS ——」, the title (the shared Mincho size), the description
  「現場の課題から生まれた、私たちのオリジナルプロダクトです。」 (new text, from the mock-up), then a short blue bar.
  The description now comes before the bar.
- Two tall white cards, two across from 1000 px, one per row (up to 568 px wide) below. Each card, top to bottom:
  - a scene with the product's whole phone standing in it, slightly turned, with a soft shadow below and a
    wave along the foot of the scene. The full screen shows: the header, the chat (the latest messages sit
    just above the input bar, as in a chat app) and the input bar. The scenes are new drawn illustrations,
    not photos: `assets/products/scene-hoiku.webp` (toy blocks and a teddy bear, 10 KB) and
    `assets/products/scene-diet.webp` (dumbbells and a salad, 11 KB). The chat still pops in when the card
    appears;
  - the tag, the icon and name, the catch line and the text;
  - the three points in a pale box with check marks;
  - the supervisor line beside a grey bar (ほいくのわ), or the store badges (AIダイエットコーチ);
  - a rounded button and an underlined link on one row (the button is full width below 600 px).
- The rows line up across both cards (CSS subgrid), so the points boxes and the buttons sit at the same height.
- The closing note is a white-rimmed pill under both cards with a layers icon (it replaced the loop icon);
  below 1000 px it is a small centred card as wide as the cards.
- Kept from the section where the mock-up differs: 「オンライン」 under ダイエットコーチ (the mock-up has
  「AIアシスタント」), the date chips in the chats, and the 「・」 in the supervisor line. The last phrase of that
  line, 「導入施設で毎日稼働中」, is kept on one line (markup only, the text is the same).
- The buttons are a little darker than the mock-up, so their white labels reach 4.5:1.
- Code: `css/products.css` (`?v=5`).
- To undo (back to the card version above):
  1. Put back `previous/products-2026-12-14/products.css` as `css/products.css` and bump its `?v=`.
  2. In `index.html`, replace the whole `<section class="products section" id="products">` with
     `previous/products-2026-12-14/products-markup.html`.
  3. Delete `assets/products/`.
- Checked:
  - nothing leaves a card and there is no sideways scroll at 18 widths from 320 to 2560 px;
  - the button and link share one row from 600 px, and every button label stays on one line down to 320 px;
  - the texts, links and images are the same as before (apart from the description line);
  - the whole phone is inside its scene at 14 widths from 320 to 2560 px, and every chat bubble keeps its
    line breaks;
  - contrast: the button labels are at least 4.87:1 against the real pixels behind them, at 390, 1100 and
    1920 px; the other texts sit on white or near-white;
  - the reveal and the chat pop-in;
  - no console errors and no failed requests;
  - the joins with Development & Support above and Works below.

**Industries renewal (2026-12-14)**: the block 「業界ごとの課題に、合わせてつくります。」 at the foot of Works is
restyled in the language of the Works cards. No markup, text, link or behaviour changed; the tabs, the autoplay,
the keyboard keys and the "相談する" form pre-fill work as before.

- Heading as in Works: 「—— INDUSTRIES ——」, the title (shared Mincho size, two lines), the note, then the short
  blue bar. The note's first line reads as the description; the ※ line stays small.
- The eleven industries: from 1100 px one white index bar with a numbered cell each; the chosen one is blue, and
  during the autoplay a thin white line fills along its foot. Below 1100 px they are pills in a row that scrolls
  sideways.
- The chosen industry in one white card:
  - the photo with its number and English name at the top, the photo credit at the foot and the sample UI card
    in the corner (hidden below 600 px, as before);
  - the industry as a small pill, the heading, the text, the technologies as chips, then 「開発例」 with three
    numbered examples and a blue 「…のシステムについて相談する」 button.
  - From 1100 px the photo is on the left; below that it sits on top, with the intro and the examples side by
    side from 900 px.
- The card is always as tall as the tallest industry, so nothing below moves while the industries rotate. The
  hidden industries are invisible and their photos still load only when shown.
- The slow 16-second zoom on the photo is gone (it repainted the whole picture on every frame); a new photo fades
  in.
- Code: `css/industries.css` (loaded last). Every rule is scoped to `#industries`. To undo, remove its `<link>`
  from `index.html` and delete the file.
- Checked:
  - all eleven industries at 13 widths from 320 to 2560 px: nothing leaves the card, no sideways scroll, the card
    height stays the same while switching, the button text stays on one line from 390 px (two balanced lines on
    narrower phones);
  - contrast: the caption and the credit are at least 4.5:1 against the real photo pixels behind them for all
    eleven photos at 14 widths; the white tab text and the grey numbers were made darker/solid for this;
  - the autoplay (it moves on to 02 after the line fills), the keyboard keys (End, arrows), the pre-fill of the
    contact form, no console errors, and only the shown photo (plus the next one, as before) is loaded.

**Contact from the client's mock-up (2026-12-14)**. The client designed the 「まずは、お話を聞かせてください。」
section themselves (a PC and a phone design) and asked for it to be matched, keeping the section's text and photo.

- PC (from 900 px):
  - Heading: "—— CONTACT ——" in Mincho with wide spacing, the title on one line, the lead, then the three
    reassurances in one row with line icons (speech bubble, layers, shield) and dividers. No bar under the title.
  - One white card. Left, a blue panel: the section photo graded light blue, fading into blue; a three-line Mincho
    statement; a short white bar; 「ご相談の流れ」 with numbered white circles joined by a line, an icon per step and
    hairlines. Right, the form on a pale ground: the seven types as pills with icons (three columns from 1120 px,
    two below; the chosen one pale blue with a blue check), fields with icons, a full-width gradient pill button,
    and the notes with a lock icon.
  - The ground: pale blue-white with soft silk waves at the top right (a static SVG, no blur). It is pure white at
    its top and bottom edges, like the other white sections, so the curve from Company above and the footer's
    arch below are drawn exactly as on the rest of the page. (Revised the same day: a second band of waves along
    the bottom had covered the footer's arch; at the client's request it was removed and the join restored. A
    pixel comparison with the original join matches at 390, 768, 1024, 1440 and 1920 px, apart from sub-pixel
    anti-aliasing.)
- Phones and tablets (below 900 px): the heading on the left with the photo (office building only) faded behind its
  right side; the reassurances in three columns (a small icon beside the text, as in the phone design; above it below
  390 px); the form in one white card, the
  types as two columns of rows with square boxes (one column below 360 px); then the steps.
- Size (revised the same day, at the client's request: "too large on the screen"):
  - The card is drawn in the design's own proportions (one unit = 1/1172 of its width), and that unit stops at
    0.9 px, so from about 1,120 px the card stays 1,055 × 786 px. Before, it kept growing with the window
    (1,248 × 949 at 1440 px, 1,664 × 1,263 at 1920 px, with 23 px field text). The heading keeps the page width
    and the shared title size of the other sections.
  - The vertical rhythm follows the design: fields 42 px (44 on phones), options 38–42 px (40 on phones), a
    146-unit message box, a 60-unit button (48 px on phones), tighter label gaps. The send note fits two lines on
    PC, as in the design.
  - Section height: 1,363 px at 1440 (1,570 before), 1,383 px at 1920 (1,983), 1,636 px at 390 (1,883).
  - Phones keep usable sizes, smaller than the phone design (which would make fields about 24 px tall). Field
    text stays at 16 px, because iPhones zoom into smaller fields.
- Not as in the mock-ups, on purpose:
  - Text kept: the mock-ups' placeholder texts (title 「お問い合わせ」, lead, step names, privacy line, placeholders)
    were mapped onto the section's own texts.
  - New text (please check): the panel statement 「課題の整理から／最適な解決策まで、／丁寧にご提案します。」, taken
    from the PC design. PC only. Remove `.cx-panel__copy` in `index.html` if it isn't wanted.
  - The phone design's 電話番号 field is not added: the form has no phone field, and neither the e-mail nor the
    Google Form would receive it. The fields keep their order (name, company, e-mail); the phone design shows the
    e-mail before the company.
  - The photo is the section's own (people crossing in front of an office building), graded light blue, not the
    glass tower of the mock-ups.
  - The send button's middle is a deeper blue than in the design, so the white text reaches 4.5:1 (5.1:1 or more
    at every width; on phones the light blue stays at the left end).
- Code:
  - Markup (`index.html`, "Contact"): the reassurances moved from the panel into the heading (`ul.cx-points`);
    `.cx-headphoto`; the panel is `.cx-panel` (photo, `.cx-panel__copy`, `.cx-panel__rule`, `.cx-flow`); decorative
    icons in the options (`.chip__ico`), fields (`.cfield__box` + `.cfield__ico`) and note (`.cform__lock`). Form
    names, ids, links and the script are unchanged.
  - Styles: `css/contact.css` (loaded last, every rule scoped to `#contact`). The older contact rules in
    `style.css`, `typography.css` and `layout-scale.css` stay in place, overridden.
  - Pictures (new, from `contact.webp`): `assets/backgrounds/contact-sky.webp` (light blue grade) and
    `contact-sky-top.webp` (its building-only top, for phones); `contact-silk-top.svg`.
    `contact-tone.webp` is no longer used and is kept.
  - Fonts: Shippori Mincho B1 now also loads weight 500 (the label and the panel statement).
- Undo: restore the Contact block and the font links from the previous `index.html`, and remove the
  `contact.css` link.
- Checked at 24 widths from 320 to 2560 px (again after the size revision):
  - Nothing overflows the page or its pill/field. Every line breaks between phrases, with no orphan characters.
    The title is on one line from 900 px.
  - Contrast measured on the real pixels: every text at least 4.5:1, the panel statement at least 5.5:1.
  - Field text 16 px or more.
  - The empty send flags the three required fields; options work by click and arrow keys; the counter; the industry
    相談する pre-fill; sending shows the thank-you; 別の内容を送る returns. No console errors, and nothing was sent
    outside the browser.

### One continuous page ground (2026-12-14, revised)

Request: the section backgrounds did not connect; redesign them so they flow from one section to the next. After the first version, the user marked the ribbon areas around Products and Works as still disconnected, and asked for the footer and History (Androidの黎明期から、AIの時代まで。) to be exactly as before.

Now:
- Most sections stand on one shared pale-sky ground, `--pg: #f1f6fc`. Their own grounds and photos fade into it near the top and bottom edges (the `::before`/`::after` "feathers", which replace the old curves there).
- Strengths → Development & Support → Products → Works: the silk ribbons cross each join.
  - Each join has one ribbon piece per side, `assets/backgrounds/ribbons/j1-l.svg` … `j3-r.svg`. Each piece is 1000×1000, with the join at y = 500.
  - Each piece is drawn in the upper section's `::after` and the lower section's `::before`. Both are centred on the join line and are `--rb-h` tall (`clamp(320px, 40vw, 780px)`), so the halves meet exactly at every width.
  - Below 600 px there is one ribbon per join, on alternating sides.
  - They replace the old corner ribbons, which faded out at the section edges. The Strengths ribbons at the bottom right, both ribbon layers of Development & Support, the Products corners and bottom waves (whose bottom edge showed as a hard line), and both Works corners were removed from strengths/services/products/works.css. Those four files as they were are kept in `previous/ribbons-2026-12-14/`.
- Exactly as before:
  - the hero's bottom edge;
  - the whole History section, with its photo and its curves to Works and Team. Works now ends in History's curve colour and Team starts in white;
  - the arch from Contact into the footer, and the footer itself. Contact's ground ends in white again, `css/contact.css` `?v=6`.
- Contact's building photo on phones and tablets fades in from the section top.

Code: `css/page-ground.css` (loaded last), plus the SVGs above. Undo: remove the page-ground.css link, and copy the four files back from `previous/ribbons-2026-12-14/`.

Checks:
- History, the footer and the bottom 260 px of Contact are pixel-identical to the version before this work at 390 and 1440. At 1920 only sub-pixel glyph edges differ.
- The ribbon halves meet without a step at each join.
- 408 element boxes are unchanged at 320/390/768/1024/1440/1920, with no horizontal overflow and no console errors.

### Header button in the reference style (2026-12-14)

Request: make the header's 無料で相談する button match the style, colour and animation of the header button on the reference site the user chose.

The button now has:
- a solid bright-cyan fill `#00c7f1` with white type, and the reference's envelope icon in front of the unchanged label;
- 6 px corners, 42 px height, 14 px bold type with 0.04em spacing, and a soft blue shadow;
- on hover, slightly more brightness and a deeper shadow. The old dark wipe is gone for this button only; the magnetic movement stays.

Animation: every 2 s a cyan halo grows 14 px out of the button while it fades, with the same keyframes and easing as the reference. It is drawn as an animated outer shadow on `::after`. The reference moves eight masked copies under a fading layer; the shadow gives the same picture with far less drawing.

Exceptions:
- No halo with reduced motion.
- Below 1100 px the button sits in the menu panel at the reference's menu size (50 px, 15 px), and the halo runs only while the menu is open.

Code: `css/header-cta.css` (loaded last, scoped to `.header .nav > .btn`) and the `<svg class="btn__icon">` added in the header button. Undo: remove both.

Checks:
- Animation frames and hover compared side by side with the reference at the same times.
- The header fits on one line at 1100/1180/1280/1440/1920, with no horizontal overflow.
- The phone menu at 390 was checked.

Note: white on `#00c7f1` has a contrast of about 2:1, as on the reference.

### Section backgrounds in the reference style (2026-12-14)

Request: the user liked the backgrounds of a reference site and asked for the project's backgrounds to match them. The user chose all sections except the hero, History and the footer, using both the reference's light and dark grounds.

The reference's sections meet with straight edges and use five kinds of ground. Here they are applied as follows:

| Ground | Sections |
|---|---|
| Deep navy (`#013c80`) with large, soft 3D shells and a few thin ring outlines; white type with cyan `#00c7f1` accents | Why (01), Numbers, Products (restored later the same day, see below) |
| White with very soft cyan / blue glows | Strengths, Contact |
| Pale blue band (`#eff6ff` to white) with soft circles | Development & Support |
| White with the same soft circles | Team |
| White to light slate | Works |
| Brand gradient (`#134a8b` → `#0a7ab8` → `#00c7f1`) with the 1 px / 32 px white dot grid; white type | Company |

Notes:
- The navy shells are our own drawings in the reference's style, generated as SVG and pre-rendered to `assets/backgrounds/navy-a.webp` (Why) and `navy-b.webp` (Products). Both end in a flat `#00306a`, which Numbers continues.
- Why's photo and Company's photo are hidden. The Why reading panel became a quiet glass pane.
- Company's gradient is turned so its cyan glow lies where there is no text: the corner under the title from 900 px, and the bottom padding below 900 px.
- Below 600 px the circles move into the padding.
- Exactly as before: the hero; History, with its photo and its curves (Works ends in History's curve colour `#f3f8fc`, Team starts white); the footer and its arch over Contact (Contact ends pure white).
- The ribbon / feather layer `css/page-ground.css` and `assets/backgrounds/ribbons/` are no longer linked. They are kept for undo.

Code: `css/section-bg.css`, loaded after the section stylesheets in place of page-ground.css. Static images and gradients only. Undo: put the page-ground.css link back in place of section-bg.css.

Checks:
- Text contrast was measured against the real pixels behind each line in Why, Numbers, the Products heading and Company at 390–1920. All pass 4.5:1 for body text (lowest 4.62), or 3:1 for large headings.
- History and the footer backgrounds are pixel-identical to before. Only text anti-aliasing differs.
- 408 element boxes are unchanged at 320–1920, with no horizontal overflow and no console errors.

#### Why (01) and Products restored (2026-12-14, later the same day)

Request: put the sections 「つくったあとも、長く付き合える開発会社でありたい。」 (Why, 01) and 「自分たちでも、つくっています。」 (Products) back to their original style.

- Why and the numbers strip under it are back to Why's photo on white and the numbers on pale sky. Products is back to its pale-sky ground with the silk ribbons across its top and bottom joins (`assets/backgrounds/ribbons/j2-*`, `j3-*`; these were removed again later, see below). The numbers strip has no heading of its own and was part of the Why band, so it went back with Why.
- These sections use the same rules page-ground.css used for them: they fade into the shared pale sky `#f1f6fc` at their joins, and the ribbons are drawn in two halves that meet at the join. They are now in `css/section-bg.css` (v4, block "restored"). page-ground.css itself stays unlinked.
- The neighbours keep their new grounds. Only the shared joins are softened: the top of Strengths, the bottom of Development & Support (fade and ribbon) and the top of Works (fade and ribbon).
- The navy drawings `assets/backgrounds/navy-a.webp` / `navy-b.webp` are no longer used. The navy version of the stylesheet is kept in `previous/section-bg-v3-navy-2026-12-14.css`. Undo: copy it back over `css/section-bg.css`.
- Checks: at 390, 768, 1440 and 1920 the hero, Why, the numbers and Products are pixel-identical to how they were before the reference style. Section positions are unchanged, with no horizontal overflow and no console errors. Compared with the navy version, only Why, the numbers, Products and the three shared joins changed.

#### Clean joins around Products (2026-12-14, later the same day)

Request: the user marked the area between Development & Support and Products, and between Products and Works, as unsightly (the large silk ribbons crossing the joins) and asked for a clean, polished look.

- The ribbons at these two joins are gone. `assets/backgrounds/ribbons/` is kept, but no longer used.
- Products' top fades in from the exact colour of Development & Support's bottom edge (`#f7fbff` on the left to `#fff` on the right; that section's ground runs "to bottom right" from `#eff6ff` to `#fff`). Its bottom fades into Works' pure white. Both fades are eased (smoothstep), so they have no visible start or end line.
- Development & Support's lilac circle used to peek out under the first card. It now sits in the bottom padding, clear of the cards (phones: 26 px, centred in the padding).
- Code: `css/section-bg.css` v5. The v4 version with the ribbons is kept in `previous/section-bg-v4-ribbons-2026-12-14.css`. Undo: copy it back over `css/section-bg.css`.
- Checks:
  - At 390, 768, 1440 and 1920 the section positions are unchanged, with no horizontal overflow and no console errors.
  - Only the bottom of Development & Support, the top and bottom fades of Products and the top of Works changed.
  - The rows on either side of both joins differ by at most 2 / 255, so there is no visible seam.

### Footer in the client's design (2026-12-14)

Request: the client sent a footer mock-up and asked for the footer to be rebuilt in its style, with the project's own content.

Upper part: a light sky with silk waves and the Tokyo skyline at the lower right. It holds:
- **Brand:** the logo, 株式会社ハックラボ, a short blue rule, 「丁寧に作り、長く守る。」 in Mincho, a short description, and the address with a pin.
- **Links:** four columns, each with an icon tile and a JP / EN heading.
- **Contact card:** with a gradient pill button.

Lower part: a deep navy bar with a shield icon, the trademark notes, PAGE TOP (outlined pill) and the copyright.

**Links.** All 13 links of the old footer are kept, with the same text and targets. They are grouped by subject:

| Column | Links |
|---|---|
| 会社情報 COMPANY | 会社概要, 強み, 沿革, チーム |
| サービス SERVICE | 開発・保守, 実績, バージョンアップ代行・Cloudflare 設定, PHP2Shell 対策 |
| プロダクト PRODUCT | プロダクト, ほいくのわ（保育施設向け）, AIダイエットコーチ |
| その他 OTHER | お問い合わせ, プライバシーポリシー |

The mock-up's own grouping (for example 沿革 under サービス, チーム under プロダクト) looked like placeholder order, so it was not copied.

**New text from the mock-up:**
- the column headings and their English labels;
- 「システム開発・AI活用・インフラ構築を通じて、お客様の事業成長を支えます。」;
- the card: 「まずはお気軽に」, 「お問い合わせ」, 「ご相談・お見積りは無料です」 (written as on the Contact section, 見積り), and the button 「お問い合わせする」 (→ #contact).

**Not built:**
- The mock-up's GitHub / LinkedIn / X icons. The site has no social accounts to link to. Send the URLs and they can be added between the notes and PAGE TOP.
- The big outlined HACKLAB wordmark of the old footer is gone, as in the mock-up.

**Unchanged text:** the trademark notes are word for word; the line break only splits them as in the mock-up on wide screens. PAGE TOP's ↑ is now an icon.

**Layouts by width:**
- from 1680 px: one row (brand | four columns | card), as in the mock-up;
- 1200–1679 px: the columns two by two between the brand and the card;
- 900–1199 px: the brand and the card side by side, the columns below;
- below 900 px: everything stacked, with the links two by two.

**Images (in `assets/footer/`):**
- `skyline.webp` is cut from the client's mock-up. The link text over it was blended out, and its left and top edges fade out.
- `waves-tl.svg`, `waves-tr.svg`, `waves-bl.svg` (silk waves) and `bar-arc.svg` (the light line in the bar) are new drawings.
- No blur and no animation, only short hover transitions.

**The arch from Contact into the footer** is kept, drawn in the footer's new top colour `#eaf5fd`. The footer's waves and haze fade in under it, so there is no line at the join.

**Code:** `css/footer.css` (loaded last) and the new footer markup in `index.html`. The old markup is in `previous/footer-2026-12-14/footer-markup.html`. Undo: put that markup back and remove the footer.css link.

**Checks:**
- At 21 widths from 320 to 2560 px, no blocks overlap, nothing spills out of its block, and there is no horizontal overflow or console error.
- Smallest text: the trademark notes at 11.5 px (11 px before). Everything else is 12 px or more.
- Contrast:
  - links 9.6:1 or more;
  - the small English labels 4.9:1 or more;
  - the notes on the navy bar 5.2:1 or more;
  - the button text 4.6:1 or more where the text sits.
- The rest of the page is pixel-identical to before; only the arch's colour changed.

#### Footer refined to the mock-up (2026-12-14, v2)

Request: the client wanted the footer more refined and matched precisely to the mock-up. Measured against the mock-up at its own width (2003 px), every block now sits within about 10 px of it.

- **Type:** the column headings (会社情報 …) and the card's お問い合わせ are in the bold Mincho (Shippori Mincho B1 800), as in the mock-up. Letter-spacing is tightened on the headings, the tagline and the card title.
- **Layout from 1680 px:**
  - side margins as in the mock-up (150 px left, about 100 px right at 2000 px);
  - a 400 px brand column;
  - the columns start a little lower than the logo, and the card a little lower still.
- **Rhythm:** a smaller logo, tagline lines 53 px apart, and a shorter card. The footer is now 797 px tall at 2003 px (the mock-up is 785 px).
- **Skyline:** larger, so Tokyo Tower stands right under the card.
- **Details:**
  - icon tiles in pale blue glass with deeper blue icons;
  - darker navy links with the » character (a line never starts with it);
  - a gradient pin and paper plane;
  - a glossy gradient button;
  - a brighter arc in the navy bar;
  - PAGE TOP with a larger arrow.
- **Social icons:** the GitHub / LinkedIn / X block is in the markup as a comment, with its CSS ready. Add the company's URLs and remove `hidden` to show it between the notes and PAGE TOP. No public accounts were found, so nothing is linked.
- **Logo:** the company's real logo is kept. The mock-up shows a different mark.
- **Below 1680 px:** even side margins. On phones the links sit a little tighter, so プライバシーポリシー stays on one line from 390 px.
- **Checks:**
  - no overlap, spill or overflow at 22 widths from 320 to 2560 px;
  - the description and the address stay on two lines from 360 px;
  - contrast: links 11:1, English labels 6.1:1, button text 4.6:1 or more;
  - the rest of the page is unchanged except the arch's colour.

#### Footer redesigned, with a moving network (2026-12-14, v3)

Request: the client was not satisfied with the footer's layout and look and asked for a full redesign that keeps the current backgrounds, removes the trademark notice, and adds an animation like the one in the tectory footer.

- **Removed:** the shield and the trademark notice (Minecraft / Apple / Google Play). No other text changed, and every link is kept.
- **Backgrounds:** the same light sky (waves, haze, Tokyo skyline) and the same navy band with its arc. One fix: above 1920 px the bottom-left wave used to stop with a hard edge at 1500 px. It now scales with the screen and ends under the skyline.
- **New layout:**
  - **Statement row:** the logo, 「丁寧に作り、長く守る。」 on one line (two on phones) and the description with a thin blue bar on the left; a wide contact panel on the right (kicker, お問い合わせ, note and the button side by side).
  - **Links:** the four groups across the full width under a hairline with a short blue accent. Each group has an EN label with a dot and a Mincho title. The links underline line by line on hover; the » marks and icon tiles are gone.
  - **Navy band:** the company's signature (name, address with a pin), a round PAGE TOP and the copyright under a fine rule.
  - **Narrower screens:** below 1100 px the panel sits under the statement. Below 900 px the links go two by two and the address takes two lines. On phones PAGE TOP is the round button alone (its label stays for screen readers), and the panel stacks.
- **Animation (`js/footer-net.js`, new):** a slowly turning 3D cloud of 96 dots, joined by fine lines when they come close, and five wireframe cubes, all on one canvas over both backgrounds. It is blue on the sky and white on the navy band, and it fades in over the first 90 px so nothing is cut at the arch. It runs at about 30 fps, stops while the footer is off screen, and draws one still frame for visitors who ask for less motion. Measured cost: about 27 ms of script per second at 1920 px, and none while off screen.
- **Checks:**
  - no overlap, spill or sideways scroll, and no errors, at 25 widths from 320 to 2560 px;
  - the canvas always matches the footer and is moving;
  - only the two intended links wrap, never inside a word;
  - smallest text 12 px;
  - contrast 4.7:1 or more everywhere, including the button's first pixel.
- **Undo:** `previous/footer-v2-2026-12-14/` holds the v2 CSS and markup. Restore them and remove the `footer-net.js` script tag.

#### Footer rebuilt to the tectory footer (2026-12-14, v4)

Request: the client asked for the footer of tectory-seven.vercel.app, with the same dimensions, shape, look and animation; only the texts and the background image may differ.

- **Built from the reference's computed values,** measured in the browser at 390–1600 px:
  - a 1200 px container with `clamp(20px, 4vw, 40px)` gutters;
  - 64 / 48 px padding and a 40 px gap;
  - from 1240 px: 240 px brand, link columns behind a white 22 % rule with 40 px padding, and a ghost button (50 px tall, 6 px radius, white 55 % border);
  - a bottom row under a 22 % rule (22 / 30 px), with the copyright in Montserrat 12.5 px and the privacy link at 13.5 px;
  - Noto Sans JP 14 px / 1.8 with `palt` and phrase-aware line breaks;
  - the same diagonal gradient `#134a8b → #0a7ab8 → #00c7f1`, veil and focus rings.
  - Compared box by box at six widths, every block sits at the reference's coordinates. Sizes differ only where our texts or logo are longer.
- **Motion (`js/footer-backdrop.js`):** the same network as the reference: 75 dots, five cubes, the same speeds, distances, alphas and 60 fps cap, paused off screen and still for reduced motion. The photo layer has the same scroll drift (0–8 % down, 1.06 → 1.03). The canvas also re-sizes when the footer's height changes, for example after the web fonts load, so the drawing is never stretched.
- **Background image:** our main visual (`assets/video/mv-poster.webp`) at the reference's 6 %, in place of its photo.
- **Texts:**
  - the logo (in white, with 0x48 in deep blue);
  - the site's original brand line and address (丁寧に作り、長く守る。 / 〒150-0002 … / ワコー宮益坂ビル5階);
  - our 12 links in five columns (会社情報, サービス, 実績, プロダクト, お問い合わせ);
  - the button お問い合わせ;
  - the copyright and プライバシーポリシー at the bottom, as in the reference.
  - Removed: PAGE TOP (the reference has none) and the texts added in v1–v3.
- **Contact → footer:** the arch is switched off. The footer starts with a straight edge, as in the reference.
- **Checks:**
  - no overflow, overlap or spill, and no errors, at 24 widths from 320 to 2560 px;
  - hover states match the reference;
  - script cost about 77 ms per second while the footer is on screen (60 fps), and none off screen.
- **Undo:** `previous/footer-v3-2026-12-14/` holds the v3 CSS, script and markup. `assets/footer/` is kept for that version.

#### Footer animation replaced with an LED dot board (2026-12-14, backdrop v2)

Request: the client wanted the footer's moving network of dots and cubes replaced with something distinct, because that effect is already used in another project. Only the animation changed; the layout, texts, gradient, photo and its scroll drift are as in v4.

- **What it shows (`js/footer-backdrop.js?v=2`):**
  - a fine grid of faint dots over the whole footer, like an unlit LED display;
  - a slanted band of light sweeping across it (left to right; top to bottom when the footer is taller than wide, as on phones);
  - every other sweep writes **0x48** (5 × 7 dots a character, shaped like the logo's characters) into the free spot nearest the right edge of the content, each dot latching on as the band passes; the next sweep wipes it; it returns about every 14 s and stays about 7 s;
  - a soft glow on bright dots and a haze around each character of the mark;
  - a few dots glint now and then; with a mouse, dots near the pointer brighten;
  - dots under the texts stay dim, so the light never runs through the words.
- **Placement of the mark:** chosen from the real positions of the texts, the button, the logo and the two rules, inside the content box. Dot spacing is 12 / 11 / 10 / 9 / 8 px from 1240 / 768 / 380 / 360 px down, so the mark fits with clearance on small phones.
- **Cost:** 30 frames a second, only while the footer is on screen; one still frame with the mark for visitors who ask for less motion. The grid is drawn once and copied in each frame; only lit dots are drawn, from 32 pictures made in advance. The canvas resolution is capped at 1.5×.
- **Checks:**
  - no overflow, overlap or errors at 24 widths from 320 to 2560 px;
  - the mark is placed, inside the content box and above the bottom rule at 64 widths from 320 to 2600 px, at least 15 px from any text;
  - the write → hold → wipe timing was measured over 30 s;
  - live resize, the pointer glow, reduced motion and the pause off screen all work.
  - CPU, measured in headless Chrome without a GPU (median of 3 runs, whole page): about the same as or below the old animation on desktop (1600 px 268 vs 325 ms/s, 1920 px 369 vs 373, 1536 px at 125 % 318 vs 376). A 3× phone measured 366 vs 317, because the dots are drawn at 1.5× for sharpness; at 1× it is 272.
- **Undo:** `previous/footer-v4-2026-12-14/` holds the v4 script (the network) and CSS. Copy `footer-backdrop.js` back and set `?v=1` in `index.html`.

### Opening: fragments form the logo (2026-12-16, opening v2)

Request: an opening in the style of intloop.com, where fragments come together to form "0x48 HackLab" in the centre of the screen. intloop's opening is a pre-rendered video; this one is drawn live on a canvas.

- **What it shows:**
  - a pale blue-grey stage, with the counter and "CLICK TO SKIP" at the bottom as before;
  - the logo is cut into about 220 triangular fragments; they fly in on a swirl from outside the screen, turning in 3D, and lock together left to right into the exact logo;
  - flying fragments are blue glass whose highlight shifts as they turn; they take on the logo's colours as they land, each with a brief white glint;
  - around them, about 60–150 loose shards in the brand blues spiral in and fade, with three tapered light ribbons;
  - once every piece has landed, the vector logo takes over (pixel-matched, so the swap doesn't show), the existing light sweep runs, and the tagline types in;
  - when the counter reaches 0x64, the logo breaks apart from its centre outwards and the pieces are carried off; 0.3 s later the page opens with the existing iris.
- **Files:** `js/intro.js?v=7` (new; the animation), `css/intro.css?v=2` (new; stage and loader layout), `js/main.js` (timing), `index.html` (loader markup, two new links).
- **Removed from the old opening:** the bloom, ripples, rising sparks and yellow halo, and the blur on exit.
- **Other changes:**
  - the logo is now truly centred (the old decorative layers pushed it about 135 px below centre);
  - the tagline no longer flashes up before its animation;
  - the counter runs 3.0 s (was 3.4 s).
- **Timing:**
  - the opening waits until the page behind it has loaded and settled (load event, web fonts, then three smooth frames; at most 4 s), so the fragments don't stutter while the browser lays out the long page;
  - after that, about 2.1 s to form, a 1.6 s hold, then the exit;
  - repeat visits in the same session run at half length;
  - a click or key press skips at any point: before the start the page opens at once, otherwise the pieces break apart from wherever they are;
  - visitors who ask for less motion get no opening, as before.
- **Speed:** while the opening runs, the page under the loader is hidden (`visibility: hidden`); without a GPU the browser otherwise repainted it every frame. In headless Chrome on this VM at 1440 px, run back to back:

  | Phase | Old opening | New opening |
  |---|---|---|
  | Logo build | 6–8 fps | 60 fps |
  | Hold | 20–22 fps | 60 fps |
  | Page opening | 12–19 fps | 16–17 fps |

  The page opening is limited by the page's own start (the hero video and entrance animations), not by the canvas.
- **Checks:**
  - pieces at rest compared with the vector logo at 1440 @1, 390 @3, 1366 @1.25 and 1280 @2: mean difference below 1/255; what remains is one row of edge anti-aliasing;
  - first visit, repeat visit, skip before start, during assembly and after forming, resize mid-opening, reduced motion: the page ends visible and interactive, with no console errors.
- **Undo:** `previous/intro-2026-12-16/` holds the old `index.html` and `js/main.js`. Copy them back and delete `js/intro.js` and `css/intro.css`.

#### Opening revised after the client's review (2026-12-16, opening v3)

Request: a slight delay before the effects begin, more impressive effects, and a better look for the text that appears towards the end. The figures and timings below replace those of v2 where they differ.

- **Delay:** the opening now starts with a 0.6 s quiet beat on the empty stage, while a soft light gathers where the logo will appear. It is the same length on repeat visits (everything else still runs at half length there).
- **Effects (`js/intro.js?v=9`):**
  - everything turns in one shared vortex, a tilted disc around the logo (rounder on tall screens), so the motion reads as one 3D whirl; whatever is on its near half is drawn larger;
  - the logo is cut into smaller pieces, about 240–255 (was about 220); about a quarter start close to the camera, large, and shrink into place;
  - each shard is cut glass with two lit facets;
  - streams of small streaking shards trace the spiral, with loose tumbling shards, three wide crescent ribbons, and a few large out-of-focus shards passing close to the camera (blurred once when built, not on every frame);
  - every piece is home at the same moment (2.2 s after the beat on a first visit), so the last ones snap in together. At that moment the logo gets a flash of light, a horizontal flare, two rings spreading on the disc, a spray of sparks, and its light sweep;
  - the logo is larger: 560 px wide on desktop (was 468) and 78 % of the width on phones (was 70 %).
- **Text at the end (`css/intro.css?v=6`, markup in `index.html`):**
  - the tagline 丁寧に作り、長く守る。 is set in Shippori Mincho B1 (the section titles' font) in deep navy, 26 px on desktop and 17 px on phones. Its characters rise one by one out of a mask, between two fine blue rules that draw outwards;
  - under it, a new small line in Montserrat capitals, brand blue: "Technology Studio · Tokyo — Since 2010" (the hero's own line). On screens under 440 px it is set on two lines, with no dash;
  - the site-wide font rule in `typography.css` forces Noto Sans JP onto every element with `!important`, so the caption's fonts are set on its inner spans too.
- **Timing (first visit, after the page has settled):** beat 0–0.6 s, pieces fly 0.6–2.8 s, lock-in at 2.8 s, tagline from 3.05 s, English line from 3.55 s, logo breaks apart at 5.0 s, page opens at 5.3 s. That is about 1.3 s longer than v2. Repeat visits: lock-in 1.7 s, break-apart 2.8 s.
- **Checks:**
  - frame rate at 1440 px with the machine busy (load 7 on 5 cores): beat 60 fps, flight 53–58, lock-in and hold 56. The script costs about 4.5 ms a frame. As before, the page opening runs slower because of the page's own start;
  - pieces at rest compared with the vector logo, after the lock-in effects: mean difference 0.2–1.4 / 255 at 1440 @1, 390 @3, 1366 @1.25 and 1280 @2. What remains is edge anti-aliasing, and the swap happens under the flash;
  - caption widths at 320–1920 px: at least 24 px from the edges;
  - the rendered fonts were confirmed in the browser;
  - first visit, repeat visit, reduced motion, skip before the start, during the flight and after forming, and resize mid-opening: the page ends visible and usable, with no console errors.
- **Undo:** `previous/intro-v2-2026-12-16/` holds v2's `intro.js`, `intro.css`, `index.html` and `main.js`; copy them back.

#### Opening refined for a calmer, more polished look (2026-12-16, opening v4)

Request: the client liked v3 but found it a little awkward and asked for a more polished, sophisticated style. Only `js/intro.js` changed (now `?v=10`); the CSS, the text, `main.js` and all timings are as in v3.

- **Even vortex:** all pieces now set off together (within 0.4 s of the beat) from all round the disc, instead of the left-hand ones first from one corner. They still land left to right, so the mark reads 0x48 → Hack → Lab, and the last lands at the same moment as before.
- **Motion:** pieces ease in softly at the edge, glide, and settle calmly (was: a fast rush, then a long crawl around the logo).
- **Glass:** a lighter palette (more pale and light blue, less navy). Pieces close to the camera are paler and more see-through instead of large solid triangles. Far out the glass is clear blue; nearing home it shifts to the colour of its part of the logo, and the glass clears sooner as the logo shows through, so the noisy block of glass over the mark just before lock-in is gone.
- **Less clutter:**
  - the three wide crescent ribbons became four fine tapering trails of light;
  - out-of-focus foreground shards: 3 (2 on phones), was 5 (3), paler and softer;
  - loose shards: fewer and smaller;
  - the streams and loose shards are gone by lock-in, so nothing crosses the tagline;
  - lock-in rings: thinner and fainter; sparks: fewer and finer.
- **Checks:**
  - every check listed for v3 was run again: first visit (lock-in +2.8 s, page open +5.4 s), repeat, reduced motion, the three skips, resize mid-opening and a phone at 390 px. Each ended with the page visible and usable, with no console errors;
  - pieces at rest compared with the vector logo: mean difference 0.94 / 255 at 1440 @1 and 0.92 at 390 @3, the same as v3;
  - frame rate at 1440 px with the machine busy (load 10–12): beat 57 fps, flight 57, lock-in and hold 59, page opening 17.
- **Undo:** `previous/intro-v3-2026-12-16/` holds v3's `intro.js`, `intro.css`, `index.html` and `main.js`; copy them back.

#### Opening starts sooner, with a calm exit (2026-12-16, opening v5)

Request: the animation started too late, and the break-up of the logo at the end felt awkward; make it more professional, suited to a business site.

- **Why it started late:** before the pieces could fly, the opening waited for the whole page to load (every image) and settle, because laying out this long page, and again each time a web font arrived (0.2–0.5 s each on this VM), would have made the pieces stutter. Then came a 0.6 s quiet beat.
- **Starting sooner:**
  - the page behind the stage is now not laid out or drawn while the opening plays (`content-visibility: hidden` in `css/intro.css`), so the opening starts as soon as the stage is on screen and runs without those blocks;
  - the quiet beat is 0.3 s (was 0.6), and the first pieces set off right at its end;
  - start-up measurements that would force the hidden page's layout now wait for it: the hero headline's character offsets, the services row and the scroll handler in `js/main.js`, and the whole set-up of `js/footer-backdrop.js`;
  - measured on this VM: the animation starts about 0.8 s after navigation, against 2.9–4.4 s before; the first paint is also earlier.
- **Where the page's cost went:** the page is laid out once the logo stands still (after its light sweep, which `main.js` now waits for), while the tagline writes itself. Then it is drawn under the still-closed stage and its video starts. The tagline's CSS animation keeps running meanwhile. On a slow machine this can hold the finished logo a little longer; the exit waits for it.
- **Exit (no break-up):** the tagline and then the logo lift slightly (10–14 px) and fade out together; the stage then opens from the centre onto the page, starting at once (the old opening spent its first second unseen, which the flying pieces used to cover). A skip during the flight fades the pieces where they are.
- **Lock-in tightened:** the flash, flare, rings and sparks are over in about 0.9 s (was 1.5 s); the logo's light sweep takes 1.0 s (was 1.4 s).
- **Fixed on the way:** a skip during the quiet beat was ignored by the canvas, which then still formed the logo behind the opened page (also present in v4).
- **Side effect:** while the opening plays the page has no height, so reloading while scrolled down now opens at the top.
- **Checks (headless Chrome on this VM, one browser at a time):**
  - first visit (start +0.8 s, lock-in +3.3 s, page open +6.8–7.0 s), repeat visit, reduced motion, skip before the start, during the quiet beat, during the flight and after the lock-in, resize mid-opening, and a phone at 390 px: each ended with the page visible and usable, with no console errors;
  - after opening: the hero headline's gradient offsets, the services row (and its buttons on a phone), the hero video, the scroll-dependent header and nav, and the footer's dot board all work;
  - pieces at rest compared with the vector logo: mean difference 0.94 / 255 at 1440 @1, 0.92 at 390 @3, 1.37 at 1366 @1.25, the same as v4;
  - frame rate at 1440 px (load 4–7): flight 47–57 fps, lock-in 60; the exit (fade and stage opening) 8–20, limited by drawing the page and its video without a GPU, as before; no long script tasks during the flight or the exit;
  - recorded videos checked frame by frame for the start, the light sweep and the exit.
- **Undo:** `previous/intro-v4-2026-12-16/` holds v4's `intro.js`, `intro.css`, `index.html`, `main.js` and `footer-backdrop.js`; copy them back (`footer-backdrop.js` into `js/`).

### Why HackLab (01) refined: smaller, one panel (2026-12-17)

Request: the elements of 「つくったあとも、長く付き合える開発会社でありたい。」 were far too large; make the section more refined and easy to take in at a glance.

- **Why it looked large:** from 1200 px up the whole section was scaled to the window (87 % of its width). On a 1920 px screen the content was 1664 px wide, the title 57 px, the paragraphs 18.5 px and each of the four cards 404 × 333 px with an 89 px icon.
- **Now (`css/why.css`, loaded last):**
  - from 1200 px the content is a fixed 1200 px column; sizes no longer grow with the window;
  - heading: same pattern (label between lines, Mincho title with the blue accent, rule), a step smaller: title 30–36 px (was 42.6 px at 1440, 57 px at 1920), label 14 px, a thin 44 px rule;
  - one panel holds the message and the key points: the two paragraphs read down the left (lead line in bold, then the text, with a hairline between them); the four points are a compact list on the right, each an outlined 44 px icon, a heading and one line of text;
  - below 900 px the points move under the message in two columns, and on phones into one column;
  - the points enter with a short rise (14 px) instead of the shared 70 px fly-in with blur.
- **Height of the section:** 851 px at 1440 (was 839), 853 at 1920 (was 1117), 847 at 1024 (was 1206), 1341 at 390 (was 1800).
- **Markup:** one wrapper, `.why__panel`, around `.why__body` and `.why__cards` in `index.html`. No text was added or removed. The small blue dashes above the lead lines and under the card headings were dropped (decoration only).
- **Not changed:** the photo behind the section, the numbers band below it, and every other section.
- **Checks:** screenshots at 1920, 1440, 1280, 1024, 820, 390 and 320 px, the entrance animation with normal motion, and the join with the numbers band; no console errors.
- **Undo:** remove the `why.css` link from `index.html` (the wrapper does nothing without it).

#### Why HackLab (01) in the client's design (2026-12-17, v2)

Request: reproduce the section from the client's image (1774 × 887 px), as close to the pixel as possible.

- **Scale:** from 1200 px up, every size in `css/why.css` is a multiple of one image pixel (`--u`), so the section is the image scaled to the window, and exactly its size from 1774 px up (887 px tall there, as in the image). Below 1200 px it reflows with fixed sizes: the points go under the message, and the text stays at 13 px or more.
- **Background:** `assets/backgrounds/why-silk.webp` (23 KB), made from the client's image with its text and panel filled in smoothly, so the silk waves are the image's own. The team photo is no longer shown in this section; `why.webp` is kept.
- **Heading:** serif label (Shippori Mincho B1) between fading lines; Mincho title 66 px with tight spacing; 開発会社 at 81 px in a blue gradient; a diamond between two fading lines under it.
- **Panel:** white, 28 px corners; on the left the two paragraphs, each opened by a bold lead line with a blue bar, a light line between them (the second paragraph is set smaller, as in the image); on the right the four points as stacked cards, each with its icon on a soft octagon (`assets/icons/why-octagon.svg`), a short blue divider, a heading and one line.
- **Measured against the image at 1774 px:** section 887 px tall, panel at 320 to 830 px, title line 1 within 5 px of the image, rule centre at 298 px, cards 110 px high.
- **Kept from the site, not the image:** all text (the image's Japanese sample text was placeholder text), and the icons (the image shows a shield and a headset for the second and fourth points; the site's layers and refresh icons were kept because they match the points' meaning).
- **Checks:** renders at 1920, 1774, 1440, 1200, 1199, 820, 390 and 320 px; the animations with normal motion; the join with the numbers band; the opening still ends with the page shown; no console errors.
- **Undo:** to go back to v1, copy `previous/why-v1-2026-12-17/why.css` into `css/` (and set `why.css?v=1` in `index.html`); to remove both, delete the `why.css` link.

#### Why HackLab (01) made compact (2026-12-17, v3)

Request: the v2 sizes were far too large; scale everything down so the section looks neat and compact.

- **Why it was large:** v2 grew with the window to match the 1774 px image, so at 1440 px the title was 54 px, the lead lines 24 px and the body 16 px, bigger than every other section (titles 43 px, text 14 to 15 px).
- **Now:** fixed pixel sizes that no longer grow with the window. Label 14 px, title 34 px (開発会社 40 px), lead lines 17 px, body 14.5 px, point headings 15 px, point text 13 px, icons 48 px, panel up to 1100 px wide with 18 px corners, thin 1 px rules and dividers. Both paragraphs are now the same size.
- **Tablets (600 to 1199 px):** title 30 px; the points sit under the message in two columns. **Phones:** title 22 px or less, the points in one column, text 13 px or more.
- **Same design as v2:** silk background, serif label, gradient 開発会社, diamond rule, one white panel, octagon icons. No text changed.
- **Checks:** renders at 1920, 1440, 1200, 1199, 820, 390 and 320 px; normal-motion entrance and the join with the numbers band; the opening still ends with the page shown; no console errors.
- **Undo:** v2 is in `previous/why-v2-2026-12-17/` (copy its `why.css` into `css/` and set `why.css?v=2`).

### Numbers band redesigned (2026-12-17)

Request: the band under Why HackLab (16+ / 2 / 10年+ / 12+) looked plain; make it more striking and sophisticated.

- **Ground:** a deep navy band in the hero's and footer's blues, between the two light sections: two soft static glows, a faint dot matrix on the right (a nod to the footer's LED board) and a cyan hairline along the top. The pale feathers section-bg.css drew on this band are replaced.
- **Layout:** four columns lined up with the Why panel above (1100 px wide), left-aligned. Each column opens with a thin vertical rule, cyan beside the figure, then fading out.
- **Type:** figures in Montserrat (already loaded for the footer; Outfit was never loaded, so they had fallen back to Noto Sans JP) at 60 px, white fading to sky blue, "+" in the brand cyan (#00c7f1). Label 15 px bold white, the line under it 12 px in muted sky blue.
- **Motion:** the columns rise 14 px (no blur), the count-up is kept, and a short cyan bar draws in under each figure. With reduced motion everything is shown at once.
- **Tablets:** 2 × 2, figures 50 px. **Phones:** 2 × 2, figures 38 px, labels wrap inside their column.
- No text changed. New file `css/numbers.css`, linked after `why.css` in `index.html`.
- **Checks:** renders at 1920, 1440, 1199, 820, 390 and 320 px; no text overflows its column; entrance with normal and reduced motion; the opening still ends with the page shown; no console errors.
- **Undo:** remove the `numbers.css` link from `index.html` (the page before the change: `previous/numbers-2026-12-17/index.html`).

### Sky redesign of the whole page (2026-12-18)

Request: redesign everything except the main visual (hero), the footer and the opening, in the style of
meteornova.co.jp, with a background like that site's but in light sky blue; palette white and light sky blue.

- **Background:** a fixed backdrop behind the page: white to pale sky, a sky dot grid every 30 px, three wide faint
  rings, and five slow meteors (one crosses a short stretch every few seconds; none with reduced motion). Over it, a
  layer that scrolls with the page: soft sky blobs, three wave bands with a thin line, light diagonal streaks and
  pills (all static). The sections no longer have their own grounds; Strengths, History and Contact (and Products,
  Company in a paler tone) carry a translucent sky band that fades in and out.
- **Headings (all sections):** a spaced English eyebrow in Montserrat between gradient lines and four-point stars,
  a Mincho title 36 px (30 px on tablets, 24 px or less on phones) with a sky-gradient accent, a 15 px lead. History
  and Company put the heading on the left of their two columns, with the eyebrow line on one side only.
- **Cards:** white with a thin sky border, soft blue shadow, 20 to 28 px corners; numerals in Mincho with a sky
  gradient; pill tags and pill buttons in a sky gradient.
- **Per section:** Why (panel and cards), Numbers (now a light band: Mincho figures in a sky gradient, hairline
  separators, a short bar drawing in under each label; replaces the navy band of 2026-12-17), Strengths (glass icon
  orbs, sky proof panels), Services (sky glow cards, pill buttons; the 緊急 badge stays coral, the shield icon is
  recoloured sky), Products, Works (cases, the light feature card), Industries (sky pill tabs, card stage, numbered
  examples), History (each year a white card on a sky rail that fills as you scroll; the latest year highlighted),
  Team (member cards with the photos in a sky duotone, full colour on hover; the 8x9 card with a still sky pixel
  grid), Company (the table as one white card; it was white text on a ground that is now gone), Contact (white form
  card, mid sky-blue panel, sky fields, chips and send button). Header: recoloured only (white bar with a sky
  hairline, sky underline and progress line, sky menu panel); its layout and the cyan 無料で相談する button stay.
- **Text:** no text added or removed (checked against the backup). Hidden, files kept: the Why silk background,
  the History city photo and the Company photo.
- **Fonts:** Montserrat 500 and 600 added to the existing Google Fonts request (only 400 was loaded).
- **Files:** new `css/sky.css` (loaded last, every rule starts with `html.sky`); `css/numbers.css` rewritten;
  `index.html`: `class="sky"` on `<html>`, the backdrop and blob shapes before the header, the decoration layer as
  the first child of `<main>` (all `aria-hidden`), the shield icon's colours, the font request, version bumps.
- **Motion and cost:** one new animation (the meteors, small elements, transform and opacity only); the 8x9 card's
  drifting grid was stopped. No blur or backdrop-filter.
- **Checks:** 1920, 1440, 1199, 820, 390 and 320 px: no sideways overflow, no text cut off in any card; every
  animated element ends visible with normal motion; reduced motion shows everything and no meteors; the opening
  still ends on the hero; hero → Why and Contact → footer joins; about 60 fps idle and scrolling in headless Chrome
  at 1440; no console errors. Not checked: Safari, Firefox, real phones.
- **Undo:** removing the `sky.css` link and `class="sky"` from `index.html` takes off most of it (the numbers band
  stays light). For the exact page before the change, copy `index.html` and `css/` back from
  `previous/sky-before-2026-12-18/` (it also holds `js/main.js`, unchanged).

#### Sky redesign refined (2026-12-18, sky v2)

Request: review the work and make everything (except hero, footer and opening) more compelling and premium.

- **Header:** no bar once scrolled. The logo, the menu button and the 無料で相談する button float as white islands
  with a fine sky line; from 1100 px the links sit in one white pill, each with a small sky dot (current section:
  deeper dot with a halo, pale sky pill). Over the film the pill is clear with a thin white line. The cyan button
  keeps its colour, icon and halo, now pill-shaped. The English words that slid in on hover are no longer shown
  (still in the markup). Uneven link spacing fixed (links are now as wide as their text).
- **Cards:** every card has a white inner edge with a fine sky line just outside and a longer, softer shadow, so
  they read as lit glass (one change to the card tokens).
- **Headings:** a soft white light behind each section heading lifts it off the rings and dots; the same behind each
  figure in the numbers band.
- **Company:** the heading is centred over one wide card: a sky brand plate with the logo (rings, dot grid, a star;
  decoration only) beside the table. Below 900 px the plate is a band above the table.
- **Contact:** the three reassurances are white pills (from 900 px).
- **Background:** a periwinkle tint in four of the blobs, a richer aqua, and twelve small four-point sparkles in the
  margins (five breathe slowly; still with reduced motion).
- **Markup:** `index.html`: the Company card wrapper and brand plate, the sparkles, four blob classes. No text added
  or removed (checked against the backup).
- **Checks:** 1920, 1440, 1199, 1100, 820, 390, 320 px: no overflow, no clipped text; header in all three states
  (over the film, scrolled, phone menu); every animated element ends visible; opening ends on the hero; about
  60 fps in headless Chrome; no console errors. Not checked: Safari, Firefox, real phones.
- **Undo (to v1):** copy `index.html` and `css/sky.css` back from `previous/sky-v1-2026-12-18/`.

### Inquiry page (2026-12-18)

Request: give the inquiry form a page of its own, take the section off the top page, and send every call-to-action
button there.

- **New page `contact/index.html`** (URL `/contact/`, like `/privacy/`): the same header, sky backdrop and footer as
  the top page, no opening animation. The contact section is moved there with its markup unchanged (same text,
  same form, same Web3Forms key and Google Form fields), so `css/contact.css` and `css/sky.css` style the card as
  before. Its heading is now the page heading (`h1`, 40 px from 1200 px; the "09" index, which was hidden, is gone).
- **New on that page** (`css/contact-page.css`, `js/contact-page.js`):
  - from 1200 px a dotted orbit round the heading; a paper plane in a white disc flies once along it as the page
    opens and leaves a sky comet trail (about 2.6 s; still under reduced motion, where it simply sits at the end);
  - a ring round step 01 (フォームを送信) fills a third for each required field completed; at three of three the send
    button lights up (a deeper glow and one light sweep); after sending, step 01 is ticked and step 02
    (担当者よりご連絡) glows softly until 別の内容を送る;
  - the header shows its floating islands from the start (there is no film behind it here);
  - links can preset the form: `?topic=` (an option's value) ticks that option, `?industry=` writes 【業界】… into
    the message, as the top page's Works tabs did before.
  - Page title お問い合わせ | 株式会社ハックラボ and a meta description built from the section's own sentences.
- **Top page:** the section is removed; `css/contact.css` is no longer loaded there. Every button and link to it now
  opens `contact/`: the header button, the hero button, the footer link and footer button, the Services card's
  相談する (`?topic=レガシーシステム刷新`) and the eleven industry links in Works (`?industry=…`). The product links
  (ほいくのわ / AIダイエットコーチ) still go to the product pages' own forms, as before.
- **Closing banner (new, top page):** the page now ends on a slim sky banner above the footer, as the reference's
  top page does: the section's eyebrow, heading and two lead sentences in white, a white 無料で相談する pill to
  `contact/`, and a still orbit with the paper plane round the button (`css/sky.css`, "closing banner").
- **Links from elsewhere:** `privacy/` (two links) and `lp/hnavi-conference-2026/` now point to `contact/`; an old
  link to `/#contact` (bookmarks, other sites) is sent on to `contact/` by one line in the top page's head.
  `sitemap.xml` lists `/contact/`.
- **Fixed on the way:** a link from another page to a section of the top page (`../#works`) used to end on the hero
  after the opening (the browser cannot scroll while the opening holds the page). The opening now ends on that
  section (`js/main.js`, `toLinkedSection`); the opening itself is unchanged. The form code and the industry
  pre-fill moved from `js/main.js` to `js/contact-page.js`.
- **Checks:** 1920, 1440, 1199, 1100, 820, 390, 320 px on both pages: no overflow, no clipped text, no console errors;
  the form end to end (validation, the ring, the ready state, sending, the thank-you, 別の内容を送る) with every
  outside request blocked: nothing was sent; topic and industry presets; all 67 local links and assets answer 200;
  `/#works`, `/#company`, `/#strengths` land on their sections after the opening; `/#contact` opens the new page;
  the opening runs as before; about 60 fps during the plane's flight. Not checked: Safari, Firefox, real phones.
- **Undo:** delete `contact/`, `css/contact-page.css` and `js/contact-page.js`, remove the "closing banner" block at the
  end of `css/sky.css`, and copy `index.html`, `js/main.js`, `sitemap.xml`, `privacy/index.html` and
  `lp/hnavi-conference-2026/index.html` back from `previous/contact-page-before-2026-12-18/`.

### Company redesigned, and motion across the page (2026-12-18)

Request: add polished animation effects that suit the page's content, and make the Company section (会社概要) as
clean as possible.

- **Company (`css/company.css`, new; markup in `index.html`):** one card in two parts. On the left the company's
  identity on a pale sky panel: the logo, 株式会社ハックラボ in the titles' serif, HAKKU LABO, K.K. and the corporate
  number in Montserrat, and a few orbit rings in the corner. On the right the other four facts in a 2 × 2 sheet with
  a fine cross between them, each under a small line icon (calendar, person, pin, briefcase). Same facts and words
  as before; the establishment note and the postcode now sit on their own smaller lines, and the three lines of
  事業内容 are a list. From 1100 px the identity is a column; 600–1099 px it is a band on top; below 600 px
  everything is stacked. The old brand plate and table rules were taken out of `css/sky.css`.
- **Company entrance:** the card stays in place and fills itself in: the orbit turns into place (the planet swings
  along its ring), the identity lines rise one by one, the cross grows out from its centre, the icons pop in, the
  values rise and the corporate number rolls into place digit by digit (`js/motion.js`; the number stays readable
  for screen readers and is plain text again at the end). About 1.9 s.
- **Motion elsewhere (`css/motion.css`, `js/motion.js`, both new):** every section eyebrow draws its two lines
  outwards from the word (the star first); the sky-blue words of every section title and of Why's title catch one
  soft light once the title is in; Strengths' icon orbs spring in on the photo's edge and send out one ring;
  Development & Support's illustrations float up into their cards and lift a little on hover; the Ray Kids phones
  slide up out of their panel and each case's icon tile pops in; each History dot sends out one ripple as it lights
  up and its year catches the light; in the closing banner the paper plane flies its orbit once, drawing its trail,
  and its halo pulses as it lands. The eyebrow and title effects also apply on `contact/`.
- **Limits:** everything plays once (nothing loops) and only moves transform, opacity, clip-path or a small
  background, on small boxes; both orbits are drawn on their own layer while they move. Everything sits inside
  `prefers-reduced-motion: no-preference` and needs the `js` class: with reduced motion or without script the page
  shows the finished state.
- **Checks:** 1920 to 320 px: no overflow, no clipped text, no console errors, every Company line on one line at 16
  widths; same words as before (only the line splits changed); fonts confirmed with CDP (Shippori Mincho B1 for the
  name, Montserrat for the English name and number); frames of every effect looked at; `/#company`, `/#history`
  still land on their sections after the opening. Cost on this GPU-less VM, as Chrome CPU time over the 3 s in which
  Company and the banner come in: median 491 ticks against 408 for the page before (the first version cost 557; the
  ring drawing was replaced by a turn and the timings tightened); the flight alone about 60 ticks. Not checked:
  Safari, Firefox, real phones.
- **Undo:** remove the `company.css`, `motion.css` and `motion.js` links (and the `motion.css` link in
  `contact/index.html`), then copy `index.html`, `css/sky.css` and `contact/index.html` back from
  `previous/motion-company-before-2026-12-18/`.

### Strengths: new pictures in the six cards (2026-12-18)

Request: put the client's six new pictures into the six Strengths cards (01–06).

- **Placement:** in the client's order, except that the 3rd and 4th pictures were swapped at the client's choice, so
  each picture matches its card: 01 AI (laptop and glowing AI head), 02 mobile (phone, code, Android and Flutter),
  03 full stack (servers and cloud among front-end, back-end and cloud logos), 04 operations (gear with refresh
  arrows, checklist, flowchart), 05 legacy (レガシーシステム → モダンなシステム), 06 education (cap and learning icons).
- **Files:** `assets/strengths/s0N-…-visual-640.webp` and `-1280.webp`, all 16:9. The browser picks the 640 file on
  normal screens and the 1280 file on sharp ones (`srcset`/`sizes`). The 7th picture (education) was not 16:9, so
  it is cropped from its top edge to keep the light-bulb tile clear of the card's edge. The old `*-tone.webp` photos
  are kept and no longer used.
- **Text:** no visible text changed. The six `alt` texts now describe the new pictures. Picture 05 has Japanese
  words inside it (レガシーシステム, モダンなシステム, コスト削減, パフォーマンス向上, 運用の効率化); its `alt` repeats them.
- **Checks:** 1440 (3 across), 1100 (2 across), 390 at 2× and 320: framing, the icon orb on each picture, the
  file chosen, no failed requests or console errors.
- **Undo:** copy `index.html` back from `previous/strengths-photos-before-2026-12-18/`.

### Main visual redesigned for the new film (2026-12-18)

Request: make the main visual work with the new film: text style and size in tune with it, better buttons with a
more natural effect, a better treatment around the film so the film itself looks better, as refined as possible.

- **Around the film (`css/hero.css`, new):** the three flat navy layers (left 90 %, top, bottom) made the left
  half muddy, with the slide showing through behind the title. Now: a pool of shade centred on the copy (an
  ellipse, 84 % in the middle), a light veil from the left that ends well before the presenter, and thin top and
  bottom edges for the header and the controls. Every layer eases out along a curve (13 stops), so no band shows.
  The presenter and the right half of the slide are not shaded at all.
- **The film itself:** new copies `mv-vi2-1080.mp4` (1920×1080, 2.9 MB), `mv-vi2-720.mp4` (0.9 MB),
  `mv-vi2-portrait.mp4` (810×1080, 1.2 MB) and stills `mv-vi2-poster*.webp`. Scaled up with Lanczos and lightly
  sharpened (Chrome's own stretch of the 720p source was soft: hair, eyes and the earring lost detail), plus a
  very light grade (+4 % contrast, +6 % saturation, a little blue in the shadows) so it meets the navy shade.
  All baked into the files: nothing runs per frame. Same x264 settings as before (veryslow, 2 s keyframes).
  The `mv-vi-*` files from earlier today stay for the undo.
- **Type:** the title in Shippori Mincho B1 ExtraBold (the site's serif for figures and the company name), 62 px
  at 1920, 52 px at 1440, 34 px on a 390 px phone (it was 80–90 px black gothic), spaced 0.07 em; 長く守る。 in pale
  sky. Its letters now rise into their lines (no 3D flip). The English line, SCROLL and BG VIDEO are in Montserrat
  (their IBM Plex Mono was never loaded, so they showed in the gothic). The lead is 15 px on two lines; its key
  phrase has a thin sky underline instead of the highlighter.
- **Buttons:** pills. 無料で相談する is white with navy type and a cyan disc (the header button's cyan); on hover the
  pill turns pale sky and the arrow slides out while a second one slides in. 頼めることを見る is a hairline pill that
  fills faintly on hover. The colour wipe is gone. Both follow the pointer by at most 6 × 4 px and their labels a
  little more, then ease back (`js/hero.js`, new; these two buttons left main.js's stronger `magnetic` pull, which
  every other button keeps). The notice, product links and video button got the same calm hover (colour and a
  3 px arrow nudge).
- **Text:** no words changed. The → character in 無料で相談する is now a drawn arrow in the disc.
- **Checks:** 15 sizes from 1920×1080 to 320×568 (plus 600–767 px tablets): the hero fits the first screen
  everywhere (320×568 included, which used to grow), no sideways overflow, the copy clear of the SCROLL cue and the
  video button; fonts confirmed with CDP; hover and pointer-follow measured; the letters' entrance looked at frame
  by frame; the right film per screen, one download, plays and loops; without script and with reduced motion the
  finished hero shows over the graded still. Chrome CPU at 1920×944 without GPU (median of 3, VM under heavy
  load): steady playback 842 ticks per 6 s against 806 before (decoding 1080p costs more, compositing it at
  native size costs less); the first 3 s with the title coming in 591 against 477. Not checked: Safari, Firefox,
  real phones.
- **Undo:** remove the `hero.css` link and the `hero.js` script, then copy `index.html` back from
  `previous/hero-before-2026-12-18/`.

### Main visual → Why HackLab: through the full stop (2026-12-18, second version)

*Replaced on 2026-12-19 by "the glass gathers" (third version, below). Kept here as a record.*

Request: the move from the main visual to the next section with an effect like keitodaze.jp's, made even more
compelling, after studying that site closely. Redone the same day, after the first version was judged awkward:
natural, elegant and impressive.

- **What keitodaze.jp does** (read from its code; it runs on WebGPU only and needs more than this machine's
  software GPU offers, so it cannot be shown here): one 3D scene. Scrolling flies the camera from a wide view of
  the word KEITO to its last letter, through the hole of the O and into the next scene, whose content comes in
  after arrival.
- **First version (dropped):** a blue 3D octagonal zero, from the 0x48 logo, flying in over the film. It read as
  an object pasted onto the video.
- **Now** (`js/hero-pass.js`, `css/hero-pass.css`): the letter flown through is the main visual's own, the full
  stop that ends 丁寧に作り、長く守る。. Over the first screen of scrolling (positions at 1440×900):
  - from the first pixels, light opens inside the full stop: the page beyond;
  - the copy and the buttons fade, the film comes a little nearer and its shade lifts; the title glides toward the
    camera and its letters pass and dissolve by about a quarter of the way (a canvas takes the letters over
    exactly where they stand, so the change cannot be seen);
  - the full stop stays. The camera turns to it, so it drifts to the middle of the screen as it grows. Through it
    is Why HackLab, live and in its place, with its title (…開発会社でありたい。) framed in the ring halfway;
  - as it nears, the ring gains depth: its face lit brighter toward the hole, a faint shadow on the film, an inner
    wall shaded from the front lip to the bright far end;
  - at about 70 % the ring's face covers the screen and the film is hidden; the camera passes through the ring's
    depth and Why HackLab settles into its place by about 90 %.
  Why HackLab's entrances play as the pass starts, so they are under way when it first shows in the ring; the
  numbers count once the camera is through. Scrolling back plays it all in reverse.
- **Layout and links:** the main visual is pinned and the sections behind it are held where they will be when the
  pass ends, by scroll-linked CSS animations (keyframes written in pixels by the script). The scroll distance is
  the main visual's height, so every section and anchor keeps its place. The pass is complete a little before the
  place where a link to Why HackLab lands (the main visual's height less the header's scroll padding: 821 px at
  1440×900), so the SCROLL cue, a link from another page and a fragment typed in the address bar all arrive at a
  finished page. Links into the held sections, clicked or typed, are sent to the section's place in the page.
- **Cost, on this machine without a GPU** (frame time while wheel-scrolling through, against the page before):
  - first 60 %: 18–24 ms, against 18–22 ms;
  - while the ring fills the screen (60–80 %): about 32 ms, against 18–21 ms;
  - to the end: 22–24 ms, against about 18 ms;
  - two single frames of 50–67 ms: where the pass starts and where the ring covers the screen.

  What keeps it there:
  - no blur and no backdrop filter, and the film is never cut;
  - only Why HackLab is cut to the opening (one circle), and once the ring covers the screen not even that: the
    canvas lies over the sections with the opening left clear;
  - the canvas covers only what is drawn on it, and is drawn at three quarters of the resolution while the ring
    fills most of the screen;
  - the title is measured ahead, while the page is idle;
  - nothing runs while the page stands still or below the main visual.

  A machine with a GPU should be much lighter (not measured).
- **`js/main.js`:** the entrances of what waits behind the main visual are released by the pass: Why HackLab's as
  the pass starts (`hv:open`), the counting numbers once the camera is through (`hv:arrive`). Nothing else changed.
- **Text:** no words added or removed. The canvas is `aria-hidden`; the real title is hidden only while the canvas
  shows it.
- **Checks:**
  - 1440×900 frame by frame and 390×844 after the last changes; 1920×944, 1280×720 and 768×1024 earlier the same
    day, before the last tuning;
  - the drawn title matches the real one (mean difference 0.03 of 255), also when scrolling while its letters are
    still rising in;
  - SCROLL by mouse and by keyboard, the back button and the logo link;
  - opening `/#intro` from outside, and `#intro` typed while in the middle of the pass;
  - reload part-way (back to the top, as before);
  - scrolling back to the top (everything undone);
  - reduced motion (the page as before);
  - no console errors.

  Not checked: Safari, Firefox, real phones, a machine with a GPU.
- **Known limit:** on a phone whose browser toolbar slides away during the pass, a strip of the next section may
  show under the main visual (it is one small-viewport high; not seen on a real phone).
- **Undo:** copy `index.html` and `js/main.js` back from `previous/hero-pass-before-2026-12-18/`, then delete
  `css/hero-pass.css` and `js/hero-pass.js`.

### Background: Japan in dots (2026-12-18)

Request: remove the circular shape fixed in the background and put a map of Japan made of dots in its place.

- **Removed:** the three wide, faint concentric rings of the fixed backdrop (`.sky-backdrop__rings`), on the top
  page and the inquiry page.
- **Added:** a map of Japan in dots in the same place (`.sky-map` in `css/sky.css`;
  `assets/backgrounds/japan-dots.svg`, and `japan-dots-s.svg` for small screens).
  - **Source:** Natural Earth's public-domain 1:10m coastlines (the `world-atlas` 2.0.2 file), Mercator
    projection, one dot per 0.25° cell where land covers at least a third of the cell.
  - **Islands:** every island of 20 km² or more keeps at least one dot, so Sado, Oki, the Izu islands, Gotō, the
    Amami and Ryukyu chains all show. The Northern Territories are included, as on Japanese maps (Natural Earth
    files them under Russia). Ogasawara, Iwo Jima and the Daito islands are left out: that far from the main
    islands they would read as stray dots.
  - **One system with the grid:** the dots are 10 px apart on desktop (6 px on screens under 1024 px wide or 640 px
    high), a third and a fifth of the backdrop's 30 px dot grid, and the map's corner is set on the grid's step.
    So the sea keeps the existing grid and the land is that grid made denser. The map's dots that land on a grid
    dot are drawn with a matching gradient, so the two together look like every other dot (measured: within
    0.2 % on desktop and 3 % on a phone, less than the normal difference from one dot to the next).
  - **Tone:** translucent sky blue, a little lighter on the coast, so it reads the same over the white and the
    blue parts of the backdrop.
  - **Placement:** centred on the four main islands (vertically on the small viewport height, so a phone's
    sliding toolbar cannot move it), with the Ryukyu chain running off toward the lower left. On phones it sits a
    little right of centre, so Kyushu stays on screen and the far north-east runs off the edge.
  - **Tokyo:** a deeper dot in a fine ring, the area around it very slightly stronger, and one slow ripple every
    7 seconds (none with reduced motion).
- **Text:** none added or removed. The backdrop is `aria-hidden` and the image has an empty `alt`.
- **Cost, on this machine without a GPU:** none on the main thread. About 5 % more compositor time while
  scrolling. The ripple redraws only its own 48 px square while it moves, about 2.7 s in every 7 s.
- **Checks:**
  - the map alone and the page at 1440×900 (top to footer), 1920×1080, 1280×720, 768×1024 and 390×844;
  - the inquiry page;
  - the main visual → Why HackLab transition, whose later frames show the backdrop;
  - reduced motion;
  - no console errors and no failed requests.

  Not checked: Safari, Firefox, real phones.
- **Known limit:** at window heights between 640 and about 780 px (for example 1280×720), Hokkaido's northern tip
  and Kyushu's southern tip run a few pixels off the screen.
- **Undo:** copy `index.html`, `contact/index.html` and `css/sky.css` back from
  `previous/backdrop-rings-before-2026-12-18/`, then delete the two `japan-dots` SVGs.

### Company (08) drawn to the client's picture (2026-12-18, card v4)

Request: make the Company section (会社概要) match the style of a reference picture.

- **Heading:** small dots beside COMPANY instead of the four-point stars, and a short sky bar (88 × 4 px, blue to
  cyan) under 会社概要, as in the picture. Only this section's heading changed; the other sections keep the stars
  and no bar.
- **Card:** as wide as the content column (1168 px), 30 px corners, a white edge and a soft blue shadow below.
  - **Left (500 px from 1240 px wide):** the logo, 会社名 with the name in the titles' serif and a short rule, 英文社名
    and 法人番号, on a faint sky tint. Beside them, Japan in dots (`assets/backgrounds/japan-dots-card.svg`, from the
    same Natural Earth outline as the backdrop map, 4 px apart). The dots are lit from Tokyo, where the office is:
    cyan along the Pacific coast there, deeper blue towards Hokkaido and Kyushu, and the Ryukyu chain fades out
    towards the card's foot. Tokyo has a soft glow, two faint rings and a slow ripple every 7 seconds. The map is
    placed so that no dot comes near a line of text (measured at 13 widths from 1920 to 360 px: the closest dot is
    23.5 px from the English name on desktop, 29 px from the corporate number at 360 px).
  - **Right:** the four facts in a 2 × 2 sheet. The cross between them, and the line between the two halves, stop
    28 px short of the card's edges and are fainter than before. The icons sit in round pale discs. The labels are
    15 px bold blue. The date and the representative's name are 18 px, the address and the business list 15 px,
    the notes 13–14 px.
- **Narrower screens:** below 1240 px the identity becomes a panel on top (text left, map right) over the 2 × 2
  sheet. Below 600 px the facts are stacked and the map moves to the panel's lower right, under the text's longer
  lines, anchored to the panel's foot.
- **Entrance:** the identity lines rise one by one. Tokyo lights up and the map spreads out from it in a widening
  circle. The rings open, the lines grow, the icons pop in, the values rise, and the corporate number rolls in as
  before. With reduced motion everything is simply there and there is no ripple. Without script it is all there and
  the ripple still runs.
- **Kept from the site, not the picture:** the facts themselves. The picture shows a different date (2017), name,
  floor (15階) and a misspelling (向号変更), and a garbled logo; the card keeps the site's text and logo.
- **Not taken from the picture:** its background of white waves. The section keeps the page's shared sky backdrop
  (dot grid and dot map), which gives the corners a similar dotted texture.
- **Text:** none added or removed.
- **Cost, on this machine without a GPU:** no change on the main thread at rest or while scrolling. The ripple adds
  about 35 ms of compositor time in every 3 s while the card is on screen. The entrance redraws only the map's own
  box, once.
- **Checks:**
  - 1920×1080, 1440×900, 1280×720, 1024×768, 768×1024, 600, 430, 390 and 360 px wide (phones at 2×);
  - the entrance frame by frame (animations paused and stepped);
  - reduced motion, no script, no console errors.

  Not checked: Safari, Firefox, real phones.
- **Undo:** copy `index.html` and `css/company.css` back from `previous/company-card-before-2026-12-18-v4/`, then
  delete `assets/backgrounds/japan-dots-card.svg`.

### Phones in Products (04) and Works (05) on one studio stage (2026-12-18)

Request: the picture areas with the phones (the two product cards, and the right half of the Ray Kids case)
looked awkward; refine their style, design and background.

- **One stage for all three:** a pale sky wall with a white light behind the phone, a faint tint of the product's
  colours in the top corners (ほいくのわ coral and teal from its logo; AIダイエットコーチ mint and sky; Ray Kids teal
  and a warm cream), a fine dot grid in the corners that fades out behind the phone, and a white floor with a gently
  curved horizon. The phones stand on it, upright and whole, each with a soft contact shadow. All of it is drawn in
  CSS (`css/stages.css`); the drawn rooms are no longer used (`assets/products/scene-*.webp`,
  `assets/works/raykids/room-soft.webp` stay on disk).
- **Products:** the phone is no longer tilted; it stands in the middle. Three small icon chips float beside it,
  one per thing the product does, in the product's colours: ほいくのわ booking, contact book, invoice (the logo's
  coral, teal and gold); AIダイエットコーチ meal, workout, AI (green, blue, gold). They pop in one after another
  when the card appears. The wave at the foot of the scene is gone.
- **Works (Ray Kids):** the stage is a panel with 14 px corners inside the card's right half, 16 px clear of the
  text. The two phones are now the same model at the same proportions, fully in view: 連絡帳 (the school's record
  screen, `staff-record.webp`) behind on the left, ご予約 (`parent-reserve.webp`) in front on the right. The
  保育手帳 screen (`parent-techo.webp`, still on disk) was dropped because half of it is empty once the whole phone
  shows. The phones rise a little onto the floor as they fade in. The scene is fitted to the panel at every size;
  below 900 px the panel sits under the text (up to 520 px tall).
- **Fixed on the way:** from 1200 to about 1270 px the link 「Ray Kids school 公式サイト ↗」 sat beside the button and
  ran 28–38 px over the picture; it now sits under the button there too, as at wider sizes.
- **Text:** none added or removed. The chips are icons only.
- **Cost, on this machine without a GPU:** main thread unchanged at rest and while scrolling. With the product cards
  on screen the compositor does about a third of the work it did before (the tilted phone is gone): about
  470–630 ms in every 3 s, against 1,500–1,900 ms. Nothing new loops; the entrances play once.
- **Checks:**
  - 1920, 1536 at 125 %, 1440, 1300, 1280, 1260, 1230, 1200, 1199, 1100, 1024, 960, 900, 899, 768, 600, 390 and
    360 px wide (phones at 2×); the gap between the text and the Works panel is at least 23 px from 900 px up;
  - the entrances frame by frame (animations paused and stepped);
  - reduced motion and no script (everything shown), no console errors.

  Not checked: Safari, Firefox, real phones.
- **Undo:** copy `index.html` back from `previous/device-stages-before-2026-12-18/`, then delete `css/stages.css`.
  (That folder also keeps copies of `products.css`, `works.css`, `motion.css` and `sky.css`; they were not
  changed.)

### Everything below the main visual, smaller (2026-12-18)

Request: every element in every section was far too large; scale them all down in a balanced way, leaving the
main visual and the footer as they are.

- **How:** each section after the main visual is drawn smaller as a whole with CSS `zoom` (`css/compact.css`,
  loaded last), so padding, titles, text, cards, pictures, gaps and decorations all shrink together and keep their
  proportions:

  | Window      | Factor | At 1536 px, for example                                                   |
  |-------------|--------|---------------------------------------------------------------------------|
  | 1200 px +   | 0.875  | titles 36 → 31.5 px, leads 15 → 13.1 px, section padding 116 → 101.5 px    |
  | 900–1199 px | 0.9    |                                                                           |
  | 600–899 px  | 0.94   |                                                                           |
  | below 600   | 1      | phones unchanged: their text is already at the floor                      |

  At 1536 × 864 the page is 11,975 px tall instead of 13,387. From 900 to 1199 px the containers still fill the
  window (they are fluid there); what shrinks is the type, the icons and the spacing.
- **Not touched:** the main visual, the header, the footer (their boxes, sizes and colours compared equal), the
  inquiry page and the LP pages (they do not load `compact.css`), and everything below 600 px.
- **The floor:** text never goes under 12 px (Japanese) or 10 px (the small Latin labels). About 30 small texts
  (card captions, tags, labels, notes, the team roles, the company table's headings…) are held at exactly that;
  each keeps its own size wherever that is already larger. At 1200 px and up this puts some secondary text at the
  same 12 px as the small text beside it (Services: the card text, 対応範囲 and its tags).
- **Strengths figure boxes:** at the floor two of the six captions take two lines from 1200 px up, so the six boxes
  get the height of a two-line one and centre what they hold; the boxes of a row stay one size.
- **Sizes taken from the section's width:** inside a zoomed section `100cqw` counts the window before the zoom, so
  the scales built on it (Services `--svd`, Products / Works / Industries `--k` and `--ph`) would not have shrunk
  (the Services cards and icons kept their full size). They are now taken from the width before the zoom.
- **Scripts:** `js/hero-pass.js` (the opening pass) works in screen pixels and converts for the zoomed sections:
  their places, the hold's keyframes and its scroll range, the per-frame transforms and the clip. Without the last
  one the hold ended after 756 of the 864 px of the pass and Why HackLab dropped about 100 px for the rest of it
  (found while testing; fixed). `js/main.js` reads boxes through `rectOf()`, which also covers Safari's older zoom.
  At 1536 × 864 Strengths now also waits behind the main visual during the pass (it is nearer the top); like the
  numbers band it only shows once the ring covers the screen.
- **Text:** none added or removed.
- **Checks** (Chrome, headless):
  - text sizes and boxes before against after at 1920, 1536, 1440, 1280, 1240, 1200, 1199, 1150, 1100, 1079,
    1050, 1024, 950, 900, 899, 768, 700, 600, 599 and 390 px: everything shrinks by the factor or is held at the
    floor, nothing is under the floor, and phones are identical;
  - each section side by side, before and after, at 1536, 1200, 1100, 1024, 900 and 768 px;
  - the opening pass at 1536 × 864, 1280 × 720, 1920 × 1080, 1024 × 768, 768 × 1024 and 390 × 844, frame by
    frame against before;
  - a link to each section, clicked from the top (as the header and SCROLL do) and as a hash in the address, lands
    where it did; nav highlight, the Strengths swipe row,
    the Industries chips, the magnetic button and the card tilt; reduced motion and no script; no console errors.

  Not checked: Safari, Firefox, real phones.
- **Noticed, not changed** (as before this change): below 600 px the 対応範囲 label in Services is 11 px and the
  App Store badge's "Download on the" is 8.5 px; and opening the page with `#industries` lands about 60 px higher
  than clicking a link to it.
- **Undo:** remove the `compact.css` link from `index.html` (or copy `index.html` back from
  `previous/compact-before-2026-12-18/`), copy `js/hero-pass.js` and `js/main.js` back from the same folder, then
  delete `css/compact.css`.

### Main visual → Why HackLab as one move, not a scrub (2026-12-19)

Request: the pass from the main visual into the next section felt awkward because it followed the scroll bit by
bit; it should happen the moment you scroll and take you straight to the next section.

- **Now:** the first scroll down at the main visual starts the pass (the full stop, as before), and it plays
  through on its own in 1.3 s, landing on Why HackLab. The first scroll up from the top of Why HackLab (or from a
  little below it, if that scroll would reach it) plays it back to the main visual. The rest of the page scrolls
  as before.
  - Starts it: the mouse wheel, a trackpad, a touch swipe, ↓ / PageDown / Space (↑ / PageUp / Shift+Space back),
    and the SCROLL link. Home, End and the header's links to later sections scroll as they did.
  - The move's pace: under way on the next frame (the light opens in the full stop and the copy starts to go
    within about 0.2 s on this machine), even through the title, then a long, soft landing through the ring and
    as Why HackLab settles. Frames on the camera's course are the same as before; only their timing is new.
  - Input that comes while it plays is ignored, and so is the rest of the same flick once it lands (until the
    wheel or touch has been still for 0.2 s, at most 0.7 s). A notch after a pause scrolls the page as usual.
  - Left part-way through the pass some other way (the scroll bar dragged, a search on the page), the page plays
    the pass on, the way it was going.
  - A link clicked during the move goes where it says, from where the page is.
- **How:** `js/hero-pass.js` scrolls the page itself, frame by frame, along the pass, and draws each frame at
  once, so the pinned main visual, the held sections and everything else that follows the scroll stay exactly as
  before. Wheel and key presses are cancelled one by one, so the scroll bar stays in place. Where the browser no
  longer lets the page cancel them (a touch, which flings on once let go; a trackpad flick already under way; the
  scroll bar), the page's own scrolling is stopped for the move (`html.hv-lock` in `css/hero-pass.css`), keeping
  the scroll bar's room so nothing shifts sideways; the bar itself is not drawn for that moment. The wheel and
  touch listeners that can cancel are only attached near the main visual, so the rest of the page scrolls as
  freely as before. On a slow frame (this machine without a GPU, while the ring first covers the screen) the
  move advances at most 100 ms, so it slows for a moment rather than skipping part of the pass.
- **`js/main.js`:** the header hides when scrolling down and shows when scrolling up. During the move its check
  could run twice on the same place and read that as "not going down", bringing the header back after the move
  some of the time. It now changes only when the page has moved. Nothing else changed.
- **Not changed:** the pass's look, the main visual, the sections, the footer, reduced motion (the pass is still
  off: the page scrolls normally), and browsers without scroll-linked animations (plain scrolling).
- **Text:** none added or removed.
- **Checks** (Chrome, headless):
  - wheel down and up, ↓ / PageUp / Space / Shift+Space, the SCROLL link (hash `#intro` set) at 1536 × 864;
    wheel or swipe down and up at 1920 × 1080, 1280 × 720, 1024 × 768, 768 × 1024 and 390 × 844;
  - extra wheel notches during the move are all cancelled; a trackpad-style flick from below Why HackLab and a
    touch drag from below it (the browser makes most of their events uncancellable) both play back to the top
    with the page never pulled the other way; the stop comes on and goes after; page and header width unchanged
    with real scroll bars;
  - the page left at 30 % / 40 % of the pass, going down / up: played on to Why HackLab / the top;
  - Why HackLab after the move is pixel-identical to the page before this change scrolled there (three runs); the
    main visual after the move back is identical to a fresh load except the two looping animations (the pulsing
    dot, the SCROLL line);
  - phone menu open: no pass; reduced motion: plain scrolling; opening `/#intro`; resizing during the move; a header
    link to Services from the top; no console errors.
  - Frame times on this machine are the same as for the scrolled pass before (about 15–20 frames a second for this
    part of the page here; the machine was heavily loaded).

  Not checked: Safari, Firefox, real phones and trackpads (the touch fling could only be imitated step by step).
- **Undo:** copy `index.html`, `js/hero-pass.js`, `css/hero-pass.css` and `js/main.js` back from
  `previous/hero-snap-before-2026-12-19/`.

### Development & Support: seven services (2026-12-19)

Request: two more services in 開発も、保守も、頼めます。, an app one and an AI one, in the style of the other five,
with their pictures left blank for now and their text written in full.

(Later the same day the two cards got their pictures and the seven were put in two groups, with new numbers: see
the next section. The numbers below are the ones this first version used.)

- **The two new cards** (all of this is new text):
  - **SERVICE 06 モバイルアプリの開発**
    - Text: Flutter を中心に、iOS と Android のアプリを一つのコードで開発します。ストアへの申請と、公開後の OS
      更新に合わせた改修まで行います。
    - 対応範囲: Flutter / Swift / Kotlin / ストア申請
    - Button 相談する → `contact/?topic=モバイルアプリ開発` (the form opens with モバイルアプリ chosen).
  - **SERVICE 07 生成AIの導入・組み込み**
    - Text: 問い合わせへの自動応答や、書類・レポートの作成など、生成AIを今の業務やシステムに組み込みます。
      小さな試作で効果を確かめてから、本格的な導入へ進めます。
    - 対応範囲: 生成AI / 自動応答 / 物体認識 / PoC
    - Button 相談する → `contact/?topic=AI活用型 受託開発` (the form opens with AI活用型 受託開発 chosen). 01's
      詳しく見る already leads to `lp/ai-development/`, and that page's own form sends nothing (see "Found on the live
      site" below), so 07 goes to the inquiry form.
  - Every claim is one the site already makes: Flutter first, iOS and Android from one code base (Strengths);
    Swift and Kotlin, 生成AI replies to enquiries and automatic reports (Works, by industry); store re-submission
    (02, `lp/flutter/`); AI-linked systems for three years and more, and a 3D object-recognition project (Works);
    小規模なPoCから本格開発まで (Why HackLab). The cards are written like the five: a short title, two sentences in
    です・ます, four items in 対応範囲.
  - 01 システム・アプリの開発 also names apps and 生成AI; it is the broad "we build it" card and is unchanged.
- **Pictures:** each new card has a blank frame where the picture goes: the same box as the others' pictures
  (120 × 90 in the drawings' units, 95 × 71 px at 1536 px), a dashed edge in the cards' pale blue
  (`.svc__icon--blank` in `css/services.css`). To put a picture in, replace the `<span class="svc__icon
  svc__icon--blank">` with an `<svg class="svc__icon" viewBox="0 0 120 90">` (as the five: a `<symbol>` in the
  `<svg>` block at the top of `<body>`) or an `<img class="svc__icon" alt="">`. It takes the same box, keeps its
  proportions, and floats in and lifts on hover like the others (tried with a stand-in image).
- **Layout:**
  - **From 900 px:** two rows, four cards and three, the second row centred (an 8-column grid, two columns a
    card, so the gaps match).
    - From 1200 px the rows keep the section's width, so the cards are about a quarter wider than when five
      shared it (237 → 299 px at 1536).
    - At 900–1199 px the rows take the width of the sections around them (before: a fixed 880 px block, 792 px
      on screen at that range's zoom, three across).
      The cards are 200–270 px there, so the 対応範囲 label sits in the line, as at 1200–1599 px; in its own
      column it squeezed the lists to a word a line.
  - **600–899 px:** two by two, with 07 centred below. **Phones:** one column, as before.
  - **Section height:** about 1170–1250 px from 1024 px up (before: 810–850 from 1200, 1140 at 900–1199). Phones:
    3430 px (before: 2560).
- **Line breaks:**
  - At 1200–1599 px the card text used to break between any two characters (「システ/ム」「レポー/ト」「OS 更/新」),
    because five columns were too narrow for whole phrases. Four leave room, so the text now breaks between
    phrases there, as at every other width, and the lines stay balanced.
  - A few words the phrase breaks still split at some widths are kept on one line (`.svc__nb`, as 03 already did
    for 「PHP2Shell」や、): Node.js を、 (02), Cloudflare による (05), OS 更新 (06) and 生成AI (07). This is markup
    only; the text of 02 and 05 is unchanged.
- **Entrance:** 05 now starts the second row's stagger (delay 0, then 06 at 80 ms and 07 at 160 ms), as the first
  row runs 0–240 ms.
- **Not changed:** the five cards' text, links and pictures, the section's head, the other sections, the footer.
- **Text:** new as listed above (two titles, two texts, eight 対応範囲 items, two 相談する buttons); none removed.
- **Checks** (Chrome, headless; 1920, 1536, 1280, 1200, 1100, 1024, 900, 768, 600 and 390 px):
  - no console errors at any width;
  - every card's lines read out at every width: no split word, and no line starting with a particle;
  - 06 and 07 render their type at exactly 01's sizes at every width;
  - the entrance, the hover lift, keyboard focus (card outline and filled button), the 開発・保守 highlight in the
    header, and both buttons opening the form with the right topic (nothing sent);
  - the main visual → Why HackLab pass still lands on Why.

  Found, not changed: on phones the 対応範囲 label is 11 px in all seven cards (`css/sky.css`), under the 12 px
  floor for Japanese text. Not checked: Safari, Firefox, real phones and tablets.
- **Undo:** copy `index.html` and `css/services.css` back from `previous/services-seven-before-2026-12-19/`.

### Development & Support: pictures for the new cards, and the services in two groups (2026-12-19, later)

Request: pictures for the two new cards in the style of the others, in the place of the blank frames, and a
better arrangement of the section.

- **Pictures** (`<symbol>`s in the `<svg>` block at the top of the section, drawn in the set's 120 × 90 box with
  its four blue gradients, the darker band under each shape for its thickness, the soft ground shadow and one
  motif in #1f64dc):
  - モバイルアプリの開発 (`#svc-app`): two phones, the front one in the deep blue with an app on its screen (a
    header and four tiles), the one behind in the paler blue with a list: one app on iOS and Android.
  - 生成AIの導入・組み込み (`#svc-ai`): a reply bubble outlined like the cloud of the server card, the sparkle of
    生成AI inside, and a small deep-blue bubble with "…" in front: an enquiry answered automatically.
  - Tried and dropped: a chip with a sparkle (its pins read as a crown at card size). The blank-frame styles are
    gone with the frames.
- **Two groups:** the title says 開発も、保守も, so the cards now stand under those two words:
  - **開発** (Development, building something new): 01 システム・アプリの開発, 02 モバイルアプリの開発,
    03 生成AIの導入・組み込み;
  - **保守** (Support, looking after what already runs): 04 保守・バージョンアップ, 05 脆弱性への緊急対応 (still in
    orange), 06 古いシステムの作り直し, 07 サーバー・Cloudflare の設定.
  - The heading of each group: the word in the serif and sky gradient of the card numbers, DEVELOPMENT /
    SUPPORT in the spaced capitals of SERVICE, and a fine line to the right edge. Both words come from the
    section's own title and label.
  - The cards are numbered 01–07 in reading order: the five older services moved from 01–05 to 01, 04, 05, 06
    and 07; the new ones are 02 and 03 (they were 06 and 07).
- **Rows:** from 900 px each group is one row across the full width, on a 12-column grid: the three 開発 cards
  take four columns each, the four 保守 cards three, so both rows end at the same edges with the same gaps (at
  1536 px: 404 and 299 px wide). 600–899 px: two across, 03 centred under 01 and 02; phones: one column. Each
  group's row lines up its number rows, titles and footers on its own.
- **Line breaks:** the card text is set in balanced lines at every width now (it was only below 1600 px), so the
  wide 開発 cards don't end on a lone 「導入へ進めます。」. A paragraph of seven lines is not balanced by Chrome:
  保守・バージョンアップ at 1024 and 1200 px still ends on 「行います。」.
- **Structure:** each group is an h3 heading with its list labelled by it, and the cards' titles are h4 (they were
  h3), so the outline reads 開発も、保守も、頼めます。 → 開発 → its three services → 保守 → its four. The h4
  titles are given the phrase breaking that h1–h3 have; they render exactly as before (checked).
- **Section height:** at 1536 px 1209 → 1257 px; at 1920 1171 → 1255; phones (390 px) 3434 → 3524.
- **Text:** new: 開発 / Development and 保守 / Support as group headings; the numbers on the cards changed as
  above. Nothing else added or removed.
- **Checks** (Chrome, headless; 1920, 1536, 1280, 1200, 1100, 1024, 900, 768, 600 and 390 px):
  - no console errors;
  - every card's lines read out at every width: no split word, no line starting with a particle;
  - 02 and 03 render their type and pictures at exactly 01's sizes; DEVELOPMENT / SUPPORT are drawn at 10 px
    (zoom included, like SERVICE), 開発 / 保守 at 19–22 px;
  - the entrance (headings fade in, each row rises 0–160 / 0–240 ms), the pictures' float-in and hover lift,
    the tab order 01 → 02 → 03 → 04 with the focus outline, the header highlight, each button described by its
    own card's title, both new buttons opening the form with the right topic (nothing sent), and the main
    visual → Why HackLab pass.

  Not checked: Safari, Firefox, real phones and tablets.
- **Undo:** copy `index.html` and `css/services.css` back from `previous/services-groups-before-2026-12-19/` (seven
  cards in rows of four and three, blank frames), or from `previous/services-seven-before-2026-12-19/` (the five).

### Development & Support: an eighth service, kintone (2026-12-19, later)

Request: one more card in the same style, for the no-code platform most used in Japan.

- **Which platform:** kintone (Cybozu), the no-code business-app platform most widely used in Japan (Cybozu
  reports over 40,000 companies under contract by mid-2026; in Norkresearch's 2024 survey of mid-sized and small
  companies it was the tool most of them planned to adopt). The other well-known names are narrower for this
  section: STUDIO makes websites, Bubble web services, and Power Apps / AppSheet live inside the Microsoft and
  Google suites. kintone suits a company that builds and then looks after systems: apps built for the client,
  extended with JavaScript and plugins, linked to other systems.
- **The card** (SERVICE 04, in 開発 after 生成AI):
  - title: kintone の導入・アプリ開発;
  - text: Excel や紙で管理している業務を、ノーコードの kintone でアプリにします。現場の方が自分で直せる形でつくり、足りない
    機能は JavaScript で補います。 (Two longer wordings ran a line longer than the other 開発 cards at some widths
    and made the whole row taller.)
  - 対応範囲: kintone / プラグイン / JavaScript / API連携;
  - button: 相談する → `contact/?topic=Webシステム開発`. The form has no kintone option, so it opens with Webシステム,
    the nearest, chosen.
  - 「kintone で」 is kept on one line (`.svc__nb`), so no line starts with で (it did at 1280 px).
- **Picture** (`#svc-nocode`): an app's window outlined like the chat and cloud pictures, with its parts in place in
  the pale and mid blues and one slot empty (dashed). The missing part, in the deep blue, is being carried to it
  by the pointer: an app put together without code. No kintone logo. Tried and dropped: a solid deep-blue
  window, where the carried part disappeared into the frame.
- **Rows:** 開発 now has four cards like 保守, so from 900 px both groups are one row of four (three of the 12
  columns each). At 600–899 px both groups are two rows of two; phones get one column. The rule that centred
  開発's third card at 600–899 px is gone.
- **Numbers:** the four 保守 cards moved from 04–07 to 05–08 (脆弱性への緊急対応 is now 06).
- **Section height** (as drawn): 1920 px 1255 → 1255; 1536 1257 → 1297; 1280 1250 → 1290; 1024 1311 → 1373;
  900 1343 → 1450; 768 2062 → 2076; phones (390) 3524 → 3988.
- **Text:** new: the card's title, text and 対応範囲 list above (the 対応範囲 label and the 相談する button are the
  set's own). Changed: the numbers of the 保守 cards. Nothing removed.
- **Checks** (Chrome, headless):
  - at 19 widths from 320 to 1920 px, the picture, type sizes and icon size match the other cards, and no line in
    any card starts with a particle;
  - the 開発 row's titles, text, buttons and card heights line up (1440, 1024, 768 and 390 px);
  - the entrance plays when the section is reached by mouse wheel, past the opening pass;
  - tab order 03 → 04 → 05, and the 04 button is described by its own title;
  - the link opens the form with Webシステム chosen (nothing sent);
  - no console errors.

  Not checked: Safari, Firefox, real phones and tablets.
- **Undo:** copy `index.html` and `css/services.css` back from `previous/services-eight-before-2026-12-19/`.

### Industries: new photos (2026-12-19)

Request: replace the eleven photos in 業界ごとの課題に、合わせてつくります。 with eleven pictures the client sent, in
order.

- **Which goes where:** the pictures came in the tabs' reverse order (a government building with the national flag
  first, a factory robot last), so each went to the industry it shows: 製造 ← factory robot arm, 建設 ← helmet and
  drawings before cranes, 不動産 ← apartment block at dusk, 物流 ← container ship, truck and plane, 金融 ← coins and
  a chart, IT・通信 ← Tokyo Tower in a web of light, 医療・福祉 ← doctor with a tablet in an operating room, 教育 ←
  books on a classroom desk, 小売 ← shirts on a rail, 宿泊・飲食 ← hotel reception with a bell, 官公庁 ← government
  building with the flag.
- **Files:** `assets/industries/<industry>-v2.webp` (WebP, quality 84, at the pictures' own sizes, 1329–1672 px
  wide; 1.44 MB for all eleven, 1.55 MB before). The old photos stay in the folder, unused. Only the open tab's
  picture loads, as before.
- **Crops:** the frame is about square from 1100 px, 2 : 1 at 600–1099 px and 16 : 11 on phones, and the
  pictures are 16 : 9 to 9 : 8, so each is anchored on its subject (`object-position`, end of
  `css/industries.css`): the whole helmet, the ship's bow and the plane, the coins, Tokyo Tower, the doctor and
  the tablet, the books, the shirts, the flowers and the bell, the building and the flag. 製造 and 不動産 stay
  centred. At 600–767 px the sample-UI card still covers part of the frame's right half, as it did before (Tokyo
  Tower in IT, most of the coins in 金融).
- **Credits and shade:** the eleven "Photo: … / Unsplash" links named the photographers of the old photos, so they
  are removed. The dark shade along the bottom of each photo only kept those credits readable, so it went with
  them (`css/sky.css`, and the plain version in `css/industries.css`); the shade at the top behind 01 / 11 and the
  industry's name stays.
- **Text:** new: the eleven `alt` texts (工場のラインで部品を組み立てる産業用ロボットアーム, 建設中のビルとクレーンを背に
  置かれたヘルメットと図面, 夕暮れに窓の明かりがともる集合住宅, コンテナ船とトラックが並ぶ港と、上空を飛ぶ旅客機,
  高層ビル街とチャートを背に積み上がる硬貨, 光の線で結ばれた東京タワーと高層ビル群, モニターが並ぶ手術室でタブレットを
  操作する医師, 黒板のある教室で机に置かれた教科書とペン, シャツやジャケットが並ぶアパレル店の売り場,
  花と呼び鈴が置かれたホテルのフロント, 日本の国旗が掲げられた官公庁の建物). Removed: the eleven credits.
- **Note on 宿泊・飲食:** the picture carries a small embossed logo in its top-right and bottom-right corners (a
  stock-photo or generator mark). It is not visible on the page at any width (cropped off or under the top shade),
  but it is in the file; if the picture is licensed, the clean file can replace `hospitality-v2.webp` as it is.
- **Checks** (Chrome, headless): all eleven frames at 1920, 1536, 1100, 1099, 1024, 600 and 390 px; no console
  errors or missing files; switching tabs by click and by keyboard (→, End) loads each picture; the alt texts in
  the accessibility tree; the contact page with the new `css/sky.css`. Not checked: Safari, Firefox, real devices.
- **Undo:** copy `index.html`, `css/industries.css` and `css/sky.css` back from
  `previous/industries-photos-before-2026-12-19/` and set `css/sky.css?v=10` again in `contact/index.html`.

### Main visual: the client's new film, with its sound (2026-12-19)

Request: replace the main visual's film with `assets/mv.mp4`; whenever the main visual is on screen, play it
automatically with its sound; when another section comes into view, fade the sound out, starting after about 0.5 s.

- **The film:** `assets/mv.mp4` (1280×720, 24 fps, 10.0 s, stereo AAC). The same scene as before (the presenter
  in pink at "System Architecture"), with new movement. Its sound is the same track as the previous film's (same
  level curve, −14.4 LUFS).
- **Copies** (`assets/video/`, new names so that a browser holding the old film can't keep showing it):
  `mv-1219-1080.mp4` (1920×1080, 2.7 MB), `mv-1219-720.mp4` (1.1 MB), `mv-1219-portrait.mp4` (810×1080, the same
  crop at x = 740, which keeps the presenter in view in every frame, 1.3 MB). Stills `mv-1219-poster.webp` and
  `mv-1219-poster-portrait.webp` are the first frame. The processing is the same as `mv-vi2-*`: Lanczos, light
  sharpening, the same light grade; x264 veryslow, CRF 23 / 27 / 25, 2 s keyframes, fast start. What's new is the
  sound, in each copy (AAC 192 kbit/s, about 240 KB per file). The source's colour tags (BT.601 matrix) are kept;
  the `mv-vi2-*` copies had lost them, so Chrome drew those slightly off their stills.
- **The loop point, sound:** the sound runs right up to the cut (its first sample is far from zero), so every
  10-second loop would click. It is trimmed to exactly 10.000 s and given a 10 ms fade at each end. Level
  unchanged (−14.4 LUFS, peak −1.4 dBFS).
- **The loop point, picture:** the last frame doesn't quite meet the first. SSIM is 0.948 there, against 0.997
  between neighbouring frames (the previous film: 0.971), so the presenter jumps slightly every 10 s. Left as
  supplied: a cross-fade would shorten the film and blend its sound.
- **When the sound plays** (`js/main.js`): while the main visual is on screen on its own.
  - When another section comes into view, the sound holds for 0.5 s, then fades out (exponentially, time
    constant 0.5 s: −9 dB after the first second of the fade, silent by 2.5 s). The film plays on until then,
    then pauses.
  - With the pass into Why HackLab, "another section comes into view" means the page starts to move, because
    Why HackLab shows in the full stop from its first pixels.
  - Coming back (the pass played back, or a scroll to the top) fades the sound back in (95 % after 0.9 s).
  - A quick move away and back within 0.5 s doesn't fade at all.
- **What browsers allow:** a page may start sound only after the visitor clicks, taps or presses a key on it;
  scrolling doesn't count. Chrome also allows it on a page reached by a link from the same site, and on sites
  where the visitor often plays media. So:
  - the film always starts muted;
  - the sound comes on at the first click, tap or key anywhere, or at once where the browser already allows it
    (asked with a 50 ms silent clip);
  - the new **SOUND** button turns it on or off, and the choice is kept for the visit (sessionStorage
    `hl-mv-sound`).
- **The SOUND button** (`index.html`, `css/hero.css`):
  - It sits left of BG VIDEO and looks the same: the same pill, Montserrat 10 px, and icon only on phones.
  - The icon is a speaker with waves when the sound is on, with a cross when it is off.
  - It is a toggle (`aria-pressed`) named 背景動画の音声.
  - Both buttons now sit in `.hero__ctrls`; BG VIDEO hasn't moved.
  - The button carries the `hero__vbtn` class, so it fades with the other controls during the pass.
- **How the fade works:** a Web Audio gain on the film's sound. It is exact however busy the page is (the pass is
  heavy here), and it is the only way to fade on iPhones, where a film's volume can't be set.
  - The audio context is never suspended: once the film is wired to it, a suspended context stops the film
    (measured).
  - The films must be served from the site itself: Web Audio plays a film from another domain silent unless that
    domain sends CORS headers.
  - On iPhones the sound then follows the silent switch (not checked on a device).
- **Also changed:** the film now pauses at the top of Why HackLab once its sound has faded. There the film's foot
  lies exactly on the screen's top edge, which the visibility observer counted as on screen, so it used to play
  on unseen. The observer's view is now taken 1 px in.
- **Text:** new: SOUND, and the button's name 背景動画の音声. Nothing removed.
- **Checks** (headless Chrome under Chrome's real autoplay rule; page state read without a user gesture, which
  would otherwise count as one):
  - with no click, the film plays muted, no audio context is made, it pauses at Why HackLab and plays again at
    the top; no console messages;
  - a click on the film brings the sound up (about −15 dB);
  - scrolling down, the gain holds at 1.0 for 0.5 s and is 0 by about 3.1 s, then the film pauses;
  - scrolling back up, the sound rises from the first frame of the move;
  - SOUND off and on, and BG VIDEO pause and play, all behave;
  - Enter on SOUND before any click turns the sound on;
  - from the inquiry page by a link, the sound starts without a click; so it does where the browser allows sound;
  - reduced motion: BG VIDEO starts the film with its sound, and a nudge down and back within 0.25 s doesn't fade;
  - phone (390×844, touch): the portrait copy loads, and a tap lets the sound on;
  - the button pair at 16 sizes from 1920×1080 to 320×568: aligned 8 px apart, inside the screen, clear of the
    SCROLL cue and the copy;
  - only one copy is downloaded per visit; no missing files.
- **Not checked:** Safari (macOS, iOS), Firefox, real phones, and how the sound actually sounds (no audio output
  here; levels were measured).
- **Undo:** copy `index.html`, `js/main.js` and `css/hero.css` back from `previous/mv-sound-before-2026-12-19/`.
  The `mv-vi2-*` copies are still in `assets/video/`.

### Main visual → Why HackLab: the glass gathers (2026-12-19, third version)

*Refined later the same day into the fourth version, "the light gathers" (below). Kept here as a record.*

Request: replace the pass from the main visual into the next section with an effect like the opening's, but
different: fragments coming from every direction and converging on the centre as the second section appears.

- **Now** (`js/hero-pass.js`, `css/hero-pass.css`). It is still one move, started by the first scroll, and now
  takes 1.4 s (was 1.3 s). Positions are shares of the move.
  - **Gather:** the copy and the buttons fade at once. About two hundred triangles of glass in the brand's light
    blues fly in from beyond every edge, all turning a little the same way, tumbling, nearer the camera at first.
    Each one settles flat into its own place and takes on the page's light, with a faint tint of its own colour
    left so the pane reads as glass. Its edges catch the light as it lands. They land from the edges inward, so a
    pale pane closes in round the film, which recedes and darkens. A piece's place lightens just before it
    arrives, so the last gaps close softly rather than as dark cracks.
  - **Lock-in** (about 60 %): the last pieces meet in the middle. The pane is whole for a moment and a soft light
    gathers where they met. The main visual is switched off behind it, unseen.
  - **Open:** a soft band of light spreads from the middle to past the corners, and the pane clears behind it.
    Each piece lifts slightly as it goes, and its edges glint as the band passes. Why HackLab's entrances start
    behind the pane just before it opens, so they are under way as it shows; the numbers count from halfway.
  - **Played back** (scrolling up from the top of Why HackLab): the same in reverse. The band closes in, the pane
    re-forms, the pieces lift off from the middle outward, and the film and copy return.
- **Kinship with the opening:** the same glass (triangles in two lit facets, light from the upper left, the same
  family of blues, lighter here), a shared turn, and a lock-in followed by light.
  **Differences:** the pieces come straight at the screen from all four sides (no tilted disc), they build a pane
  of the page rather than the logo, and they land from the outside in.
- **Why a pane, not a cut-out:** a first build cut the main visual away under each landed piece (a clip path
  updated as they landed), so Why HackLab appeared tile by tile. On this machine without a GPU that mask cost
  about 25 ms every frame, with or without the film, and halved the frame rate (about 40 frames in 1.4 s, against
  57–66 before). The pane is drawn on the same canvas as the pieces, and the main visual is never cut.
- **Cost on this machine** (frames drawn in the same 1.4 s window, against the full-stop pass, runs alternating):
  - 1440×900: 69–83 frames against 62–72 (four runs each);
  - 1920×1080: 64–80 against 49–55 (two runs each);
  - the compositor's median frame: 13–17 ms against 17–20 ms;
  - the main thread is busier (about 0.85 s of the 1.4 s, against 0.6 s), because the canvas is drawn there.

  There is no blur and no backdrop filter. The canvas covers only what is drawn on it and is empty (0×0) outside
  the pass.
- **Kept from the one-move version:** how the pass starts and plays, input ignored while it plays, links and
  `#intro`, the pin and the hold, the header, and reduced motion (no pass).
- **`js/main.js`:** two comments only; they now describe the glass instead of the full stop. The sound still holds
  for 0.5 s after the page starts to move, then fades.
- **Text:** none added or removed. The canvas and the film's veil are `aria-hidden`.
- **Checks** (Chrome, headless):
  - frame by frame in slow motion at 1440×900 (down and up) and at 390×844;
  - wheel down and up with the sound on:
    - it lands at Why HackLab (900 px);
    - the gain holds, then fades out, and comes back on the way up;
    - at both ends the canvas is empty, and the film's size, its veil and the copy are restored;
  - also: the SCROLL link (hash `#intro`), PageDown, a phone swipe down and up, opening `/#intro` from outside,
    resizing during the move (both ways), and reduced motion;
  - no errors.
- **Console:** one new warning on this machine. Chrome says the main visual's still (`mv-1219-poster.webp`) was
  preloaded but not used within a few seconds of load.
  - Cause: the full-stop pass happened to lay out the main visual while the fonts loaded, which used the still
    early; the new pass has no reason to.
  - Effect: none. The still is downloaded once and shown as before.
  - The warning appears only when the opening ends more than about 3 s after load (4 s here).
- **Not checked:** Safari, Firefox, real phones, a machine with a GPU.
- **Undo:** copy `js/hero-pass.js`, `css/hero-pass.css`, `js/main.js` and `index.html` back from
  `previous/hero-shards-before-2026-12-19/`. That restores the full-stop pass as one move, with the film and its
  sound.

### Main visual → Why HackLab refined: the light gathers (2026-12-19, fourth version)

Request: the third version still felt a bit awkward, going down and coming back up alike; polish both into a more
refined, pleasing experience.

- **What was awkward in the third version:**
  - about two hundred saturated pieces tumbling over the film at once;
  - a hard, ragged white pane closing over a darkened film, with dark cracks between the pieces;
  - a blank white screen for the middle third of the move;
  - Why HackLab appearing inside a blue "radar" ring, so the move played as two separate acts;
  - going up, the same film played backwards (the pieces sucked out of the pane), ending with a burst of shards
    over the main visual;
  - the header sliding away halfway through the reveal.
- **Now:** one gesture, 1.3 s, played forward in both directions.
  - **Gather:** the page's own light closes in from the edges toward the middle, as an ellipse of the screen's
    shape with a soft edge. The edge sharpens as it closes, so the last of the page shuts like a camera iris.
  - **The glass:** about seventy slivers of clear glass (about forty on a phone) ride that edge. They all turn a
    little the same way and tumble slowly, so their faces flash as they turn to the light. They grow smaller as
    they go deeper and are gone into the light before the middle.
  - **The main visual:** the film recedes a little (6 %); the copy and the buttons go at once.
  - **Meet** (halfway): the light shuts with a soft glow where it met; the main visual is switched off behind it.
  - **Open:** Why HackLab opens from the middle, fast at first and slowing toward the corners, with the light's
    edge glowing faintly as it goes. Its entrances play as it opens; the numbers count once it is mostly open.
  - **Back up:** the same gesture plays forward again, not as a rewind. The glass and the light gather over Why
    HackLab, then the main visual opens from the middle; the film settles to full size and the copy fades back
    in at the end.
- **The glass itself:** paler and clearer than before (mostly ice and pale blue, little cyan). The pieces are long
  slivers with light edges, and the two facets are only slightly apart (no "paper dart" look). Larger pieces start
  near the camera.
- **Header:** it no longer slides off halfway through the move; it stays as a steady frame while the pass plays
  (`html.hv-move`, read by `js/main.js`). It hides as before once you scroll on.
- **Removed:** the tiled pane, the film's dark veil (and its CSS), the blue ring.
- **Cost on this machine:** 46–58 frames in the same 1.4 s window, against 40–50 for the full-stop version (four
  runs each, alternating; the machine was busy, load 6–7). No blur, no backdrop filter, no mask. The canvas is
  empty outside the pass.
- **Text:** none added or removed.
- **Checks** (headless Chrome):
  - slow-motion frames down and up at 1440×900, and down at 390×844;
  - wheel down and up with the sound on:
    - it lands at 900 px;
    - the sound fades out, then comes back on the way up;
    - at both ends the canvas is empty, and the film's size and the copy are restored;
  - the header stays during the move and hides on the next scroll down;
  - the SCROLL link (`#intro`), PageDown, a phone swipe both ways, `/#intro` from outside, resizing during the
    move (both ways), and reduced motion (no pass);
  - console: only the poster-preload warning noted in the third version.
- **Not checked:** Safari, Firefox, real phones, a machine with a GPU.
- **Undo:** copy `js/hero-pass.js`, `css/hero-pass.css`, `js/main.js` and `index.html` back from
  `previous/hero-glass-before-2026-12-19/`. That restores the third version.

### Team (07) → Leadership: the representative and a message (2026-12-19)

Request: take the second member card out of the project entirely; show the CEO's photo on the left with the
details on the right, a message from the CEO under them, and a section title that fits the new content.

- **Removed:** the second member card (photo, role, name, English title). Its photo file is no longer in
  `assets/team/`; it was moved into the backup folder. Its rules in `css/sky.css` and a comment in the old
  `style.css` that named it went too. No other page, the sitemap or the structured data mentioned it. Not changed:
  the older backups in `previous/` and the design brief in `redesign-brief/` still show it.
- **Title:** label 07 Team → 07 Leadership; 一緒に、つくる人たち。 → ハックラボを、率いる人。 The footer link チーム →
  代表メッセージ (same `#team` anchor; the section keeps its id).
- **The card** (`css/team.css`, loaded after `css/sky.css`): one white card in the page's card style.
  - Top: the photo on the left in the old cards' sky duotone (full colour under the pointer, the page's tilt), a
    little closer than before so the face carries the frame. On the right: the role chip, the name in the titles'
    serif, Representative Director, a short sky bar and a short profile.
  - Below: 代表メッセージ / MESSAGE FROM THE CEO with a fine line to the card's edge, like the 開発 / 保守 headings of
    the services. Then the lead line under the photo's column and the message with the signature under the
    profile's column.
  - The 8x9 school card below is unchanged.
- **Layouts:** from 900 px, two columns (photo 340 px; 300 px below 1200). At 600–899 px a narrower photo, with
  the lead line and message in one column. Below 600 px a small photo beside the role and name, with the profile
  and message at full width (88 px photo below 375 px).
- **Entrance:** the card rises in and the photo settles from a slight zoom; the message rises in as it is
  reached. No blur.
- **Text (new, drafted for the client to confirm):**
  - profile: Androidの黎明期からアプリ開発に携わり、入門書『10日でおぼえるAndroidアプリ開発入門教室』（翔泳社）を執筆。
    現在は、生成AIを取り入れた受託開発と、長く安定して動き続けるシステムづくりに取り組んでいる。
  - lead: 丁寧に作り、長く守る。 (the company's own line, from the footer)
  - message: 2010年の創業以来、私たちは受託開発を仕事の中心に置いてきました。Androidの黎明期から生成AIの時代まで、技術が
    大きく変わるたびに学び直しながら、お客さまのシステムをつくり、支え続けています。／大切にしているのは、つくったものが
    長く、安心して使い続けられることです。リリースはゴールではなく、お付き合いの始まりだと考えています。生成AIで開発を
    速くするのも、そうして生まれた時間を、お客さまの課題と向き合うことに使うためです。／構想がまだ固まっていなくても、
    古いシステムをどうすべきか迷っていても構いません。まずはお気軽に、お話をお聞かせください。
  - signature: 株式会社ハックラボ 代表取締役 寺園 聖文
  - headings: ハックラボを、率いる人。, Leadership, 代表メッセージ, Message from the CEO; footer link 代表メッセージ.
- **Facts used:**
  - the founding year and the Android book come from the page's own History and Strengths sections;
  - the National Diet Library's record of the book names 寺園聖文 as its author;
  - the rest of the message restates the page's own points: systems that keep running, AI in the development
    process, and enquiries welcome from the planning stage.

  Nothing about the representative's personal history beyond that.
- **Sizes drawn** (after the section zoom), at 1440 px:
  - name 26 px, lead line 23 px, body text 13.6 px;
  - smaller text at least 12 px (Japanese) and 10 px (MESSAGE FROM THE CEO), with the floors in
    `css/compact.css`.
- **Checks** (Chrome, headless; 14 widths from 320 to 1920 px):
  - no overflow, and no line starting with a particle;
  - two phrases that the phrase breaking split at narrow widths are kept whole (取り組んでいる, お聞かせください);
  - reached by mouse wheel from the top, the card and the message enter and the photo settles;
  - the tilt and the colour work under the pointer;
  - the heading order is h2 → name → 代表メッセージ → school;
  - the footer link lands on the section;
  - with reduced motion everything simply shows;
  - no console errors and no failed requests.

  Not checked: Safari, Firefox, real phones.
- **Undo:** copy `index.html`, `README.md`, `style.css`, `css/sky.css` and `css/compact.css` back from
  `previous/team-before-2026-12-19/`. Move the photo in its `assets/team/` folder back to `assets/team/`, and
  remove the `css/team.css` link.

## Found on the live site (for the renewal)

- `lp/ai-development/`: the contact form **never sends anything**. Its script only shows the thank-you message,
  so enquiries from this page are lost.
- `lp/ai-development/`: `og:image` points to `images/lp/ogp.png`, which is an **empty file (0 bytes)** on the live
  server, so shares show no preview image.
- `lp/ai-development/`: the CEO photo `images/lp/representative.jpg` is **4284×5712 px, 6.3 MB**, shown as a small image.
- `lp/ai-development/` uses its own older stylesheet (root `style.css`) and Noto Sans JP. The other pages use
  Zen Kaku Gothic New (+ Archivo / IBM Plex Mono). `lp/ai-diet-coach/` uses Space Grotesk + Noto Sans JP,
  and `lp/hoikunowa/` uses Zen Maru Gothic. So the typography differs across the site.
- `privacy/` is not in `sitemap.xml`.
