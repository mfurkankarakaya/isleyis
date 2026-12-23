(function (I) {
  "use strict";
  var el = I.el, K = I.sec("#konsol-tezgah"), S = I.sec("#sayfa-tezgah"), O = [
    ["Sıralama", "// Seçmeli sıralama: en küçüğü bul, başa koy.\nlet sayilar = [5, 2, 8, 1];\nfor (let i = 0; i < sayilar.length - 1; i++) {\n  let en = i;\n  for (let j = i + 1; j < sayilar.length; j++) {\n    if (sayilar[j] < sayilar[en]) en = j;\n  }\n  [sayilar[i], sayilar[en]] = [sayilar[en], sayilar[i]];\n}\nconsole.log(sayilar);"],
    ["Hanoi kuleleri", "let hamle = 0;\nfunction tasi(n, nereden, nereye, ara) {\n  if (n === 0) return;\n  tasi(n - 1, nereden, ara, nereye);\n  hamle++;\n  console.log(`${n}. halka: ${nereden} → ${nereye}`);\n  tasi(n - 1, ara, nereye, nereden);\n}\ntasi(3, \"A\", \"C\", \"B\");\nconsole.log(hamle, \"hamle\");"],
    ["Bağlı liste", "class Halka {\n  constructor(deger, sonraki) {\n    this.deger = deger;\n    this.sonraki = sonraki;\n  }\n}\nlet liste = null;\nfor (let d of [\"üç\", \"iki\", \"bir\"]) {\n  liste = new Halka(d, liste);\n}\nfor (let h = liste; h; h = h.sonraki) {\n  console.log(h.deger);\n}"],
    ["Zar istatistiği", "// Altı bin zar: dağılım düz mü?\nlet sayim = Array(6).fill(0);\nfor (let i = 0; i < 6000; i++) {\n  sayim[Math.floor(Math.random() * 6)]++;\n}\nsayim.forEach((n, i) => {\n  console.log(i + 1, \"█\".repeat(n / 40), n);\n});"],
    ["Geri sayım", "const bekle = ms => new Promise(coz => setTimeout(coz, ms));\nfor (let n = 3; n > 0; n--) {\n  console.log(n);\n  await bekle(600);\n}\nconsole.log(\"Başla!\");"]];
  I.sec("#ornekler").appendChild(el("div", { class: "sira" }, O.map(function (o) { return el("button", { type: "button", onclick: function () { K.editorler.js.yaz(o[1]); sakla(); } }, o[0]); })));
  I.sec("#ornekler").appendChild(el("p", { class: "solgun", style: "margin-top:.8rem" }, "Seçtiğin örnek konsol tezgâhına gelir ve oradaki kodun yerine geçer."));
  var saat; function sakla() { clearTimeout(saat); saat = setTimeout(function () { I.depo.yaz({ taslak: { konsol: K.editorler.js.oku(), html: S.editorler.html.oku(), css: S.editorler.css.oku(), js: S.editorler.js.oku() } }); }, 400); }
  var t = I.depo.oku().taslak; if (t && typeof t === "object") { if (typeof t.konsol === "string") K.editorler.js.yaz(t.konsol); ["html", "css", "js"].forEach(function (d) { if (typeof t[d] === "string") S.editorler[d].yaz(t[d]); }); }
  [K, S].forEach(function (k) { k.addEventListener("input", sakla); k.addEventListener("click", sakla); });
})(window.Isleyis);
