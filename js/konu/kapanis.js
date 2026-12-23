(function (I) {
  "use strict";
  var el = I.el, s = I.s, kap = I.sec("#agac"), n = 5, hafiza = false;
  var svgK = el("div", { class: "kaydir" }), not = el("p", { class: "sonuc", "aria-live": "polite" });
  var etk = el("b", { class: "t-sayi" }), sur = el("input", { type: "range", min: 2, max: 7, value: n, "aria-label": "Kaçıncı Fibonacci sayısı", oninput: function () { n = +sur.value; ciz(); } });
  var h = el("input", { type: "checkbox", onchange: function () { hafiza = h.checked; ciz(); } });
  kap.appendChild(el("div", { class: "sira" }, el("label", { style: "flex:1 1 14rem" }, el("span", { style: "white-space:nowrap" }, "fib(", etk, ")"), sur), el("label", { class: "secim" }, h, "Hafızayı kullan")));
  kap.appendChild(svgK); kap.appendChild(not);
  function ciz() {
    var bil = {}, say = 0, kere = {}, yaprak = 0;
    function kur(k) {
      say++; kere[k] = (kere[k] || 0) + 1; var d = { k: k, c: [] };
      if (hafiza && bil[k]) { d.hazir = true; d.v = bil[k]; }
      else if (k < 2) d.v = k; else { d.c = [kur(k - 1), kur(k - 2)]; d.v = d.c[0].v + d.c[1].v; }
      bil[k] = d.v; d.x = d.c.length ? (d.c[0].x + d.c[1].x) / 2 : yaprak++; return d;
    }
    var kok = kur(n), ar = Math.max(38, Math.min(90, 900 / yaprak)), W = Math.max(320, yaprak * ar), H = n * 62 + 44, u = [], alt = [];
    (function gez(d, y, ust) {
      var x = (d.x + .5) * (W / yaprak), tekrar = kere[d.k] > 1 && d.k > 1;
      if (ust) alt.push(s("path", { d: "M" + ust[0] + " " + ust[1] + "L" + x + " " + y, stroke: "#4b6160", "stroke-width": 2 }));
      u.push(s("circle", { cx: x, cy: y, r: 17, fill: d.hazir ? "#a6c8f7" : tekrar ? "#4a3a2e" : "#334645", stroke: tekrar && !d.hazir ? "#ffb07a" : "none", "stroke-width": 2 }), s("text", { x: x, y: y + 5, "text-anchor": "middle", "font-size": 15, style: d.hazir ? "fill:#10201f;font-weight:600" : "" }, d.k));
      d.c.forEach(function (c) { gez(c, y + 62, [x, y]); });
    })(kok, 24, null);
    I.bosalt(svgK); svgK.appendChild(s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "fib(" + n + ") çağrı ağacı, " + say + " çağrı", style: "min-width:" + Math.min(W, 820) + "px;max-height:30rem" }, alt, u));
    etk.textContent = n;
    not.textContent = "fib(" + n + ") = " + kok.v + ". Toplam " + say + " çağrı yapıldı" + (hafiza ? "; mavi düğümler daha önce hesaplandığı için doğrudan yanıtlandı." : ". Turuncu çerçeveliler birden çok kez hesaplandı" + (kere[2] > 1 ? "; yalnızca fib(2) " + kere[2] + " kez soruldu." : ".")) + (n === 7 && !hafiza ? " fib(40) için bu sayı 330 milyonu geçer." : "");
  }
  ciz();
})(window.Isleyis);
