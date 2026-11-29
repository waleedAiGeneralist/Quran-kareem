/* v5.5 / v5.6: قاعدہ کا قلم ہائی لائٹر — پارہ صفحات والی وہی پٹی (🖍️ آن / بند، ۱–۴ الفاظ، اگلا / پچھلا، صاف)۔
   v5.6: اب ہر حصے میں — تمام تختیاں، اور «دعائیں، کلمے و نماز» کے تینوں ٹیب (دعائیں، چھ کلمے، نماز و وضو)؛
   عربی کے الفاظ اور اردو / انگریزی متن کے الفاظ دونوں۔ کھیل، ٹیسٹ، درجہ اور سرٹیفکیٹ والے حصوں میں قلم کچھ نہیں کرتا
   (وہاں ٹیپ کھیل / جواب کا حصہ ہے)۔ قاعدہ کا ڈیزائن اور مواد نہیں بدلتا: قلم بند ہو تو صفحہ بالکل پہلے جیسا رہتا ہے۔
   v5.6: Qaida pen highlighter in every reading view: all takhtis (#allpages) and the three tabs of the
   duas / kalimas / namaz & wudu section (#phase2sec). Ready-made word units are used as they are
   (takhti [data-wi], Arabic .p2w); other readable text is split into word spans (span.qkw) only while the pen is on,
   and put back exactly as it was when the pen is turned off. Games, tests, placement and certificate views are left alone.
   Styling reuses assets/parahl.css (the bar) plus assets/qaidapen.css. */
