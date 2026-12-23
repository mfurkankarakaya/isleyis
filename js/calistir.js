/* Kullanıcı kodunu çalıştırır.
   - Konsol örnekleri: Blob'dan açılan bir işçide (Worker). Sonsuz döngüde işçi kapatılır, sayfa donmaz.
   - Sayfa örnekleri: kum havuzundaki (sandbox) bir iframe'de. Döngülere bekçi eklenir.
   İkisi de file:// altında çalışır; ağ isteği yapılmaz. */
(function (I) {
  "use strict";

  /* Değeri konsol için [tür, metin] parçalarına çevirir. İşçiye ve iframe'e kaynak olarak kopyalanır: dışarıdan hiçbir şey kullanmamalı. */
  function bicim(v, kat, gorulen) {
    kat = kat || 0; gorulen = gorulen || [];
    var p = [];
    function koy(t, m) { p.push([t, m]); }
    function ic(x) { p.push.apply(p, bicim(x, kat + 1, gorulen.concat([v]))); }
    var t = typeof v;
    if (t === "string") koy(kat ? "metin" : "", kat ? JSON.stringify(v) : v);
    else if (t === "number") koy("sayi", Object.is(v, -0) ? "-0" : String(v));
    else if (t === "bigint") koy("sayi", v + "n");
    else if (t === "boolean") koy("mantik", String(v));
    else if (v === null || t === "undefined") koy("bos", String(v));
    else if (t === "symbol") koy("metin", v.toString());
    else if (t === "function") koy("fonk", (/^class\b/.test(Function.prototype.toString.call(v)) ? "[class " : "[fonksiyon ") + (v.name || "adsız") + "]");
    else if (gorulen.indexOf(v) >= 0) koy("nesne", "[döngüsel]");
    else {
      var ad = ""; try { var pr = Object.getPrototypeOf(v); ad = pr === null ? "[null prototip] " : pr.constructor && pr.constructor !== Object ? pr.constructor.name + " " : ""; } catch (e) { ad = ""; }
      if (v instanceof Error) koy("hata", v.name + ": " + v.message);
      else if (v instanceof Date) koy("nesne", isNaN(v) ? "Invalid Date" : v.toISOString());
      else if (v instanceof RegExp) koy("duzen", String(v));
      else if (typeof Promise !== "undefined" && v instanceof Promise) koy("nesne", "Promise {…}");
      else if (typeof Node !== "undefined" && v instanceof Node) koy("nesne", v.nodeType === 1 ? v.cloneNode(false).outerHTML : v.nodeName + (v.nodeValue ? " " + JSON.stringify(v.nodeValue) : ""));
      else if (kat > 3) koy("nesne", Array.isArray(v) ? "[…]" : "{…}");
      else if (v instanceof Map || v instanceof Set) {
        koy("nesne", ad.trim() + "(" + v.size + ") {"); var i = 0;
        v.forEach(function (d, a) { if (i++) koy("", ", "); if (i > 50) return; if (v instanceof Map) { ic(a); koy("", " => "); } ic(d); }); koy("nesne", "}");
      } else if (Array.isArray(v) || ArrayBuffer.isView(v) || (typeof v.length === "number" && /^(NodeList|HTMLCollection|DOMTokenList) $/.test(ad))) {
        koy("nesne", (ad === "Array " ? "" : ad) + "[");
        for (var j = 0; j < Math.min(v.length, 100); j++) { if (j) koy("", ", "); if (Array.isArray(v) && !(j in v)) koy("bos", "boş"); else ic(v[j]); }
        if (v.length > 100) koy("", ", … +" + (v.length - 100)); koy("nesne", "]");
      } else {
        var an = Object.keys(v); koy("nesne", ad + "{");
        an.slice(0, 40).forEach(function (a, s) {
          if (s) koy("", ", "); koy("", /^[\p{L}$_][\p{L}\p{N}$_]*$/u.test(a) ? a + ": " : JSON.stringify(a) + ": ");
          var tn = Object.getOwnPropertyDescriptor(v, a); if (tn && tn.get) koy("fonk", "[getter]"); else ic(v[a]);
        });
        if (an.length > 40) koy("", ", …"); koy("nesne", "}");
      }
    }
    return p;
  }
  I.bicim = bicim;

  /* İki ortamda da ortak: console, kontrol(), zamanlayıcı sayımı. "gonder" dışarıdan gelir. */
  function ortam(G, gonder, bicim) {
    var sayi = 0, satirlar = [], bekleyen = new Set();
    function yaz(tur, args) {
      if (++sayi > 400) { if (sayi === 401) gonder({ t: "satir", tur: "warn", p: [[["", "… çok fazla çıktı; gerisi gösterilmiyor."]]] }); return; }
      satirlar.push(args.map(function (a) { return bicim(a).map(function (x) { return x[1]; }).join(""); }).join(" "));
      gonder({ t: "satir", tur: tur, p: args.map(function (a) { return bicim(a); }) });
    }
    function hata(e, satir) { gonder({ t: "satir", tur: "error", p: [[["hata", e instanceof Error ? e.name + ": " + e.message : "Yakalanmayan değer: " + bicim(e, 1).map(function (x) { return x[1]; }).join("")]]], ad: e && e.name, msj: e && e.message, satir: satir }); }
    var k = { log: 1, info: 1, warn: 1, error: 1, debug: 1 }, yeni = {};
    Object.keys(k).forEach(function (t) { yeni[t] = function () { yaz(t, [].slice.call(arguments)); }; });
    yeni.table = yeni.dir = yeni.log; yeni.clear = function () { satirlar.length = 0; gonder({ t: "temizle" }); };
    var sayaclar = {}; yeni.time = function (a) { sayaclar[a || "default"] = performance.now(); }; yeni.timeEnd = function (a) { a = a || "default"; yaz("log", [a + ": " + (performance.now() - sayaclar[a]).toFixed(1) + " ms"]); };
    yeni.assert = function (x) { if (!x) yaz("error", ["Assertion failed"].concat([].slice.call(arguments, 1))); };
    try { G.console = yeni; } catch (e) { Object.assign(G.console, yeni); }
    var st = G.setTimeout.bind(G), ct = G.clearTimeout.bind(G), si = G.setInterval.bind(G), ci = G.clearInterval.bind(G);
    G.setTimeout = function (f, ms) { var a = [].slice.call(arguments, 2); var id = st(function () { bekleyen.delete(id); try { typeof f === "function" ? f.apply(null, a) : 0; } catch (e) { hata(e, satirBul(e)); } sor(); }, ms); bekleyen.add(id); return id; };
    G.clearTimeout = function (id) { ct(id); bekleyen.delete(id); sor(); };
    G.setInterval = function (f, ms) { var a = [].slice.call(arguments, 2); var id = si(function () { try { f.apply(null, a); } catch (e) { hata(e, satirBul(e)); } }, ms); bekleyen.add(id); return id; };
    G.clearInterval = function (id) { ci(id); bekleyen.delete(id); sor(); };
    var ana = false;
    function sor() { if (ana) st(function () { if (!bekleyen.size) gonder({ t: "bitti" }); }, 0); }
    var fark = 2;
    function cikar(e) { var m = /(?:<anonymous>|(?:Async)?Function|anonymous):(\d+):\d+/.exec((e && e.stack) || ""); return m ? +m[1] : null; }
    try { new Function("throw new Error()")(); } catch (e) { fark = (cikar(e) || 3) - 1; }
    function satirBul(e) { var s = cikar(e); return s && s > fark ? s - fark : null; }
    var EF = Object.getPrototypeOf(async function () {}).constructor;
    G.kontrol = function (ad, sonuc) {
      try { if (typeof sonuc === "function") sonuc = sonuc(); } catch (e) { sonuc = false; ad += " (" + e.name + ": " + e.message + ")"; }
      gonder({ t: "kontrol", ad: ad, ok: !!sonuc });
    };
    G.ciktilar = satirlar;
    G.addEventListener("unhandledrejection", function (o) { o.preventDefault && o.preventDefault(); hata(o.reason, satirBul(o.reason)); });
    G.addEventListener("error", function (o) { if (o.error) { hata(o.error, satirBul(o.error)); o.preventDefault && o.preventDefault(); } });
    return function (kod, test) {
      var f;
      try { f = new EF(kod + (test ? "\n;await (async function () {\n" + test + "\n})();" : "")); } catch (e) { hata(e, null); ana = true; sor(); return; }
      f().catch(function (e) { hata(e, satirBul(e)); }).then(function () { ana = true; sor(); });
    };
  }

  var ISCI = '"use strict";' + "var bicim=" + bicim.toString() + ";var calis=(" + ortam.toString() + ")(self,function(m){postMessage(m)},bicim);" +
    "self.alert=function(m){console.log('alert: '+m)};self.prompt=function(s,v){console.log('prompt: '+s+' → '+(v===undefined?'(boş)':v));return v===undefined?null:v};self.confirm=function(s){console.log('confirm: '+s+' → true');return true};" +
    "self.onmessage=function(o){if(o.data.t==='nabiz')postMessage({t:'nabiz'});else calis(o.data.kod,o.data.test)};postMessage({t:'hazir'});";

  function sozdizimSatiri(kod) { try { I.dil.cozumle(kod); } catch (e) { if (e.satir && !/Adımlayıcı/.test(e.message)) return e; } return null; }

  /* I.calistir(kod, {test, satir(m), kontrol(m), temizle(), bitti(neden)}) → durdur() */
  I.calistir = function (kod, s) {
    var isci, saat, bitti = false, son = 0, url;
    function kapat(neden) { if (bitti) return; bitti = true; clearInterval(saat); setTimeout(function () { isci && isci.terminate(); }, neden === "tamam" ? 300 : 0); if (url) URL.revokeObjectURL(url); s.bitti && s.bitti(neden); }
    try { url = URL.createObjectURL(new Blob([ISCI], { type: "text/javascript" })); isci = new Worker(url); }
    catch (e) { return yedek(kod, s); }
    var basladi = false;
    isci.onerror = function (o) { if (!basladi) { bitti = true; clearInterval(saat); yedek(kod, s); } else { s.satir({ tur: "error", p: [[["hata", o.message || "Bilinmeyen hata"]]] }); } };
    isci.onmessage = function (o) {
      var m = o.data;
      if (m.t === "hazir") {
        basladi = true; son = Date.now(); isci.postMessage({ t: "calis", kod: kod, test: s.test });
        saat = setInterval(function () { isci.postMessage({ t: "nabiz" }); if (Date.now() - son > 3000) kapat("sonsuz"); }, 400);
      } else if (m.t === "nabiz") son = Date.now();
      else if (m.t === "bitti") kapat("tamam");
      else if (!bitti || m.t === "satir") ilet(m, kod, s);
    };
    return function () { kapat("durduruldu"); };
  };
  function ilet(m, kod, s) {
    if (m.t === "satir") { if (m.ad === "SyntaxError" && !m.satir) { var y = sozdizimSatiri(kod); if (y) { m.satir = y.satir; m.oneri = y.message; } } s.satir(m); }
    else if (m.t === "kontrol") s.kontrol && s.kontrol(m);
    else if (m.t === "temizle") s.temizle && s.temizle();
  }
  /* İşçi açılamayan tarayıcılar için: aynı kodu bekçili döngülerle gizli bir iframe'de çalıştırır. */
  function yedek(kod, s) {
    var f = I.el("iframe", { sandbox: "allow-scripts", hidden: true, title: "Kod çalıştırıcı" });
    document.body.appendChild(f);
    var dur = I.sayfaCalistir(f, { js: kod }, Object.assign({}, s, { bitti: function (n) { s.bitti && s.bitti(n); } }));
    return function () { dur(); f.remove(); };
  }

  /* DOM örnekleri: HTML + CSS + JS'yi kum havuzundaki iframe'e yazar. */
  I.sayfaCalistir = function (cerceve, k, s) {
    var bitti = false;
    function kacir(x) { return JSON.stringify(x).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029"); }
    var hazirlik = "(function(){var d={};var L={getItem:function(a){return a in d?d[a]:null},setItem:function(a,v){d[a]=String(v)},removeItem:function(a){delete d[a]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null}};Object.defineProperty(L,'length',{get:function(){return Object.keys(d).length}});try{Object.defineProperty(window,'localStorage',{value:L,configurable:true});Object.defineProperty(window,'sessionStorage',{value:L,configurable:true})}catch(e){}})();" +
      "var __t=0;function __bekci(){if(!__t){__t=performance.now();Promise.resolve();window.__z=1;(window.__st||setTimeout)(function(){__t=0},0)}else if(performance.now()-__t>1500){__t=0;throw new RangeError('Sonsuz döngü: 1,5 saniyede bitmedi, durduruldu.')}}window.__st=setTimeout.bind(window);";
    var js = "var bicim=" + bicim.toString() + ";var __g=function(m){parent.postMessage({isleyis:1,m:m},'*')};var __c=(" + ortam.toString() + ")(window,__g,bicim);" +
      "window.alert=function(m){console.log('alert: '+m)};window.prompt=function(s,v){console.log('prompt: '+s);return v===undefined?null:v};window.confirm=function(){return true};" +
      "document.addEventListener('submit',function(o){o.preventDefault()});document.addEventListener('click',function(o){var a=o.target.closest&&o.target.closest('a[href]');if(a&&!/^#/.test(a.getAttribute('href')))o.preventDefault()});" +
      "function __b(){__g({t:'boy',h:document.documentElement.scrollHeight})}if(window.ResizeObserver)new ResizeObserver(__b).observe(document.body);__b();" +
      "__c(" + kacir(I.dil.bekci(k.js || "")) + "," + kacir(s.test || "") + ");";
    var belge = "<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><style>" +
      "html{color-scheme:dark}body{margin:0;padding:14px 16px;background:#223130;color:#ebe8dc;font:16px/1.55 'Segoe UI','Noto Sans',Ubuntu,Roboto,sans-serif}button,input,select,textarea{font:inherit;color:inherit;background:#334645;border:1px solid #5d7573;border-radius:6px;padding:8px 12px;min-height:44px}button{cursor:pointer}a{color:#a6c8f7}p,h1,h2,h3{margin:0 0 .7em}canvas{background:#182221;max-width:100%}" +
      (k.css || "") + "</style><body>" + (k.html || "") + "<script>" + hazirlik + js.replace(/<\/script/gi, "<\\/script") + "<\/script></body></html>";
    function dinle(o) {
      if (o.source !== cerceve.contentWindow || !o.data || !o.data.isleyis) return;
      var m = o.data.m;
      if (m.t === "boy") { if (!cerceve.hidden && !k.sabitBoy) cerceve.style.height = Math.max(90, Math.min(520, m.h)) + "px"; }
      else if (m.t === "bitti") { if (!bitti) { bitti = true; s.bitti && s.bitti("tamam"); } }
      else ilet(m, k.js || "", s);
    }
    window.addEventListener("message", dinle);
    cerceve.srcdoc = belge;
    return function () { window.removeEventListener("message", dinle); cerceve.srcdoc = ""; if (!bitti) { bitti = true; s.bitti && s.bitti("durduruldu"); } };
  };

  /* Tarayıcının İngilizce hata iletileri için Türkçe açıklama. Sözlük sayfası da bu listeyi kullanır. */
  I.hataListesi = [
    { d: /^Cannot access '(.+?)' before initialization|can't access lexical declaration '(.+?)' before/, o: "Cannot access 'x' before initialization", a: function (m) { return "“" + (m[1] || m[2]) + "” bu satırda henüz oluşmadı. let/const ile tanımlanan bir değişken, tanım satırından önce kullanılamaz."; }, g: "Değişken var ama tanım satırına henüz gelinmedi. let ve const, tanımdan önce kullanılamaz." },
    { d: /^(.+?) is not defined/, o: "x is not defined", a: function (m) { return "“" + m[1] + "” adında bir değişken yok. Yazımı kontrol et; başka bir bloğun ya da fonksiyonun içinde tanımlanmış da olabilir."; }, g: "Bu adda bir değişken yok. Yazım hatası, eksik tanım ya da kapsam dışında kalma." },
    { d: /Cannot read propert(?:y|ies) (?:of (undefined|null)(?: \(reading '(.+?)'\))?|'(.+?)' of (undefined|null))/, o: "Cannot read properties of undefined (reading 'x')", a: function (m) { return "Noktanın solundaki değer " + (m[1] || m[4]) + ", o yüzden ondan “" + (m[2] || m[3] || "bir özellik") + "” okunamıyor. Önce soldaki değerin neden boş geldiğini ara."; }, g: "Noktanın solundaki değer boş. Sorun okunan özellikte değil, solundaki değerde." },
    { d: /can't access property "(.+?)", (.+?) is (undefined|null)/, o: "can't access property \"x\", y is undefined (Firefox)", a: function (m) { return m[2] + " şu an " + m[3] + "; ondan “" + m[1] + "” okunamıyor."; }, g: "Bir öncekinin Firefox'taki söylenişi." },
    { d: /^(.+?) is (undefined|null)$/, o: null, a: function (m) { return m[1] + " şu an " + m[2] + "."; } },
    { d: /Cannot set propert(?:y|ies) of (undefined|null)/, o: "Cannot set properties of undefined", a: function (m) { return "Özellik yazmaya çalıştığın değer " + m[1] + ". Önce bir nesne oluşturman gerekiyor."; }, g: "Olmayan bir nesneye özellik yazılıyor." },
    { d: /is not iterable/, o: "x is not iterable", a: function () { return "for/of, ... ve dizi açma yalnızca yinelenebilir değerlerle çalışır (dizi, metin, Map, Set). Düz nesne için Object.entries kullan."; }, g: "Sıra sıra gezilemeyen bir değer gezilmek isteniyor. Düz nesneler için Object.entries." },
    { d: /^(.+?) is not a function/, o: "x is not a function", a: function (m) { return "“" + m[1] + "” bir fonksiyon değil ama parantezle çağrılıyor. Metot adını yanlış yazmış ya da değeri ezmiş olabilirsin."; }, g: "Parantezle çağrılan şey fonksiyon değil. Çoğunlukla yanlış yazılmış metot adı." },
    { d: /Assignment to constant variable|invalid assignment to const/, o: "Assignment to constant variable.", a: function () { return "const ile tanımlanan ada yeni değer verilemez. Değişecekse let kullan."; }, g: "const ile tanımlı ada yeni değer verilmeye çalışılıyor." },
    { d: /Maximum call stack size exceeded|too much recursion/, o: "Maximum call stack size exceeded", a: function () { return "Fonksiyon kendini durmadan çağırdı ve çağrı yığını doldu. Özyinelemenin durma koşulunu kontrol et."; }, g: "Özyineleme durmuyor: çağrı yığını doldu." },
    { d: /Sonsuz döngü/, o: null, a: function () { return "Döngünün koşulu hiç yanlış olmuyor. Gövdede koşulu değiştiren bir şey var mı?"; } },
    { d: /Invalid array length/, o: "Invalid array length", a: function () { return "Dizi uzunluğu negatif ya da çok büyük olamaz."; }, g: "Dizi boyu geçersiz (negatif, kesirli ya da çok büyük)." },
    { d: /in JSON at position|JSON\.parse|not valid JSON|JSON input/, o: "Unexpected token … is not valid JSON", a: function () { return "Metin geçerli JSON değil. JSON'da özellik adları çift tırnaklı olmalı, sonda virgül kalmamalı."; }, g: "Metin geçerli JSON değil: tek tırnak, sondaki virgül ya da yorum olabilir." },
    { d: /Must call super constructor/, o: "Must call super constructor in derived class…", a: function () { return "extends kullanan sınıfın kurucusunda this'e dokunmadan önce super(...) çağrılmalı."; }, g: "Alt sınıfın kurucusunda super() unutulmuş ya da geç çağrılmış." },
    { d: /Class constructor|cannot be invoked without 'new'|class constructors must be invoked/, o: "Class constructor X cannot be invoked without 'new'", a: function () { return "Sınıflar new ile çağrılır."; }, g: "Sınıf, new yazılmadan çağrılmış." },
    { d: /Private field|private name|#/, o: "Private field '#x' must be declared in an enclosing class", a: function () { return "# ile başlayan özellikler yalnızca tanımlandıkları sınıfın içinden okunabilir. Firefox 90 ve Chrome 84'ten eski tarayıcılar bu yazımın bir bölümünü hiç tanımaz."; }, g: "Özel (#) alana sınıf dışından erişim. Eski tarayıcılarda yazımın kendisi de hata verir." },
    { d: /missing \) after argument list/, o: "missing ) after argument list", a: function () { return "Çağrının parantezi kapanmamış ya da argümanlar arasında virgül eksik."; }, g: "Kapanmayan parantez ya da argümanlar arasında eksik virgül." },
    { d: /Unexpected end of input|missing \} /, o: "Unexpected end of input", a: function () { return "Kod bitti ama bir süslü ayraç ya da parantez hâlâ açık."; }, g: "Açılan bir ayraç kapanmamış." },
    { d: /Unexpected (token|identifier|string|number|strict)|unexpected token|Invalid or unexpected/, o: "Unexpected token …", a: function () { return "Çözümleyici burada bu işareti beklemiyordu. Hemen öncesinde eksik virgül, tırnak ya da ayraç ara."; }, g: "Yazım hatası. Suçlu çoğunlukla gösterilen yerin hemen öncesindedir." },
    { d: /has already been declared|redeclaration of/, o: "Identifier 'x' has already been declared", a: function () { return "Aynı kapsamda bu ad ikinci kez tanımlanıyor. İkinci satırda let/const yazmadan yalnızca değer ver."; }, g: "Aynı ad aynı blokta iki kez tanımlanmış." },
    { d: /Failed to fetch|NetworkError/, o: "Failed to fetch", a: function () { return "Ağ isteği tarayıcı tarafından engellendi ya da karşı taraf yanıt vermedi. file:// ile açılan sayfalarda fetch çalışmaz."; }, g: "Ağa ulaşılamadı, adres yanlış ya da CORS izin vermedi. file:// altında fetch hep böyle biter." }
  ];
  I.hataAcikla = function (msj) { for (var i = 0; i < I.hataListesi.length; i++) { var m = I.hataListesi[i].d.exec(msj || ""); if (m) return I.hataListesi[i].a(m); } return null; };
})(window.Isleyis);
