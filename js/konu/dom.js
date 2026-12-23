(function (I) {
  "use strict";
  var el = I.el, s = I.s;
  (function () {
    var kap = I.sec("#agac"), belge, sec = null, isle = new Map(), bosluk = false;
    var ed = I.editor("<main>\n  <h1 class=\"baslik\">Koro</h1>\n  <p>Prova <b>salı</b> günü.</p>\n  <ul>\n    <li>soprano</li>\n    <li class=\"dolu\">alto</li>\n  </ul>\n</main>", { dil: "html", ad: "HTML", degisti: oku });
    var agac = el("div", { class: "dagac", role: "group", "aria-label": "DOM ağacı" }), bil = el("p", { class: "sonuc", "aria-live": "polite" }), ara = el("input", { "aria-label": "CSS seçici", placeholder: "seçici, ör. li.dolu", spellcheck: "false", autocapitalize: "off", autocomplete: "off", oninput: ciz });
    var yon = ["parentNode", "firstChild", "lastChild", "previousSibling", "nextSibling", "firstElementChild", "nextElementSibling"].map(function (y) { return el("button", { type: "button", "data-y": y, onclick: function () { sec = sec[y]; ciz(); } }, y); });
    kap.appendChild(el("div", { class: "iki" }, el("div", {}, el("div", { style: "background:#141c1b;border-radius:8px" }, ed.dugum), el("div", { class: "sira", style: "margin-top:.7rem" }, el("label", {}, "Ara ", ara)), el("label", { class: "secim" }, el("input", { type: "checkbox", onchange: function (o) { bosluk = o.target.checked; ciz(); } }), "Boşluk düğümlerini göster")), agac));
    kap.appendChild(el("div", { class: "sira yonler" }, yon)); kap.appendChild(bil);
    kap.appendChild(el("style", {}, ".dagac{font:1rem var(--kod)}.dagac ul{list-style:none;margin:0;padding:0 0 0 1.3rem;border-left:2px solid var(--cizgi-koyu)}.dagac>ul{padding-left:0;border:0}.dagac li{margin:0}.dugum{display:inline-flex;min-height:44px;justify-content:flex-start;text-align:left;background:none;border-color:transparent;font-family:var(--kod);padding:.2rem .7rem;max-width:100%;overflow-wrap:anywhere}.dugum.metin{color:var(--t-metin)}.dugum.uyan{box-shadow:inset 0 -3px 0 var(--t-anahtar)}.dugum.bos{color:var(--soluk)}.yonler{margin-top:1rem}.yonler button{font:500 .92rem var(--kod)}"));
    function oku() { belge = new DOMParser().parseFromString(ed.oku(), "text/html"); sec = belge.body.firstElementChild || belge.body; ciz(); }
    function ad(n) { return n.nodeType === 1 ? n.localName + (n.id ? "#" + n.id : "") + [].map.call(n.classList, function (c) { return "." + c; }).join("") : n.nodeType === 3 ? (n.data.trim() ? JSON.stringify(n.data.trim().slice(0, 30)) : "⎵ boşluk") : n.nodeName; }
    function ciz() {
      var uyan = [], hataVar = false; try { if (ara.value.trim()) uyan = [].slice.call(belge.body.querySelectorAll(ara.value)); } catch (e) { hataVar = true; }
      var odak = document.activeElement && agac.contains(document.activeElement); isle.clear(); I.bosalt(agac);
      (function kur(d, yer) {
        var ul = el("ul", {}); [].forEach.call(d.childNodes, function (n) {
          if (n.nodeType === 3 && !n.data.trim() && !bosluk && n !== sec) return;
          var b = el("button", { type: "button", class: "dugum" + (n.nodeType === 3 ? (n.data.trim() ? " metin" : " bos") : "") + (uyan.indexOf(n) >= 0 ? " uyan" : ""), "aria-pressed": String(n === sec), onclick: function () { sec = n; ciz(); } }, ad(n)), li = el("li", {}, b); isle.set(n, b); ul.appendChild(li); if (n.childNodes.length) kur(n, li);
        }); yer.appendChild(ul);
      })({ childNodes: [belge.body] }, agac);
      if (odak && isle.get(sec)) isle.get(sec).focus({ preventScroll: true });
      yon.forEach(function (b) { var h = sec[b.getAttribute("data-y")]; b.disabled = !h || h === belge.documentElement || h === belge || (h.parentNode === belge.documentElement && h !== belge.body); });
      bil.textContent = (sec.nodeType === 1 ? "Öğe düğümü <" + sec.localName + ">: nodeType 1, childNodes " + sec.childNodes.length + ", children " + sec.children.length + "." : "Metin düğümü: nodeType 3, içeriği " + JSON.stringify(sec.data) + ".") + (hataVar ? " Seçici henüz geçerli değil." : ara.value.trim() ? " “" + ara.value + "” seçicisine " + uyan.length + " öğe uyuyor (altı çizili)." : "");
    }
    oku();
  })();

  (function () {
    var kap = I.sec("#yorunge"), aci = .8, calis = false, son = null, hiz = 1, kare, svgK = el("div", {}), not = el("p", { style: "font-family:var(--kod)" });
    var dug = el("button", { type: "button", class: "ana", onclick: function () { calis = !calis; son = null; dug.textContent = calis ? "Durdur" : "Döndür"; if (calis) kare = requestAnimationFrame(tik); else cancelAnimationFrame(kare); } }, "Döndür"), sur = el("input", { type: "range", min: 0, max: 6.28, step: .01, value: aci, "aria-label": "Açı", oninput: function () { aci = +sur.value; ciz(); } });
    kap.appendChild(svgK); kap.appendChild(not); kap.appendChild(el("div", { class: "sira" }, dug, el("label", { style: "flex:1 1 12rem" }, "Açı", sur)));
    function tik(t) { if (!calis) return; if (son != null) aci = (aci + (t - son) * .0012 * hiz) % (2 * Math.PI); son = t; sur.value = aci; ciz(); kare = requestAnimationFrame(tik); }
    function ciz() {
      var R = 100, X = 150, Y = 130, x = X + Math.cos(aci) * R, y = Y + Math.sin(aci) * R, d = "M300 130"; for (var i = 0; i <= 100; i++) d += "L" + (320 + i * 3.6) + " " + (Y + Math.sin(aci - i * .0628) * R);
      I.bosalt(svgK); svgK.appendChild(s("svg", { viewBox: "0 0 700 262", role: "img", "aria-label": "Çemberde dönen nokta ve sinüs dalgası", style: "max-height:20rem" },
        s("circle", { cx: X, cy: Y, r: R, fill: "none", stroke: "#4b6160", "stroke-width": 2 }), s("path", { d: "M" + X + " " + Y + "H" + x, stroke: "#a6c8f7", "stroke-width": 4 }), s("path", { d: "M" + x + " " + Y + "V" + y, stroke: "#f3d27a", "stroke-width": 4 }), s("path", { d: "M" + X + " " + Y + "L" + x + " " + y, stroke: "#b9c4bc", "stroke-width": 2 }),
        s("path", { d: d.replace("M300 130L", "M"), fill: "none", stroke: "#f3d27a", "stroke-width": 3 }), s("path", { d: "M" + x + " " + y + "H320", stroke: "#4b6160", "stroke-dasharray": "5 5" }), s("circle", { cx: x, cy: y, r: 9, fill: "#ffb07a" }), s("text", { x: 500, y: 256, "text-anchor": "middle", "font-size": 14, style: "fill:#b9c4bc" }, "dikey konumun zamana göre izi: sinüs dalgası")));
      I.bosalt(not); [el("span", {}, "açı " + aci.toFixed(2) + "   "), el("span", { class: "t-fonk" }, "cos " + Math.cos(aci).toFixed(2) + "   "), el("span", { class: "t-sayi" }, "sin " + Math.sin(aci).toFixed(2))].forEach(function (q) { not.appendChild(q); }); not.style.whiteSpace = "pre-wrap";
    }
    ciz();
  })();
})(window.Isleyis);
