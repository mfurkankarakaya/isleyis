(function (I) {
  "use strict";
  var el = I.el, s = I.s;
  /* Yerinde mi, yeni mi? */
  (function () {
    var kap = I.sec("#metotlar"), ILK = ["mi", "do", "sol", "re"];
    var M = [["push(\"fa\")", function (d) { return d.push("fa"); }, "Sona ekler, yeni uzunluğu döndürür."], ["pop()", function (d) { return d.pop(); }, "Sondan alır ve alınanı döndürür."], ["shift()", function (d) { return d.shift(); }, "Baştan alır; kuyruklarda işe yarar."],
      ["slice(1, 3)", function (d) { return d.slice(1, 3); }, "1. sıradan 3. sıraya kadar (3 dâhil değil) bir parça verir."], ["splice(1, 2)", function (d) { return d.splice(1, 2); }, "Adı slice'a benzer ama diziden keser. Kesilenleri döndürür."],
      ["concat([\"si\"])", function (d) { return d.concat(["si"]); }, "İki diziyi birleştirip yeni dizi verir."], ["sort()", function (d) { return d.sort(); }, "Yerinde sıralar ve aynı diziyi döndürür; dönen değere bakıp kopya sanma."], ["reverse()", function (d) { return d.reverse(); }, "Yerinde ters çevirir."],
      ["indexOf(\"sol\")", function (d) { return d.indexOf("sol"); }, "Kaçıncı sırada olduğunu söyler, yoksa -1."], ["includes(\"la\")", function (d) { return d.includes("la"); }, "Var mı yok mu?"], ["join(\"-\")", function (d) { return d.join("-"); }, "Araya metin koyup birleştirir. Tersi: \"a-b\".split(\"-\")"]];
    var dug = el("div", { class: "sira" }), son = el("div", { class: "metot-son", "aria-live": "polite" });
    M.forEach(function (m, i) { dug.appendChild(el("button", { type: "button", style: "font-family:var(--kod)", onclick: function () { goster(i); } }, m[0])); });
    function satir(d, eski) { return el("span", { class: "hucreler" }, d.map(function (x) { return el("span", { class: "hucre" + (eski && eski.indexOf(x) < 0 ? " yeni" : "") }, JSON.stringify(x)); }), d.length ? null : "[ ]"); }
    function goster(i) {
      I.hepsi("button", dug).forEach(function (b, j) { b.setAttribute("aria-pressed", String(i === j)); });
      var d = ILK.slice(), r = M[i][1](d), degisti = JSON.stringify(d) !== JSON.stringify(ILK); I.bosalt(son);
      son.appendChild(el("dl", {}, el("dt", {}, "önce"), el("dd", {}, satir(ILK)), el("dt", {}, "notalar." + M[i][0]), el("dd", {}, Array.isArray(r) ? satir(r) : I.satirYaz ? el("span", { class: "hucre t-" + I.bicim(r, 1)[0][0] }, I.bicim(r, 1)[0][1]) : ""), el("dt", {}, "sonra"), el("dd", {}, satir(d, ILK))));
      son.appendChild(el("p", {}, el("b", { class: degisti ? "t-hata" : "" }, degisti ? "Asıl dizi değişti. " : "Asıl dizi aynı kaldı. "), M[i][2]));
    }
    kap.appendChild(dug); kap.appendChild(son); goster(3);
    kap.appendChild(el("style", {}, ".metot-son dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.6rem 1.2rem;align-items:center;margin:1.2rem 0}.metot-son dt{font-family:var(--kod);color:var(--soluk);overflow-wrap:anywhere}.metot-son dd{margin:0}.hucreler{display:flex;flex-wrap:wrap;gap:3px}.hucre{font-family:var(--kod);background:var(--yuzey-2);padding:.3rem .7rem;border-radius:4px;display:inline-block}.hucreler .hucre{color:var(--t-metin)}.hucre.yeni{outline:2px solid var(--simdi)}@media(max-width:520px){.metot-son dl{grid-template-columns:minmax(0,1fr);gap:.2rem}.metot-son dd{margin-bottom:.6rem}}"));
  })();

  /* Başvuru okları */
  (function () {
    var kap = I.sec("#oklar"), a, b, not = el("p", { class: "sonuc", "aria-live": "polite" }), svgK = el("div", { class: "kaydir" });
    function kopya(o) { return { can: o.can, canta: o.canta }; }
    var K = [
      ["b = a", function () { b = a; return "Yeni nesne oluşmadı. b, a'nın gösterdiği nesneyi gösteriyor."; }],
      ["b = { ...a }", function () { b = kopya(a); return "Yeni bir dış nesne oluştu, ama içindeki çanta hâlâ ortak: yüzeysel kopya."; }],
      ["b = derinKopya(a)", function () { b = { can: a.can, canta: a.canta.slice() }; return "Çanta da kopyalandı; artık hiçbir şey ortak değil. Hazır işlevin adı structuredClone."; }],
      ["b.can -= 1", function () { b.can -= 1; return a === b ? "Tek nesne var, o yüzden a.can da " + a.can + " oldu." : "Yalnızca b'nin nesnesi değişti."; }],
      ["b.canta.push(\"ip\")", function () { b.canta.push("ip"); return a.canta === b.canta ? (a === b ? "Aynı nesne, aynı çanta: a da görüyor." : "Dış nesneler ayrı ama çanta ortak! a'nın çantasına da ip girdi.") : "Çantalar ayrı; a etkilenmedi."; }],
      ["a === b", function () { return "a === b → " + (a === b) + ". " + (a === b ? "İki ok aynı kutuya gidiyor." : "İçerikleri benzese de kutular farklı."); }],
      ["Baştan", function () { a = { can: 3, canta: ["harita"] }; b = { can: 5, canta: ["pusula"] }; return "İki ayrı oyuncu, iki ayrı çanta."; }]
    ];
    kap.appendChild(el("div", { class: "sira" }, K.map(function (k, i) { return el("button", { type: "button", style: i < 6 ? "font-family:var(--kod)" : "", onclick: function () { not.textContent = k[1](); ciz(); } }, k[0]); })));
    kap.appendChild(svgK); kap.appendChild(not);
    function ciz() {
      var c = [], tek = a === b;
      function ok(x1, y1, x2, y2, r) { c.push(s("path", { d: "M" + x1 + " " + y1 + "C" + (x1 + 60) + " " + y1 + " " + (x2 - 60) + " " + y2 + " " + (x2 - 9) + " " + y2, fill: "none", stroke: r, "stroke-width": 3 }), s("path", { d: "M" + x2 + " " + y2 + "l-13 -7v14z", fill: r })); }
      function ad(m, y) { c.push(s("rect", { x: 10, y: y - 22, width: 60, height: 44, rx: 6, fill: "#283736" }), s("text", { x: 40, y: y + 7, "text-anchor": "middle", class: "kodyazi", "font-size": 20 }, m)); }
      function nesne(o, y) { c.push(s("rect", { x: 200, y: y - 45, width: 190, height: 90, rx: 8, fill: "#182221", stroke: "#cfb9f2", "stroke-width": 2 }), s("text", { x: 218, y: y - 10, class: "kodyazi", "font-size": 18 }, "can: ", s("tspan", { style: "fill:#f3d27a" }, o.can)), s("text", { x: 218, y: y + 26, class: "kodyazi", "font-size": 18 }, "canta:"), s("circle", { cx: 306, cy: y + 20, r: 6, fill: "#cfb9f2" })); }
      function canta(l, y) { var m = l.length > 3 ? l.slice(0, 2).concat("… (" + l.length + ")") : l; c.push(s("rect", { x: 520, y: y - 24, width: 200, height: 48, rx: 8, fill: "#182221", stroke: "#cfb9f2", "stroke-width": 2 }), s("text", { x: 620, y: y + 6, "text-anchor": "middle", class: "kodyazi", "font-size": 16, style: "fill:#b8dc92" }, m.join(", "))); }
      var ya = tek ? 115 : 60, yb = tek ? 115 : 180; nesne(a, ya); if (!tek) nesne(b, yb); ad("a", 60); ad("b", 180); ok(70, 60, 198, ya, "#ebe8dc"); ok(70, 180, 198, yb, "#ebe8dc");
      var ortak = a.canta === b.canta, ca = ortak ? 125 : 70, cb = 195; canta(a.canta, ca); if (!ortak) canta(b.canta, cb); ok(312, ya + 20, 518, ca, "#cfb9f2"); if (!tek) ok(312, yb + 20, 518, ortak ? ca : cb, "#cfb9f2");
      I.bosalt(svgK); svgK.appendChild(s("svg", { viewBox: "0 0 730 240", role: "img", "aria-label": tek ? "a ve b aynı nesneyi gösteriyor" : "a ve b ayrı nesneleri gösteriyor" + (ortak ? ", çanta ortak" : ""), style: "min-width:560px" }, c));
    }
    not.textContent = K[6][1](); ciz();
  })();
})(window.Isleyis);
