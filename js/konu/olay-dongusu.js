(function (I) {
  "use strict";
  var el = I.el;
  /* Kuyruk benzetimi: programlar işlem listesi olarak verilir, motor kuralı uygular. ["yaz", x] ["zaman", ad, liste] ["soz", ad, liste] */
  (function () {
    var kap = I.sec("#benzetim");
    var P = [
      { ad: "Klasik soru", kod: "console.log(\"A\");\nsetTimeout(() => console.log(\"B\"));\nPromise.resolve().then(() => console.log(\"C\"));\nconsole.log(\"D\");", l: [["yaz", "A", 1], ["zaman", "B yaz", [["yaz", "B", 2]], 2], ["soz", "C yaz", [["yaz", "C", 3]], 3], ["yaz", "D", 4]] },
      { ad: "Mikro doğuran mikro", kod: "setTimeout(() => console.log(\"görev\"));\nPromise.resolve().then(() => {\n  console.log(\"mikro 1\");\n  Promise.resolve().then(() => console.log(\"mikro 2\"));\n});\nconsole.log(\"ana\");", l: [["zaman", "görev", [["yaz", "görev", 1]], 1], ["soz", "mikro 1", [["yaz", "mikro 1", 3], ["soz", "mikro 2", [["yaz", "mikro 2", 4]], 4]], 2], ["yaz", "ana", 6]] },
      { ad: "Araya giren", kod: "setTimeout(() => {\n  console.log(\"1\");\n  Promise.resolve().then(() => console.log(\"2\"));\n});\nsetTimeout(() => console.log(\"3\"));\nconsole.log(\"0\");", l: [["zaman", "1. zamanlayıcı", [["yaz", "1", 2], ["soz", "2 yaz", [["yaz", "2", 3]], 3]], 1], ["zaman", "3 yaz", [["yaz", "3", 5]], 5], ["yaz", "0", 6]] }];
    var sec = 0, adimlar, i, tahmin, dogru;
    var dug = el("div", { class: "sira" }, P.map(function (p, n) { return el("button", { type: "button", onclick: function () { sec = n; kur(); } }, p.ad); }));
    var kod = el("div", { class: "adim-kod", tabindex: "0", role: "group", "aria-label": "Kod" }), tah = el("div", { class: "tahmin" }), sahne = el("div", { class: "kuyruklar" }), not = el("p", { class: "sonuc", "aria-live": "polite" });
    var geri = el("button", { type: "button", onclick: function () { i--; ciz(); } }, "Geri"), ileri = el("button", { type: "button", class: "ana", onclick: function () { i++; ciz(); } }, "Adım at");
    [dug, kod, tah, sahne, not, el("div", { class: "sira" }, geri, ileri)].forEach(function (x) { kap.appendChild(x); });
    kap.appendChild(el("style", {}, "#benzetim .adim-kod{border:0;margin:.8rem 0}.kuyruklar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem;margin:1rem 0}.kuyruk{border:2px solid var(--cizgi);border-radius:8px;padding:.6rem .8rem;min-height:5.6rem}.kuyruk>b{display:block;font:600 1rem var(--baslik);margin-bottom:.4rem}.kuyruk.etkin{border-color:var(--simdi)}.kuyruk span{display:inline-block;background:var(--yuzey-2);border-radius:4px;padding:.2rem .6rem;margin:0 .3rem .3rem 0;font-family:var(--kod);font-size:.95rem}.kuyruk.etkin span:first-of-type{background:var(--simdi);color:#22180f}.tahmin{border-top:1px solid var(--cizgi-koyu);padding-top:.8rem}@media(max-width:560px){.kuyruklar{grid-template-columns:minmax(0,1fr)}.kuyruk{min-height:0}}"));
    function kur() {
      var p = P[sec], g = [], m = [], cik = []; adimlar = []; tahmin = [];
      function foto(n, l, y, e) { adimlar.push({ n: n, l: l, y: y, e: e, g: g.map(ad), m: m.map(ad), c: cik.slice() }); } function ad(x) { return x[0]; }
      function calis(isim, l) { l.forEach(function (o) { if (o[0] === "yaz") { cik.push(o[1]); foto("“" + o[1] + "” yazıldı.", o[2], isim, "y"); } else if (o[0] === "zaman") { g.push([o[1], o[2]]); foto("Zamanlayıcı doldu sayılıyor; işi görev kuyruğunun sonuna girdi.", o[3], isim, "g"); } else { m.push([o[1], o[2]]); foto("Promise zaten sonuçlanmış; devamı mikro kuyruğa girdi.", o[3], isim, "m"); } }); }
      foto("Program henüz başlamadı.", 0, null, "y"); calis("ana program", p.l);
      while (m.length || g.length) { var x; if (m.length) { x = m.shift(); foto("Yığın boş. Önce mikro kuyruğa bakıldı: “" + x[0] + "” alındı.", 0, x[0], "y"); } else { x = g.shift(); foto("Mikro kuyruk da boş. Görev kuyruğundan bir iş alındı: “" + x[0] + "”.", 0, x[0], "y"); } calis(x[0], x[1]); }
      foto("İki kuyruk da boş; döngü yeni olay bekliyor.", 0, null, "y"); dogru = cik; i = 0;
      I.hepsi("button", dug).forEach(function (b, n) { b.setAttribute("aria-pressed", String(n === sec)); });
      I.bosalt(kod); I.dil.boya(p.kod).split("\n").forEach(function (h, n) { kod.appendChild(el("div", {}, el("span", { class: "sn" }, n + 1), el("span", { html: h }))); });
      tahminCiz(); ciz();
    }
    function tahminCiz() {
      I.bosalt(tah); var kar = dogru.slice().sort(); tah.appendChild(el("p", { style: "margin-bottom:.5rem" }, "Sence hangi sırayla yazılacak? (istersen)"));
      tah.appendChild(el("div", { class: "sira" }, kar.map(function (x) { return el("button", { type: "button", disabled: tahmin.indexOf(x) >= 0, onclick: function () { tahmin.push(x); tahminCiz(); } }, x); }), tahmin.length ? el("button", { type: "button", onclick: function () { tahmin = []; tahminCiz(); } }, "Sil") : null, el("span", {}, tahmin.length ? "Tahminin: " + tahmin.join(", ") : "")));
    }
    function ciz() {
      var a = adimlar[i]; geri.disabled = !i; ileri.disabled = i === adimlar.length - 1;
      [].forEach.call(kod.children, function (d, n) { d.classList.toggle("etkin", a.l === n + 1); });
      I.bosalt(sahne); [["Şu an çalışan", a.y ? [a.y] : [], !!a.y], ["Çıktı", a.c, false], ["Mikro görevler (önce)", a.m, false], ["Görevler (sonra, teker teker)", a.g, false]].forEach(function (k) { sahne.appendChild(el("div", { class: "kuyruk" + (k[2] ? " etkin" : "") }, el("b", {}, k[0]), k[1].map(function (x) { return el("span", {}, x); }))); });
      not.textContent = a.n + (i === adimlar.length - 1 && tahmin.length === dogru.length ? (tahmin.join() === dogru.join() ? " Tahminin birebir tuttu." : " Tahminin " + tahmin.join(", ") + " idi; doğrusu " + dogru.join(", ") + ".") : "");
    }
    kur();
  })();

  /* Üreteç kumandası */
  (function () {
    var kap = I.sec("#kumanda"), KOD = "function* geriSay(n) {\n  while (n > 0) {\n    yield n;\n    n--;\n  }\n  return \"kalkış\";\n}\nlet k = geriSay(3);", n = 3, durum = 0, log = [];
    var kod = el("div", { class: "adim-kod", tabindex: "0", role: "group", "aria-label": "Üreteç kodu" }), gecmis = el("div", { class: "cikti" }), not = el("p", { class: "sonuc", "aria-live": "polite" });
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
