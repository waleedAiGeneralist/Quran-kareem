/* v5.5: قاعدہ کا قلم ہائی لائٹر — پارہ صفحات والی وہی پٹی (🖍️ آن / بند، ۱–۴ الفاظ، اگلا / پچھلا، صاف)۔
   قاعدہ کا ڈیزائن اور مواد نہیں بدلتا: صرف ٹیپ کیے گئے لفظ / حرف پر ایک کلاس لگتی ہے۔
   قلم بند ہو تو قاعدہ کے اپنے فیچر (لفظ پر کلک، رینج، فوکس) بالکل ویسے ہی چلتے ہیں۔
   v5.5: Qaida pen highlighter — the same toolbar and behaviour as the para pages (assets/parahl.js),
   for the qaida's typed letters and words (#allpages [data-wi]). Styling reuses assets/parahl.css. */
(function () {
  "use strict";
  var host = document.getElementById("allpages");
  if (!host) return;
  var ITEM = "[data-wi]";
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

  var on = false, mode = 1, start = -1;
  try { mode = Math.min(4, Math.max(1, parseInt(localStorage.getItem("qk-hl-mode"), 10) || 1)); } catch (e) {}

  function items() { return host.querySelectorAll(ITEM); }
  function clearPaint() {
    Array.prototype.forEach.call(host.querySelectorAll(".qkpen1, .qkpen2"), function (el) { el.classList.remove("qkpen1", "qkpen2"); });
  }
  function reveal(el) {
    if (!el) return;
    var r = el.getBoundingClientRect();
    if (r.top < 16 || r.bottom > window.innerHeight - 96) el.scrollIntoView({ block: "center", behavior: "smooth" });   // also inside the Qaida's full-screen view
  }
  var painting = false;
  function paint(scroll) {
    painting = true;
    clearPaint();
    bar.classList.toggle("active", start >= 0);
    var all = items(), first = null;
    if (start >= all.length) start = all.length - 1;
    if (start >= 0) {
      for (var k = 0; k < mode && start + k < all.length; k++) {
        all[start + k].classList.add(k ? "qkpen2" : "qkpen1");
        if (!k) first = all[start];
      }
    }
    painting = false;
    if (scroll) reveal(first);
  }
  function toast(msg) {
    var t = document.getElementById("toast"); if (!t) return;
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function setOn(v, quiet) {
    on = v; document.body.classList.toggle("qkpen-on", on);
    pen.setAttribute("aria-pressed", on ? "true" : "false");
    if (!on) { start = -1; paint(false); }
    if (!quiet) toast(on ? L().on : L().off);
  }
  function firstVisible() {
    var all = items();
    for (var i = 0; i < all.length; i++) {
      var r = all[i].getBoundingClientRect();
      if (r.height && r.bottom > 70 && r.top < window.innerHeight) return i;
    }
    return 0;
  }
  function go(d) {
    if (!on) setOn(true, true);
    var n = items().length; if (!n) return;
    if (start < 0) start = firstVisible();
    else start = Math.max(0, Math.min(n - 1, start + d));   // word by word, also in 2 / 3 / 4-word mode (as on para pages)
    paint(true);
  }
  function setMode(m) {
    mode = m; try { localStorage.setItem("qk-hl-mode", String(m)); } catch (e) {}
    [b1, b2, b3, b4].forEach(function (b, n) { b.setAttribute("aria-pressed", m === n + 1 ? "true" : "false"); });
    paint(false);
  }
  function itemOf(e) {
    var el = e.target && e.target.closest ? e.target.closest(ITEM) : null;
    return el && host.contains(el) ? el : null;
  }
  // capture phase: only while the pen is on, so the Qaida's own tap / range / focus code is untouched otherwise
  ["pointerdown", "pointerover", "pointerup", "mousedown"].forEach(function (type) {
    document.addEventListener(type, function (e) { if (on && itemOf(e)) e.stopPropagation(); }, true);
  });
  document.addEventListener("click", function (e) {
    if (!on) return;
    var el = itemOf(e); if (!el) return;
    e.stopPropagation(); e.preventDefault();
    var i = Array.prototype.indexOf.call(items(), el); if (i < 0) return;
    start = (i === start) ? -1 : i; paint(false);
  }, true);
  // the Qaida re-renders its pages (language, letter size, marks): put the highlight back afterwards
  if (window.MutationObserver) {
    var queued = false;
    new MutationObserver(function () {
      if (painting || start < 0 || queued) return;
      queued = true;
      (window.requestAnimationFrame || setTimeout)(function () { queued = false; if (start >= 0 && !host.querySelector(".qkpen1")) paint(false); });
    }).observe(host, { childList: true, subtree: true });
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
  btn("hlclr", "✕", "clr", function () { start = -1; paint(false); });
  function labels() {
    var t = L(); bar.setAttribute("aria-label", t.grp);
    Array.prototype.forEach.call(bar.querySelectorAll("button"), function (b) { var s = t[b.getAttribute("data-qkpen")]; b.title = s; b.setAttribute("aria-label", s); });
  }
  labels();
  if (window.MutationObserver) new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  document.body.appendChild(bar); document.body.classList.add("has-hlbar");
  setMode(mode); setOn(false, true);

  document.addEventListener("keydown", function (e) {
    if (!on || start < 0 || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    var rtl = document.documentElement.dir !== "ltr", k = e.key, d = 0;
    if (k === "ArrowLeft") d = rtl ? 1 : -1; else if (k === "ArrowRight") d = rtl ? -1 : 1;
    else if (k === " " || k === "ArrowDown") d = 1; else if (k === "Backspace" || k === "ArrowUp") d = -1;
    if (d) { e.preventDefault(); e.stopPropagation(); go(d); }
    else if (k === "Escape") { e.stopPropagation(); start = -1; paint(false); }
  }, true);
  window.QK_PEN = { count: function () { return items().length; }, state: function () { return { on: on, mode: mode, start: start }; },
                    select: function (i) { if (!on) setOn(true, true); start = i; paint(true); }, go: go };
})();
