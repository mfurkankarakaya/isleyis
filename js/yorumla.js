/* Kayıt tutan yorumlayıcı: programı çalıştırır, her adımda yığının, değişkenlerin ve belleğin fotoğrafını çeker.
   Böylece arayüz ileri de geri de gidebilir. */
(function (I) {
  "use strict";
  var EN_ADIM = 1500, EN_YIGIN = 120;
  var FONK = new WeakMap(), yok = {};

  function Kapsam(ust, tur, ad) { this.ust = ust; this.tur = tur; this.ad = ad; this.d = new Map(); }
  Kapsam.prototype.bul = function (ad) { for (var k = this; k; k = k.ust) if (k.d.has(ad)) return k; return null; };

  function Dur(neden) { this.neden = neden; }

  /* Serbest adlar: bir fonksiyonun dışarıdan kullandığı değişkenler (kapanış kutusu için). */
  function adlar(d, kume) {
    if (!d || typeof d !== "object") return kume;
    if (Array.isArray(d)) { d.forEach(function (x) { adlar(x, kume); }); return kume; }
    if (d.t === "Ad") kume.add(d.ad);
    for (var a in d) if (typeof d[a] === "object" && a !== "l") adlar(d[a], kume);
    return kume;
  }

  function calistir(kaynak, secenek) {
    secenek = secenek || {};
    var agac = I.dil.cozumle(kaynak), adimlar = [], ciktilar = [], cerceveler = [], kesik = false, kimlik = new WeakMap(), sayac = 0;
    var genel = new Kapsam(null, "genel", "genel"), KURESEL = kureseller();

    function harf(o) { if (!kimlik.has(o)) { var n = sayac++; kimlik.set(o, String.fromCharCode(65 + n % 26) + (n >= 26 ? Math.floor(n / 26) : "")); } return kimlik.get(o); }
    function kisa(v, uzun) {
      if (typeof v === "string") { var m = JSON.stringify(v.length > (uzun || 40) ? v.slice(0, uzun || 40) + "…" : v); return { t: "metin", m: m }; }
      if (typeof v === "number") return { t: "sayi", m: Object.is(v, -0) ? "-0" : String(v) };
      if (typeof v === "bigint") return { t: "sayi", m: v + "n" };
      if (typeof v === "boolean") return { t: "mantik", m: String(v) };
      if (v == null) return { t: "bos", m: String(v) };
      if (typeof v === "symbol") return { t: "metin", m: v.toString() };
      if (typeof v === "function") { var mt = FONK.get(v); return { t: "fonk", m: (mt && mt.sinif ? "class " : "ƒ ") + (v.name || "(adsız)"), ref: mt && kapananlar(v).length ? harf(v) : null }; }
      return { t: "nesne", m: tarif(v), ref: harf(v) };
    }
    function tarif(v) {
      if (Array.isArray(v)) return "dizi(" + v.length + ")";
      if (v instanceof Error) return v.name + ": " + v.message;
      if (v instanceof Map || v instanceof Set) return (v instanceof Map ? "Map" : "Set") + "(" + v.size + ")";
      var p = Object.getPrototypeOf(v), c = p && p !== Object.prototype && Object.prototype.hasOwnProperty.call(p, "constructor") && p.constructor;
      return c && c.name ? c.name : "nesne";
    }
    function kapananlar(f) {
      var m = FONK.get(f); if (!m || !m.kapsam) return [];
      if (!m.serbest) m.serbest = adlar(m.d, new Set());
      var s = [], gor = {};
      for (var k = m.kapsam; k && k.tur !== "genel"; k = k.ust) k.d.forEach(function (y, ad) { if (m.serbest.has(ad) && !gor[ad]) { gor[ad] = 1; if (y.v !== f) s.push([ad, y]); } });
      return s;
    }
    function foto(l, not, bitti) {
      if (adimlar.length >= EN_ADIM) throw new Dur("adim");
      var bellek = [], gorulen = new Set(), kuyruk = [];
      function gor(v) { if (v && (typeof v === "object" || (typeof v === "function" && FONK.has(v) && kapananlar(v).length)) && !gorulen.has(v)) { gorulen.add(v); kuyruk.push(v); } return kisa(v); }
      var yigin = cerceveler.map(function (c) {
        var g = [], gor2 = {};
        for (var k = c.kapsam; k; k = k.ust) {
          var bu = []; k.d.forEach(function (y, ad) { var gizli = !!gor2[ad]; gor2[ad] = 1; bu.push({ ad: ad, d: y.v === yok ? { t: "bos", m: "henüz yok" } : gor(y.v), golge: gizli, sabit: y.sabit }); });
          g = bu.concat(g); if (k === c.taban) break;
        }
        if (c.bu !== undefined && c.taban.tur !== "genel" && !c.ok) g.unshift({ ad: "this", d: gor(c.bu) });
        return { ad: c.ad, d: g };
      });
      while (kuyruk.length && bellek.length < 24) {
        var o = kuyruk.shift(), kay = [], q = { harf: harf(o), ad: typeof o === "function" ? "ƒ " + (o.name || "(adsız)") + " · hatırladıkları" : tarif(o), isl: typeof o === "function", k: kay };
        if (typeof o === "function") kapananlar(o).forEach(function (y) { kay.push([y[0], y[1].v === yok ? { t: "bos", m: "henüz yok" } : gor(y[1].v)]); });
        else if (o instanceof Map) o.forEach(function (v, a) { if (kay.length < 12) kay.push([kisa(a).m, gor(v)]); });
        else if (o instanceof Set) o.forEach(function (v) { if (kay.length < 12) kay.push([kay.length, gor(v)]); });
        else if (!(o instanceof Error) && !(o instanceof Date) && !(o instanceof RegExp)) {
          var an = Object.keys(o); an.slice(0, 14).forEach(function (a) { var t = Object.getOwnPropertyDescriptor(o, a); kay.push([a, t.get ? { t: "fonk", m: "(getter)" } : gor(t.value)]); });
          if (an.length > 14) kay.push(["…", { t: "bos", m: "+" + (an.length - 14) }]);
        }
        bellek.push(q);
      }
      adimlar.push({ l: l, not: not, yigin: yigin, bellek: bellek, cikti: ciktilar.length, bitti: bitti });
    }
    function K(d) { return kaynak.slice(d.s, d.e); }
    function kod(v) { return "`" + v + "`"; }

    /* ---- ad çözümleme ---- */
    function oku(ad, k) {
      var s = k.bul(ad);
      if (s) { var y = s.d.get(ad); if (y.v === yok) throw new ReferenceError("Cannot access '" + ad + "' before initialization"); return y.v; }
      if (Object.prototype.hasOwnProperty.call(KURESEL, ad)) return KURESEL[ad];
      throw new ReferenceError(ad + " is not defined");
    }
    function yazAd(ad, v, k) {
      var s = k.bul(ad);
      if (!s) throw new ReferenceError(ad + " is not defined");
      var y = s.d.get(ad);
      if (y.v === yok) throw new ReferenceError("Cannot access '" + ad + "' before initialization");
      if (y.sabit) throw new TypeError("Assignment to constant variable.");
      y.v = v;
    }
    function bagla(h, v, k, tanimla) {
      switch (h.t) {
        case "Ad": if (typeof v === "function" && FONK.has(v) && v.name === "") Object.defineProperty(v, "name", { value: h.ad, configurable: true }); tanimla ? tanimla(h.ad, v) : yazAd(h.ad, v, k); return;
        case "Uye": var n = deger(h.n, k); n[anahtar(h, k)] = v; return;
        case "Ontanimli": bagla(h.h, v === undefined ? deger(h.d, k) : v, k, tanimla); return;
        case "DiziDesen":
          if (v == null || typeof v[Symbol.iterator] !== "function") throw new TypeError(String(v) + " is not iterable");
          var liste = Array.from(v); h.o.forEach(function (x, i) { if (!x) return; if (x.t === "Kalan") bagla(x.d, liste.slice(i), k, tanimla); else bagla(x, liste[i], k, tanimla); }); return;
        case "NesneDesen":
          if (v == null) throw new TypeError("Cannot destructure '" + v + "' as it is " + v + ".");
          var kullanilan = {}; h.o.forEach(function (x) {
            if (x.kalan) { var r = {}; Object.keys(v).forEach(function (a) { if (!kullanilan[a]) r[a] = v[a]; }); bagla(x.kalan, r, k, tanimla); return; }
            var a = x.a.hesap ? deger(x.a.hesap, k) : x.a.d; kullanilan[a] = 1; bagla(x.h, v[a], k, tanimla);
          }); return;
        case "Kalan": bagla(h.d, v, k, tanimla); return;
      }
      throw new SyntaxError("Invalid assignment target");
    }
    function anahtar(d, k) { return d.a.t === "Deger" ? d.a.d : deger(d.a, k); }

    /* ---- fonksiyonlar ---- */
    function fonkYap(d, k, bu, ev) {
      var f, ok = d.tur === "ok";
      if (ok) f = { m: function () { return cagir(f, bu, [].slice.call(arguments)); } }.m;
      else if (d.tur === "metot") f = { m: function () { return cagir(f, this, [].slice.call(arguments)); } }.m;
      else f = function () { if (new.target) return kur(f, [].slice.call(arguments), new.target); return cagir(f, this, [].slice.call(arguments)); };
      Object.defineProperty(f, "name", { value: d.ad || "", configurable: true });
      Object.defineProperty(f, "length", { value: d.p.filter(function (p) { return p.t !== "Kalan" && p.t !== "Ontanimli"; }).length, configurable: true });
      FONK.set(f, { d: d, kapsam: k, bu: bu, ev: ev, ok: ok });
      return f;
    }
    function hazirla(m, args, k) {
      function tanimla(ad, v) { k.d.set(ad, { v: v }); }
      m.d.p.forEach(function (p, i) { if (p.t === "Kalan") bagla(p.d, args.slice(i), k, tanimla); else bagla(p, args[i], k, tanimla); });
    }
    function argYaz(args) { return args.slice(0, 5).map(function (a) { return kisa(a, 18).m; }).join(", ") + (args.length > 5 ? ", …" : ""); }
    function cagir(f, bu, args, kurucuBilgi) {
      var m = FONK.get(f);
      if (!m) return f.apply(bu, args);
      if (m.sinif && !kurucuBilgi) throw new TypeError("Class constructor " + f.name + " cannot be invoked without 'new'");
      if (cerceveler.length > EN_YIGIN) throw new RangeError("Maximum call stack size exceeded");
      var d = m.d, k = new Kapsam(m.kapsam, "fonk", f.name || "(adsız)");
      if (!m.ok) { k.bu = bu; k.ev = m.ev; k.kurucu = kurucuBilgi; }
      var c = { ad: (f.name || "(adsız)") + "(" + argYaz(args) + ")", kapsam: k, taban: k, bu: m.ok ? undefined : bu, ok: m.ok };
      cerceveler.push(c);
      try {
        hazirla(m, args, k);
        foto(d.l, ["cagri", "Çağrı: ", kod((f.name || "(adsız)") + "(" + argYaz(args) + ")"), " yığının üstüne kondu."]);
        var s;
        if (d.g.t !== "Blok") { s = deger(d.g, k); foto(d.g.l, ["donus", kod(f.name || "(adsız)"), " → ", kod(kisa(s).m), " döndürüyor."]); return s; }
        s = blokCalistir(d.g.g, k);
        if (s && s.k === "don") return s.v;
        if (!kurucuBilgi) foto(d.g.son || d.l, ["donus", kod(f.name || "(adsız)"), " bitti, return olmadığı için ", kod("undefined"), " döndürüyor."]);
        return undefined;
      } finally { cerceveler.pop(); }
    }
    function alanlar(sinifM, nesne) {
      sinifM.alanlar.forEach(function (a) { var k = new Kapsam(sinifM.kapsam, "fonk", "alan"); k.bu = nesne; Object.defineProperty(nesne, a.a.hesap ? deger(a.a.hesap, k) : a.a.d, { value: a.d ? deger(a.d, k) : undefined, writable: true, enumerable: true, configurable: true }); });
    }
    function kur(f, args, hedef) {
      var m = FONK.get(f), nesne, r;
      if (!m) return Reflect.construct(f, args, hedef);
      if (m.ok || (m.d.tur === "metot" && !m.sinif)) throw new TypeError((f.name || "(adsız)") + " is not a constructor");
      if (!m.sinif) { nesne = Object.create(Object(hedef.prototype)); r = cagir(f, nesne, args, { hedef: hedef }); return r && typeof r === "object" ? r : nesne; }
      if (!m.ust) { nesne = Object.create(hedef.prototype); alanlar(m, nesne); if (m.d.g) { r = cagir(f, nesne, args, { hedef: hedef }); if (r && typeof r === "object") return r; } return nesne; }
      if (!m.d.g) { nesne = kur(m.ust, args, hedef); alanlar(m, nesne); return nesne; }
      var bilgi = { hedef: hedef, ustSinif: m.ust, sinifM: m, nesne: yok };
      r = cagir(f, undefined, args, bilgi);
      if (r && typeof r === "object") return r;
      if (bilgi.nesne === yok) throw new ReferenceError("Must call super constructor in derived class before accessing 'this' or returning from derived constructor");
      return bilgi.nesne;
    }
    function fonkKapsami(k) { while (k && !(k.tur === "fonk" && "bu" in k) && k.tur !== "genel") k = k.ust; return k; }
    function buBul(k) {
      for (var x = k; x; x = x.ust) if (x.tur === "fonk" && "bu" in x) { if (x.kurucu && x.kurucu.nesne === yok) throw new ReferenceError("Must call super constructor in derived class before accessing 'this' or returning from derived constructor"); return x.kurucu && x.kurucu.nesne ? x.kurucu.nesne : x.bu; }
      return undefined;
    }
    function sinifYap(d, k) {
      var ust = d.ust ? deger(d.ust, k) : null, kurucu = d.u.filter(function (u) { return u.tur === "kurucu"; })[0], ic = new Kapsam(k, "blok", "sınıf");
      var f = function () { if (!new.target) throw new TypeError("Class constructor " + (d.ad || "") + " cannot be invoked without 'new'"); return kur(f, [].slice.call(arguments), new.target); };
      Object.defineProperty(f, "name", { value: d.ad || "", configurable: true });
      if (ust) { Object.setPrototypeOf(f, ust); f.prototype = Object.create(ust.prototype, { constructor: { value: f, writable: true, configurable: true } }); }
      if (d.ad) ic.d.set(d.ad, { v: f, sabit: true });
      var m = { d: { p: kurucu ? kurucu.f.p : [], g: kurucu ? kurucu.f.g : null, l: kurucu ? kurucu.f.l : d.l, tur: "metot" }, kapsam: ic, sinif: true, ust: ust, ev: f.prototype, alanlar: [], serbest: new Set() };
      FONK.set(f, m);
      d.u.forEach(function (u) {
        if (u.tur === "kurucu") return;
        var hedef = u.st ? f : f.prototype, a = u.a.hesap ? deger(u.a.hesap, ic) : u.a.d;
        if (u.tur === "alan") { if (u.st) { var ak = new Kapsam(ic, "fonk", "alan"); ak.bu = f; f[a] = u.d ? deger(u.d, ak) : undefined; } else m.alanlar.push(u); return; }
        var g = fonkYap(u.f, ic, undefined, hedef), t = { configurable: true, enumerable: false };
        if (u.tur === "metot") { t.value = g; t.writable = true; } else t[u.tur] = g;
        Object.defineProperty(hedef, a, t);
      });
      return f;
    }

    /* ---- ifadeler ---- */
    function argsYap(l, k) { var a = []; l.forEach(function (x) { if (x.t === "Yay") a.push.apply(a, Array.from(deger(x.d, k))); else a.push(deger(x, k)); }); return a; }
    function ikili(o, a, b) {
      switch (o) {
        case "+": return a + b; case "-": return a - b; case "*": return a * b; case "/": return a / b; case "%": return a % b; case "**": return Math.pow(a, b);
        case "==": return a == b; case "!=": return a != b; case "===": return a === b; case "!==": return a !== b;
        case "<": return a < b; case ">": return a > b; case "<=": return a <= b; case ">=": return a >= b;
        case "&": return a & b; case "|": return a | b; case "^": return a ^ b; case "<<": return a << b; case ">>": return a >> b; case ">>>": return a >>> b;
        case "in": return a in b; case "instanceof": return a instanceof b;
      }
    }
    function deger(d, k) {
      switch (d.t) {
        case "Deger": return d.d;
        case "Ad": return oku(d.ad, k);
        case "Sablon": return d.b.map(function (p) { return typeof p === "string" ? p : String(deger(p, k)); }).join("");
        case "Desen": return new RegExp(d.k, d.b);
        case "Bu": return buBul(k);
        case "Dizi": return d.o.reduce(function (a, x) { if (!x) a.length++; else if (x.t === "Yay") a.push.apply(a, Array.from(deger(x.d, k))); else a.push(deger(x, k)); return a; }, []);
        case "Nesne": var n = {}; d.o.forEach(function (x) {
          if (x.yay) { Object.assign(n, deger(x.yay, k)); return; }
          var a = x.a.hesap ? deger(x.a.hesap, k) : x.a.d;
          if (x.d.t === "Fonk" && x.d.tur === "metot") { var g = fonkYap(x.d, k, undefined, n); if (x.tur) { var t = { enumerable: true, configurable: true }; t[x.tur] = g; var e = Object.getOwnPropertyDescriptor(n, a); if (e && x.tur === "set") t.get = e.get; if (e && x.tur === "get") t.set = e.set; Object.defineProperty(n, a, t); } else n[a] = g; return; }
          var v = deger(x.d, k); if (typeof v === "function" && FONK.has(v) && v.name === "") Object.defineProperty(v, "name", { value: String(a), configurable: true });
          if (a === "__proto__" && !x.a.hesap) Object.setPrototypeOf(n, v); else n[a] = v;
        }); return n;
        case "Fonk": return fonkYap(d, k, d.tur === "ok" ? tembelBu(k) : undefined);
        case "Sinif": return sinifYap(d, k);
        case "Virgul": var son; d.o.forEach(function (x) { son = deger(x, k); }); return son;
        case "Uclu": return deger(d.k, k) ? deger(d.a, k) : deger(d.b, k);
        case "Mantik": var s = deger(d.a, k); return d.o === "&&" ? (s ? deger(d.b, k) : s) : d.o === "||" ? (s ? s : deger(d.b, k)) : (s == null ? deger(d.b, k) : s);
        case "Ikili": return ikili(d.o, deger(d.a, k), deger(d.b, k));
        case "Tekli":
          if (d.o === "typeof" && d.d.t === "Ad" && !k.bul(d.d.ad) && !(d.d.ad in KURESEL)) return "undefined";
          if (d.o === "delete") { if (d.d.t !== "Uye") return true; return delete deger(d.d.n, k)[anahtar(d.d, k)]; }
          var v1 = deger(d.d, k); return d.o === "!" ? !v1 : d.o === "-" ? -v1 : d.o === "+" ? +v1 : d.o === "~" ? ~v1 : d.o === "typeof" ? typeof v1 : undefined;
        case "Artir":
          var fark = d.o === "++" ? 1 : -1;
          if (d.h.t === "Ad") { var eski = Number(oku(d.h.ad, k)); yazAd(d.h.ad, eski + fark, k); return d.on ? eski + fark : eski; }
          var hn = deger(d.h.n, k), ha = anahtar(d.h, k), he = Number(hn[ha]); hn[ha] = he + fark; return d.on ? he + fark : he;
        case "Atama":
          if (d.o === "=") { if (d.h.t === "Uye") { var un = ustMu(d.h.n) ? buBul(k) : deger(d.h.n, k), ua = anahtar(d.h, k), uv = deger(d.d, k); if (un == null) throw new TypeError("Cannot set properties of " + un + " (setting '" + String(ua) + "')"); if (typeof uv === "function" && FONK.has(uv) && !uv.name) Object.defineProperty(uv, "name", { value: String(ua), configurable: true }); un[ua] = uv; return uv; } var av = deger(d.d, k); bagla(d.h, av, k); return av; }
          var o2 = d.o.slice(0, -1), nn, na, ev;
          if (d.h.t === "Ad") ev = oku(d.h.ad, k); else { nn = deger(d.h.n, k); na = anahtar(d.h, k); ev = nn[na]; }
          if (o2 === "&&" && !ev) return ev; if (o2 === "||" && ev) return ev; if (o2 === "??" && ev != null) return ev;
          var yv = /^(&&|\|\||\?\?)$/.test(o2) ? deger(d.d, k) : ikili(o2, ev, deger(d.d, k));
          if (d.h.t === "Ad") yazAd(d.h.ad, yv, k); else nn[na] = yv; return yv;
        case "Uye":
          if (ustMu(d.n)) { var ev2 = evBul(k); return Reflect.get(Object.getPrototypeOf(ev2), anahtar(d, k), buBul(k)); }
          var nes = deger(d.n, k); if (nes == null && (d.ops || kisaDevre(d.n))) return undefined;
          var an = anahtar(d, k); if (nes == null) throw new TypeError("Cannot read properties of " + nes + " (reading '" + String(an) + "')");
          return nes[an];
        case "Cagri": return cagriIf(d, k);
        case "Yeni": var kf = deger(d.f, k), ka = argsYap(d.a, k); if (typeof kf !== "function") throw new TypeError(K(d.f) + " is not a constructor"); return FONK.has(kf) ? kur(kf, ka, kf) : Reflect.construct(kf, ka);
      }
      throw new SyntaxError("Adımlayıcı bu ifadeyi bilmiyor: " + d.t);
    }
    function ustMu(d) { return d.t === "Ust"; }
    function kisaDevre(d) { for (; d && (d.t === "Uye" || d.t === "Cagri"); d = d.n || d.f) if (d.ops) return true; return false; }
    function evBul(k) { for (; k; k = k.ust) if (k.ev) return k.ev; throw new SyntaxError("'super' keyword unexpected here"); }
    function tembelBu(k) { try { return buBul(k); } catch (e) { return undefined; } }
    function cagriIf(d, k) {
      if (d.f.t === "Ust") {
        var fk = fonkKapsami(k), b = fk.kurucu, args0 = argsYap(d.a, k);
        b.nesne = kur(b.ustSinif, args0, b.hedef); alanlar(b.sinifM, b.nesne);
        cerceveler[cerceveler.length - 1].bu = b.nesne; return undefined;
      }
      var f, bu;
      if (d.f.t === "Uye") {
        if (ustMu(d.f.n)) { bu = buBul(k); f = Object.getPrototypeOf(evBul(k))[anahtar(d.f, k)]; }
        else { bu = deger(d.f.n, k); if (bu == null && (d.f.ops || kisaDevre(d.f.n))) return undefined; var a = anahtar(d.f, k); if (bu == null) throw new TypeError("Cannot read properties of " + bu + " (reading '" + String(a) + "')"); f = bu[a]; }
      } else f = deger(d.f, k);
      if (f == null && d.ops) return undefined;
      var args = argsYap(d.a, k);
      if (typeof f !== "function") throw new TypeError(K(d.f) + " is not a function");
      return cagir(f, bu, args);
    }

    /* ---- deyimler ---- */
    function hoist(g, k, blokMu) {
      g.forEach(function (d) {
        if (d.t === "FonkTanim") { var f = Object.assign({}, d, { t: "Fonk" }); k.d.set(d.ad, { v: fonkYap(f, k) }); }
        else if (d.t === "Tanim" && d.tur !== "var") d.o.forEach(function (o) { desenAdlari(o.h, function (ad) { if (k.d.has(ad) && k.d.get(ad).blok) throw new SyntaxError("Identifier '" + ad + "' has already been declared"); k.d.set(ad, { v: yok, sabit: d.tur === "const", blok: true }); }); });
        else if (d.t === "SinifTanim") k.d.set(d.ad, { v: yok, blok: true });
      });
      if (!blokMu) varTopla(g, function (ad) { if (!k.d.has(ad)) k.d.set(ad, { v: undefined }); });
    }
    function desenAdlari(h, f) {
      if (!h) return; if (h.t === "Ad") f(h.ad); else if (h.t === "Ontanimli") desenAdlari(h.h, f); else if (h.t === "Kalan") desenAdlari(h.d, f);
      else if (h.o) h.o.forEach(function (x) { if (x) desenAdlari(x.kalan || (x.a ? x.h : x), f); });
    }
    function varTopla(d, f) {
      if (!d || typeof d !== "object") return; if (Array.isArray(d)) { d.forEach(function (x) { varTopla(x, f); }); return; }
      if (d.t === "Tanim" && d.tur === "var") d.o.forEach(function (o) { desenAdlari(o.h, f); });
      if (d.t === "ForOf" && d.tur === "var") desenAdlari(d.h, f);
      if (/^(Fonk|FonkTanim|Sinif|SinifTanim)$/.test(d.t)) return;
      ["g", "i", "y", "c", "f", "d"].forEach(function (a) { if (typeof d[a] === "object") varTopla(d[a], f); });
    }
    function icinde(k, is) { var c = cerceveler[cerceveler.length - 1], onceki = c.kapsam; c.kapsam = k; try { return is(); } finally { c.kapsam = onceki; } }
    function blokCalistir(g, k) { hoist(g, k, k.tur === "blok"); for (var i = 0; i < g.length; i++) { var s = yap(g[i], k); if (s) return s; } }
    function yeniBlok(g, ust) { var k = new Kapsam(ust, "blok", ""); return icinde(k, function () { return blokCalistir(g, k); }); }
    function kosul(d, k, evet, hayir) {
      foto(d.l, ["bak", kod(K(d)), " koşuluna bakılıyor."]);
      var v = deger(d, k);
      foto(d.l, ["bak", kod(K(d)), " → ", kod(kisa(v).m), typeof v === "boolean" ? "" : " (mantıksal karşılığı " + (v ? "doğru" : "yanlış") + ")", ": ", v ? evet : hayir]);
      return v;
    }
    function yap(d, k) {
      switch (d.t) {
        case "Bos": case "FonkTanim": return;
        case "Blok": return yeniBlok(d.g, k);
        case "Tanim":
          foto(d.l, ["yap", kod(K(d).split("\n")[0]), " çalışacak."]);
          d.o.forEach(function (o) { if (d.tur === "var" && !o.d) return; bagla(o.h, o.d ? deger(o.d, k) : undefined, k, function (ad, v) { var s = k.bul(ad); s.d.get(ad).v = v; }); }); return;
        case "SinifTanim": foto(d.l, ["yap", kod("class " + d.ad), " tanımlanıyor."]); k.d.get(d.ad).v = sinifYap(d, k); return;
        case "Ifade": foto(d.l, ["yap", kod(K(d).split("\n")[0]), " çalışacak."]); deger(d.d, k); return;
        case "Eger": return kosul(d.k, k, "if dalına giriliyor.", d.y ? "else dalına geçiliyor." : "blok atlanıyor.") ? yap(d.g, k) : d.y ? yap(d.y, k) : undefined;
        case "While": while (kosul(d.k, k, "bir tur daha.", "döngü bitti.")) { var s = yap(d.g, k); if (s) { if (s.k === "kir") break; if (s.k === "don") return s; } } return;
        case "Do": do { var s1 = yap(d.g, k); if (s1) { if (s1.k === "kir") break; if (s1.k === "don") return s1; } } while (kosul(d.k, k, "başa dönülüyor.", "döngü bitti.")); return;
        case "For": return dongu(d, k);
        case "ForOf": case "ForIn":
          var kay = deger(d.k, k); if (d.t === "ForOf" && (kay == null || typeof kay[Symbol.iterator] !== "function")) throw new TypeError(K(d.k) + " is not iterable");
          var don;
          (d.t === "ForOf" ? Array.from(kay) : anahtarlar(kay)).some(function (v) {
            var ic = d.tur === "var" ? k : new Kapsam(k, "blok", "");
            return icinde(ic, function () {
              bagla(d.h, v, ic, function (ad, x) { if (d.tur === "var") k.bul(ad).d.get(ad).v = x; else ic.d.set(ad, { v: x, sabit: d.tur === "const" }); });
              foto(d.l, ["yap", "Sıradaki eleman: ", kod(kisa(v).m)]);
              var r = yap(d.g, ic); if (r && r.k === "don") { don = r; return true; } return !!(r && r.k === "kir");
            });
          });
          if (!don) foto(d.l, ["bak", "Eleman kalmadı, döngü bitti."]); return don;
        case "Don": foto(d.l, ["yap", kod(K(d).split("\n")[0]), " hesaplanacak."]); var v = d.d ? deger(d.d, k) : undefined; foto(d.l, ["donus", kod(cerceveler[cerceveler.length - 1].ad), " → ", kod(kisa(v).m), " döndürüyor ve yığından iniyor."]); return { k: "don", v: v };
        case "Kir": foto(d.l, ["yap", kod("break"), ": döngüden çıkılıyor."]); return { k: "kir" };
        case "Gec": foto(d.l, ["yap", kod("continue"), ": sıradaki tura geçiliyor."]); return { k: "gec" };
        case "Firlat": foto(d.l, ["yap", kod(K(d).split("\n")[0]), " çalışacak."]); throw deger(d.d, k);
        case "Dene": return dene(d, k);
        case "Sec":
          foto(d.l, ["bak", kod("switch (" + K(d.k) + ")"), " değerine göre dal seçiliyor."]); var sv = deger(d.k, k), bas = -1;
          for (var i = 0; i < d.d.length; i++) if (d.d[i].t && deger(d.d[i].t, k) === sv) { bas = i; break; }
          if (bas < 0) bas = d.d.findIndex(function (x) { return !x.t; });
          if (bas < 0) return;
          var sk = new Kapsam(k, "blok", ""); return icinde(sk, function () { for (var j = bas; j < d.d.length; j++) { hoist(d.d[j].g, sk, true); for (var q = 0; q < d.d[j].g.length; q++) { var r = yap(d.d[j].g[q], sk); if (r) return r.k === "kir" ? undefined : r; } } });
      }
      throw new SyntaxError("Adımlayıcı bu deyimi bilmiyor: " + d.t);
    }
    function anahtarlar(o) { var a = []; for (var x in o) a.push(x); return a; }
    function dongu(d, ust) {
      var k = new Kapsam(ust, "blok", ""), turlu = d.i && d.i.t === "Tanim" && d.i.tur !== "var";
      if (turlu) hoist([d.i], k, true);
      return icinde(k, function () {
        var c = cerceveler[cerceveler.length - 1];
        if (d.i) yap(d.i, k);
        for (;;) {
          if (d.k && !kosul(d.k, k, "bir tur daha.", "döngü bitti.")) break;
          var s = yap(d.g, k); if (s) { if (s.k === "kir") break; if (s.k === "don") return s; }
          if (turlu) { var y = new Kapsam(ust, "blok", ""); k.d.forEach(function (v, a) { y.d.set(a, { v: v.v, sabit: v.sabit }); }); k = y; c.kapsam = k; }
          if (d.u) { foto(d.u.l, ["yap", "Güncelleme: ", kod(K(d.u))]); deger(d.u, k); }
          else if (!d.k) foto(d.l, ["yap", "Koşulsuz döngü başa dönüyor."]);
        }
      });
    }
    function dene(d, k) {
      var s, derinlik = cerceveler.length;
      try { s = yap(d.g, k); }
      catch (e) {
        if (e instanceof Dur) kesik = true;
        if (kesik || !d.c) throw e;
        cerceveler.length = derinlik;
        var ck = new Kapsam(k, "blok", "");
        if (d.p) bagla(d.p, e, k, function (ad, v) { ck.d.set(ad, { v: v }); });
        s = icinde(ck, function () { foto(d.c.l, ["yakala", "Hata yakalandı: ", kod(e instanceof Error ? e.name + ": " + e.message : kisa(e).m)]); return yap(d.c, ck); });
      }
      finally { if (d.f && !kesik) { var fs = yap(d.f, k); if (fs) return fs; } }
      return s;
    }

    function kureseller() {
      var k = { undefined: undefined, NaN: NaN, Infinity: Infinity, console: {} };
      ["Math", "JSON", "Object", "Array", "String", "Number", "Boolean", "Map", "Set", "WeakMap", "Date", "RegExp", "Symbol", "Error", "TypeError", "RangeError", "ReferenceError", "SyntaxError", "parseInt", "parseFloat", "isNaN", "isFinite", "BigInt", "Reflect"].forEach(function (a) { k[a] = window[a]; });
      ["log", "info", "warn", "error"].forEach(function (t) { k.console[t] = function () { ciktilar.push({ tur: t, p: [].map.call(arguments, function (v) { return I.bicim(v); }) }); }; });
      return k;
    }

    var hata = null;
    cerceveler.push({ ad: "genel", kapsam: genel, taban: genel });
    try { blokCalistir(agac.g, genel); foto(null, ["son", "Program bitti."], true); }
    catch (e) {
      if (e instanceof Dur) hata = { dur: true };
      else {
        hata = { e: e }; ciktilar.push({ tur: "error", p: [[["hata", e instanceof Error ? e.name + ": " + e.message : "Yakalanmayan değer: " + kisa(e).m]]], hata: e });
        var sonL = adimlar.length ? adimlar[adimlar.length - 1].l : 1; cerceveler.length = 1; cerceveler[0].kapsam = genel; if (adimlar.length >= EN_ADIM) adimlar.pop();
        foto(sonL, ["hata", "Kimse yakalamadı: ", kod(e instanceof Error ? e.name + ": " + e.message : kisa(e).m)], true);
      }
    }
    return { adimlar: adimlar, cikti: ciktilar, hata: hata, kesildi: !!(hata && hata.dur) };
  }
  I.yorumla = calistir;
})(window.Isleyis);
