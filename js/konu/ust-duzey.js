(function (I) {
  "use strict";
  var el = I.el, kap = I.sec("#bant-kutu");
  var S = [["Kırık Pusula", "rock", 214], ["Gece Vapuru", "caz", 312], ["Üç Çay", "halk", 187], ["Asfalt", "rock", 176], ["Yağmur Provası", "caz", 268], ["Bozkır Hızı", "rock", 241], ["Ninni 2", "halk", 142]].map(function (x) { return { ad: x[0], tur: x[1], sure: x[2] }; });
  var F = [["hepsi", null, function () { return true; }], ["yalnızca rock", "s => s.tur === \"rock\"", function (s) { return s.tur === "rock"; }], ["200 saniyeden uzun", "s => s.sure > 200", function (s) { return s.sure > 200; }], ["adı Y'den önce başlayan", "s => s.ad < \"Y\"", function (s) { return s.ad < "Y"; }]];
  var M = [["olduğu gibi", null, function (s) { return s; }], ["süresi", "s => s.sure", function (s) { return s.sure; }], ["adı", "s => s.ad", function (s) { return s.ad; }], ["dakikası", "s => Math.round(s.sure / 60)", function (s) { return Math.round(s.sure / 60); }]];
  var R = [["yok", null, null], ["topla", "(a, b) => a + b, 0", function (d) { return d.reduce(function (a, b) { return a + b; }, 0); }], ["say", "(a) => a + 1, 0", function (d) { return d.length; }], ["en büyüğü", "(a, b) => b > a ? b : a", function (d) { return d.length ? d.reduce(function (a, b) { return b > a ? b : a; }) : undefined; }]];
  function sec(L, i, ad) { return el("label", { class: "istasyon-ad" }, el("code", {}, ad), el("select", { onchange: ciz }, L.map(function (x, j) { return el("option", { value: j, selected: i === j }, x[0]); }))); }
  var f = sec(F, 1, "filter"), m = sec(M, 1, "map"), r = sec(R, 1, "reduce"), bant = el("div", { class: "bant" }), kod = el("pre", {}, el("code", {})), not = el("p", { class: "sonuc", "aria-live": "polite" });
  kap.appendChild(el("div", { class: "sira" }, f, m, r)); kap.appendChild(bant); kap.appendChild(kod); kap.appendChild(not);
  function kart(x, elendi) { return typeof x === "object" ? el("span", { class: "parca" + (elendi ? " elendi" : "") }, el("b", {}, x.ad), " ", el("small", {}, x.tur + ", " + x.sure + " sn")) : el("span", { class: "parca buyukce t-" + (typeof x === "string" ? "metin" : "sayi") }, typeof x === "string" ? JSON.stringify(x) : x); }
  function ciz() {
    var i = [f, m, r].map(function (x) { return +I.sec("select", x).value; }), a = S.filter(F[i[0]][2]), b = a.map(M[i[1]][2]);
    I.bosalt(bant);
    function kolon(ad, ic) { bant.appendChild(el("div", {}, el("h4", {}, ad), el("div", { class: "parcalar" }, ic))); }
    kolon("filter: " + S.length + " girdi, " + a.length + " çıktı", S.map(function (x) { return kart(x, a.indexOf(x) < 0); }));
    kolon("map: " + b.length + " parça", b.length ? b.map(function (x) { return kart(x); }) : ["boş dizi"]);
    var o = i[2] ? R[i[2]][2](b) : null, sacma = i[2] === 1 && typeof b[0] !== "number" && b.length;
    if (i[2]) kolon("reduce: tek değer", el("span", { class: "parca buyuk t-" + I.bicim(o, 1)[0][0] }, I.bicim(o, 1).map(function (x) { return x[1]; }).join("").slice(0, 90)));
    kod.firstChild.innerHTML = I.dil.boya((i[2] ? "let sonuc = " : "let liste = ") + "sarkilar" + (F[i[0]][1] ? "\n  .filter(" + F[i[0]][1] + ")" : "") + (M[i[1]][1] ? "\n  .map(" + M[i[1]][1] + ")" : "") + (i[2] ? "\n  .reduce(" + R[i[2]][1] + ")" : "") + ";");
    not.textContent = sacma ? "Toplama metne dönüştü, çünkü banttan sayı gelmiyor. map istasyonunda “süresi”ni seç." : i[2] === 3 && i[1] === 0 ? "Nesneler > ile anlamlı karşılaştırılamaz; reduce ilk elemanda takılı kaldı. Önce map ile bir sayı çıkar." : !i[2] ? "reduce olmadan sonuç hâlâ bir dizidir; zincire başka metotlar eklenebilir." : "Asıl çalma listesi hâlâ " + S.length + " şarkı; banttaki hiçbir istasyon ona dokunmadı.";
  }
  kap.appendChild(el("style", {}, ".istasyon-ad{display:flex;align-items:center;gap:.5rem}.bant{display:grid;grid-template-columns:1.25fr 1fr .8fr;gap:1.2rem;margin:1.2rem 0}.bant h4{font-size:1rem;color:var(--soluk);font-weight:500;margin-bottom:.5rem}.parcalar{display:flex;flex-direction:column;gap:.3rem;align-items:flex-start}.parca{background:var(--yuzey);border-left:4px solid var(--t-nesne);padding:.3rem .7rem;border-radius:4px;max-width:100%;overflow-wrap:anywhere}.parca small{color:var(--soluk)}.parca.elendi{opacity:.8;border-left-color:var(--cizgi);text-decoration:line-through}.parca.buyukce{font-family:var(--kod);border-left-color:currentColor}@media(max-width:760px){.bant{grid-template-columns:minmax(0,1fr)}}"));
  ciz();
})(window.Isleyis);
