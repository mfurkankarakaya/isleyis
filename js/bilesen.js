/* Sayfalardaki etkileşimli kutular:
   <div class="deney" data-ad="…">           konsollu canlı kod; data-gorev varsa test de çalışır
   <div class="deney" data-tur="sayfa">      HTML/CSS/JS sekmeli, önizlemeli
   <div class="adimlayici" data-ad="…">      ileri geri adımlanabilen program
   Kod, içerideki <script type="text/plain"> etiketlerinden okunur (data-dil: js, html, css, test, cozum). */
(function (I) {
  "use strict";
  var el = I.el;
  function kirp(k) { k = k.replace(/^\s*\n/, "").replace(/\s+$/, ""); var g = /^ */.exec(k)[0].length; return g ? k.split("\n").map(function (s) { return s.slice(0, g).trim() ? s : s.slice(g); }).join("\n") : k; }
  function kodlar(kutu) { var k = {}; I.hepsi('script[type="text/plain"]', kutu).forEach(function (s) { k[s.getAttribute("data-dil") || "js"] = kirp(s.textContent).replace(/<\\\/script/g, "</script"); s.remove(); }); return k; }
  I.kirp = kirp;

  /* Renkli düzenleyici: altta boyanmış <pre>, üstte saydam <textarea>. */
  I.editor = function (kod, s) {
    s = s || {};
    var boya = s.dil === "html" ? I.dil.boyaHtml : s.dil === "css" ? I.dil.boyaCss : I.dil.boya;
    var pre = el("pre", { "aria-hidden": "true" }), ta = el("textarea", { class: "kod", spellcheck: "false", autocapitalize: "off", autocomplete: "off", autocorrect: "off", wrap: "off", "aria-label": s.ad || "Kod düzenleyici" });
    var kutu = el("div", { class: "editor" }, el("div", { class: "editor-ic" }, pre, ta));
    function ciz() { pre.innerHTML = boya(ta.value) + "\n"; }
    ta.value = kod; ciz();
    ta.addEventListener("input", function () { ciz(); s.degisti && s.degisti(ta.value); });
    var kacis = false;
    ta.addEventListener("keydown", function (o) {
      if ((o.ctrlKey || o.metaKey) && o.key === "Enter") { o.preventDefault(); s.calistir && s.calistir(); return; }
      if (o.key === "Escape") { kacis = true; return; }
      if (o.key === "Tab" && !kacis && !o.shiftKey) { o.preventDefault(); ekle("  "); }
      else if (o.key === "Enter" && !o.isComposing) {
        var once = ta.value.slice(0, ta.selectionStart), sat = once.slice(once.lastIndexOf("\n") + 1), g = /^\s*/.exec(sat)[0];
        o.preventDefault(); ekle("\n" + g + (/[{[(]\s*$/.test(sat) ? "  " : ""));
      }
      kacis = false;
    });
    function ekle(m) {
      var a = ta.selectionStart, b = ta.selectionEnd;
      if (!(document.execCommand && document.execCommand("insertText", false, m))) { ta.value = ta.value.slice(0, a) + m + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a + m.length; ta.dispatchEvent(new Event("input")); }
    }
    return { dugum: kutu, alan: ta, oku: function () { return ta.value; }, yaz: function (k) { ta.value = k; ciz(); s.degisti && s.degisti(k); } };
  };

  function satirYaz(kutu, m) {
    var d = el("div", { class: m.tur === "warn" ? "uyari" : null });
    m.p.forEach(function (p, i) { if (i) d.appendChild(document.createTextNode(" ")); p.forEach(function (x) { d.appendChild(x[0] ? el("span", { class: "t-" + x[0] }, x[1]) : document.createTextNode(x[1])); }); });
    if (m.satir) d.appendChild(el("span", { class: "solgun" }, "  (satır " + m.satir + ")"));
    kutu.appendChild(d);
    if (m.tur === "error" && m.p[0] && m.p[0][0] && m.p[0][0][0] === "hata") {
      var a = m.oneri ? m.oneri + "." : I.hataAcikla(m.msj || m.p[0][0][1].replace(/^\w+: /, ""));
      if (a) kutu.appendChild(el("div", { class: "aciklama" }, a));
    }
  }
  I.satirYaz = satirYaz;

  /* Eski tarayıcıda bulunmayan özelliği kullanan örnekler için ön kontrol: data-gerek="#alan" gibi */
  var GEREK = {
    "ozel-alan": ["class A { #x = 1; #y() {} }", "özel alanları (#)"],
    "structuredClone": ["if (typeof structuredClone !== 'function') throw 1", "structuredClone işlevini"],
    "Temporal": ["if (typeof Temporal === 'undefined') throw 1", "Temporal'ı"],
    "yineleyici-metot": ["if (typeof Iterator === 'undefined' || !Iterator.prototype.take) throw 1", "yineleyici metotlarını"],
    "yeni-dizi": ["if (![].toSorted || ![].at) throw 1", "toSorted/at gibi yeni dizi metotlarını"],
    "groupBy": ["if (!Object.groupBy) throw 1", "Object.groupBy'ı"]
  };
  function eksik(kutu) { var g = GEREK[kutu.getAttribute("data-gerek")]; if (!g) return null; try { new Function(g[0])(); return null; } catch (e) { return g[1]; } }

  function baslik(kutu, ad, aciklama) {
    if (!ad && !aciklama) return;
    kutu.appendChild(el("div", { class: "deney-ust" }, ad && el("h3", {}, ad), aciklama && el("p", { html: aciklama })));
  }

  function deney(kutu) {
    var k = kodlar(kutu), sayfa = kutu.getAttribute("data-tur") === "sayfa", gorev = "test" in k, ad = kutu.getAttribute("data-ad");
    var acik = I.sec(".aciklama", kutu), ipucu = I.sec(".ipucu", kutu), aHtml = acik && acik.innerHTML, iHtml = ipucu && ipucu.innerHTML;
    I.bosalt(kutu); baslik(kutu, ad, aHtml);
    var diller = sayfa ? ["html", "css", "js"].filter(function (d) { return d in k; }) : ["js"], ed = {}, durdur = null;
    var cikti = el("div", { class: "cikti", role: "log", "aria-label": "Çıktı", tabindex: "0" }), durum = el("span", { class: "durum", role: "status" });
    var dug = el("button", { type: "button", class: "ana", onclick: bas }, gorev ? "Dene" : "Çalıştır");
    var cerceve = sayfa ? el("iframe", { class: "onizleme", sandbox: "allow-scripts", title: (ad || "Örnek") + " önizleme" }) : null;
    if (diller.length > 1) {
      var sek = el("div", { class: "sekmeler" }, diller.map(function (d) { return el("button", { type: "button", "aria-pressed": "false", "data-d": d, onclick: function () { sec(d); } }, { html: "HTML", css: "CSS", js: "JavaScript" }[d]); }));
      kutu.appendChild(sek);
    }
    diller.forEach(function (d) { ed[d] = I.editor(k[d], { dil: d, ad: (ad || "Örnek") + " – " + d, calistir: bas, degisti: function () { sifirla.disabled = false; } }); kutu.appendChild(ed[d].dugum); });
    function sec(d) { diller.forEach(function (x) { ed[x].dugum.hidden = x !== d; }); I.hepsi("[data-d]", kutu).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-d") === d)); }); }
    if (diller.length > 1) sec(kutu.getAttribute("data-ilk") || "js");
    var sifirla = el("button", { type: "button", disabled: true, onclick: function () { diller.forEach(function (d) { ed[d].yaz(k[d]); }); sifirla.disabled = true; I.bosalt(cikti); durum.textContent = ""; durdur && durdur(); if (sayfa) bas(); } }, "Sıfırla");
    var adimKutu = null, adimDug = !sayfa && kutu.hasAttribute("data-adim") && el("button", { type: "button", onclick: function () {
      if (adimKutu) { adimKutu.remove(); adimKutu = null; adimDug.textContent = "Adım adım izle"; return; }
      adimKutu = el("div", {}); kutu.appendChild(adimKutu); I.adimlayici(adimKutu, ed.js.oku(), { gomulu: true }); adimDug.textContent = "Adımlamayı kapat";
    } }, "Adım adım izle");
    kutu.appendChild(el("div", { class: "deney-dugme" }, dug, adimDug, sifirla, durum));
    if (cerceve) kutu.appendChild(cerceve);
    kutu.appendChild(cikti);
    if (iHtml || k.cozum) kutu.appendChild(el("div", { class: "yardim" },
      iHtml && el("details", {}, el("summary", {}, "İpucu"), el("p", { html: iHtml })),
      k.cozum && el("details", {}, el("summary", {}, "Bir çözüm"), el("pre", {}, el("code", { html: I.dil.boya(k.cozum) })))));
    var yok = eksik(kutu);
    if (yok) { satirYaz(cikti, { tur: "warn", p: [[["", "Bu tarayıcı " + yok + " tanımıyor. Kodu okuyabilirsin; çalıştırmak için daha yeni bir tarayıcı gerekir."]]] }); }

    function bas() {
      if (durdur) { durdur(); return; }
      I.bosalt(cikti); durum.textContent = "Çalışıyor…"; var gecen = 0, kalan = 0, satir = 0;
      dug.textContent = "Durdur"; var bitmis = false;
      var s = {
        test: gorev ? k.test : null,
        satir: function (m) { satir++; satirYaz(cikti, m); },
        temizle: function () { I.bosalt(cikti); },
        kontrol: function (m) { m.ok ? gecen++ : kalan++; cikti.appendChild(el("div", { class: m.ok ? "gecti" : "kaldi" }, m.ad)); if (gorev) ozet(); },
        bitti: function (n) {
          bitmis = true; if (!sayfa) durdur = null; dug.textContent = gorev ? "Dene" : "Çalıştır";
          if (sayfa) durdur = null;
          if (n === "sonsuz") { satirYaz(cikti, { tur: "error", p: [[["hata", "Sonsuz döngü: 3 saniyedir yanıt yok, durduruldu."]]] }); durum.textContent = "Durduruldu"; }
          else if (n === "durduruldu") durum.textContent = "Durduruldu";
          else if (gorev) ozet(); else durum.textContent = satir || sayfa ? "" : "Bitti; çıktı yok";
        }
      };
      function ozet() { durum.textContent = kalan ? gecen + "/" + (gecen + kalan) + " kontrol geçti" : gecen ? "Hepsi geçti" : "Kontroller çalışamadı"; kutu.setAttribute("data-sonuc", kalan || !gecen ? "kaldi" : "gecti"); }
      durdur = sayfa ? (function () { eski && eski(); var d = I.sayfaCalistir(cerceve, { html: ed.html ? ed.html.oku() : "", css: ed.css ? ed.css.oku() : "", js: ed.js ? ed.js.oku() : "" }, s); eski = d; return d; })() : I.calistir(ed.js.oku(), s);
      if (bitmis) durdur = null;
    }
    var eski = null;
    kutu.editorler = ed;              /* Atölye taslakları buradan okur */
    if (sayfa) bas();
  }

  /* ---- adımlayıcı ---- */
  function notYaz(hedef, not) {
    I.bosalt(hedef); not.slice(1).forEach(function (p) { p = String(p); if (p[0] === "`" && p.slice(-1) === "`" && p.length > 1) hedef.appendChild(el("code", {}, p.slice(1, -1))); else hedef.appendChild(document.createTextNode(p)); });
  }
  function degerYaz(d, bellekte) {
    var s = el("span", { class: "t-" + d.t });
    if (d.ref && bellekte[d.ref]) { s.appendChild(el("span", { class: "etiket" + (d.t === "fonk" ? " f" : "") }, d.ref)); if (d.t === "fonk") s.appendChild(document.createTextNode(d.m)); else s.appendChild(el("span", { class: "solgun" }, d.m)); }
    else s.appendChild(document.createTextNode(d.m));
    return s;
  }
  I.adimlayici = function (kutu, kod, s) {
    s = s || {};
    var r, i = 0, ed = null;
    var kodKutu = el("div", { class: "adim-kod", tabindex: "0", role: "group", "aria-label": "İzlenen kod" }), durum = el("div", { class: "adim-durum" }), not = el("p", { class: "adim-not", "aria-live": "polite" });
    var cikti = el("div", { class: "cikti" }), surgu = el("input", { type: "range", min: 0, value: 0, "aria-label": "Adım", oninput: function () { git(+surgu.value); } }), sayac = el("output", {});
    var geri = el("button", { type: "button", onclick: function () { git(i - 1); } }, "Geri"), ileri = el("button", { type: "button", class: "ana", onclick: function () { git(i + 1); } }, "Adım at");
    var govde = el("div", {}, el("div", { class: "adim-govde" }, kodKutu, durum), not, el("div", { class: "adim-dugme" }, geri, ileri, surgu, sayac), cikti);
    if (!s.gomulu && !s.sabit) {
      var duz = el("button", { type: "button", onclick: function () {
        if (ed) { kod = ed.oku(); ed.dugum.remove(); ed = null; govde.hidden = false; duz.textContent = "Kodu değiştir"; yukle(); }
        else { ed = I.editor(kod, { calistir: function () { duz.click(); } }); kutu.insertBefore(ed.dugum, govde); govde.hidden = true; duz.textContent = "Baştan izle"; ed.alan.focus({ preventScroll: true }); }
      } }, "Kodu değiştir");
      kutu.appendChild(govde); kutu.appendChild(el("div", { class: "deney-dugme" }, duz));
    } else kutu.appendChild(govde);

    function yukle() {
      I.bosalt(kodKutu); I.bosalt(cikti); I.bosalt(durum);
      kod.split("\n").forEach(function (x, n) { kodKutu.appendChild(el("div", {}, el("span", { class: "sn" }, n + 1))); });
      I.dil.boya(kod).split("\n").forEach(function (h, n) { var sp = el("span", { html: dengele(h) }); kodKutu.children[n].appendChild(sp); });
      try { r = I.yorumla(kod); } catch (e) {
        r = null; not.textContent = (e.satir ? "Satır " + e.satir + ": " : "") + e.message + "."; if (e.satir && kodKutu.children[e.satir - 1]) kodKutu.children[e.satir - 1].classList.add("etkin");
        geri.disabled = ileri.disabled = surgu.disabled = true; sayac.textContent = ""; return;
      }
      surgu.max = r.adimlar.length - 1; surgu.disabled = false; git(0);
    }
    /* Çok satıra yayılan renklendirme (yorum, şablon) satır satır bölünürken etiketleri dengeler. */
    var acik = "";
    function dengele(h) { h = acik + h; var a = (h.match(/<span/g) || []).length, k = (h.match(/<\/span>/g) || []).length; if (a > k) { acik = h.match(/<span[^>]*>/g).slice(-(a - k)).join(""); return h + "</span>".repeat(a - k); } acik = ""; return h; }

    function git(n) {
      if (!r) return;
      i = Math.max(0, Math.min(r.adimlar.length - 1, n));
      var a = r.adimlar[i], once = r.adimlar[i - 1];
      surgu.value = i; sayac.textContent = (i + 1) + " / " + r.adimlar.length; geri.disabled = i === 0; ileri.disabled = i === r.adimlar.length - 1;
      [].forEach.call(kodKutu.children, function (d, q) { d.classList.toggle("etkin", a.l === q + 1); });
      notYaz(not, a.not); if (r.kesildi && i === r.adimlar.length - 1) not.appendChild(document.createTextNode(" İzleme burada kesildi: program " + r.adimlar.length + " adımdan uzun, belki de hiç bitmiyor."));
      var bellekte = {}; a.bellek.forEach(function (b) { bellekte[b.harf] = 1; });
      I.bosalt(durum); durum.appendChild(el("p", { class: "kucuk-baslik" }, a.yigin.length > 1 ? "Çağrı yığını (en üstteki çalışıyor)" : "Değişkenler"));
      a.yigin.slice().reverse().forEach(function (c, s2) {
        var idx = a.yigin.length - 1 - s2, eskiC = once && once.yigin[idx] && once.yigin[idx].ad === c.ad ? once.yigin[idx] : null;
        if (a.yigin.length > 8 && s2 > 4 && idx > 1) { if (s2 === 5) durum.appendChild(el("p", { class: "solgun" }, "… " + (a.yigin.length - 7) + " çerçeve daha")); return; }
        durum.appendChild(el("div", { class: "cerceve" + (s2 === 0 ? " ust-cerceve" : "") }, el("b", {}, c.ad),
          c.d.length ? el("dl", {}, c.d.map(function (v) {
            var e = eskiC && eskiC.d.filter(function (x) { return x.ad === v.ad; })[0], fark = once && (!e || e.d.m !== v.d.m || e.d.ref !== v.d.ref);
            return [el("dt", {}, v.ad), el("dd", { class: fark ? "degisti" : null }, degerYaz(v.d, bellekte), v.golge && el("span", { class: "solgun" }, " (gölgede)"))];
          })) : null));
      });
      if (a.bellek.length) durum.appendChild(el("div", { class: "bellek" }, el("p", { class: "kucuk-baslik" }, "Bellek (aynı harf, aynı nesne)"), el("div", { class: "bellek-ici" }, a.bellek.map(function (b) {
        return el("div", { class: "cerceve" + (b.isl ? " isl" : "") }, el("b", {}, el("span", { class: "etiket" + (b.isl ? " f" : "") }, b.harf), " " + b.ad),
          b.k.length ? el("dl", {}, b.k.map(function (x) { return [el("dt", {}, String(x[0])), el("dd", {}, degerYaz(x[1], bellekte))]; })) : null);
      }))));
      I.bosalt(cikti); r.cikti.slice(0, a.cikti).forEach(function (m) { satirYaz(cikti, m); });
      s.adim && s.adim(a, i);
    }
    yukle();
    return { yukle: function (k) { kod = k; yukle(); }, git: git, adim: function () { return i; }, sayi: function () { return r ? r.adimlar.length : 0; } };
  };

  /* Sayfadaki düz <pre><code> bloklarını boya ve kutuları kur. */
  I.hepsi("pre > code").forEach(function (c) { c.parentNode.setAttribute("tabindex", "0"); var d = c.getAttribute("data-dil") || "js", m = kirp(c.textContent); if (d === "duz") { c.textContent = m; return; } c.innerHTML = (d === "html" ? I.dil.boyaHtml : d === "css" ? I.dil.boyaCss : I.dil.boya)(m); });
  I.hepsi(".deney").forEach(deney);
  I.hepsi(".adimlayici").forEach(function (kutu) {
    var k = kodlar(kutu), acik = I.sec(".aciklama", kutu), h = acik && acik.innerHTML; I.bosalt(kutu);
    baslik(kutu, kutu.getAttribute("data-ad"), h); I.adimlayici(kutu, k.js);
  });
})(window.Isleyis);
/* Kısa satır içi kodlar ortadan bölünmesin. */
Isleyis.hepsi(":not(pre) > code").forEach(function (c) { if (c.textContent.length <= 24) c.style.whiteSpace = "nowrap"; });
Isleyis.hepsi("aside.bugun").forEach(function (a, i) { a.setAttribute("aria-label", "Bugün notu " + (i + 1)); });
