# AGENTS.md

This file is for AI coding agents working on [waleedAiGeneralist/Quran-kareem](https://github.com/waleedAiGeneralist/Quran-kareem). Read it before editing. The live site is the source of truth for behaviour; this file records how the repo is put together and what must not change.

## What this project is

A static website of the Quran Kareem for **Mujtaba Online Quran Academy** (مجتبیٰ آن لائن قرآن اکیڈمی). It is a 16-line, four-colour tajweed Indo-Pak mushaf (549 page images) plus lesson sections: Qaida, Kalimas, Namaz and Wudu, the divine names, duas, ahadith, a Tajweed course, and a website-only Islamic Knowledge reader.

- Live site: https://waleedaigeneralist.github.io/Quran-kareem/
- Hosting: GitHub Pages, deploy from branch `main`, folder `/` (root). An empty `.nojekyll` file is at the repo root so Pages serves the files as-is.
- Android: the same site is wrapped as an offline APK. The published build is [Quran Kareem Android App v2.0.1](https://github.com/waleedAiGeneralist/Quran-kareem/releases/tag/v2.0.1): https://github.com/waleedAiGeneralist/Quran-kareem/releases/download/v2.0.1/QuranKareem-v2.0.1.apk. v2.0 does not install on phones; do not send that file. The previous release, v1.0, remains at https://github.com/waleedAiGeneralist/Quran-kareem/releases/download/v1.0/QuranKareem-v1.apk. The APK is built from a **copy** of the site, not from this git tree directly. Inside the app, `assets/v4.js` detects `appassets.androidplatform.net`, adds `html.qk-app`, hides `.web-only`, and sends Islamic Knowledge pages back to `index.html`. v2.0.1 is signed with the same key as v1.0 (versionCode 2), so it installs as an update.

There is no build step and no package manager. Pages are hand-written HTML, CSS, and JS.

## Structure

Home tiles in `index.html`, in this order:

| Tile | Page | Notes |
| --- | --- | --- |
| قرآن کریم | `quran.html` | 30 paras, 114 surahs, page-number search. Surah links look like `para-15.html#s18`. |
| نورانی قاعدہ | `qaida.html` | Mujtaba Qaida. Do not edit, except for the v5.5 pen-highlighter hook (three tags) and the v5.7 second WhatsApp number (footer, `footerHtml`, `repContact`, and the matching CSP hash). |
| چھ کلمے | `kalimas.html` | Six kalimas. Images in `img/kalima/`. |
| نماز و وضو | `namaz-wudu.html` | Hub. Subpages `nm-azan.html`, `nm-book.html`, `nm-duas.html`, `nm-eid.html`, `nm-iman.html`, `nm-janaza.html`, `nm-roza.html`, `nm-tareeqa.html`, `nm-text.html`, `nm-wudu.html`. Since v5.4 all subpages are **typed text** inside `div.nmtx` (word highlighter runs). Only posture and wudu-step drawings remain, in `img/namaz/fig/`. The old slide and page scans in `img/namaz/` (a-, b-, c-, jz-, eid-chart) and `img/wudu/` are no longer referenced. |
| اسماء الحسنیٰ | `asma-ul-husna.html` | Images in `img/asma/`. |
| اسماء النبی ﷺ | `asma-un-nabi.html` | Text, not the old `img/nabi/` scans (those were removed). |
| روزمرہ دعائیں | `daily-duas.html` | 41 dua cards. Since v5.7 they are **typed text** (`.chc.duc` cards styled by `assets/duas.css`; word highlighter via `hl.js` on `.chm`, `.hdut`, `.hdent`). Only card 41's three figures remain as images (`img/duas/d41-f1..f3.jpg`). The old card images `img/duas/d-01..d-41.jpg` are no longer referenced (kept for the audit). |
| رَبَّنَا دعائیں | `rabbana-duas.html` | Images in `img/rabbana/`. |
| احادیث | `ahadith.html` | Hub. `hadith.html` is 60 ahadith as text. `chalis-hadith.html` is 40 ahadith as text plus English. |
| تجوید کورس | `tajweed.html` | 49 lessons, `img/tajweed/01.webp`–`49.webp`. A normal section: it shows on the website and in the app. Sub-page `tajweed-posters.html` (+ `assets/tjp.css`, v6.0/v6.1): 6 typed poster cards plus the full Tajweed book (`books/tajweed-made-easy.pdf`, covers in `img/tajweed-book/`), linked from the `tajweed.html` intro; also in the app. |
| اسلامی معلومات | `islamic-knowledge.html` | **Website only** (tile class `web-only`). |

Other important files:

- `para-01.html` … `para-30.html` — one para each. Mushaf scans are `pages/001.jpg` … `pages/549.jpg` (001 is the cover).
- `assets/qw/para-01.js` … `para-30.js` — word-box data for the para highlighter.
- `assets/wa.css` plus `assets/wa.js` (v5.7) — the header WhatsApp button is a `<details class="wa-pick">` that opens both numbers (0313 2309729 and 0300 7053112); `wa.js` only closes it on outside tap / Escape and keeps it on screen. The footer shows both numbers as two chips. Since v5.8 the home hero card in `index.html` has one navy/gold «رابطہ کریں / Contact us» button (`details.wa-pick.hero-dd`, closed by default). It opens a panel with both numbers, each with a WhatsApp chat link (wa.me) and a call link (tel:), and an «ہمارے لنکس / Our links» section (Facebook, YouTube @moqacademy-ep3vb, Instagram mujtabaonlinequranacademy, X @rashidtanoli414, moqacademy.pk, onlinequranstudy.com, moqacademy.official@gmail.com). These are only links published by the academy's own websites; do not add guessed handles. `wa.js` handles outside tap and Escape. Styles are at the end of `wa.css`; the label keys `wa_contact`, `wa_chat`, `wa_call`, `lk_title` and `lk_email` are in `assets/i18n.js`.
- `assets/qaidapen.js` plus `assets/qaidapen.css` — the pen highlighter on `qaida.html` (v5.5, extended in v5.6). It shows the same bar as the para pages, styled by `assets/parahl.css`.
  - Since v5.6 it works in every reading view: all takhtis (`#allpages`: the `[data-wi]` letters and words plus the Urdu headings and help text) and the duas / six kalimas / namaz & wudu tabs (`#phase2sec`: the Arabic `.p2w` words plus the Urdu or English text).
  - Plain text is split into `span.qkw` only while the pen is on, and restored exactly when it is turned off.
  - The games, tests, placement and certificate views are deliberately left alone.
  - It is off by default, and while it is off the Qaida's own tap, range, focus and «چھپا کر یاد کریں» features run unchanged.
- `assets/hl.js` — word highlighter on text pages (1–4 words). Its roots include `.nmtx` (Namaz pages). Text inside `[data-i18n]` or `.nohl` is not wrapped. `assets/parahl.js` plus `assets/parahl.css` — the same idea on para pages, including Bismillah and headers.
- `assets/i18n.js` and `assets/i18n-x.js` — Urdu, Arabic, and English. Only interface strings change; Quran text does not.
- `assets/pagego.js` and `assets/pagego.css` — page or lesson search (Quran pages, book mode, Tajweed lessons 1–49).
- `assets/totop.js` and `assets/totop.css` — back-to-top button.
- `assets/book.js` — page reader used by Bahishti Zewar (475 pages) and Taleem ul Islam (231 pages).
- `assets/tj.js` — Tajweed card viewer (zoom, next/previous, close).
- `assets/waqf.js`, `assets/waqf.css`, `assets/waqf/para-01.js`–`para-30.js` — waqf (stop-sign) colouring on para pages. A toggle, off by default. Each data file lists every printed stop sign as `[x, y, type, path]` in scan pixels; `path` traces only the sign's own black ink pixels.
- `assets/v4.js` and `assets/v4.css` — shared shell: theme, app detection, layout. `assets/style.css`, `assets/boot.js`, `assets/nav.js`, `assets/para.js`, `assets/data.js`, `assets/index.js`, and `assets/qnames.css` are the older shared pieces still loaded by the shell.
- `img/ik/bz/` — Bahishti Zewar pages `001.webp`–`475.webp` plus `thumb.webp`. `img/ik/ti/` — Taleem ul Islam `001.webp`–`231.webp` plus `thumb.webp`.
- `assets/logo.jpg` — academy logo.

## Hard rules

1. **Do not change Quranic or religious wording.** Arabic, Urdu translations, and lesson text must match the academy source exactly. If something looks wrong, flag it for the teacher. Do not silently “fix” it.
2. **Do not modify `qaida.html`.** The Mujtaba Qaida design stays as it is, including its lack of a `?v=` cache-buster on its own code. The approved changes are the pen highlighter (v5.5): two `<link>` tags before `</head>` (`assets/parahl.css`, `assets/qaidapen.css`) and one `<script src="assets/qaidapen.js">` before `</body>`, which carry `?v=` (now `?v=56`); and the second WhatsApp number (v5.7, approved by Waleed on 2026-11-29: "Live kar do, Qaida typo bhi 2309729 fix karo") in the footer, `footerHtml` and `repContact`, including the fix of the Urdu `repContact` typo `0313 2309797` → `0313 2309729`. Editing qaida's big inline script changes its sha256, so the matching `'sha256-…'` in qaida's CSP meta must be recomputed in the same commit. Any other qaida change needs the client's approval.
3. **Keep the Content-Security-Policy.** The policy on each page is `default-src 'self'`, with `script-src 'self'` and the two Google Fonts hosts already listed (`https://fonts.googleapis.com` for styles, `https://fonts.gstatic.com` for font files). Do not add inline scripts, other CDNs, analytics, or trackers. New behaviour goes in an external file under `assets/`.
4. **Every page keeps `translate="no"` and `class="notranslate"`** so the browser does not auto-translate the Quran.
5. **Bump `?v=NN` on each release** on every page and asset reference, except `qaida.html`. The current value is **61** on every page (v6.1, site-wide, `index.html` included). qaida's three pen references stay at `?v=56`. The next bump goes to **62**. A docs-only commit does not need a bump.
6. **Islamic Knowledge is website only.** That is `islamic-knowledge.html`, `ik-bahishti-zewar.html`, `ik-taleem-ul-islam.html`, and `img/ik/`. Elements with class `web-only` are hidden in the app. Any APK copy must still omit those pages and `img/ik/`. Keep `assets/book.js` in the APK: Tajweed uses it for the lesson-number bar, and that file has no book images. Tajweed is not website-only.
7. **Do not add source PDFs or download links** for the books, slides, or mushaf.
8. **Waqf colouring tints only the stop sign's own ink pixels** (teacher's rule). Never draw circles, boxes, or highlights on Quran words or letters, and never edit the page images. Do not change sign positions or types in `assets/waqf/` without the teacher's approval.
9. **Namaz typed text follows the academy images word for word.** Where the image differs from the hadith or Quran source, the image wins and the difference is listed for the teacher. Tajweed colour spans (`.tjh` green, `.tjr` red, `.tjq` blue, `.tjm` magenta) copy the slide colours; do not remove or recolour them.
10. **Check layout before pushing a visual change:** 360px, 390px, and desktop; Urdu RTL; no horizontal scroll; no console errors. Also glance at Arabic and English if the change touches `i18n-x.js`.
11. **The para pen box never puts a line on a letter.** The teacher's rule: no marker may touch the Quran words. The box in `assets/parahl.js` is fitted around the word's own ink, including zabar, zer, pesh, shadda and madd, with padding. Its thin 1.5px border is drawn through a mask made from the scan, so it disappears wherever it would cross a letter, a tashkeel mark, an ayah marker or a neighbour's ink. Keep it that way. After changing `fitBox()`, re-run the all-pages check: every word on all 549 pages, with no border pixel on letter ink.

## Workflow

- Commit style: `vX.Y: summary` for a site release, or `docs: …` when only documentation changes.
- Push straight to `main`.
- After Pages finishes (often about a minute, longer when many images change), live-check the URLs you touched. Confirm status 200 and the strings or assets the change was supposed to add.
- If the Pages deploy fails with HTTP 500, or the build never updates, push an empty commit: `git commit --allow-empty -m "Retrigger Pages build"` and push `main` again. GitHub Pages has returned that 500 from its own deploy API before; the site files were fine.

## Contact

Owner **Waleed Ahmed** (GitHub [waleedAiGeneralist](https://github.com/waleedAiGeneralist)) approves changes. Content questions go to the academy teacher through Waleed. Do not invent wording while you wait.

When you finish a change, add a short note under Handoff notes: date, version, what changed, and anything still open.

## Handoff notes

Open items:

- v2.0.1 is the published installable APK. v2.0 does not install on phones. Any future APK copy must still omit the Islamic Knowledge files (`islamic-knowledge.html`, `ik-*.html`, `img/ik/`). `assets/book.js` is kept in the APK because Tajweed uses it (it has no book images). v1.0 remains at its original release URL.
- Para word-box accuracy is about 93%. Report para pages that look off; do not silently rewrite `assets/qw/`.
- `daily-duas.html` became typed text in v5.7 (Namaz pages in v5.4). Open teacher questions are in the v5.4 and v5.7 audits (image-vs-source differences, slide typos kept verbatim; v5.7: card 19 wording uncertain, cards 17/19 roles, cards 25/38 English areas).

Version history on `main` (newest first):

- 2026-12-01, v6.1: (1) Home hero «رابطہ کریں» dropdown: new link «Facebook · LearnQuran787» (https://www.facebook.com/LearnQuran787, page title "Mujtaba Online Quranic Institute | Abbottabad") under the existing social links. (2) `tajweed-posters.html` card 6 «Leen Letters — Soft and Quick» from Waleed's poster `feedback/tajweed-posters/p6-leen.png`, typed; counters now 1/6 … 6/6. Wording corrected (checked online): leen = وْ / يْ with sukoon after a fatha (خَوْف, بَيْت); the sound is a soft glide "aw"/"ay" (not "w as in well / y as in yes", which is a waw/ya with a vowel and is not leen); "always read softly and quickly" → read softly without stretching when reading on, and 2, 4 or 6 counts (madd al-leen) only when stopping on the word; madd letters point to card 2. (3) Full Tajweed book on the same page (section `#book`): "Your Tajweed Made Easy — A step by step guide to basic Tajweed rules" (moqacademy.pk, © 2016, 32 pages). The 71.2 MB original was rewritten with Ghostscript `/printer` (images ~300 dpi, text/Arabic stays vector, duplicate images merged) + qpdf linearize → `books/tajweed-made-easy.pdf`, 3.98 MB; all 32 pages compared with the original (max mean pixel difference 1.9/255). Cover and 4 page previews in `img/tajweed-book/*.webp`. Buttons: open (plain link, browser's own PDF viewer, no viewer script) and download (`download` attribute); a second button on `tajweed.html` links to `tajweed-posters.html#book`. i18n keys `x_tjb*` in `assets/i18n-x.js`. Cache `?v=61` site-wide; `qaida.html` untouched at `?v=56`.
- 2026-11-30, v6.0: One combined release. (1) The v5.9 pen-box fix below, unchanged. (2) Waqf-sign tooltip (Waleed: «اس کو تھوڑا موٹا اور ہائیلاٹ کر دیں»): the browser's plain SVG `<title>` tooltip (and the bottom toast on tap) is replaced by a custom label `#wqtip` in `assets/waqf.js` / `assets/waqf.css`: light-gold background `#fff4c2`, 3px dark-amber border `#b45309`, bold 17px Naskh/Gulzar text (16px on phones, English 15px), small arrow. It opens on mouse hover or on tap (stays 4s; closes on scroll, outside tap or Esc), is `role=status`/`aria-live`, and each sign also has an `aria-label`. Placement tries above/below (slid sideways), left/right, the page margins on wide screens, then docking under the header or above the pen bar, and picks the spot covering the least Quran text (word boxes from `assets/qw/` plus surah-title/Bismillah rows); it never covers the sign itself. Measured over all 817 waqf signs: at 390px it covers 0 words for 724 signs (total overlap 272k px² vs 2.70M px² for the old toast); at 1280px 0 words for 631 signs (828k px² vs 2.53M px² for a simulated native tooltip). The waqf meaning texts are unchanged. Legend buttons still use the toast. (3) New page `tajweed-posters.html` + `assets/tjp.css`: Waleed's 5 Tajweed posters (`feedback/tajweed-posters/`) as typed cards (Full Mouth / Isti'la, Madd & Leen, Qalqalah, Whistling / Safeer, Yarmaloon / Idghaam), linked from the intro of `tajweed.html` (i18n keys `x_tjp*` in `assets/i18n-x.js`). Wording checked online; fixes vs the posters: "Yarmalooon"→"Yarmaloon"; Soft Letters split into madd (ا after fatha, وْ after damma, يْ after kasra) and leen (وْ/يْ sakin after fatha); full-mouth letters = "read heavy, back of tongue rises" (not "from the throat"); Qalqalah = 5 letters when sakin or stopped on, "Qutbu Jad"; Saad = heavy ṣ; Idghaam line: with ghunnah ي ن م و, without ل ر. It belongs in the APK (Tajweed is part of the course). Cache `?v=60` site-wide; `qaida.html` untouched at `?v=56`.
- 2026-11-30, v5.9 (never released on its own; shipped inside v6.0): Para pen highlighter boxes (Waleed: «اس دائرہ کو تھورا بڑا کرے ورڈ پر نہ آئے», «دائرہ کی لائن کو پتلی کر دے», «pure Quran ma isko deekho»). Before, each box was the word's line band shrunk 3px, with a 3.5px border centred on its edge, so the border ran over shadda, fatha and kasra marks and the letters. Now `fitBox()` in `assets/parahl.js` reads the scan around the word (same-origin canvas), keeps the word's own ink (letters plus tashkeel), pads it about 7px and moves each edge to a spot with no letter within 3px. An edge may sit on a ruled line or the frame. The border is a separate thin copy (1.5px, `vector-effect:non-scaling-stroke`) masked by the scan's own ink (an SVG filter on the page image), so it never paints over a letter. The see-through yellow/pink fill is unchanged. Two marked words on one line meet half-way and don't overlap. If the scan can't be read (e.g. file:// in an app), it falls back to plain padding and the border mask still applies. All-pages check: 78,076 word boxes on 549 pages (all 30 paras); 0 with the border on letters or tashkeel. The checker flags 122 boxes, all looked at: in 48 an edge rests on the page frame, and in 74 a single stray scan pixel sits under the line. `assets/qw/` and the page images are unchanged. `qaida.html` untouched (qaidapen.css already uses a borderless background mark).
- 2026-11-30, v5.8: Home hero card (`index.html`) has a «رابطہ کریں / Contact us» dropdown button under the subtitle. It lists both numbers (+92 313 2309729, +92 300 7053112), each with WhatsApp chat (wa.me) and call (tel:) links, plus an «ہمارے لنکس / Our links» section (Facebook, YouTube, Instagram, X, both websites, email), with ur/ar/en labels (`wa_contact`, `wa_chat`, `wa_call`, `lk_title`, `lk_email` in `assets/i18n.js`). It reuses the header picker's `wa.js`, so no new JS is needed; the subtitle line-height is a little taller so its second line has room. `index.html` references `?v=58`; other pages stay at `?v=57`. `qaida.html` untouched.
- 2026-11-29, v5.7: `daily-duas.html` is typed text (41 cards: Urdu title, Indo-Pak Arabic, Urdu and English word for word from the cards, checked against sunnah.com / quran.com / Urdu sources; image followed where they differ) with the word highlighter and bar (`hl.js`) and `assets/duas.css`; card 41 keeps its three figures. Second WhatsApp number 0300 7053112 added next to 0313 2309729 on every page (header picker `assets/wa.css` + `assets/wa.js`, footer chips) and in `qaida.html` (footer, `footerHtml`, `repContact`, CSP hash); the Urdu `repContact` typo `0313 2309797` is fixed to `0313 2309729`. Approved by Waleed ("Live kar do, Qaida typo bhi 2309729 fix karo"). Cache `?v=57` site-wide except qaida.
- 2026-11-29, v5.6: The Qaida pen highlighter now works in every reading view: all takhtis, including the Urdu headings and help text, and the duas, six kalimas and namaz & wudu tabs, with Arabic and Urdu/English words. Games, tests, placement and certificate views are left alone. The on/off message wraps on phones. Only `assets/qaidapen.js` and `assets/qaidapen.css` changed, plus the three qaida references bumped to `?v=56`. No Qaida content or design changed.
- 2026-11-29, v5.5: Pen highlighter on `qaida.html`. It is the same bar as the para pages (🖍️ on/off, 1–4 words, next/previous, clear), off by default. New files are `assets/qaidapen.js` and `assets/qaidapen.css`, and it reuses `assets/parahl.css`. The only change to `qaida.html` is three tags; no Qaida content or design changed. Other pages are untouched and stay at `?v=54`; the new references use `?v=55`.
- 2026-11-29, v5.4: The Namaz & Wudu section (`nm-*.html`, 10 pages) is typed text instead of images, so the word highlighter works there. Arabic uses Indo-Pak tashkeel and the tajweed colour spans; Urdu and English are word for word from the academy images. Each recitation was checked against quran.com and sunnah.com or reputable Urdu sites, and the image was followed where they differ. Posture and wudu drawings kept in `img/namaz/fig/`. Also: `hl.js` roots and `[data-i18n]` skip, a v5.4 block in `v4.css`, `x_tj_*` keys in `i18n-x.js`. Cache `?v=54`. `qaida.html` untouched.
- 2026-11-28, APK v2.0.1: install fix. v2.0 did not install on phones (manifest/`resources.arsc` were packed after the assets, past ~160 MiB). Same content and key as v2.0; those files are now at the start of the APK. versionCode 2, versionName 2.0.1. Download: https://github.com/waleedAiGeneralist/Quran-kareem/releases/download/v2.0.1/QuranKareem-v2.0.1.apk
- 2026-11-28, APK v2.0: original page quality (mushaf JPEGs unchanged), Islamic Knowledge excluded, `book.js` kept for Tajweed. versionCode 2, signed with the same key as v1. Download: https://github.com/waleedAiGeneralist/Quran-kareem/releases/download/v2.0/QuranKareem-v2.apk
- 2026-11-27, v5.3: Waqf stop-sign colouring on para pages (`assets/waqf.js`, `assets/waqf.css`, `assets/waqf/para-01.js`–`30.js`, `x_wq_*` keys in `i18n-x.js`). Toggle, off by default. It tints only the sign's own ink pixels and never draws on Quran words (teacher's rule). Cache `?v=53`. `qaida.html` and page images untouched.
- 2026-11-26, v5.2 (`4ff53e5`): Tajweed Course section, 49 lesson cards, `assets/tj.js`, cache `?v=52`. `qaida.html` untouched.
- 2026-11-26, v5.1 (`a94b35f`): Islamic Knowledge (Bahishti Zewar 475 pages, Taleem ul Islam 231 pages). Website only. `?v=51`.
- 2026-11-26, v5.0 (`961e79d`): Highlighter buttons for 1/2/3/4 words. Cache `?v=50`.
- 2026-11-26, v4.9 (`2d3798b`): Para-page word highlighter, including Bismillah and headers. `?v=49`.
- 2026-11-25, v4.8 (`a88d6d2`): Namaz, Eidain ka tareeqa (`nm-eid.html` and the Eid chart).
- 2026-11-25, v4.7 (`4d65782`): 60 Ahadith as text, back-to-top button. Removed unused `img/hadith/`.
- 2026-11-25, v4.6 (`43e7d12`): Home tile order Quran, Qaida, Kalimas, Namaz, Asma, Nabi, Duas, Rabbana, Hadith.
- 2026-11-25, v4.5 (`4ad765f`): Quran page-number search.
- 2026-11-25, v4.4 (`674f6d5`): Namaz-e-Janaza slides, Chalis Ahadith as text plus English.
- 2026-11-25, v4.3 (`0c0c898`): Word highlighter, i18n key fixes, RTL dropdown fix. Removed unused `img/nabi/`.
- 2026-11-25, v4.2 (`f2e5586`): Asma al-Nabi as text, Namaz and Hadith subsections, Arabic font, para 8 name.
- 2026-11-25, v4.1 (`3f02d45`): Block browser auto-translate, Quran Kareem tile label.
- 2026-11-25, v4 (`be75d12`): Home screen, Islamic sections, CSP.
- 2026-11-24, v3 (`7ef300b`): Spacing, fonts, Urdu/Arabic/English switch, dark/light theme.
- 2026-11-24, v2 (`a2f00db`): Hide/show header, page zoom, compact header, academy links, Google Fonts.
- 2026-11-24: Initial site on `main` (shell, then `pages/001.jpg`–`549.jpg`). APK v1.0 published as a GitHub Release asset, not as a git file.
