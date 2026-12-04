/* v4.9: پارہ صفحات کا لفظ ہائی لائٹر — 🖍️ دبا کر آن کریں؛ ۱ = ایک لفظ، ۲ = دو ساتھ والے الفاظ؛
   اگلا / پچھلا سے پڑھنے کی ترتیب میں (دائیں سے بائیں، سطر بہ سطر، صفحہ بہ صفحہ) ایک ایک لفظ آگے پیچھے۔
   الفاظ کے ڈبے assets/qw/para-NN.js میں ہیں (اسکین کی تصویر کے پکسلز میں)۔ ہائی لائٹر بند ہو تو آیت والا
   پرانا ہائی لائٹ (para.js) ویسے ہی چلتا ہے۔ */
(function () {
  "use strict";
  var Q = window.QK, D = window.QKW, I = window.QK_I18N;
  if (!Q || !D || !Q.pages) return;
  var NS = "http://www.w3.org/2000/svg";
  var W = [];                 // reading order: {p, x0, x1, y0, y1}
  var byPage = {};            // page index -> [word index...]
  Q.pages.forEach(function (pg, p) {
    var L = D[String(+pg.img)] || []; byPage[p] = [];
    L.forEach(function (b) { byPage[p].push(W.length); W.push({ p: p, x0: b[0], x1: b[1], y0: b[2], y1: b[3] }); });
  });
  if (!W.length) return;

  var on = false, mode = 1, start = -1;
  try { mode = Math.min(4, Math.max(1, parseInt(localStorage.getItem("qk-hl-mode"), 10) || 1)); } catch (e) {}

  function layer(p) {
    var pgEl = document.getElementById("pg" + p); if (!pgEl) return null;
    var svg = pgEl.querySelector("svg"); if (!svg) return null;
    var g = svg.querySelector("g.qwhl");
    if (!g) { g = document.createElementNS(NS, "g"); g.setAttribute("class", "qwhl"); svg.appendChild(g); }
    return g;
  }
  function clearPaint() { Array.prototype.forEach.call(document.querySelectorAll("g.qwhl"), function (g) { g.textContent = ""; }); }

  /* v5.9: the box hugs the whole word — letters AND tashkeel — with room to spare, and its border never
     touches a letter. (1) fitBox() looks at the scan around the word (same-origin <img> → canvas), takes
     the ink that belongs to the word (its zabar / zer / shadda / madd too) and pads it. (2) The border is
     drawn through a mask made from the scan itself (dark ink = hidden), so even where a neighbour's
     tashkeel reaches into the box, the border stops short of it instead of crossing it. The yellow / pink
     fill is see-through (multiply), so the letters stay black and sharp. The word data (qw/) is unchanged. */
  var PAD = 7, cvs = {}, cvsOrder = [];
  function pixels(p) {
    if (cvs[p] !== undefined) return cvs[p];
    var pgEl = document.getElementById("pg" + p), img = pgEl && pgEl.querySelector("img");
    if (!img) return null;
    if (!img.complete || !img.naturalWidth) {                             // not loaded yet: plain padding now, the fitted box once it is
      if (!img.qwWait) { img.qwWait = 1; img.addEventListener("load", function () { img.qwWait = 0; if (start >= 0) paint(false); }); }
      return null;
    }
    var out = false;
    try {
      var W0 = Q.pages[p].W, H0 = Q.pages[p].H, c = document.createElement("canvas"); c.width = W0; c.height = H0;
      var cx = c.getContext("2d"); cx.drawImage(img, 0, 0, W0, H0);
      out = { w: W0, h: H0, d: cx.getImageData(0, 0, W0, H0).data };
    } catch (e) { out = false; }                                          // e.g. file:// in an app: plain padding
    cvs[p] = out; cvsOrder.push(p);
    if (cvsOrder.length > 3) delete cvs[cvsOrder.shift()];
    return out;
  }
  function fitBox0(w) {
    var X0 = w.x0 - PAD, X1 = w.x1 + PAD, Y0 = w.y0 - 2, Y1 = w.y1 + 2;   // fallback: a little outside the line band
    var px = pixels(w.p), fb; if (!px) { fb = [X0, Y0, X1, Y1]; fb.ink = [w.x0, w.y0, w.x1, w.y1]; return fb; }
    var rx0 = Math.max(0, Math.round(w.x0) - 14), rx1 = Math.min(px.w, Math.round(w.x1) + 15);
    var ry0 = Math.max(0, Math.round(w.y0) - 30), ry1 = Math.min(px.h, Math.round(w.y1) + 31);
    var rw = rx1 - rx0, rh = ry1 - ry0; if (rw < 4 || rh < 4) { fb = [X0, Y0, X1, Y1]; fb.ink = [w.x0, w.y0, w.x1, w.y1]; return fb; }
    var m = new Uint8Array(rw * rh), x, y, i, k, d = px.d;
    for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) {
      k = ((ry0 + y) * px.w + rx0 + x) * 4;
      var r = d[k], g = d[k + 1], b = d[k + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if ((r + g + b) / 3 < 165 || (mx - mn > 100 && mn < 150)) m[y * rw + x] = 1;
    }
    var cnt, RR = new Uint8Array(rh), RC = new Uint8Array(rw);             // ruled lines and the page frame are not ink of the word
    for (y = 0; y < rh; y++) { cnt = 0; for (x = 0; x < rw; x++) cnt += m[y * rw + x]; if (cnt >= rw * 0.85) RR[y] = 1; }
    for (x = 0; x < rw; x++) { cnt = 0; for (y = 0; y < rh; y++) cnt += m[y * rw + x]; if (cnt >= rh * 0.85) RC[x] = 1; }
    for (y = 0; y < rh; y++) for (x = 0; x < rw; x++) if (RR[y] || RC[x]) m[y * rw + x] = 0;
    var lab = new Int32Array(rw * rh), st = [], n = 0, bx0, bx1, by0, by1, sx, sy, np;
    var ix0 = w.x0, ix1 = w.x1, iy0 = w.y0 + 8, iy1 = w.y1 - 8;
    for (i = 0; i < rw * rh; i++) {
      if (!m[i] || lab[i]) continue;
      n++; lab[i] = n; st.push(i); np = 0; sx = 0; sy = 0; bx0 = 1e9; bx1 = -1; by0 = 1e9; by1 = -1;
      while (st.length) {
        var q = st.pop(), qy = (q / rw) | 0, qx = q - qy * rw;
        np++; sx += qx; sy += qy;
        if (qx < bx0) bx0 = qx; if (qx > bx1) bx1 = qx; if (qy < by0) by0 = qy; if (qy > by1) by1 = qy;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          var ny = qy + dy, nx = qx + dx; if (nx < 0 || ny < 0 || nx >= rw || ny >= rh) continue;
          var j = ny * rw + nx; if (m[j] && !lab[j]) { lab[j] = n; st.push(j); }
        }
      }
      var cxm = rx0 + sx / np, cym = ry0 + sy / np;                        // the piece belongs to this word if its centre is in the word's box
      var flat = by1 - by0 + 1 <= 4 && bx1 - bx0 + 1 >= 18;                // a scrap of a ruled line, not a mark
      if (np >= 3 && !flat && cxm >= w.x0 && cxm <= w.x1 && cym > w.y0 + 2 && cym < w.y1 - 2) {
        ix0 = Math.min(ix0, rx0 + bx0); ix1 = Math.max(ix1, rx0 + bx1 + 1);
        iy0 = Math.min(iy0, ry0 + by0); iy1 = Math.max(iy1, ry0 + by1 + 1);
      }
    }
    // each edge: PAD px out from the word's ink, nudged (3/4..14 px) to a spot with no letter within 3 px
    function inkH(yy, a, b) { var c = 0, t; yy = Math.round(yy) - ry0; if (yy < 3 || yy >= rh - 3) return 0;
      for (var xx = Math.max(0, Math.round(a) - rx0); xx < Math.min(rw, Math.round(b) - rx0); xx++) for (t = -3; t <= 3; t++) c += m[(yy + t) * rw + xx]; return c; }
    function inkV(xx, a, b) { var c = 0, t; xx = Math.round(xx) - rx0; if (xx < 3 || xx >= rw - 3) return 0;
      for (var yy = Math.max(0, Math.round(a) - ry0); yy < Math.min(rh, Math.round(b) - ry0); yy++) for (t = -3; t <= 3; t++) c += m[yy * rw + xx + t]; return c; }
    function best(base, dir, f, lo) { var bv = base + dir * PAD, bc = f(bv); if (!bc) return bv;
      for (var o = lo; o <= 14; o++) { var v = base + dir * o, c = f(v); if (c < bc) { bc = c; bv = v; if (!c) break; } } return bv; }
    X0 = ix0 - PAD; X1 = ix1 + PAD;
    Y0 = best(iy0, -1, function (v) { return inkH(v, X0, X1); }, 4);
    Y1 = best(iy1, 1, function (v) { return inkH(v, X0, X1); }, 4);
    X0 = best(ix0, -1, function (v) { return inkV(v, Y0, Y1); }, 3);
    X1 = best(ix1, 1, function (v) { return inkV(v, Y0, Y1); }, 3);
    // an edge that sits on a ruled line (or the frame) with no letter near it may be drawn there: the mask is opened for it
    var open = [];
    function onRule(e, arr, n) { e = Math.round(e); if (e < 3 || e >= n - 3) return false; for (var t = -3; t <= 3; t++) if (arr[e + t]) return true; return false; }
    if (onRule(Y0 - ry0, RR, rh) && !inkH(Y0, X0, X1)) open.push([X0 - 3, Y0 - 3, X1 + 3, Y0 + 3]);
    if (onRule(Y1 - ry0, RR, rh) && !inkH(Y1, X0, X1)) open.push([X0 - 3, Y1 - 3, X1 + 3, Y1 + 3]);
    if (onRule(X0 - rx0, RC, rw) && !inkV(X0, Y0, Y1)) open.push([X0 - 3, Y0 - 3, X0 + 3, Y1 + 3]);
    if (onRule(X1 - rx0, RC, rw) && !inkV(X1, Y0, Y1)) open.push([X1 - 3, Y0 - 3, X1 + 3, Y1 + 3]);
    var res = [X0, Y0, X1, Y1]; res.open = open; res.ink = [ix0, iy0, ix1, iy1]; return res;
  }
  /* v6.3: a box covers ALL of its own word — letters, harakat, waqf printed on it — and nothing of the
     neighbouring words. Priority, in this order:
       1. OWN INK FIRST. The word's data box (qw/) and the ink pieces that belong to it (fitBox0 .ink) are a hard
          minimum: no edge is ever inside them (data box widened by at most 4 px for ink that sticks out), with a 2 px margin
          where there is room (1 px where the gap is small, 0 where the neighbour's data box overlaps ours).
       2. THEN NEIGHBOURS. Past that, an edge goes out to fitBox0's padded edge but never beyond the middle of the gap to
          the nearest word on the line, nor into a same-line ayah-end marker or an in-gap waqf sign (2 px kept clear when the room
          allows). Where data boxes overlap, own-word completeness wins and the box may touch the neighbour.
       3. The outline is drawn on the box edge, outside the word's own ink (see rect()).
     (The first v6.3 clamps put a 5 px gutter / halfway edge before the own box, so on بعد the د was cut off.) */
  var MARGIN = 2, EXT = 4, STROKE_INSET = 0;                                   // scan px
  function waqfOn(p) {                                                         // bboxes of waqf signs on this page; QKWQ is loaded after this file
    var cache = waqfOn.cache, src, k, arr, j, bb;
    if (!cache) {
      cache = waqfOn.cache = {}; src = window.QKWQ || {};
      function bbox(path) {                                                    // path is "M x y h n v n …" in scan px
        var x, y, xs = [], ys = [], i = 0, cmd, n, j2, sign, ch;
        while (i < path.length) {
          ch = path.charAt(i);
          if ("Mmlhvz".indexOf(ch) >= 0) {
            cmd = ch; i++; n = [];
            while (i < path.length && "Mmlhvz".indexOf(path.charAt(i)) < 0) {
              j2 = i; if (path.charAt(i) === "-" || path.charAt(i) === "+") i++;
              while (i < path.length && ((ch = path.charAt(i)) >= "0" && ch <= "9" || ch === ".")) i++;
              if (i > j2 && path.slice(j2, i) !== "-" && path.slice(j2, i) !== "+") n.push(parseFloat(path.slice(j2, i)));
              else if (i < path.length && " 	,".indexOf(path.charAt(i)) >= 0) i++;
              else break;
            }
            if (cmd === "M" && n.length >= 2) { x = n[0]; y = n[1]; xs.push(x); ys.push(y); }
            else if (cmd === "h" && n.length && x != null) { x += n[0]; xs.push(x); }
            else if (cmd === "v" && n.length && y != null) { y += n[0]; ys.push(y); }
            else if (cmd === "l" && n.length >= 2 && x != null) { x += n[0]; y += n[1]; xs.push(x); ys.push(y); }
          } else i++;
        }
        return xs.length ? [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)] : null;
      }
      for (k in src) {
        arr = src[k]; cache[k] = [];
        for (j = 0; j < arr.length; j++) { bb = bbox(arr[j][3]); if (bb) cache[k].push(bb); }
      }
    }
    return cache[String(Q.pages[p].img)] || [];
  }
  function limits(w) {
    var ids = byPage[w.p] || [], Lw = -1e9, Rw = 1e9, Lm = -1e9, Rm = 1e9, h = w.y1 - w.y0, cw = (w.x0 + w.x1) / 2, i, o, ov;
    function consider(a, b, mark) {                                            // mark: ayah-end / in-gap waqf — padded 2 px (recorded size can be tight)
      if (mark) { a -= 2; b += 2; if (b < cw) { if (b > Lm) Lm = b; } else if (a > cw) { if (a < Rm) Rm = a; } }
      else { if ((a + b) / 2 < cw) { if (b > Lw) Lw = b; } else { if (a < Rw) Rw = a; } }
    }
    for (i = 0; i < ids.length; i++) {
      o = W[ids[i]]; if (o === w) continue;
      ov = Math.min(w.y1, o.y1) - Math.max(w.y0, o.y0); if (ov < h * 0.5) continue;
      consider(o.x0, o.x1, false);
    }
    var rows = Q.pages[w.p].rows || [], rr, mi, mk;
    for (i = 0; i < rows.length; i++) {
      rr = rows[i]; ov = Math.min(w.y1, rr.y1) - Math.max(w.y0, rr.y0); if (rr.header || ov < h * 0.5) continue;
      for (mi = 0; mi < (rr.markers || []).length; mi++) {
        mk = rr.markers[mi]; consider(mk[0] - mk[1] / 2, mk[0] + mk[1] / 2, true);
      }
    }
    var wq = waqfOn(w.p);
    for (i = 0; i < wq.length; i++) {                                          // only signs in the gap, not a waqf printed on this word
      o = wq[i]; ov = Math.min(w.y1, o[3]) - Math.max(w.y0, o[2]); if (ov < 3) continue;
      var mid = (o[0] + o[2]) / 2, ovx = Math.min(w.x1, o[2]) - Math.max(w.x0, o[0]);
      if (mid >= w.x0 && mid <= w.x1 && ovx > (o[2] - o[0]) * 0.5) continue;
      consider(o[0], o[2], true);
    }
    return { Lw: Lw, Rw: Rw, Lm: Lm, Rm: Rm };
  }
  function fitBox(w) {
    var b = fitBox0(w), L = limits(w), open = b.open || [], ink = b.ink || [w.x0, w.y0, w.x1, w.y1];
    // own extent = data box widened for ink that sticks out (max EXT px), but never into the gap's far half or a marker / waqf
    var capL = Math.min(w.x0, Math.max(w.x0 - EXT, L.Lw > -1e8 ? (L.Lw >= w.x0 ? w.x0 : (L.Lw + w.x0) / 2) : -1e9, L.Lm));
    var capR = Math.max(w.x1, Math.min(w.x1 + EXT, L.Rw < 1e8 ? (L.Rw <= w.x1 ? w.x1 : (L.Rw + w.x1) / 2) : 1e9, L.Rm));
    var own0 = Math.max(Math.min(w.x0, ink[0]), capL), own1 = Math.min(Math.max(w.x1, ink[2]), capR);
    // left side: how far out may the edge go?
    var bound = -1e9, room = true, m;
    if (L.Lw > -1e8) bound = L.Lw >= own0 ? own0 : (L.Lw + own0) / 2;           // middle of the gap (own data box wins on overlap)
    if (L.Lm > -1e8 && L.Lm + 0.5 > bound) bound = Math.min(L.Lm + 0.5, own0);   // marker / in-gap waqf (already padded 2 px)
    var lo = Math.max(b[0], bound);
    m = Math.min(MARGIN, Math.max(0, own0 - bound)); lo = Math.min(lo, own0 - m);  // 2 px margin only as far as the room to the neighbour allows; never inside own ink
    // right side
    bound = 1e9;
    if (L.Rw < 1e8) bound = L.Rw <= own1 ? own1 : (L.Rw + own1) / 2;
    if (L.Rm < 1e8 && L.Rm - 0.5 < bound) bound = Math.max(L.Rm - 0.5, own1);
    var hi = Math.min(b[2], bound);
    m = Math.min(MARGIN, Math.max(0, bound - own1)); hi = Math.max(hi, own1 + m);
    // up / down: fitBox0 already places those edges off the letters; keep them outside the data box and the ink
    var top = Math.min(b[1], w.y0, ink[1]), bot = Math.max(b[3], w.y1, ink[3]);
    var r = [lo, top, hi, bot]; r.open = open; r.own = [own0, own1]; return r;
  }
  var inkFilter = 0;
  function maskFor(p, box, opens) {                                               // box: area the borders need, in image pixels
    var pgEl = document.getElementById("pg" + p), svg = pgEl && pgEl.querySelector("svg"), img = pgEl && pgEl.querySelector("img");
    if (!svg || !img) return null;
    var defs = svg.querySelector("defs.qwdefs");
    if (!defs) {
      var id = ++inkFilter;
      defs = document.createElementNS(NS, "defs"); defs.setAttribute("class", "qwdefs");
      defs.innerHTML = '<filter id="qwf' + id + '" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">' +
        '<feColorMatrix type="matrix" values="0.15 0.5 0.35 0 0 0.15 0.5 0.35 0 0 0.15 0.5 0.35 0 0 0 0 0 0 1"/>' +   // blue-weighted, so pale yellow tajweed tint counts as ink too
        '<feComponentTransfer><feFuncR type="discrete" tableValues="0 0 0 0 0 0 0 0 0 1"/><feFuncG type="discrete" tableValues="0 0 0 0 0 0 0 0 0 1"/>' +
        '<feFuncB type="discrete" tableValues="0 0 0 0 0 0 0 0 0 1"/></feComponentTransfer><feMorphology operator="erode" radius="1"/></filter>' +
        '<mask id="qwm' + id + '" maskUnits="userSpaceOnUse"><image preserveAspectRatio="none" filter="url(#qwf' + id + ')"/></mask>';
      var im = defs.querySelector("image"), pg = Q.pages[p];
      im.setAttribute("href", img.getAttribute("src")); im.setAttribute("width", pg.W); im.setAttribute("height", pg.H);
      defs.setAttribute("data-id", id); svg.insertBefore(defs, svg.firstChild);
    }
    var fid = defs.getAttribute("data-id"), f = defs.querySelector("filter"), mk = defs.querySelector("mask");
    [f, mk].forEach(function (e) { e.setAttribute("x", box[0]); e.setAttribute("y", box[1]); e.setAttribute("width", box[2] - box[0]); e.setAttribute("height", box[3] - box[1]); });
    Array.prototype.forEach.call(mk.querySelectorAll("rect"), function (r) { mk.removeChild(r); });
    (opens || []).forEach(function (o) {
      var r = document.createElementNS(NS, "rect"); r.setAttribute("fill", "#fff");
      r.setAttribute("x", o[0]); r.setAttribute("y", o[1]); r.setAttribute("width", o[2] - o[0]); r.setAttribute("height", o[3] - o[1]); mk.appendChild(r);
    });
    return "url(#qwm" + fid + ")";
  }
  function rect(w, second, lines, b) {
    var g = layer(w.p); if (!g) return null;
    var r = document.createElementNS(NS, "rect");
    r.setAttribute("x", b[0]); r.setAttribute("y", b[1]); r.setAttribute("width", Math.max(6, b[2] - b[0])); r.setAttribute("height", Math.max(6, b[3] - b[1]));
    r.setAttribute("rx", 9); r.setAttribute("class", second ? "qw2" : "qw1");
    g.appendChild(r);
    var e = r.cloneNode(false); e.setAttribute("class", (second ? "qw2" : "qw1") + " qwedge");
    e.setAttribute("x", b[0] + STROKE_INSET); e.setAttribute("y", b[1] + STROKE_INSET);
    e.setAttribute("width", Math.max(4, (b[2] - b[0]) - 2 * STROKE_INSET));
    e.setAttribute("height", Math.max(4, (b[3] - b[1]) - 2 * STROKE_INSET));
    (lines[w.p] = lines[w.p] || []).push({ el: e, b: b });
    return r;
  }
  function drawEdges(lines) {                                              // borders on top, masked away from the ink
    Object.keys(lines).forEach(function (p) {
      var L = lines[p], u = [1e9, 1e9, -1e9, -1e9];
      var opens = [];
      L.forEach(function (o) { u = [Math.min(u[0], o.b[0]), Math.min(u[1], o.b[1]), Math.max(u[2], o.b[2]), Math.max(u[3], o.b[3])]; opens = opens.concat(o.b.open || []); });
      var g = layer(+p), eg = document.createElementNS(NS, "g"); eg.setAttribute("class", "qwln");
      var mk = maskFor(+p, [u[0] - 8, u[1] - 8, u[2] + 8, u[3] + 8], opens); if (mk) eg.setAttribute("mask", mk);
      L.forEach(function (o) { eg.appendChild(o.el); }); g.appendChild(eg);
    });
  }
  function reveal(r) {
    if (!r) return;
    var b = r.getBoundingClientRect(), hdr = document.getElementById("hdr");
    var top = (hdr && !document.documentElement.classList.contains("hdr-off") ? hdr.getBoundingClientRect().bottom : 0) + 16;
    var bot = window.innerHeight - 96;
    if (b.top < top || b.bottom > bot) {
      var mid = top + (bot - top) * 0.4;
      window.scrollTo({ top: Math.max(0, window.pageYOffset + b.top - mid), behavior: "smooth" });
    }
    var wrap = document.getElementById("wrap");
    if (wrap && wrap.scrollWidth > wrap.clientWidth + 2) {
      var wr = wrap.getBoundingClientRect();
      if (b.left < wr.left + 8 || b.right > wr.right - 8) wrap.scrollLeft += (b.left + b.right) / 2 - (wr.left + wr.right) / 2;
    }
  }
  function paint(scroll) {
    clearPaint();
    bar.classList.toggle("active", start >= 0);
    if (start < 0) return;
    var first = null, lines = {}, bx = [], k;
    for (k = 0; k < mode && start + k < W.length; k++) bx.push(fitBox(W[start + k]));
    for (k = 1; k < bx.length; k++) {                                      // two marked words side by side: they meet half-way, no overlap — but never cutting into either word's own ink
      var A = W[start + k - 1], B = W[start + k];
      if (A.p === B.p && A.y0 === B.y0 && bx[k][2] > bx[k - 1][0] - 2) {
        var mid = (bx[k][2] + bx[k - 1][0]) / 2;
        bx[k][2] = Math.max(mid - 1, bx[k].own[1]); bx[k - 1][0] = Math.min(mid + 1, bx[k - 1].own[0]);
      }
    }
    for (k = 0; k < bx.length; k++) { var r = rect(W[start + k], k > 0, lines, bx[k]); if (!k) first = r; }
    drawEdges(lines);
    if (scroll) reveal(first);
  }
  function setOn(v, quiet) {
    on = v; document.body.classList.toggle("qwhl-on", on);
    pen.setAttribute("aria-pressed", on ? "true" : "false");
    if (!on) { start = -1; paint(false); }
    if (!quiet) toast(on ? "x_qhl_on" : "x_qhl_off");
  }
  function firstVisible() {
    var hdr = document.getElementById("hdr"), top = hdr ? hdr.getBoundingClientRect().bottom : 0;
    for (var p = 0; p < Q.pages.length; p++) {
      var el = document.getElementById("pg" + p); if (!el || !byPage[p].length) continue;
      var r = el.getBoundingClientRect(); if (r.bottom <= top + 10) continue;
      var y = (top + 10 - r.top) / r.height * Q.pages[p].H, ids = byPage[p];
      for (var i = 0; i < ids.length; i++) if (W[ids[i]].y1 > y) return ids[i];
      return ids[0];
    }
    return 0;
  }
  function go(d) {
    if (!on) setOn(true, true);
    if (start < 0) start = firstVisible();
    else start = Math.max(0, Math.min(W.length - 1, start + d));   // word by word, also in 2 / 3 / 4-word mode
    paint(true);
  }
  function setMode(m) {
    mode = m; try { localStorage.setItem("qk-hl-mode", String(m)); } catch (e) {}
    [b1, b2, b3, b4].forEach(function (b, n) { b.setAttribute("aria-pressed", m === n + 1 ? "true" : "false"); });
    paint(false);
  }
  function hitAt(p, x, y) {
    var ids = byPage[p] || [], best = -1, bd = 1e9;
    for (var i = 0; i < ids.length; i++) {
      var w = W[ids[i]];
      if (y < w.y0 || y > w.y1) continue;
      var dx = x < w.x0 ? w.x0 - x : (x > w.x1 ? x - w.x1 : 0);
      if (dx < bd) { bd = dx; best = ids[i]; }
    }
    return bd <= 24 ? best : -1;
  }
  // capture phase on #wrap: only while the highlighter is on, so para.js (ayah / word tracking) is untouched otherwise
  var wrapEl = document.getElementById("wrap");
  if (wrapEl) wrapEl.addEventListener("click", function (e) {
    if (!on) return;
    var pg = e.target.closest ? e.target.closest(".pg") : null; if (!pg) return;
    e.stopPropagation(); e.preventDefault();
    var p = +pg.id.slice(2), r = pg.getBoundingClientRect(), page = Q.pages[p];
    var x = (e.clientX - r.left) / r.width * page.W, y = (e.clientY - r.top) / r.height * page.H;
    var i = hitAt(p, x, y); if (i < 0) return;
    start = (i === start) ? -1 : i; paint(false);
  }, true);

  function toast(key) {
    var t = document.getElementById("toast"); if (!t || !I) return;
    t.textContent = I.t(key); t.classList.add("show");
    clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  var bar = document.createElement("div");
  bar.className = "hlbar qwbar notranslate"; bar.setAttribute("translate", "no"); bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "ہائی لائٹر"); bar.setAttribute("data-i18n-aria-label", "x_hl_group");
  function btn(cls, html, key, title, fn) {
    var b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = html;
    b.title = title; b.setAttribute("aria-label", title);
    b.setAttribute("data-i18n-title", key); b.setAttribute("data-i18n-aria-label", key);
    b.addEventListener("click", fn); bar.appendChild(b); return b;
  }
  var pen = btn("hlpen", '<span aria-hidden="true">🖍️</span>', "x_qhl_pen", "ہائی لائٹر آن / بند", function () { setOn(!on); });
  var b1 = btn("hlm", "1", "x_hl_1", "ایک لفظ", function () { if (!on) setOn(true, true); setMode(1); });
  var b2 = btn("hlm", "2", "x_hl_2", "دو الفاظ", function () { if (!on) setOn(true, true); setMode(2); });
  var b3 = btn("hlm", "3", "x_hl_3", "تین الفاظ", function () { if (!on) setOn(true, true); setMode(3); });
  var b4 = btn("hlm", "4", "x_hl_4", "چار الفاظ", function () { if (!on) setOn(true, true); setMode(4); });
  btn("hlnav prev", "<span>›</span>", "x_hl_prev", "پچھلا", function () { go(-1); });
  btn("hlnav next", "<span>‹</span>", "x_hl_next", "اگلا", function () { go(1); });
  btn("hlclr", "✕", "x_hl_clear", "صاف کریں", function () { start = -1; paint(false); });
  document.body.appendChild(bar); document.body.classList.add("has-hlbar");
  if (I && I.apply) I.apply(bar);
  setMode(mode); setOn(false, true);

  document.addEventListener("keydown", function (e) {
    if (!on || start < 0 || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    var rtl = document.documentElement.dir !== "ltr", k = e.key, d = 0;
    if (k === "ArrowLeft") d = rtl ? 1 : -1; else if (k === "ArrowRight") d = rtl ? -1 : 1;
    else if (k === " " || k === "ArrowDown") d = 1; else if (k === "Backspace" || k === "ArrowUp") d = -1;
    if (d) { e.preventDefault(); e.stopPropagation(); go(d); }
    else if (k === "Escape") { e.stopPropagation(); start = -1; paint(false); }
  }, true);
  window.QK_QW = { count: W.length, state: function () { return { on: on, mode: mode, start: start, w: start >= 0 ? W[start] : null }; },
                   select: function (i) { if (!on) setOn(true, true); start = i; paint(true); }, go: go,
                   box: function (i) { var b = fitBox(W[i]); return { b: b.slice(0, 4), open: b.open || [], fitted: !!pixels(W[i].p) }; },   // v5.9: lets a test read the fitted box
                   find: function (img, r) { var p = Q.pages.findIndex(function (pg) { return +pg.img === +img; }); return byPage[p] || []; } };
})();
