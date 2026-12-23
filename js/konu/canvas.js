(function (I) {
  "use strict";
  var el = I.el, s = I.s;
  function surgu(ad, en, cok, v, adim, f) { var o = el("b", { class: "t-sayi" }, v); return el("label", { class: "ayar" }, el("span", {}, ad + " ", o), el("input", { type: "range", min: en, max: cok, step: adim, value: v, "aria-label": ad, oninput: function (x) { o.textContent = x.target.value; f(+x.target.value); } })); }
  document.body.appendChild(el("style", {}, ".ayar{flex:1 1 11rem;display:block!important}.ayarlar{display:flex;flex-wrap:wrap;gap:.6rem 1.4rem}"));
  /* Bezier */
  (function () {
    var kap = I.sec("#bez"), P = [[60, 220], [150, 30], [420, 30], [560, 200]], svg = s("svg", { viewBox: "0 0 640 260", role: "group", "aria-label": "Sürüklenebilir Bézier eğrisi", style: "touch-action:none" }), kod = el("pre", {}, el("code", {})), tut = null;
    var c1 = s("path", { stroke: "#4b6160", "stroke-width": 2, fill: "none" }), c2 = s("path", { stroke: "#f3d27a", "stroke-width": 5, fill: "none" }); svg.appendChild(c1); svg.appendChild(c2);
    var N = P.map(function (p, i) { var g = s("g", { tabindex: "0", role: "slider", "aria-label": ["başlangıç", "1. tutamaç", "2. tutamaç", "bitiş"][i] + " noktası, ok tuşlarıyla taşınır", "aria-valuenow": 0, style: "cursor:grab" }, s("circle", { r: 24, fill: "transparent" }), i === 1 || i === 2 ? s("rect", { x: -9, y: -9, width: 18, height: 18, fill: "#ffb07a", transform: "rotate(45)" }) : s("circle", { r: 9, fill: "#ebe8dc" })); g.addEventListener("pointerdown", function (o) { o.preventDefault(); tut = i; svg.setPointerCapture(o.pointerId); }); g.addEventListener("keydown", function (o) { var d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[o.key]; if (!d) return; o.preventDefault(); tasi(i, P[i][0] + d[0], P[i][1] + d[1]); }); svg.appendChild(g); return g; });
    svg.addEventListener("pointermove", function (o) { if (tut == null) return; var k = svg.getBoundingClientRect(); tasi(tut, (o.clientX - k.left) * 640 / k.width, (o.clientY - k.top) * 260 / k.height); }); ["pointerup", "pointercancel"].forEach(function (a) { svg.addEventListener(a, function () { tut = null; }); });
    kap.appendChild(svg); kap.appendChild(kod); kod.setAttribute("tabindex", "0");
    function tasi(i, x, y) { P[i] = [Math.round(Math.max(10, Math.min(630, x))), Math.round(Math.max(10, Math.min(250, y)))]; ciz(); }
    function ciz() { N.forEach(function (n, i) { n.setAttribute("transform", "translate(" + P[i] + ")"); n.setAttribute("aria-valuenow", P[i][0]); n.setAttribute("aria-valuetext", "x " + P[i][0] + ", y " + P[i][1]); }); c1.setAttribute("d", "M" + P[0] + "L" + P[1] + "M" + P[2] + "L" + P[3]); c2.setAttribute("d", "M" + P[0] + "C" + P[1] + " " + P[2] + " " + P[3]); kod.firstChild.innerHTML = I.dil.boya("c.moveTo(" + P[0].join(", ") + ");\nc.bezierCurveTo(" + P[1].join(", ") + ",  " + P[2].join(", ") + ",  " + P[3].join(", ") + ");"); }
    ciz();
  })();
  /* Dönüşüm sırası */
  (function () {
    var kap = I.sec("#don"), aci = 30, kay = 160, tuv = el("canvas", { width: 900, height: 380, role: "img", "aria-label": "İki dönüşüm sırasının karşılaştırması", style: "width:100%;height:auto;margin-bottom:1rem" }), c = tuv.getContext("2d");
    kap.appendChild(tuv); kap.appendChild(el("div", { class: "ayarlar" }, surgu("Kaydırma", 0, 220, kay, 5, function (v) { kay = v; ciz(); }), surgu("Dönme (derece)", 0, 90, aci, 1, function (v) { aci = v; ciz(); })));
    function izgara(r) { c.strokeStyle = r; c.lineWidth = 1; for (var i = -2; i < 9; i++) { c.beginPath(); c.moveTo(i * 40, -80); c.lineTo(i * 40, 320); c.moveTo(-80, i * 40); c.lineTo(320, i * 40); c.stroke(); } c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(110, 0); c.moveTo(0, 0); c.lineTo(0, 110); c.stroke(); }
    function ciz() {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 900, 380); var R = aci * Math.PI / 180;
      [["translate, sonra rotate", 1], ["rotate, sonra translate", 0]].forEach(function (y, i) {
        c.save(); c.beginPath(); c.rect(i * 460, 0, 440, 380); c.clip(); c.fillStyle = "#1f2b2a"; c.fillRect(i * 460, 0, 440, 380); c.translate(i * 460 + 60, 80); izgara("#31423f");
        if (y[1]) { c.translate(kay, 40); c.rotate(R); } else { c.rotate(R); c.translate(kay, 40); } izgara("rgba(255,176,122,.35)"); c.fillStyle = "#ffb07a"; c.fillRect(0, 0, 80, 40); c.fillStyle = "#22180f"; c.font = "bold 17px sans-serif"; c.fillText("şekil", 18, 26); c.restore(); c.fillStyle = "#ebe8dc"; c.font = "19px monospace"; c.fillText(y[0], i * 460 + 14, 28);
      });
    }
    ciz();
  })();
  /* Fraktal ağaç */
  (function () {
    var kap = I.sec("#agac"), A = { aci: 28, oran: 72, derin: 9 }, tuv = el("canvas", { width: 900, height: 420, role: "img", "aria-label": "Özyinelemeli ağaç çizimi", style: "width:100%;height:auto;margin-bottom:1rem" }), c = tuv.getContext("2d"), not = el("p", { "aria-live": "polite" });
    kap.appendChild(tuv); kap.appendChild(el("div", { class: "ayarlar" }, surgu("Açı", 5, 80, A.aci, 1, function (v) { A.aci = v; ciz(); }), surgu("Kısalma yüzdesi", 50, 78, A.oran, 1, function (v) { A.oran = v; ciz(); }), surgu("Derinlik", 1, 12, A.derin, 1, function (v) { A.derin = v; ciz(); }))); kap.appendChild(not);
    var kod = el("pre", { tabindex: "0" }, el("code", { html: I.dil.boya("function dal(boy, derinlik) {\n  c.fillRect(-boy / 24, 0, boy / 12, -boy);\n  if (derinlik === 1) return;\n  c.translate(0, -boy);          // dalın ucuna taşın\n  for (let yon of [-1, 1]) {\n    c.save();\n    c.rotate(yon * aci);\n    dal(boy * oran, derinlik - 1);\n    c.restore();                 // geri dön, öteki yöne bak\n  }\n}") })); kap.appendChild(kod);
    function dal(b, d) { c.fillStyle = d < 3 ? "#b8dc92" : "#c9a37e"; c.fillRect(-Math.max(b / 24, .5), 0, Math.max(b / 12, 1), -b); if (d === 1) return; c.translate(0, -b); [-1, 1].forEach(function (y) { c.save(); c.rotate(y * A.aci * Math.PI / 180); dal(b * A.oran / 100, d - 1); c.restore(); }); }
    function ciz() { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 900, 420); c.translate(450, 410); dal(112, A.derin); not.textContent = "Bu ağaçta " + (Math.pow(2, A.derin) - 1) + " dal var; derinlik bir artınca sayı ikiye katlanıyor."; }
    ciz();
  })();
})(window.Isleyis);
