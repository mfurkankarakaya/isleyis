/* Kabuk: üst çubuk, yan gezinme, önceki/sonraki bağları ve ortak altbilgi. */
(function (I) {
  "use strict";
  /* Küçük DOM yardımcıları: I.el("p", {class: "x", onclick: f}, "metin", düğüm) */
  function kur(dugum, ozellikler, cocuklar) {
    Object.keys(ozellikler || {}).forEach(function (a) {
      var d = ozellikler[a];
      if (d == null || d === false) return;
      if (a.slice(0, 2) === "on") dugum.addEventListener(a.slice(2), d);
      else if (a === "html") dugum.innerHTML = d;
      else dugum.setAttribute(a, d === true ? "" : d);
    });
    ekle(dugum, cocuklar);
    return dugum;
  }
  function ekle(dugum, cocuklar) {
    cocuklar.forEach(function (c) {
      if (c == null || c === false) return;
      if (Array.isArray(c)) ekle(dugum, c);
      else dugum.appendChild(typeof c === "object" ? c : document.createTextNode(String(c)));
    });
  }
  I.el = function (ad, oz) { return kur(document.createElement(ad), oz, [].slice.call(arguments, 2)); };
  I.s = function (ad, oz) { return kur(document.createElementNS("http://www.w3.org/2000/svg", ad), oz, [].slice.call(arguments, 2)); };
  I.bosalt = function (d) { while (d.firstChild) d.removeChild(d.firstChild); return d; };
  I.sec = function (s, kok) { return (kok || document).querySelector(s); };
  I.hepsi = function (s, kok) { return [].slice.call((kok || document).querySelectorAll(s)); };

  /* Kalıcı küçük bilgiler (hangi konu bitti). Depolama kapalıysa sessizce geçer. */
  var ANAHTAR = "isleyis";
  I.depo = {
    oku: function () { try { return JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { return {}; } },
    yaz: function (degisim) { try { localStorage.setItem(ANAHTAR, JSON.stringify(Object.assign(I.depo.oku(), degisim))); } catch (e) { /* depolama yok */ } }
  };
  I.bitenler = function () { var b = I.depo.oku().biten; return Array.isArray(b) ? b : []; };

  var govde = document.body, konu = govde.getAttribute("data-konu") || "";
  var kok = govde.getAttribute("data-kok") || "";
  I.kok = kok;
  I.yol = function (id) { return kok + "konular/" + id + ".html"; };

  I.im = function () {
    return I.s("svg", { viewBox: "0 0 32 32", "aria-hidden": "true" },
      I.s("path", { d: "M9 4H5v24h4M23 4h4v24h-4", fill: "none", stroke: "#ebe8dc", "stroke-width": 2.6 }),
      I.s("path", { d: "M12 9.5l9.5 6.5l-9.5 6.5z", fill: "#ffb07a" }));
  };

  function menuIm() { return I.s("svg", { viewBox: "0 0 20 20", "aria-hidden": "true" }, I.s("path", { d: "M2 4.5h16M2 10h16M2 15.5h16", stroke: "currentColor", "stroke-width": 2.2 })); }
  function ustCubuk(yan) {
    function ayarla(acik) { yan.classList.toggle("acik", acik); ac.setAttribute("aria-expanded", String(acik)); }
    var ac = I.el("button", { class: "menu-ac" + (yansiz ? " hep" : ""), type: "button", "aria-expanded": "false", "aria-controls": "konu-listesi", onclick: function () { ayarla(!yan.classList.contains("acik")); } }, menuIm(), "Konular");
    document.addEventListener("keydown", function (o) { if (o.key === "Escape" && yan.classList.contains("acik") && (yan.contains(o.target) || o.target === ac)) { ayarla(false); ac.focus(); } });
    function bag(yol, ad, id) { return I.el("a", { href: kok + yol, "aria-current": konu === id && "page" }, ad); }
    /* Ana sayfadayken marka bağlantı değildir; yoksa tıklayınca sayfa boşuna yenilenir. */
    var marka = konu === "ana" ? I.el("span", { class: "marka" }, I.im(), "İşleyiş") : I.el("a", { class: "marka", href: kok + "index.html" }, I.im(), "İşleyiş");
    return I.el("header", { class: "ust" }, ac, marka,
      I.el("nav", { "aria-label": "Site" }, bag("atolye.html", "Atölye", "atolye"), bag("sozluk.html", "Sözlük", "sozluk")));
  }
  function yanListe() {
    var biten = I.bitenler();
    return I.el("nav", { class: "yan" + (yansiz ? " acilir" : ""), id: "konu-listesi", "aria-label": "Konular" }, I.bolumler.map(function (b) {
      return I.el("div", {}, I.el("h2", {}, b.ad), I.el("ol", {}, b.konular.map(function (k) {
        return I.el("li", {}, I.el("a", { href: I.yol(k.id), "aria-current": k.id === konu && "page" },
          I.el("span", { class: "no" }, k.no), I.el("span", {}, k.ad),
          biten.indexOf(k.id) >= 0 && I.el("span", { class: "bitti", title: "Bitirdin", "aria-label": "bitti" }, "✔")));
      })));
    }));
  }
  /* Ortak altbilgi: metni değiştirmek için tek yer burası. */
  function altbilgi() {
    return I.el("footer", { class: "alt" }, I.el("p", {},
      "İşleyiş, ", I.el("strong", {}, "Furkan KARAKAYA"),
      " tarafından Marijn Haverbeke'nin Eloquent JavaScript (4. baskı) kitabındaki fikirlerden yola çıkılarak hazırlanmış bağımsız bir Türkçe çalışmadır. Anlatım, çizimler, örnekler ve kod bu site için özgün olarak yazıldı."));
  }
  function sonEkler(ana) {
    var k = I.konular.filter(function (x) { return x.id === konu; })[0];
    if (!k) return;
    var dugme = I.el("button", { type: "button", class: "bitir", onclick: function () {
      var l = I.bitenler(), i = l.indexOf(konu);
      if (i < 0) l.push(konu); else l.splice(i, 1);
      I.depo.yaz({ biten: l }); yazi();
    } });
    function yazi() { var v = I.bitenler().indexOf(konu) >= 0; dugme.setAttribute("aria-pressed", String(v)); dugme.textContent = v ? "✔ Bu konuyu bitirdin" : "Bu konuyu bitirdim"; }
    yazi();
    var once = I.konular[k.no - 2], sonra = I.konular[k.no];
    ana.appendChild(I.el("p", { class: "bitir-sar" }, dugme));
    ana.appendChild(I.el("nav", { class: "sonraki", "aria-label": "Önceki ve sonraki konu" },
      once && I.el("a", { href: I.yol(once.id) }, I.el("small", {}, "Önceki"), I.el("strong", {}, once.ad)),
      sonra ? I.el("a", { href: I.yol(sonra.id) }, I.el("small", {}, "Sonraki"), I.el("strong", {}, sonra.ad))
            : I.el("a", { href: kok + "atolye.html" }, I.el("small", {}, "Son durak"), I.el("strong", {}, "Atölye"))));
  }
  /* Konu içi başlık bağları, h2'lerden üretilir. */
  function sayfaIci(ana) {
    var basliklar = I.hepsi("h2[id]", ana), giris = I.sec(".giris", ana);
    if (basliklar.length < 3 || !giris) return;
    giris.parentNode.insertBefore(I.el("nav", { class: "sayfa-ici", "aria-label": "Bu sayfada" }, I.el("ul", {}, basliklar.map(function (h) {
      return I.el("li", {}, I.el("a", { href: "#" + h.id }, h.textContent));
    }))), giris.nextSibling);
  }

  var ana = I.sec("main");
  if (!ana) return;
  ana.id = ana.id || "icerik"; ana.setAttribute("tabindex", "-1"); ana.style.outline = "none";
  var yansiz = govde.hasAttribute("data-yansiz"), yan = yanListe();
  if (konu) { sayfaIci(ana); sonEkler(ana); }
  var kap = I.el("div", { class: yansiz ? "govde-tek" : "govde" });
  govde.insertBefore(kap, ana);
  kap.appendChild(yan);
  kap.appendChild(ana);
  govde.insertBefore(ustCubuk(yan), govde.firstChild);
  govde.insertBefore(I.el("a", { class: "atla", href: "#" + ana.id }, "İçeriğe geç"), govde.firstChild);
  govde.appendChild(altbilgi());
  /* Sekme simgesi de markayla aynı çizimden gelir. */
  var simge = I.sec('link[rel="icon"]'), im = I.im();
  if (simge) { im.insertBefore(I.s("rect", { width: 32, height: 32, rx: 6, fill: "#182221" }), im.firstChild); simge.href = "data:image/svg+xml," + encodeURIComponent(new XMLSerializer().serializeToString(im)); }
})(window.Isleyis);
