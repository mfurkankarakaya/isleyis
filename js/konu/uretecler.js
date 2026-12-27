(function (I) {
  "use strict";
  var el = I.el;
  /* Üreteç kumandası */
  (function () {
    var kap = I.sec("#kumanda"), KOD = "function* geriSay(n) {\n  while (n > 0) {\n    yield n;\n    n--;\n  }\n  return \"kalkış\";\n}\nlet k = geriSay(3);", n = 3, durum = 0, log = [];
    var kod = el("div", { class: "adim-kod", style: "border:0;margin-bottom:.8rem", tabindex: "0", role: "group", "aria-label": "Üreteç kodu" }), gecmis = el("div", { class: "cikti" }), not = el("p", { class: "sonuc", "aria-live": "polite" });
    I.dil.boya(KOD).split("\n").forEach(function (h, i) { kod.appendChild(el("div", {}, el("span", { class: "sn" }, i + 1), el("span", { html: h }))); });
    var ileri = el("button", { type: "button", class: "ana", style: "font-family:var(--kod)", onclick: function () {
      var r; if (durum === 1) n--; if (durum < 2) { if (n > 0) { durum = 1; r = "{ value: " + n + ", done: false }"; } else { durum = 2; r = "{ value: \"kalkış\", done: true }"; } } else { durum = 3; r = "{ value: undefined, done: true }"; }
      log.push(r); ciz();
    } }, "k.next()");
    [kod, gecmis, not, el("div", { class: "sira" }, ileri, el("button", { type: "button", onclick: function () { n = 3; durum = 0; log = []; ciz(); } }, "Yeni kumanda"))].forEach(function (x) { kap.appendChild(x); });
    function ciz() {
      [].forEach.call(kod.children, function (d, i) { d.classList.toggle("etkin", i === [7, 2, 5, -1][durum]); });
      I.bosalt(gecmis); log.forEach(function (r) { gecmis.appendChild(el("div", { html: "k.next() → " + I.dil.boya(r) })); });
      not.textContent = ["geriSay(3) çağrıldı ama gövdenin tek satırı bile çalışmadı. Elinde yalnızca kumanda var.", "yield satırında dondu. n = " + n + " bellekte duruyor; dünya bu arada başka işlere bakabilir.", "Döngü bitti, return değeri done: true ile geldi. for/of bu son değeri göstermez.", "Bitmiş üreteç hep aynı cevabı verir."][durum];
    }
    ciz();
  })();
})(window.Isleyis);
