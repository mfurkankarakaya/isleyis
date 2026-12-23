(function (I) {
  "use strict";
  var el = I.el;
  /* Bit anahtarları */
  (function () {
    var kap = I.sec("#bit"), bit = [0, 1, 0, 0, 1, 0, 1, 1];
    var sira = el("div", { class: "sira bitler" }), sonuc = el("div", { class: "iki" });
    var d = bit.map(function (b, i) {
      var g = el("button", { type: "button", "aria-pressed": "false", onclick: function () { bit[i] ^= 1; ciz(); } });
      sira.appendChild(el("div", { class: "bit" }, g, el("small", { class: "solgun" }, 1 << (7 - i)))); return g;
    });
    function ciz() {
      var n = 0; bit.forEach(function (b, i) { n += b << (7 - i); d[i].textContent = b; d[i].setAttribute("aria-pressed", String(!!b)); d[i].setAttribute("aria-label", (1 << (7 - i)) + " ağırlıklı bit: " + b); });
      var parca = bit.map(function (b, i) { return b ? 1 << (7 - i) : 0; }).filter(Boolean).join(" + ") || "0";
      I.bosalt(sonuc);
      sonuc.appendChild(el("p", {}, "Sayı olarak: ", el("span", { class: "buyuk t-sayi" }, n), el("br"), el("span", { class: "solgun" }, parca)));
      sonuc.appendChild(el("p", {}, "Karakter olarak: ", el("span", { class: "buyuk t-metin" }, n > 32 && n !== 127 && !(n > 127 && n < 161) ? "\"" + String.fromCharCode(n) + "\"" : "görünmez denetim karakteri"), el("br"), "Mantık olarak: ", el("span", { class: "buyuk t-mantik" }, String(!!n))));
    }
    kap.appendChild(sira); kap.appendChild(sonuc); ciz();
    kap.appendChild(el("style", {}, ".bit{display:grid;justify-items:center;gap:.2rem}.bit button{font:600 1.3rem var(--kod);width:3rem;height:3.6rem}#bit .iki{margin-top:1rem}"));
  })();

  /* Metin röntgeni */
  (function () {
    var kap = I.sec("#metin"), g = el("input", { id: "metin-giris", value: "Işık 🎵 şöyle", maxlength: 40, autocomplete: "off" }), al = el("div", { class: "harfler" }), oz = el("p", {});
    function ciz() {
      I.bosalt(al); var m = g.value;
      Array.from(m).forEach(function (h) {
        var par = []; for (var i = 0; i < h.length; i++) par.push(h.charCodeAt(i));
        al.appendChild(el("div", { class: "harf" + (par.length > 1 ? " cift" : "") }, el("b", {}, h === " " ? "␣" : h), el("small", {}, par.join(" "))));
      });
      I.bosalt(oz); oz.appendChild(document.createTextNode("Gözle görülen karakter: ")); oz.appendChild(el("b", { class: "t-sayi" }, Array.from(m).length)); oz.appendChild(document.createTextNode(" · length: ")); oz.appendChild(el("b", { class: "t-sayi" }, m.length));
      if (Array.from(m).length !== m.length) oz.appendChild(document.createTextNode(". İki numaralı kutular iki parça yer kaplıyor; for/of ve [...metin] bunları bölmeden gezer."));
    }
    g.addEventListener("input", ciz); kap.appendChild(g); kap.appendChild(al); kap.appendChild(oz); ciz();
    kap.appendChild(el("style", {}, "#metin input{width:100%;max-width:26rem}.harfler{display:flex;flex-wrap:wrap;gap:.35rem;margin:1rem 0}.harf{background:var(--yuzey);border-radius:6px;padding:.3rem .55rem;text-align:center;min-width:2.8rem}.harf b{display:block;font:500 1.4rem/1.4 var(--yazi);color:var(--t-metin)}.harf small{font:.82rem var(--kod);color:var(--soluk)}.harf.cift{outline:2px solid var(--simdi)}"));
  })();

  /* Dönüşüm makinesi */
  (function () {
    var kap = I.sec("#makine");
    var D = [["5", 5], ["0", 0], ["\"5\"", "5"], ["\"\"", ""], ["\"beş\"", "beş"], ["\"10\"", "10"], ["true", true], ["false", false], ["null", null], ["undefined", undefined], ["NaN", NaN]];
    var O = ["+", "-", "*", "==", "===", "<", "&&", "||", "??"];
    function secim(l, i, ad) { return el("select", { "aria-label": ad, onchange: ciz }, l.map(function (x, j) { return el("option", { value: j, selected: j === i }, Array.isArray(x) ? x[0] : x); })); }
    var a = secim(D, 2, "Sol değer"), o = secim(O, 0, "İşleç"), b = secim(D, 0, "Sağ değer"), son = el("span", { class: "buyuk", "aria-live": "polite" }), adim = el("ol", {});
    kap.appendChild(el("div", { class: "sira" }, a, o, b, el("span", { class: "buyuk" }, "="), son)); kap.appendChild(adim);
    kap.appendChild(el("style", {}, "#makine select{font:600 1.15rem var(--kod)}#makine ol{margin-top:1rem;min-height:7em}"));
    function yaz(v) { return I.bicim(v, 1); }
    function m(v) { return yaz(v)[0][1]; }
    function tur(v) { return v === null ? "null" : typeof v; }
    function mant(v) { return v ? "doğru sayılır" : "yanlış sayılır (yanlış sayılanlar: false, 0, \"\", null, undefined, NaN)"; }
    function sayiya(v, l) { var n = Number(v); if (typeof v !== "number") l.push(m(v) + " sayıya çevrildi: " + m(n) + (v === null ? " (null sayıya 0 olur)" : v === undefined ? " (undefined'ın sayı karşılığı yoktur)" : v === "" ? " (boş metin 0 olur)" : typeof v === "string" && isNaN(n) ? " (bu metin sayı gibi okunmuyor)" : "")); return n; }
    function ciz() {
      var x = D[a.value][1], y = D[b.value][1], op = O[o.value], l = [], s;
      if (op === "+") {
        if (typeof x === "string" || typeof y === "string") { l.push("+ işlecinin bir yanında metin var, o yüzden toplama değil birleştirme yapılır."); [x, y].forEach(function (v) { if (typeof v !== "string") l.push(m(v) + " metne çevrildi: " + m(String(v))); }); }
        else { l.push("Metin yok; iki yan da sayıya çevrilip toplanır."); sayiya(x, l); sayiya(y, l); } s = x + y;
      } else if (op === "-" || op === "*") { l.push(op + " yalnızca sayılarla çalışır; iki yan da sayıya çevrilir."); sayiya(x, l); sayiya(y, l); s = op === "-" ? x - y : x * y; }
      else if (op === "===") { l.push("=== dönüşüm yapmaz. Önce türlere bakar: " + tur(x) + " ve " + tur(y) + "."); s = x === y; l.push(typeof x !== typeof y || (x === null) !== (y === null) ? "Türler farklı, sonuç doğrudan false." : x !== x || y !== y ? "NaN hiçbir şeye, kendisine bile eşit değildir." : "Türler aynı, değerler karşılaştırılır."); }
      else if (op === "==") {
        s = x == y;
        if (x == null || y == null) l.push(s ? "null ve undefined, == için birbirine eşittir." : "null ve undefined yalnızca birbirine eşittir; sayıya çevrilmezler.");
        else if (typeof x === typeof y) l.push(x !== x || y !== y ? "NaN kendisine bile eşit değildir." : "Türler aynı, dönüşüme gerek yok; doğrudan karşılaştırılır.");
        else { l.push("Türler farklı. == iki yanı da sayıya çevirerek uzlaştırır."); sayiya(x, l); sayiya(y, l); }
      } else if (op === "<") {
        s = x < y;
        if (typeof x === "string" && typeof y === "string") l.push("İki yan da metin: karakter numaralarına göre soldan sağa karşılaştırılır. Bu yüzden \"10\" < \"5\" doğrudur.");
        else { l.push("En az bir yan metin değil; ikisi de sayıya çevrilir."); var p = sayiya(x, l), q = sayiya(y, l); if (p !== p || q !== q) l.push("NaN içeren her sıralama karşılaştırması false verir."); }
      } else if (op === "??") { s = x ?? y; l.push(x == null ? "Sol taraf " + m(x) + ", yani boş. Sağdaki değer alınır." : "Sol taraf null ya da undefined değil; olduğu gibi kalır, sağ taraf hiç hesaplanmaz."); }
      else { s = op === "&&" ? x && y : x || y; l.push("Sol taraf (" + m(x) + ") " + mant(x) + "."); l.push(op === "&&" ? (x ? "&& soldan geçti, sonuç sağdaki değer." : "&& ilk yanlışta durur, sonuç soldaki değer. Sağ taraf hesaplanmaz.") : (x ? "|| ilk doğruda durur, sonuç soldaki değer. Sağ taraf hesaplanmaz." : "|| aradığını solda bulamadı, sonuç sağdaki değer.")); }
      var r = yaz(s)[0]; son.textContent = r[1]; son.className = "buyuk t-" + r[0];
      l.push("Sonuç: " + r[1] + ", türü " + typeof s + (s === null ? " (typeof null'ın \"object\" vermesi dilin ilk günlerinden kalma bir hatadır)" : "") + ".");
      I.bosalt(adim); l.forEach(function (t) { adim.appendChild(el("li", {}, t)); });
    }
    ciz();
  })();
})(window.Isleyis);
