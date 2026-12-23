(function (I) {
  "use strict";
  var el = I.el, s = I.s, kap = I.sec("#cekirdek"), tur = 0;
  var O = [["Toplam", "yap(\n  tanımla(toplam, 0),\n  tanımla(i, 1),\n  iken(<(i, 11),\n    yap(tanımla(toplam, +(toplam, i)),\n        tanımla(i, +(i, 1)))),\n  yaz(toplam)\n)"], ["Seçim", "yap(\n  tanımla(yaş, 13),\n  # iki daldan yalnızca biri çalışır\n  eğer(<(yaş, 18), yaz(\"yarım\"), yaz(\"tam\"))\n)"], ["Kapanış", "yap(\n  tanımla(ekle, fonk(a, fonk(b, +(a, b)))),\n  yaz(ekle(4)(5))\n)"], ["Özyineleme", "yap(\n  tanımla(çarpım, fonk(n,\n    eğer(<(n, 2), 1,\n      *(n, çarpım(-(n, 1)))))),\n  yaz(çarpım(6))\n)"]];

  function belirtec(m) { return (m.match(/#.*|"[^"]*"|[(),]|[^\s(),"]+|"/g) || []).filter(function (x) { return x[0] !== "#"; }); }
  function cozumle(b) {
    var i = 0;
    function H(m) { return new SyntaxError(m); }
    function ifade() {
      var x = b[i++], d; if (x === undefined) throw H("Program erken bitti; bir parça eksik."); if (/^[(),]$/.test(x)) throw H("Burada bir ifade bekleniyordu, “" + x + "” geldi."); if (x === "\"") throw H("Kapanmamış tırnak.");
      d = x[0] === "\"" ? { t: "deger", v: x.slice(1, -1) } : /^-?\d+(\.\d+)?$/.test(x) ? { t: "deger", v: Number(x) } : { t: "ad", v: x };
      while (b[i] === "(") { var a = []; i++; while (b[i] !== ")") { a.push(ifade()); if (b[i] === ",") i++; else if (b[i] !== ")") throw H(b[i] === undefined ? "Kapanmamış parantez." : "“" + b[i] + "” yerine virgül ya da ) bekleniyordu."); } i++; d = { t: "uygula", f: d, a: a }; }
      return d;
    }
    if (!b.length) throw H("Program boş."); var k = ifade(); if (i < b.length) throw H("Program bitti ama fazladan metin var: “" + b[i] + "”. Birden çok iş için yap(…) kullan."); return k;
  }
  var OZEL = Object.assign(Object.create(null), {
    "yap": function (a, k) { var s = false; a.forEach(function (d) { s = yurut(d, k); }); return s; },
    "eğer": function (a, k) { if (a.length !== 3) throw new SyntaxError("eğer üç parça ister: koşul, doğruysa, yanlışsa."); return yurut(a[0], k) !== false ? yurut(a[1], k) : yurut(a[2], k); },
    "iken": function (a, k) { while (yurut(a[0], k) !== false) yurut(a[1], k); return false; },
    "tanımla": function (a, k) { if (a.length !== 2 || a[0].t !== "ad") throw new SyntaxError("tanımla bir ad ve bir değer ister."); return (k[a[0].v] = yurut(a[1], k)); },
    "fonk": function (a, k) { if (!a.length) throw new SyntaxError("fonk en az bir gövde ister."); var p = a.slice(0, -1).map(function (x) { if (x.t !== "ad") throw new SyntaxError("fonk parametreleri ad olmalı."); return x.v; }); return function () { var ic = Object.create(k), g = arguments; if (g.length !== p.length) throw new TypeError("Fonksiyon " + p.length + " argüman bekliyordu, " + g.length + " geldi."); p.forEach(function (x, i) { ic[x] = g[i]; }); return yurut(a[a.length - 1], ic); }; }
  });
  function yurut(d, k) {
    if (++tur > 200000) throw new Error("200.000 işlemde bitmedi; iken koşulu hiç yanlış olmuyor olabilir.");
    if (d.t === "deger") return d.v; if (d.t === "ad") { if (d.v in k) return k[d.v]; throw new ReferenceError("Tanımsız ad: " + d.v); }
    if (d.f.t === "ad" && d.f.v in OZEL) return OZEL[d.f.v](d.a, k);
    var f = yurut(d.f, k); if (typeof f !== "function") throw new TypeError("Fonksiyon olmayan bir şey çağrıldı."); return f.apply(null, d.a.map(function (x) { return yurut(x, k); }));
  }

  var ed = I.editor(O[0][1], { ad: "Çekirdek programı", calistir: function () { isle(); }, degisti: function () { clearTimeout(b0); b0 = setTimeout(isle, 250); } }), b0;
  var bel = el("div", { class: "belirtecler" }), agac = el("div", { class: "kaydir" }), cik = el("div", { class: "cikti", "aria-live": "polite" });
  kap.appendChild(el("div", { class: "sira" }, O.map(function (o) { return el("button", { type: "button", onclick: function () { ed.yaz(o[1]); clearTimeout(b0); isle(); } }, o[0]); })));
  kap.appendChild(el("div", { class: "cek-iki" }, el("div", {}, el("p", { class: "solgun" }, "Program (yazdıkça çalışır)"), el("div", { class: "robot-ed" }, ed.dugum), cik), el("div", {}, el("p", { class: "solgun" }, "1. Belirteçler"), bel)));
  kap.appendChild(el("p", { class: "solgun", style: "margin-top:1rem" }, "2. Sözdizim ağacı")); kap.appendChild(agac);
  kap.appendChild(el("style", {}, ".cek-iki{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:1.4rem;margin-top:1rem}.cek-iki p{margin:0 0 .4rem}@media(max-width:820px){.cek-iki{grid-template-columns:minmax(0,1fr)}}.robot-ed{background:#141c1b;border-radius:8px}.belirtecler{display:flex;flex-wrap:wrap;gap:3px;font:.92rem var(--kod);max-height:19rem;overflow-y:auto}.belirtecler span{background:var(--yuzey);border-radius:3px;padding:.15rem .4rem}#cekirdek .cikti{margin-top:.6rem;border-radius:8px;border:0;min-height:3.2rem}"));
  bel.setAttribute("tabindex", "0"); bel.setAttribute("role", "group"); bel.setAttribute("aria-label", "Belirteçler");
  function isle() {
    var b = belirtec(ed.oku()), a; I.bosalt(bel); I.bosalt(cik);
    b.forEach(function (x) { bel.appendChild(el("span", { class: x[0] === "\"" ? "t-metin" : /^-?\d/.test(x) ? "t-sayi" : /^[(),]$/.test(x) ? "solgun" : x in OZEL ? "t-anahtar" : "" }, x)); });
    function hata(e) { I.satirYaz(cik, { tur: "warn", p: [[["hata", (e instanceof RangeError ? "Yığın taştı: özyineleme durmuyor." : e.message)]]] }); }
    try { a = cozumle(b); } catch (e) { hata(e); return; }
    agacCiz(a); tur = 0;
    var g = Object.create(null); g["doğru"] = true; g["yanlış"] = false; g.yaz = function (x) { I.satirYaz(cik, { p: [I.bicim(x)] }); return x; };
    [["+", function (x, y) { return x + y; }], ["-", function (x, y) { return x - y; }], ["*", function (x, y) { return x * y; }], ["/", function (x, y) { return x / y; }], ["=", function (x, y) { return x === y; }], ["<", function (x, y) { return x < y; }], [">", function (x, y) { return x > y; }]].forEach(function (x) { g[x[0]] = x[1]; });
    try { yurut(a, g); if (!cik.firstChild) cik.appendChild(el("div", { class: "solgun" }, "Program bitti; yaz(…) kullanılmadığı için çıktı yok.")); } catch (e) { hata(e); }
  }
  function agacCiz(kok) {
    var x = 0, der = 0, kut = [], bag = [];
    function etiket(d) { return d.t === "uygula" ? (d.f.t === "ad" ? d.f.v : "( )") : d.t === "ad" ? d.v : JSON.stringify(d.v); }
    function yer(d, k) { der = Math.max(der, k); var c = d.t === "uygula" ? (d.f.t === "ad" ? d.a : [d.f].concat(d.a)) : [], e = etiket(d), g = Math.max(34, e.length * 9.4 + 18), n = { e: e, g: g, k: k, t: d.t, oz: d.t === "uygula" && d.f.t === "ad" && d.f.v in OZEL, tip: typeof d.v }, bas = x; n.c = c.map(function (q) { return yer(q, k + 1); }); if (!n.c.length) { n.x = x + g / 2; x += g + 12; } else { n.x = (n.c[0].x + n.c[n.c.length - 1].x) / 2; if (n.x - g / 2 < bas) n.x = bas + g / 2; x = Math.max(x, n.x + g / 2 + 12); } kut.push(n); return n; }
    yer(kok, 0); var W = x, H = (der + 1) * 58;
    kut.forEach(function (n) { n.c.forEach(function (c) { bag.push(s("path", { d: "M" + n.x + " " + (n.k * 58 + 34) + "L" + c.x + " " + (c.k * 58 + 4), stroke: "#4b6160", "stroke-width": 2 })); }); });
    var duz = kut.map(function (n) { var r = n.t === "uygula" ? (n.oz ? "#84d0cc" : "#a6c8f7") : n.t === "deger" ? (n.tip === "number" ? "#f3d27a" : "#b8dc92") : "#ebe8dc"; return s("g", {}, s("rect", { x: n.x - n.g / 2, y: n.k * 58 + 4, width: n.g, height: 30, rx: n.t === "uygula" ? 5 : 15, fill: n.t === "uygula" ? "#334645" : "#182221", stroke: r, "stroke-width": 1.5 }), s("text", { x: n.x, y: n.k * 58 + 24, "text-anchor": "middle", class: "kodyazi", "font-size": 15, style: "fill:" + r }, n.e)); });
    I.bosalt(agac); agac.appendChild(s("svg", { viewBox: "0 0 " + W + " " + H, style: "width:" + W + "px;max-width:none", role: "img", "aria-label": "Programın sözdizim ağacı" }, bag, duz)); agac.setAttribute("tabindex", "0"); agac.setAttribute("role", "group"); agac.setAttribute("aria-label", "Sözdizim ağacı");
  }
  isle();
})(window.Isleyis);
