(function (I) {
  "use strict";
  var el = I.el, s = I.s, kap = I.sec("#arama"), kendi = false, zaman = [], bakilan = -1, sonuc = null, istek = null;
  var H = [["tekir", { ad: "\"Tekir\"" }], ["Kedi.prototype", { ses: "ƒ → \"miyav\"", tirman: "ƒ" }], ["Hayvan.prototype", { ses: "ƒ → \"...\"", tanit: "ƒ" }], ["Object.prototype", { toString: "ƒ", hasOwnProperty: "ƒ" }]];
  var svg = s("svg", { viewBox: "0 0 860 250", role: "img", "aria-label": "Prototip zinciri: tekir, Kedi.prototype, Hayvan.prototype, Object.prototype, null", style: "min-width:700px" }), not = el("p", { class: "sonuc", "aria-live": "polite" }, "Zincir soldan sağa okunur; aramalar da öyle gider.");
  var dug = el("div", { class: "sira" }, ["ad", "ses", "tanit", "toString", "uc"].map(function (a) { return el("button", { type: "button", style: "font-family:var(--kod)", onclick: function () { ara(a); } }, "tekir." + a); }),
    el("label", { class: "secim" }, el("input", { type: "checkbox", onchange: function (o) { kendi = o.target.checked; if (kendi) H[0][1].ses = "ƒ → \"mrrr\""; else delete H[0][1].ses; zaman.forEach(clearTimeout); bakilan = -1; sonuc = istek = null; ciz(); not.textContent = kendi ? "tekir artık kendi ses'ine sahip. Prototipteki yerinde duruyor ama tekir'den bakınca görünmüyor." : "Kendi metodu silindi; aramalar yeniden prototipe çıkar."; } }), "tekir.ses = kendi sesi"));
  kap.appendChild(dug); kap.appendChild(el("div", { class: "kaydir" }, svg)); kap.appendChild(not);
  function ara(a) {
    zaman.forEach(clearTimeout); zaman = []; istek = a; sonuc = null; bakilan = 0;
    (function bak() {
      if (bakilan < 4 && a in H[bakilan][1]) { sonuc = bakilan; ciz(); var g = []; for (var i = bakilan + 1; i < 4; i++) if (a in H[i][1]) g.push(H[i][0]); not.textContent = a + ", " + H[bakilan][0] + (bakilan ? " üzerinde bulundu (" + (bakilan + 1) + ". durak)." : " nesnesinin kendisinde bulundu; zincire hiç çıkılmadı.") + (g.length ? " " + g.join(" ve ") + " içindeki " + a + " gölgede kaldı." : ""); return; }
      ciz(); if (bakilan >= 4) { not.textContent = "Zincir bitti. " + a + " hiçbir yerde yok; sonuç hata değil, undefined. Hata ancak onu çağırmaya kalkarsan gelir."; return; }
      not.textContent = H[bakilan][0] + " üzerinde " + a + " yok, prototipine geçiliyor…"; zaman.push(setTimeout(function () { bakilan++; bak(); }, 700));
    })();
  }
  function ciz() {
    I.bosalt(svg);
    H.forEach(function (h, i) {
      var x = 8 + i * 200, ak = i === sonuc, bk = i <= bakilan && !ak, an = Object.keys(h[1]);
      svg.appendChild(s("rect", { x: x, y: 40, width: 172, height: 150, rx: i ? 6 : 16, fill: "#1f2b2a", stroke: ak ? "#ffb07a" : bk ? "#b9c4bc" : "#4b6160", "stroke-width": ak ? 4 : 2, "stroke-dasharray": bk ? "7 5" : null }));
      svg.appendChild(s("text", { x: x + 86, y: 28, "text-anchor": "middle", class: "kodyazi", "font-size": 15, style: i ? "fill:#b9c4bc" : "" }, h[0]));
      an.forEach(function (a, j) { var v = ak && a === istek, g = sonuc !== null && i > sonuc && a === istek; if (v) svg.appendChild(s("rect", { x: x + 8, y: 54 + j * 36, width: 156, height: 32, rx: 4, fill: "#ffb07a" })); svg.appendChild(s("text", { x: x + 16, y: 75 + j * 36, class: "kodyazi", "font-size": 14, style: v ? "fill:#22180f;font-weight:600" : g ? "text-decoration:line-through;fill:#a9b8b1" : "" }, a + ": ", s("tspan", { style: v ? "fill:#22180f" : h[1][a][0] === "ƒ" ? "fill:#a6c8f7" : "fill:#b8dc92" }, h[1][a]))); });
      svg.appendChild(s("path", { d: "M" + (x + 172) + " 115h" + (i < 3 ? 19 : 16) + "m-9 -6l9 6l-9 6", fill: "none", stroke: "#ebe8dc", "stroke-width": 2.5 }));
    });
    svg.appendChild(s("text", { x: 802, y: 121, class: "kodyazi", "font-size": 17, style: bakilan >= 4 ? "fill:#ffb07a;font-weight:700" : "fill:#a9b8b1" }, "null"));
    svg.appendChild(s("text", { x: 94, y: 222, "text-anchor": "middle", "font-size": 14, style: "fill:#b9c4bc" }, "nesnenin kendisi")); svg.appendChild(s("text", { x: 494, y: 222, "text-anchor": "middle", "font-size": 14, style: "fill:#b9c4bc" }, "paylaşılan metotlar"));
  }
  ciz();
})(window.Isleyis);