(function () {
  "use strict";
  var ROOTS = ["#allpages", "#phase2sec"];
  var UNIT = "[data-wi], .p2w, .qkw";
  var SKIP = "button, summary, select, option, input, textarea, label, a, svg, script, style, .p2tabs, .p2tools, [contenteditable], .qkpenbar";
  var LETTER = /[\u0621-\u064A\u066E-\u06D3\u06D5\u06FA-\u06FC\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFFA-Za-z]/;
  var T = {
    ur: { pen: "ہائی لائٹر آن / بند", h1: "ایک لفظ ہائی لائٹ", h2: "دو الفاظ ہائی لائٹ", h3: "تین الفاظ ہائی لائٹ", h4: "چار الفاظ ہائی لائٹ",
          prev: "پچھلا", next: "اگلا", clr: "ہائی لائٹ صاف کریں", grp: "ہائی لائٹر",
          on: "ہائی لائٹر آن — کسی لفظ پر ٹیپ کریں؛ ۱ سے ۴ تک کے بٹن سے ایک سے چار الفاظ چنیں اور اگلا / پچھلا سے لفظ بہ لفظ آگے پیچھے جائیں۔",
          off: "ہائی لائٹر بند — اب لفظ پر کلک کرنے سے قاعدہ کا اپنا فوکس چلے گا۔" },
    ar: { pen: "تشغيل / إيقاف أداة التظليل", h1: "تظليل كلمة واحدة", h2: "تظليل كلمتين", h3: "تظليل ثلاث كلمات", h4: "تظليل أربع كلمات",
          prev: "السابق", next: "التالي", clr: "مسح التظليل", grp: "أداة التظليل",
          on: "أداة التظليل مفعّلة — اضغط على أي كلمة؛ اختر من ١ إلى ٤ لتظليل كلمة واحدة حتى أربع كلمات، وتنقّل كلمةً كلمةً بالتالي / السابق.",
          off: "أُوقفت أداة التظليل — النقر على الكلمة يعيد تركيز القاعدة المعتاد." },
    en: { pen: "Highlighter on / off", h1: "Highlight 1 word", h2: "Highlight 2 words", h3: "Highlight 3 words", h4: "Highlight 4 words",
          prev: "Previous", next: "Next", clr: "Clear highlight", grp: "Highlighter",
          on: "Highlighter on — tap any word; choose 1–4 for one to four words, and step word by word with Next / Previous.",
          off: "Highlighter off — tapping a word uses the Qaida's own focus again." }
  };
  function L() { var l = document.documentElement.getAttribute("lang"); return T[l] || T.ur; }
  function roots() { var r = []; ROOTS.forEach(function (s) { var e = document.querySelector(s); if (e) r.push(e); }); return r; }
  if (!roots().length) return;

  var on = false, mode = 1, startEl = null, startIdx = -1;
  try { mode = Math.min(4, Math.max(1, parseInt(localStorage.getItem("qk-hl-mode"), 10) || 1)); } catch (e) {}

  /* ---- word spans for plain text (only while the pen is on) ---- */
  var busy = false;
  function wrapText(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (t) {
      var p = t.parentNode;
      if (!p || !t.data.trim() || !LETTER.test(t.data)) return NodeFilter.FILTER_REJECT;
      if (p.closest(SKIP) || p.closest("[data-wi], .p2w, .qkw")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT; } }), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (t) {
      var parts = t.data.split(/(\s+)/), frag = document.createDocumentFragment();
      parts.forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p) || !LETTER.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
        var s = document.createElement("span"); s.className = "qkw"; s.textContent = p; frag.appendChild(s);
      });
      t.parentNode.replaceChild(frag, t);
    });
  }
  function unwrapText() {
    var parents = [];
    Array.prototype.forEach.call(document.querySelectorAll("span.qkw"), function (s) {
      var p = s.parentNode; if (!p) return;
      p.replaceChild(document.createTextNode(s.textContent), s);
      if (parents.indexOf(p) < 0) parents.push(p);
    });
    parents.forEach(function (p) { p.normalize(); });
  }
  function wrapAll() { busy = true; roots().forEach(wrapText); busy = false; }

  /* ---- units in reading order, only in the view that is showing ---- */
  function visible(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
  function units() {
    var out = [];
    roots().forEach(function (r) {
      if (!visible(r)) return;
      Array.prototype.forEach.call(r.querySelectorAll(UNIT), function (u) {
        if (u.parentNode && u.parentNode.closest && u.parentNode.closest(UNIT)) return;   // no unit inside a unit
        if (u.closest(SKIP)) return;
        if (visible(u)) out.push(u);
      });
    });
    return out;
  }
  function clearPaint() {
    Array.prototype.forEach.call(document.querySelectorAll(".qkpen1, .qkpen2"), function (el) { el.classList.remove("qkpen1", "qkpen2"); });
  }
  function reveal(el) {
    if (!el) return;
    var r = el.getBoundingClientRect();
    if (r.top < 16 || r.bottom > window.innerHeight - 96) el.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function currentIndex(all) {
    if (startEl) { var i = all.indexOf(startEl); if (i >= 0) return i; }
    if (startIdx >= 0 && startIdx < all.length) return startIdx;   // after the Qaida re-rendered the view
    return -1;
  }
  function paint(scroll) {
    busy = true;
    clearPaint();
    var all = startEl || startIdx >= 0 ? units() : [], i = currentIndex(all);
    if (i < 0) { startEl = null; startIdx = -1; }
    else {
      startEl = all[i]; startIdx = i;
      for (var k = 0; k < mode && i + k < all.length; k++) all[i + k].classList.add(k ? "qkpen2" : "qkpen1");
    }
    bar.classList.toggle("active", !!startEl);
    busy = false;
    if (scroll && startEl) reveal(startEl);
  }
  function clearMark() { startEl = null; startIdx = -1; paint(false); }
  function toast(msg) {
    var t = document.getElementById("toast"); if (!t) return;
    t.textContent = msg; t.classList.add("show", "qkpentoast");   // qkpentoast: let this longer message wrap on phones
    clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove("show"); setTimeout(function () { t.classList.remove("qkpentoast"); }, 400); }, 2600);
  }
  function setOn(v, quiet) {
    on = v; document.body.classList.toggle("qkpen-on", on);
    pen.setAttribute("aria-pressed", on ? "true" : "false");
    if (on) wrapAll();
    else { clearMark(); busy = true; unwrapText(); busy = false; }
    if (!quiet) toast(on ? L().on : L().off);
  }
  function firstVisible(all) {
    for (var i = 0; i < all.length; i++) {
      var r = all[i].getBoundingClientRect();
      if (r.bottom > 70 && r.top < window.innerHeight) return i;
    }
    return 0;
  }
  function go(d) {
    if (!on) setOn(true, true);
    var all = units(); if (!all.length) return;
    var i = currentIndex(all);
    i = i < 0 ? firstVisible(all) : Math.max(0, Math.min(all.length - 1, i + d));   // word by word, also in 2 / 3 / 4-word mode (as on para pages)
    startEl = all[i]; startIdx = i; paint(true);
  }
  function setMode(m) {
    mode = m; try { localStorage.setItem("qk-hl-mode", String(m)); } catch (e) {}
    [b1, b2, b3, b4].forEach(function (b, n) { b.setAttribute("aria-pressed", m === n + 1 ? "true" : "false"); });
    paint(false);
  }
  function unitOf(e) {
    var t = e.target; if (!t || !t.closest) return null;
    var u = t.closest(UNIT); if (!u || u.closest(SKIP)) return null;
    while (u.parentNode && u.parentNode.closest && u.parentNode.closest(UNIT)) u = u.parentNode.closest(UNIT);   // outermost unit
    var rs = roots(); for (var i = 0; i < rs.length; i++) if (rs[i].contains(u)) return u;
    return null;
  }
  // capture phase, only while the pen is on: the Qaida's own tap / range / reveal code is untouched otherwise
  ["pointerdown", "pointerover", "pointerup", "mousedown"].forEach(function (type) {
    document.addEventListener(type, function (e) { if (on && unitOf(e)) e.stopPropagation(); }, true);
  });
  document.addEventListener("click", function (e) {
    if (!on) return;
    var u = unitOf(e); if (!u) return;
    e.stopPropagation(); e.preventDefault();
    if (u === startEl) { clearMark(); return; }
    var all = units(), i = all.indexOf(u); if (i < 0) return;
    startEl = u; startIdx = i; paint(false);
  }, true);
  // the Qaida re-renders views (language, letter size, marks, tab change): wrap new text and put the mark back
  if (window.MutationObserver) {
    var queued = false;
    var mo = new MutationObserver(function () {
      if (busy || !on || queued) return;
      queued = true;
      setTimeout(function () {
        queued = false; if (!on) return;
        wrapAll();
        if ((startEl && !startEl.isConnected) || (startEl && !startEl.classList.contains("qkpen1"))) { startEl = null; paint(false); }
      }, 60);
    });
    roots().forEach(function (r) { mo.observe(r, { childList: true, subtree: true }); });
  }

  var bar = document.createElement("div");
  bar.className = "hlbar qwbar qkpenbar notranslate"; bar.setAttribute("translate", "no"); bar.setAttribute("role", "toolbar");
  function btn(cls, html, key, fn) {
    var b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = html;
    b.setAttribute("data-qkpen", key); b.addEventListener("click", fn); bar.appendChild(b); return b;
  }
  var pen = btn("hlpen", '<span aria-hidden="true">🖍️</span>', "pen", function () { setOn(!on); });
  var b1 = btn("hlm", "1", "h1", function () { if (!on) setOn(true, true); setMode(1); });
  var b2 = btn("hlm", "2", "h2", function () { if (!on) setOn(true, true); setMode(2); });
  var b3 = btn("hlm", "3", "h3", function () { if (!on) setOn(true, true); setMode(3); });
  var b4 = btn("hlm", "4", "h4", function () { if (!on) setOn(true, true); setMode(4); });
  btn("hlnav prev", "<span>›</span>", "prev", function () { go(-1); });
  btn("hlnav next", "<span>‹</span>", "next", function () { go(1); });
  btn("hlclr", "✕", "clr", function () { clearMark(); });
  function labels() {
    var t = L(); bar.setAttribute("aria-label", t.grp);
    Array.prototype.forEach.call(bar.querySelectorAll("button"), function (b) { var s = t[b.getAttribute("data-qkpen")]; b.title = s; b.setAttribute("aria-label", s); });
  }
  labels();
  if (window.MutationObserver) new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  document.body.appendChild(bar); document.body.classList.add("has-hlbar");
  setMode(mode); setOn(false, true);

  document.addEventListener("keydown", function (e) {
    if (!on || !startEl || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    var rtl = document.documentElement.dir !== "ltr", k = e.key, d = 0;
    if (k === "ArrowLeft") d = rtl ? 1 : -1; else if (k === "ArrowRight") d = rtl ? -1 : 1;
    else if (k === " " || k === "ArrowDown") d = 1; else if (k === "Backspace" || k === "ArrowUp") d = -1;
    if (d) { e.preventDefault(); e.stopPropagation(); go(d); }
    else if (k === "Escape") { e.stopPropagation(); clearMark(); }
  }, true);
  window.QK_PEN = { count: function () { return units().length; }, state: function () { return { on: on, mode: mode, start: startIdx, text: startEl ? startEl.textContent : null }; },
                    select: function (i) { if (!on) setOn(true, true); startIdx = i; startEl = null; paint(true); }, go: go };
})();
