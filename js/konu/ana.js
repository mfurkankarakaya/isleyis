/* Ana sayfa: konu listesi haritadan üretilir. */
(function (I) {
  "use strict";
  var el = I.el, biten = I.bitenler(), kap = I.sec("#harita");
  I.bolumler.forEach(function (b) {
    kap.appendChild(el("section", { class: "bolum" }, el("div", {}, el("h2", {}, b.ad), el("p", {}, b.ozet)),
      el("ol", {}, b.konular.map(function (k) {
        return el("li", {}, el("a", { href: I.yol(k.id) }, el("span", { class: "no" }, k.no), el("span", {}, el("strong", {}, k.ad), el("span", { class: "ozet" }, k.ozet)),
          el("span", { class: "oyna" }, k.oyna), biten.indexOf(k.id) >= 0 ? el("span", { class: "bitti", "aria-label": "Bitirdin" }, "✔") : null));
      }))));
  });
  var sonraki = I.konular.filter(function (k) { return biten.indexOf(k.id) < 0; })[0];
  if (biten.length && sonraki) { var d = I.sec("#basla"); d.href = I.yol(sonraki.id); d.textContent = "Kaldığın yer: " + sonraki.ad; }
})(window.Isleyis);
