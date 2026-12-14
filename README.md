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
(8x9.jp, App Store, Google Play, Unsplash credits, the Google Form fallback link).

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

**Main visual (`#hero`, 2026-12-05)**, rebuilt around the client's film (since 2026-12-12 `assets/MV-VIDEO.mp4`; see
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
