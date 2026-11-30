/* v53: وقف کے نشانات — صرف نشان کے اپنے سیاہ پکسلز رنگین ہوتے ہیں (کوئی دائرہ نہیں، کسی حرف پر کچھ نہیں بنتا)۔ بٹن سے آن / بند (پہلے سے بند)۔
   ڈیٹا assets/waqf/para-NN.js: [x, y, قسم, path] اسکین کے پکسلز میں؛ path = نشان کی سیاہی کا خاکہ۔ تصویر یا الفاظ میں کوئی تبدیلی نہیں۔ */
(function () {
  "use strict";
  var Q = window.QK, D = window.QKWQ;
  if (!Q || !D || !Q.pages) return;
  var NS = "http://www.w3.org/2000/svg";
  /* teacher's chart colours: red م (must stop) · orange ط / قف / ∴ / سکتہ / وقفہ (stop or pause) · yellow ج (either) ·
     light green صلے / ز / ص / ق (better to continue) · strong green لا (do NOT stop — keep reading) */
  var COL = { m:"#d50000", t:"#f57c00", ql:"#f57c00", qf:"#f57c00", mu:"#f57c00", sk:"#f57c00", wq:"#f57c00",
    j:"#e6b800", sl:"#7cb342", z:"#7cb342", s:"#7cb342", q:"#7cb342", la:"#00a83a", rh:"#ad1457", sj:"#ad1457" };
  var FALLBACK = { btn:"وقف", title:"وقف کے نشانات", on:"وقف کے نشانات آن", off:"وقف کے نشانات بند" };
  function T(k) {
    var X = window.QK_I18N_EXTRA || {}, l = document.documentElement.lang, d = X[l] || X.ur || {};
    return d["x_wq_" + k] || (X.ur || {})["x_wq_" + k] || FALLBACK[k] || k;
  }
  var on = false;
  try { on = localStorage.getItem("qk-waqf") === "1"; } catch (e) {}
  function toast(s) {
    var t = document.getElementById("toast"); if (!t) return;
    t.textContent = s; t.classList.add("show"); clearTimeout(toast.h);
    toast.h = setTimeout(function () { t.classList.remove("show"); }, 3600);
  }
  function mk(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function meaning(types) { return types.map(T).join("  •  "); }
  function mark(g, w) {
    var types = w[2].split("+"), c = COL[types[0]] || "#555";
    var grp = mk("g", { class: "wq wq-" + types[0] }, g);
    /* the sign's own ink only — same shape as the printed sign, so it can never cover a letter */
    mk("path", { d: w[3], fill: c, "fill-rule": "evenodd" }, grp);
    /* invisible tap area (nothing is drawn) */
    var hit = mk("circle", { cx: w[0], cy: w[1], r: 22, fill: "transparent", class: "wqhit" }, grp);
    hit.setAttribute("aria-label", meaning(types));
    /* v6.0: our own bold, highlighted label instead of the browser's small grey tooltip; it sits above the sign's line, not on the word */
    hit.addEventListener("pointerenter", function (ev) { if (ev.pointerType === "mouse") tipShow(hit, meaning(types), false); });
    hit.addEventListener("pointerleave", function (ev) { if (ev.pointerType === "mouse" && !tip.sticky) tipHide(); });
    hit.addEventListener("click", function (ev) { ev.stopPropagation(); ev.preventDefault(); tipShow(hit, meaning(types), true); });
  }
  var tip = document.createElement("div");
  tip.id = "wqtip"; tip.className = "wqtip notranslate"; tip.setAttribute("translate", "no"); tip.setAttribute("role", "status"); tip.setAttribute("aria-live", "polite"); tip.hidden = true;
  document.body.appendChild(tip);
  function tipHide() { tip.hidden = true; tip.sticky = false; clearTimeout(tip.h); }
  function tipShow(hit, text, sticky) {
    tip.textContent = text; tip.hidden = false; tip.sticky = sticky; tip.className = "wqtip notranslate";
    var r = hit.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight, gap = 11, vw = window.innerWidth, vh = window.innerHeight;
    var hdr = document.getElementById("hdr"), minTop = (hdr && !document.documentElement.classList.contains("hdr-off") ? hdr.getBoundingClientRect().bottom : 0) + 4;
    var cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
    /* the page's word boxes (screen pixels), so the label can go where it hides the fewest Quran words */
    var words = [], pgEl = hit.closest ? hit.closest(".pg") : null;
    if (pgEl && window.QKW) {
      var pi = +pgEl.id.slice(2), pg = Q.pages[pi], pr = pgEl.getBoundingClientRect(), sx = pr.width / pg.W, sy = pr.height / pg.H;
      (window.QKW[String(+pg.img)] || []).forEach(function (b) { words.push([pr.left + b[0] * sx, pr.top + b[2] * sy, pr.left + b[1] * sx, pr.top + b[3] * sy]); });
      var L = window.QKW[String(+pg.img)] || [], fx0 = 1e9, fx1 = -1e9;
      L.forEach(function (b) { fx0 = Math.min(fx0, b[0]); fx1 = Math.max(fx1, b[1]); });
      if (fx1 > fx0) (pg.rows || []).forEach(function (row) {               // surah titles and Bismillah rows count as words too
        if (row.header) words.push([pr.left + fx0 * sx, pr.top + row.y0 * sy, pr.left + fx1 * sx, pr.top + row.y1 * sy]);
      });
    }
    function cover(x, y) { var c = 0; words.forEach(function (b) { var w = Math.min(x + tw, b[2]) - Math.max(x, b[0]), h = Math.min(y + th, b[3]) - Math.max(y, b[1]); if (w > 0 && h > 0) c += w * h; }); return c; }
    function clampX(x) { return Math.max(8, Math.min(vw - tw - 8, x)); }
    var C = [], k, sh = [0, -0.35, 0.35, -0.7, 0.7];                      // [left, top, side, extra]; never on the sign itself
    for (k = 0; k < sh.length; k++) {                                     // above / below, slid sideways to find a gap between words
      C.push([clampX(cx - tw / 2 + sh[k] * tw), r.top - th - gap, "above", k * 30]);
      C.push([clampX(cx - tw / 2 + sh[k] * tw), r.bottom + gap, "below", k * 30 + 15]);
    }
    for (k = 0; k < 3; k++) {                                             // beside the sign, a little higher or lower
      var dy = [0, -0.6, 0.6][k] * th;
      C.push([r.left - tw - gap, cy - th / 2 + dy, "left", 60 + k * 30]); C.push([r.right + gap, cy - th / 2 + dy, "right", 60 + k * 30]);
    }
    if (pgEl) {                                                           // wide screens: in the margin next to the page, level with the sign
      var pr2 = pgEl.getBoundingClientRect();
      C.push([pr2.left - tw - gap, cy - th / 2, "left", 200]); C.push([pr2.right + gap, cy - th / 2, "right", 200]);
    }
    var bar = document.querySelector(".hlbar"), barTop = bar ? bar.getBoundingClientRect().top : vh;
    C.push([(vw - tw) / 2, Math.min(vh, barTop) - th - 12, "dock", 300]);  // phones: docked above the pen bar (where the old message was) …
    C.push([(vw - tw) / 2, minTop + 8, "dock", 320]);                     // … or just under the header, if that hides fewer words
    var best = null;
    C.forEach(function (c) {
      if (c[0] < 4 || c[0] + tw > vw - 4 || c[1] < minTop || c[1] + th > vh - 4) return;   // must fit on screen
      if (c[0] < r.right + 4 && c[0] + tw > r.left - 4 && c[1] < r.bottom + 4 && c[1] + th > r.top - 4) return; // never on the sign
      var score = cover(c[0], c[1]) + c[3];                                // fewest covered word pixels, then the nearest spot
      if (!best || score < best[3]) best = [c[0], c[1], c[2], score];
    });
    if (!best) best = [clampX(cx - tw / 2), Math.max(minTop, r.bottom + gap), "below", 0];
    tip.classList.add(best[2]);
    tip.style.left = Math.round(best[0]) + "px"; tip.style.top = Math.round(best[1]) + "px";
    if (best[2] === "above" || best[2] === "below") tip.style.setProperty("--ax", Math.round(Math.max(14, Math.min(tw - 14, cx - best[0]))) + "px");
    else tip.style.setProperty("--ay", Math.round(Math.max(12, Math.min(th - 12, cy - best[1]))) + "px");
    clearTimeout(tip.h); if (sticky) tip.h = setTimeout(tipHide, 4000);
  }
  window.addEventListener("scroll", function () { if (!tip.hidden) tipHide(); }, { passive: true });
  document.addEventListener("click", function () { if (!tip.hidden) tipHide(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !tip.hidden) tipHide(); });
  function draw() {
    if (typeof tipHide === "function" && tip) tipHide();
    Array.prototype.forEach.call(document.querySelectorAll("g.qwaqf"), function (g) { g.parentNode.removeChild(g); });
    if (!on) return;
    Q.pages.forEach(function (pg, p) {
      var svg = document.querySelector("#pg" + p + " svg"); if (!svg) return;
      var g = mk("g", { class: "qwaqf" }, svg);
      (D[String(+pg.img)] || []).forEach(function (w) { mark(g, w); });
    });
  }
  function legend() {
    var el = document.getElementById("wqleg");
    if (!el) {
      el = document.createElement("div"); el.id = "wqleg"; el.className = "wqleg";
      var main = document.querySelector("main"), wrap = document.getElementById("wrap");
      if (main && wrap) main.insertBefore(el, wrap); else return;
    }
    var items = [["m","مـ"],["t","ط"],["qf","قف"],["mu","∴"],["sk","سکتہ"],["j","ج"],["sl","صلے"],["z","ز"],["s","ص"],["q","ق"],["la","لا"]];
    el.innerHTML = "";
    items.forEach(function (it) {
      var b = document.createElement("button"); b.type = "button"; b.className = "wqk wqk-" + it[0];
      var s = document.createElement("span"); s.lang = "ar"; s.textContent = it[1]; s.style.color = COL[it[0]];
      b.appendChild(s);
      if (it[0] === "la" || it[0] === "m") { var x = document.createElement("small"); x.textContent = T(it[0] === "la" ? "g_go" : "g_stop"); b.appendChild(x); }
      b.title = T(it[0]); b.addEventListener("click", function () { toast(T(it[0])); }); el.appendChild(b);
    });
    el.hidden = !on;
  }
  var btn = document.createElement("button");
  btn.type = "button"; btn.id = "bWaqf";
  function label() { btn.innerHTML = '<span class="i">⛔</span><span class="l"></span>'; btn.querySelector(".l").textContent = T("btn"); btn.title = T("title"); btn.setAttribute("aria-label", T("title")); btn.setAttribute("aria-pressed", on ? "true" : "false"); }
  btn.addEventListener("click", function () {
    on = !on; try { localStorage.setItem("qk-waqf", on ? "1" : "0"); } catch (e) {}
    label(); draw(); legend(); document.body.classList.toggle("waqf-on", on); toast(on ? T("on") : T("off"));
  });
  var tools = document.querySelector(".toolbar .tools");
  if (tools) { tools.appendChild(btn); tools.classList.add("has-waqf"); var tb = tools.closest(".toolbar"); if (tb) tb.classList.add("has-waqf-bar"); }
  label(); legend(); document.body.classList.toggle("waqf-on", on);
  var wrap = document.getElementById("wrap");
  if (wrap) new MutationObserver(function () { if (on && !document.querySelector("g.qwaqf")) draw(); }).observe(wrap, { childList: true });
  new MutationObserver(function () { label(); legend(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  draw();
})();
