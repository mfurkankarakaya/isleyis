(function (I) {
  "use strict";
  var el = I.el, kap = I.sec("#evler");
  var ODA = [
    { ad: "Genel", kod: "let birim = \"gram\";\nconst olcek = 2;", v: { birim: "\"gram\"", olcek: "2" } },
    { ad: "tarif(yemek)", kod: "function tarif(yemek) {\n  let miktar = 100;", v: { yemek: "\"pilav\"", miktar: "100" } },
    { ad: "if bloğu", kod: "  if (yemek === \"pilav\") {\n    let miktar = 250;\n    // buradasın", v: { miktar: "250" } }
  ];
  var kutu = [], ust = kap, zaman = [];
  ODA.forEach(function (o) {
    var k = el("div", { class: "oda" }, el("b", {}, o.ad), el("pre", {}, el("code", { html: I.dil.boya(o.kod) })), el("div", { class: "sira" }, Object.keys(o.v).map(function (a) { return el("span", { class: "esya", "data-a": a }, a + ": " + o.v[a]); })));
    ust.appendChild(k); ust = k; kutu.push(k);
  });
  var not = el("p", { class: "sonuc", "aria-live": "polite" }, "Henüz bir ad aramadın."), dug = el("div", { class: "sira" });
  ["miktar", "yemek", "birim", "tuz"].forEach(function (a) {
    dug.appendChild(el("button", { type: "button", "aria-pressed": "false", onclick: function (o) { ara(a, o.currentTarget); } }, a));
  });
  kap.insertBefore(dug, kutu[0]); kap.insertBefore(not, kutu[0]);
  function ara(a, b) {
    zaman.forEach(clearTimeout); zaman = []; I.hepsi("button", dug).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    kutu.forEach(function (k) { k.classList.remove("bak", "bulundu", "golge"); });
    I.hepsi(".esya", kap).forEach(function (e) { e.classList.remove("var", "golgede"); });
    var i = 2, soz = [];
    (function bak() {
      var o = ODA[i], var_ = a in o.v; kutu[i].classList.add(var_ ? "bulundu" : "bak");
      soz.push(o.ad + (var_ ? ": burada!" : ": yok"));
      if (var_) {
        I.sec('[data-a="' + a + '"]', kutu[i]).classList.add("var"); var dis = [];
        for (var j = i - 1; j >= 0; j--) if (a in ODA[j].v) { dis.push(ODA[j]); I.hepsi('.oda > .sira > [data-a="' + a + '"]', kutu[j].parentNode).forEach(function (e) { if (e.parentNode.parentNode === kutu[j]) e.classList.add("golgede"); }); }
        not.textContent = soz.join(" → ") + " Değeri " + o.v[a] + "." + (dis.length ? " Dıştaki " + a + " (" + dis[0].v[a] + ") gölgede kaldı." : "");
      } else if (i === 0) not.textContent = soz.join(" → ") + ". Hiçbir odada yok: ReferenceError: " + a + " is not defined.";
      else { not.textContent = soz.join(" → ") + "…"; i--; zaman.push(setTimeout(bak, 650)); }
    })();
  }
  kap.appendChild(el("style", {}, ".oda{border:2px solid var(--cizgi);border-radius:8px;padding:.7rem .9rem .9rem;margin-top:.8rem;background:var(--zemin)}.oda .oda{background:var(--yuzey)}.oda .oda .oda{background:var(--yuzey-2)}.oda pre{background:none;padding:.2rem 0;margin:0 0 .5rem}.oda>b{font:600 1rem var(--baslik);color:var(--soluk)}.oda.bak{border-style:dashed;border-color:var(--hata)}.oda.bulundu{border-color:var(--simdi)}.esya{font:.95rem var(--kod);background:var(--cukur);padding:.3rem .6rem;border-radius:5px}.esya.var{background:var(--simdi);color:#22180f;font-weight:600}.esya.golgede{opacity:.6;text-decoration:line-through}"));
})(window.Isleyis);
