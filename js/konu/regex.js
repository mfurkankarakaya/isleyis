(function (I) {
  "use strict";
  var el = I.el;
  /* Desen tezgâhı: desen işçide çalışır, patlayan bir desen sayfayı dondurmaz. */
  (function () {
    var kap = I.sec("#tezgah");
    var H = [["Tarih", "(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})", "g", "Prova 05.03.2027 akşamı, konser 12.6.2027'de."], ["Fiyat", "(\\d+(?:,\\d{2})?) ?(TL|lira)", "g", "Bilet 120,50 TL, öğrenci 60 lira, çocuklar ücretsiz."], ["Etiket", "#[\\p{L}\\p{N}_]+", "gu", "#müzik #8sınıf ve #ışık_gösterisi bu hafta!"], ["Yinelenen sözcük", "(?<!\\p{L})(\\p{L}+) \\1(?!\\p{L})", "giu", "Bu cümlede bir bir hata var, onu onu bul."], ["\\w tuzağı", "\\w+", "g", "şarkı söyleyen ağaç"]];
    var d = el("input", { "aria-label": "Desen", spellcheck: "false", autocomplete: "off", autocapitalize: "off" }), b = el("input", { "aria-label": "Bayraklar", maxlength: 7, spellcheck: "false", autocapitalize: "off", autocomplete: "off" }), m = el("textarea", { "aria-label": "Aranacak metin", rows: 2 });
    var son = el("div", { class: "eslesme" }), bilgi = el("div", { "aria-live": "polite" }), dur = null, bekle;
    kap.appendChild(el("div", { class: "sira" }, H.map(function (h) { return el("button", { type: "button", onclick: function () { yukle(h); } }, h[0]); })));
    kap.appendChild(el("div", { class: "desen-satir" }, el("span", {}, "/"), d, el("span", {}, "/"), b)); kap.appendChild(m); kap.appendChild(son); kap.appendChild(bilgi);
    kap.appendChild(el("style", {}, ".desen-satir{display:grid;grid-template-columns:auto minmax(0,1fr) auto 5.5rem;gap:.4rem;align-items:center;margin:1rem 0 .6rem;font:1.2rem var(--kod)}.desen-satir input{font-family:var(--kod);color:var(--t-duzen);width:100%}#tezgah textarea{width:100%;resize:vertical;line-height:1.5}.eslesme{white-space:pre-wrap;overflow-wrap:anywhere;font-size:1.2rem;line-height:2;margin:.6rem 0}.eslesme mark{background:var(--simdi-koyu);color:var(--metin);box-shadow:0 2px 0 var(--simdi);border-radius:2px;padding:.15em 0}.eslesme mark:nth-of-type(even){background:#5b4a30}"));
    function yukle(h) { d.value = h[1]; b.value = h[2]; m.value = h[3]; ara(); }
    [d, b, m].forEach(function (x) { x.addEventListener("input", function () { clearTimeout(bekle); bekle = setTimeout(ara, 220); }); });
    function ara() {
      if (dur) dur(); var metin = m.value, geldi = false;
      try { new RegExp(d.value, b.value); } catch (e) { I.bosalt(son).textContent = metin; bilgi.textContent = "Desen henüz geçerli değil: " + hata(e.message); return; }
      dur = I.calistir("const r=new RegExp(" + JSON.stringify(d.value) + "," + JSON.stringify(b.value) + "),t=" + JSON.stringify(metin) + ",o=[];if(r.global)for(const e of t.matchAll(r)){o.push([e.index,e[0],e.slice(1)]);if(o.length>200)break}else{const e=r.exec(t);if(e)o.push([e.index,e[0],e.slice(1)])}console.log(JSON.stringify(o));", {
        satir: function (x) { if (geldi) return; geldi = true; try { goster(JSON.parse(x.p[0][0][1]), metin); } catch (e) { bilgi.textContent = x.p[0][0][1]; } },
        bitti: function (n) { dur = null; if (n === "sonsuz") { I.bosalt(son).textContent = metin; bilgi.textContent = "Bu desen 3 saniyede bitmedi: geri dönüşler patladı. Aşağıdaki “Patlayan desenler” bölümüne bak."; } } });
    }
    function hata(x) { return /Unterminated group|unterminated paren/i.test(x) ? "açılan parantez kapanmamış." : /Nothing to repeat|nothing to repeat/.test(x) ? "+, * ya da ? işaretinin önünde yinelenecek bir şey yok." : /Unterminated character class|unterminated character class/i.test(x) ? "köşeli ayraç kapanmamış." : /flags/i.test(x) ? "bilinmeyen ya da yinelenen bir bayrak var." : /Unmatched '\)'|unmatched \)/i.test(x) ? "fazladan ) var." : x; }
    function goster(o, t) {
      I.bosalt(son); I.bosalt(bilgi); var p = 0;
      o.forEach(function (e) { son.appendChild(document.createTextNode(t.slice(p, e[0]))); son.appendChild(el("mark", {}, e[1] || "▏")); p = e[0] + e[1].length; }); son.appendChild(document.createTextNode(t.slice(p)));
      if (!o.length) { bilgi.textContent = "Eşleşme yok."; return; }
      bilgi.appendChild(el("p", {}, o.length + " eşleşme" + (o[0][2].length ? ". Gruplar:" : ".") + (b.value.indexOf("g") < 0 ? " (g bayrağı olmadığı için yalnızca ilki)" : "")));
      if (o[0][2].length) bilgi.appendChild(el("div", { class: "tablo-kap" }, el("table", {}, el("tr", {}, el("th", {}, "eşleşen"), o[0][2].map(function (_, i) { return el("th", {}, "grup " + (i + 1)); })), o.slice(0, 8).map(function (e) { return el("tr", {}, el("td", { class: "t-metin" }, e[1]), e[2].map(function (g) { return el("td", { class: g == null ? "t-bos" : "t-metin" }, g == null ? "undefined" : g); })); }))));
    }
    yukle(H[0]);
  })();

  /* Küçük geri izlemeli eşleyici: yalnızca karakter/küme + tekrar bilir, adımlarını kaydeder. */
  (function () {
    var kap = I.sec("#iz"), any = function (c) { return c !== undefined; };
    function k(c) { return { y: c, f: function (x) { return x === c; }, en: 1, cok: 1 }; }
    var P = [
      { ad: "<.+> açgözlü", t: "<b>ses</b>", d: [k("<"), { y: ".+", f: any, en: 1, cok: 99 }, k(">")] },
      { ad: "<.+?> tembel", t: "<b>ses</b>", d: [k("<"), { y: ".+?", f: any, en: 1, cok: 99, tembel: 1 }, k(">")] },
      { ad: "<[^>]+> sınırlı", t: "<b>ses</b>", d: [k("<"), { y: "[^>]+", f: function (c) { return any(c) && c !== ">"; }, en: 1, cok: 99 }, k(">")] },
      { ad: "\\d+px", t: "12 x 340px", d: [{ y: "\\d+", f: function (c) { return /\d/.test(c || ""); }, en: 1, cok: 99 }, k("p"), k("x")] }];
    var sec = 0, i = 0, adim, dug = el("div", { class: "sira" }, P.map(function (p, n) { return el("button", { type: "button", style: "font-family:var(--kod)", onclick: function () { sec = n; kur(); } }, p.ad); }));
    var des = el("div", { class: "buyuk iz-satir" }), met = el("div", { class: "buyuk iz-satir" }), not = el("p", { class: "sonuc", "aria-live": "polite" }), sur = el("input", { type: "range", min: 0, "aria-label": "Eşleme adımı", oninput: function () { i = +sur.value; ciz(); } }), say = el("output", { class: "solgun" });
    var geri = el("button", { type: "button", onclick: function () { i--; ciz(); } }, "Geri"), ileri = el("button", { type: "button", class: "ana", onclick: function () { i++; ciz(); } }, "Adım at");
    [dug, el("div", { class: "iz-kutu" }, el("span", { class: "solgun" }, "desen"), des, el("span", { class: "solgun" }, "metin"), met), not, el("div", { class: "adim-dugme", style: "border:0;padding:0" }, geri, ileri, sur, say)].forEach(function (x) { kap.appendChild(x); });
    kap.appendChild(el("style", {}, ".iz-kutu{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.6rem 1rem;align-items:center;margin:1.1rem 0}.iz-satir{display:flex;flex-wrap:wrap;gap:3px}.iz-satir span{padding:.1rem .45rem;background:var(--yuzey);border-radius:4px;white-space:pre}.iz-satir .ak{background:var(--simdi);color:#22180f}.iz-satir .tut{background:#33513a;color:#dff5df}.iz-satir .kot{background:#6a3532;color:#ffe1de}"));
    function kur() {
      var p = P[sec], t = p.t; adim = [];
      function kay(ti, bas, son, m, kot) { adim.push({ ti: ti, bas: bas, son: son, m: m, kot: kot }); }
      function es(ti, bas, pos) {
        if (ti === p.d.length) { kay(ti, bas, pos, "Desen bitti: “" + t.slice(bas, pos) + "” eşleşti."); return true; }
        var x = p.d[ti], n = 0, tek = x.cok === 1;
        if (tek) { if (!x.f(t[pos])) { kay(ti, bas, pos, x.y + " bekleniyordu, " + (t[pos] ? "“" + t[pos] + "” geldi." : "metin bitti.") + (ti ? " Geri dön." : ""), pos); return false; } kay(ti, bas, pos + 1, x.y + " eşleşti."); return es(ti + 1, bas, pos + 1); }
        if (x.tembel) { while (n < x.en) { if (!x.f(t[pos + n])) return false; n++; } for (;;) { kay(ti, bas, pos + n, x.y + " şimdilik " + n + " karakterle yetiniyor: “" + t.slice(pos, pos + n) + "”."); if (es(ti + 1, bas, pos + n)) return true; if (!x.f(t[pos + n])) return false; n++; } }
        while (n < x.cok && x.f(t[pos + n])) n++;
        if (n < x.en) { kay(ti, bas, pos, x.y + " için en az bir karakter gerek, " + (t[pos] ? "“" + t[pos] + "” uymuyor." : "metin bitti."), pos); return false; }
        for (var ilk = true; n >= x.en; n--, ilk = false) { kay(ti, bas, pos + n, (ilk ? x.y + " alabildiğini aldı: " : "Bir karakter geri bıraktı: ") + "“" + t.slice(pos, pos + n) + "”."); if (es(ti + 1, bas, pos + n)) return true; } return false;
      }
      var ok = false; for (var b = 0; b <= t.length && !ok; b++) { ok = es(0, b, b); if (!ok && b < t.length) kay(0, b + 1, b + 1, "Bu başlangıçtan olmadı. Aramaya bir sonraki karakterden başlanıyor."); }
      i = 0; sur.max = adim.length - 1; I.hepsi("button", dug).forEach(function (x, n) { x.setAttribute("aria-pressed", String(n === sec)); }); ciz();
    }
    function ciz() {
      var a = adim[i], p = P[sec]; geri.disabled = !i; ileri.disabled = i === adim.length - 1; sur.value = i; say.textContent = (i + 1) + " / " + adim.length;
      I.bosalt(des); p.d.forEach(function (x, n) { des.appendChild(el("span", { class: n === a.ti ? "ak" : null }, x.y)); });
      I.bosalt(met); p.t.split("").forEach(function (c, n) { met.appendChild(el("span", { class: n === a.kot ? "kot" : n >= a.bas && n < a.son ? "tut" : null }, c)); }); not.textContent = a.m;
    }
    kur();
  })();

  (function () {
    var kap = I.sec("#patla"), sur = el("input", { type: "range", min: 1, max: 40, value: 8, "aria-label": "a sayısı", oninput: ciz }), p = el("p", { "aria-live": "polite" });
    kap.appendChild(el("p", {}, "Metindeki a sayısı")); kap.appendChild(sur); kap.appendChild(p);
    function ciz() { var n = +sur.value, k = Math.pow(2, n - 1), sn = k / 1e8; I.bosalt(p); [el("code", {}, "a".repeat(Math.min(n, 24)) + (n > 24 ? "…" : "")), " için denenecek bölünme sayısı ", el("b", { class: "t-sayi" }, k.toLocaleString("tr")), ". Saniyede yüz milyon denemeyle ", el("b", {}, sn < 0.01 ? "göz açıp kapayana dek" : sn < 60 ? sn.toFixed(sn < 1 ? 2 : 0) + " saniye" : sn < 5400 ? Math.round(sn / 60) + " dakika" : (sn / 3600).toFixed(1) + " saat"), "."].forEach(function (x) { p.appendChild(typeof x === "string" ? document.createTextNode(x) : x); }); }
    ciz();
  })();
})(window.Isleyis);
