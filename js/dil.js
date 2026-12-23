/* İşleyiş'in kendi küçük JavaScript okuyucusu: parçala (belirteçler), boya (renklendirme),
   bekci (döngü koruması) ve cozumle (sözdizim ağacı). Kütüphane yok. */
(function (I) {
  "use strict";
  var ANAHTAR = {};
  ("break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new return static super switch this throw try typeof var void while with yield async await of get set null true false undefined").split(" ").forEach(function (k) { ANAHTAR[k] = 1; });
  var SAKLI = {};
  ("break case catch class const continue default delete do else extends finally for function if in instanceof new return super switch this throw try typeof var void while null true false").split(" ").forEach(function (k) { SAKLI[k] = 1; });
  var ISARET = [">>>=", "...", "===", "!==", "**=", "<<=", ">>=", ">>>", "&&=", "||=", "??=", "=>", "==", "!=", "<=", ">=", "&&", "||", "??", "?.", "++", "--", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<", ">>", "**"];
  var HARF = /[\p{L}\p{Nl}$_]/u, HARF2 = /[\p{L}\p{Nl}\p{Mn}\p{Nd}$_]/u;

  function SozHata(msj, satir) { var e = new SyntaxError(msj); e.satir = satir; return e; }

  /* Metni belirteçlere böler. esnek=true ise hatada durmaz (renklendirme için). */
  function parcala(k, esnek, bas, satir0) {
    var l = [], i = bas || 0, satir = satir0 || 1, n = k.length, onceki = null, suslu = 0, icte = bas != null;
    function koy(t, s, e, ek) {
      var b = { t: t, s: s, e: e, m: k.slice(s, e), l: satir, yeni: false };
      if (ek) for (var a in ek) b[a] = ek[a];
      l.push(b); if (t !== "yorum") onceki = b; return b;
    }
    while (i < n) {
      var c = k[i], s = i;
      if (c === "\n") { satir++; i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (c === "/" && k[i + 1] === "/") { while (i < n && k[i] !== "\n") i++; koy("yorum", s, i); continue; }
      if (c === "/" && k[i + 1] === "*") {
        var son = k.indexOf("*/", i + 2); if (son < 0) { if (!esnek) throw SozHata("Kapanmamış /* yorumu", satir); son = n - 2; }
        i = son + 2; koy("yorum", s, i); satir += k.slice(s, i).split("\n").length - 1; continue;
      }
      if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(k[i + 1] || ""))) {
        var m = /^(0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(\d[\d_]*)?\.?\d*([eE][+-]?\d+)?)n?/.exec(k.slice(i));
        i += m[0].length || 1; koy("sayi", s, i); continue;
      }
      if (HARF.test(c) || (c === "#" && HARF.test(k[i + 1] || ""))) { i++; while (i < n && HARF2.test(k[i])) i++; koy("ad", s, i); continue; }
      if (c === '"' || c === "'") {
        i++; while (i < n && k[i] !== c && k[i] !== "\n") i += k[i] === "\\" ? 2 : 1;
        if (k[i] !== c && !esnek) throw SozHata("Kapanmamış metin: tırnak eksik", satir);
        i = Math.min(n, k[i] === c ? i + 1 : i); koy("metin", s, i); continue;
      }
      if (c === "`") {
        var bol = [], ham = "", l0 = satir; i++;
        while (i < n && k[i] !== "`") {
          if (k[i] === "\\") { ham += k.substr(i, 2); i += 2; }
          else if (k[i] === "$" && k[i + 1] === "{") {
            bol.push(ham); ham = "";
            var ic = parcala(k, esnek, i + 2, satir); bol.push(ic); i = ic.bitis; satir = ic.satir;
          } else { if (k[i] === "\n") satir++; ham += k[i++]; }
        }
        if (k[i] !== "`" && !esnek) throw SozHata("Kapanmamış şablon metni: ` eksik", l0);
        i = Math.min(n, i + 1); bol.push(ham); koy("sablon", s, i, { bol: bol, l: l0 }); continue;
      }
      if (c === "/" && (!onceki || (onceki.t === "isaret" && !/^[)\]}]$/.test(onceki.m)) || (onceki.t === "ad" && /^(return|typeof|case|in|of|delete|void|throw|new|else|do|await|yield)$/.test(onceki.m)))) {
        var kume = false; i++;
        while (i < n && k[i] !== "\n" && (kume || k[i] !== "/")) { if (k[i] === "\\") i++; else if (k[i] === "[") kume = true; else if (k[i] === "]") kume = false; i++; }
        i++; while (i < n && /[a-z]/.test(k[i])) i++;
        koy("desen", s, Math.min(i, n)); continue;
      }
      if (icte && c === "}" && !suslu) { l.bitis = i + 1; l.satir = satir; return l; }
      if (c === "{") suslu++; else if (c === "}") suslu--;
      var isr = c;
      for (var j = 0; j < ISARET.length; j++) if (k.startsWith(ISARET[j], i)) { isr = ISARET[j]; break; }
      if (isr === "?." && /[0-9]/.test(k[i + 2] || "")) isr = "?";
      i += isr.length; koy("isaret", s, i);
    }
    if (icte) { if (!esnek) throw SozHata("Şablon içinde } eksik", satir); l.bitis = n; l.satir = satir; }
    return l;
  }

  function kac(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function boyaListe(k, l, bas, son) {
    var c = "", p = bas;
    l.forEach(function (b, i) {
      c += kac(k.slice(p, b.s)); p = b.e;
      var sinif = null, once = l[i - 1], sonra = l[i + 1];
      if (b.t === "sayi") sinif = "t-sayi"; else if (b.t === "metin") sinif = "t-metin"; else if (b.t === "yorum") sinif = "t-yorum"; else if (b.t === "desen") sinif = "t-duzen";
      else if (b.t === "sablon") {
        c += '<span class="t-metin">'; var q = b.s;
        b.bol.forEach(function (x) { if (typeof x !== "string") { var ilk = k.lastIndexOf("${", x.length ? x[0].s : x.bitis) ; ilk = Math.max(ilk, q); c += kac(k.slice(q, ilk + 2)) + "</span>" + boyaListe(k, x, ilk + 2, x.bitis - 1) + '<span class="t-metin">'; q = x.bitis - 1; } });
        c += kac(k.slice(q, b.e)) + "</span>"; return;
      }
      else if (b.t === "ad") {
        var ozellik = once && (once.m === "." || once.m === "?.");
        if (!ozellik && /^(true|false)$/.test(b.m)) sinif = "t-mantik";
        else if (!ozellik && /^(null|undefined|NaN)$/.test(b.m)) sinif = "t-bos";
        else if (!ozellik && ANAHTAR[b.m] && !(sonra && sonra.m === ":") && !(/^(of|get|set|static|async)$/.test(b.m) && sonra && /^[=;,.)(]/.test(sonra.m))) sinif = "t-anahtar";
        else if (sonra && sonra.m === "(") sinif = "t-fonk";
      }
      c += sinif ? '<span class="' + sinif + '">' + kac(b.m) + "</span>" : kac(b.m);
    });
    return c + kac(k.slice(p, son));
  }
  function boya(k) { try { return boyaListe(k, parcala(k, true), 0, k.length); } catch (e) { return kac(k); } }
  function boyaHtml(k) {
    return kac(k).replace(/(&lt;!--[\s\S]*?--&gt;)|(&lt;\/?)([\w-]+)((?:[^&]|&(?!gt;))*)(&gt;)/g, function (h, yorum, ac, ad, oz, kapa) {
      if (yorum) return '<span class="t-yorum">' + yorum + "</span>";
      return ac + '<span class="t-anahtar">' + ad + "</span>" + oz.replace(/([\w-]+)(=)("[^"]*"|'[^']*')/g, '<span class="t-fonk">$1</span>$2<span class="t-metin">$3</span>') + kapa;
    });
  }
  function boyaCss(k) {
    return kac(k).replace(/(\/\*[\s\S]*?\*\/)|([\w-]+)(\s*:\s*)([^;{}]+)(;|\n|\})/g, function (h, y, ad, iki, d, s) { return y ? '<span class="t-yorum">' + y + "</span>" : '<span class="t-fonk">' + ad + "</span>" + iki + '<span class="t-metin">' + d + "</span>" + s; });
  }

  /* while(k) → while(__bekci(), (k)) ve for(a;b;c) → for(a; __bekci(), b; c). Sayfayı donduran döngüyü keser. */
  function bekci(k) {
    var l; try { l = parcala(k).filter(function (b) { return b.t !== "yorum"; }); } catch (e) { return k; }
    var ek = [];
    for (var i = 0; i < l.length; i++) {
      if (l[i].t !== "ad" || !/^(while|for)$/.test(l[i].m) || !l[i + 1] || l[i + 1].m !== "(" || (l[i - 1] && l[i - 1].m === ".")) continue;
      var d = 0, j = i + 1, nv = [];
      for (; j < l.length; j++) { if (/^[([{]$/.test(l[j].m)) d++; else if (/^[)\]}]$/.test(l[j].m) && !--d) break; else if (l[j].m === ";" && d === 1) nv.push(j); }
      if (!l[j]) continue;
      if (l[i].m === "while") ek.push([l[i + 1].e, "__bekci(), ("], [l[j].s, ")"]);
      else if (nv.length === 2) ek.push([l[nv[0]].e, nv[1] === nv[0] + 1 ? " __bekci() || true" : " __bekci(), "]);
    }
    ek.sort(function (a, b) { return b[0] - a[0]; }).forEach(function (e) { k = k.slice(0, e[0]) + e[1] + k.slice(e[0]); });
    return k;
  }

  /* ---------- Çözümleyici: belirteçlerden sözdizim ağacına ---------- */
  var ONCELIK = { "??": 1, "||": 2, "&&": 3, "|": 4, "^": 5, "&": 6, "==": 7, "!=": 7, "===": 7, "!==": 7, "<": 8, ">": 8, "<=": 8, ">=": 8, "in": 8, "instanceof": 8, "<<": 9, ">>": 9, ">>>": 9, "+": 10, "-": 10, "*": 11, "/": 11, "%": 11, "**": 12 };
  var ATAMA = /^(=|\+=|-=|\*=|\/=|%=|\*\*=|<<=|>>=|>>>=|&=|\|=|\^=|&&=|\|\|=|\?\?=)$/;

  function kacis(ham, satir) {
    return ham.replace(/\\(u\{([\da-fA-F]+)\}|u([\da-fA-F]{4})|x([\da-fA-F]{2})|\r?\n|[\s\S])/g, function (h, x, a, b, c) {
      if (a || b || c) return String.fromCodePoint(parseInt(a || b || c, 16));
      if (x === "\n" || x === "\r\n") return "";
      return { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", v: "\v", 0: "\0" }[x] || x;
    });
  }

  function cozumle(kaynak, belirtecler) {
    var l = (belirtecler || parcala(kaynak)).filter(function (b) { return b.t !== "yorum"; }), i = 0;
    var sonSatir = l.length ? l[l.length - 1].l : 1, BITTI = { t: "son", m: "", l: sonSatir, s: kaynak.length, e: kaynak.length };
    for (var y = 1; y < l.length; y++) l[y].yeni = /\n/.test(kaynak.slice(l[y - 1].e, l[y].s));
    function b(d) { return l[i + (d || 0)] || BITTI; }
    function mi(m) { var x = b(); return x.m === m && (x.t === "isaret" || x.t === "ad"); }
    function al(m) { if (mi(m)) { i++; return true; } return false; }
    function iste(m, neden) {
      if (!al(m)) { var x = b(); throw SozHata("“" + m + "” bekleniyordu" + (neden ? " (" + neden + ")" : "") + ", " + (x.t === "son" ? "kod bitti" : "“" + x.m + "” geldi"), x.l); }
    }
    function dg(t, bas, ek) { var d = { t: t, l: bas.l, s: bas.s, e: l[i - 1] ? l[i - 1].e : bas.e }; for (var a in ek) d[a] = ek[a]; return d; }
    function ad() { var x = b(); if (x.t !== "ad" || SAKLI[x.m]) throw SozHata(x.t === "ad" ? "“" + x.m + "” ayrılmış bir sözcük, ad olarak kullanılamaz" : "Burada bir ad bekleniyordu" + (x.t === "son" ? "" : ", “" + x.m + "” geldi"), x.l); i++; return x.m; }
    function noktali() { if (al(";") || mi("}") || b().t === "son" || b().yeni) return; throw SozHata("Beklenmeyen “" + b().m + "”: bir işleç ya da ; eksik olabilir", b().l); }

    function desen() {
      var x = b(), o;
      if (al("[")) { o = []; while (!mi("]")) { if (mi(",")) { i++; o.push(null); continue; } if (al("...")) o.push({ t: "Kalan", d: desen() }); else o.push(ontanimli(desen())); if (!mi("]")) iste(","); } iste("]"); return dg("DiziDesen", x, { o: o }); }
      if (al("{")) {
        o = [];
        while (!mi("}")) {
          if (al("...")) { o.push({ kalan: desen() }); }
          else { var a = ozellikAdi(), h; if (al(":")) h = ontanimli(desen()); else h = ontanimli(dg("Ad", x, { ad: a.d })); o.push({ a: a, h: h }); }
          if (!mi("}")) iste(",");
        }
        iste("}"); return dg("NesneDesen", x, { o: o });
      }
      return dg("Ad", x, { ad: ad() });
    }
    function ontanimli(h) { return al("=") ? { t: "Ontanimli", h: h, d: atamaIf(), l: h.l } : h; }
    function parametreler() {
      var p = []; iste("(");
      while (!mi(")")) { if (al("...")) p.push({ t: "Kalan", d: desen() }); else p.push(ontanimli(desen())); if (!mi(")")) iste(",", "parametreler arasında"); }
      iste(")"); return p;
    }
    function blok() { var x = b(), g = []; iste("{"); while (!mi("}")) { if (b().t === "son") throw SozHata("Kapanmamış süslü ayraç: } eksik ({ " + x.l + ". satırda açıldı)", x.l); g.push(deyim()); } i++; return dg("Blok", x, { g: g, son: l[i - 1].l }); }
    function fonk(bas, isim, tur, async) { var p = parametreler(), g = blok(); return dg("Fonk", bas, { ad: isim, p: p, g: g, tur: tur, async: async }); }

    function tanim(tur, bas) {
      var o = [];
      do { var h = desen(), d = null; if (al("=")) d = atamaIf(); o.push({ h: h, d: d }); } while (al(","));
      return dg("Tanim", bas, { tur: tur, o: o });
    }
    function sinif(x) {
      var isim = null, ust = null, u = [];
      if (b().t === "ad" && b().m !== "extends") isim = ad();
      if (al("extends")) ust = sonEk(birincil());
      iste("{");
      while (!mi("}")) {
        if (al(";")) continue;
        var bas = b(), st = false, tur = "metot", as = false;
        if (mi("static") && b(1).m !== "(" && b(1).m !== "=") { i++; st = true; }
        if (mi("async") && b(1).m !== "(" && b(1).m !== "=") { i++; as = true; }
        if ((mi("get") || mi("set")) && !/^[(=;}]$/.test(b(1).m)) { tur = b().m; i++; }
        if (mi("*")) throw SozHata("Adımlayıcı üreteç metotlarını (*) izlemez", b().l);
        var a = ozellikAdi();
        if (mi("(")) { u.push({ tur: a.d === "constructor" && !st ? "kurucu" : tur, st: st, a: a, f: fonk(bas, a.d, "metot", as) }); }
        else { var d = null; if (al("=")) d = atamaIf(); noktali(); u.push({ tur: "alan", st: st, a: a, d: d }); }
      }
      i++; return dg("Sinif", x, { ad: isim, ust: ust, u: u });
    }

    function deyim() {
      var x = b(), k, g, a;
      if (x.t === "isaret") { if (x.m === "{") return blok(); if (x.m === ";") { i++; return dg("Bos", x); } }
      if (x.t === "ad") switch (x.m) {
        case "let": case "const": case "var": i++; a = tanim(x.m, x); noktali(); return a;
        case "function": i++; if (mi("*")) throw SozHata("Adımlayıcı üreteç fonksiyonlarını (function*) izlemez", x.l); a = ad(); g = fonk(x, a, "fonk"); g.t = "FonkTanim"; return g;
        case "async": if (b(1).m === "function") throw SozHata("Adımlayıcı asenkron (async) kodu izlemez; bu kodu “Çalıştır” ile dene", x.l); break;
        case "class": i++; a = sinif(x); a.t = "SinifTanim"; return a;
        case "if": i++; iste("("); k = ifade(); iste(")"); g = deyim(); a = al("else") ? deyim() : null; return dg("Eger", x, { k: k, g: g, y: a });
        case "while": i++; iste("("); k = ifade(); iste(")"); return dg("While", x, { k: k, g: deyim() });
        case "do": i++; g = deyim(); iste("while"); iste("("); k = ifade(); iste(")"); al(";"); return dg("Do", x, { k: k, g: g });
        case "for": return dongu(x);
        case "return": i++; a = null; if (!mi(";") && !mi("}") && !b().yeni && b().t !== "son") a = ifade(); noktali(); return dg("Don", x, { d: a });
        case "throw": i++; a = ifade(); noktali(); return dg("Firlat", x, { d: a });
        case "break": case "continue": i++; if (b().t === "ad" && !b().yeni) throw SozHata("Adımlayıcı etiketli " + x.m + " desteklemez", x.l); noktali(); return dg(x.m === "break" ? "Kir" : "Gec", x);
        case "try": i++; g = blok(); var p = null, c = null, f = null;
          if (al("catch")) { if (al("(")) { p = desen(); iste(")"); } c = blok(); }
          if (al("finally")) f = blok();
          if (!c && !f) throw SozHata("try'dan sonra catch ya da finally gerekir", x.l);
          return dg("Dene", x, { g: g, p: p, c: c, f: f });
        case "switch": i++; iste("("); k = ifade(); iste(")"); iste("{"); var d = [];
          while (!al("}")) { var t = null, sb = b(); if (!al("default")) { iste("case"); t = ifade(); } iste(":"); g = []; while (!mi("case") && !mi("default") && !mi("}")) g.push(deyim()); d.push({ t: t, g: g, l: sb.l }); }
          return dg("Sec", x, { k: k, d: d });
        case "import": case "export": throw SozHata("import/export yalnızca modül dosyalarında çalışır", x.l);
        case "debugger": i++; noktali(); return dg("Bos", x);
      }
      a = ifade(); noktali(); return dg("Ifade", x, { d: a });
    }
    function dongu(x) {
      var ilk = null, k = null, u = null; i++; iste("(");
      if (/^(let|const|var)$/.test(b().m)) {
        var tx = b(), tur = tx.m, i0 = i; i++; var h = desen();
        if (mi("of") || mi("in")) { var c = b().m; i++; k = ifade(); iste(")"); return dg(c === "of" ? "ForOf" : "ForIn", x, { tur: tur, h: h, k: k, g: deyim() }); }
        i = i0 + 1; ilk = tanim(tur, tx);
      } else if (!mi(";")) { ilk = ifade(); ilk = { t: "Ifade", d: ilk, l: ilk.l, s: ilk.s, e: ilk.e }; }
      iste(";", "for bölümleri arasında"); if (!mi(";")) k = ifade(); iste(";", "for bölümleri arasında"); if (!mi(")")) u = ifade(); iste(")");
      return dg("For", x, { i: ilk, k: k, u: u, g: deyim() });
    }

    function ifade() { var x = b(), a = atamaIf(); if (!mi(",")) return a; var o = [a]; while (al(",")) o.push(atamaIf()); return dg("Virgul", x, { o: o }); }
    function okMu() {
      if (b().t === "ad" && b(1).m === "=>") return true;
      if (!mi("(")) return false;
      for (var j = i, d = 0; j < l.length; j++) { if (/^[([{]$/.test(l[j].m) && l[j].t === "isaret") d++; else if (/^[)\]}]$/.test(l[j].m) && l[j].t === "isaret" && !--d) return !!l[j + 1] && l[j + 1].m === "=>"; }
      return false;
    }
    function atamaIf() {
      var x = b();
      if (mi("async") && !b(1).yeni && (b(1).m === "function" || b(1).m === "(" || b(2).m === "=>")) throw SozHata("Adımlayıcı asenkron (async) kodu izlemez; bu kodu “Çalıştır” ile dene", x.l);
      if (mi("await")) throw SozHata("Adımlayıcı await izlemez; bu kodu “Çalıştır” ile dene", x.l);
      if (okMu()) {
        var p = mi("(") ? parametreler() : [desen()], g; iste("=>");
        if (mi("{")) g = blok(); else g = atamaIf();
        return dg("Fonk", x, { ad: "", p: p, g: g, tur: "ok" });
      }
      var a = uclu();
      if (b().t === "isaret" && ATAMA.test(b().m)) {
        var o = b().m; i++;
        if (o === "=" && (a.t === "Dizi" || a.t === "Nesne")) a = desene(a);
        if (!/^(Ad|Uye|DiziDesen|NesneDesen)$/.test(a.t)) throw SozHata("= işaretinin soluna yalnızca bir ad ya da özellik yazılabilir", x.l);
        return dg("Atama", x, { o: o, h: a, d: atamaIf() });
      }
      return a;
    }
    function desene(a) {
      if (!a) return null;
      if (a.t === "Dizi") return { t: "DiziDesen", l: a.l, o: a.o.map(function (x) { return x && x.t === "Yay" ? { t: "Kalan", d: desene(x.d) } : desene(x); }) };
      if (a.t === "Nesne") return { t: "NesneDesen", l: a.l, o: a.o.map(function (x) { return x.yay ? { kalan: desene(x.yay) } : { a: x.a, h: desene(x.d) }; }) };
      if (a.t === "Atama" && a.o === "=") return { t: "Ontanimli", h: a.h, d: a.d };
      return a;
    }
    function uclu() { var x = b(), k = ikili(0); if (!al("?")) return k; var a = atamaIf(); iste(":"); var c = atamaIf(); return dg("Uclu", x, { k: k, a: a, b: c }); }
    function ikili(en) {
      var x = b(), a = tekli();
      for (;;) {
        var o = b(), p = (o.t === "isaret" || o.m === "in" || o.m === "instanceof") && ONCELIK[o.m];
        if (!p || p <= en) return a;
        i++; var c = ikili(o.m === "**" ? p - 1 : p);
        a = dg(/^(&&|\|\||\?\?)$/.test(o.m) ? "Mantik" : "Ikili", x, { o: o.m, a: a, b: c });
      }
    }
    function tekli() {
      var x = b();
      if ((x.t === "isaret" && /^(!|-|\+|~)$/.test(x.m)) || (x.t === "ad" && /^(typeof|void|delete)$/.test(x.m))) { i++; var d = tekli(); return dg("Tekli", x, { o: x.m, d: d }); }
      if (x.m === "++" || x.m === "--") { i++; return dg("Artir", x, { o: x.m, on: true, h: tekli() }); }
      var a = sonEk(birincil());
      if ((mi("++") || mi("--")) && !b().yeni) { var o = b().m; i++; return dg("Artir", x, { o: o, on: false, h: a }); }
      return a;
    }
    function argumanlar() { var a = []; iste("("); while (!mi(")")) { var x = b(); if (al("...")) a.push(dg("Yay", x, { d: atamaIf() })); else a.push(atamaIf()); if (!mi(")")) iste(",", "argümanlar arasında"); } i++; return a; }
    function sonEk(a, yeniMi) {
      var x = { l: a.l, s: a.s, e: a.e };
      for (;;) {
        if (al(".")) { var y = b(); if (y.t !== "ad") throw SozHata("Noktadan sonra özellik adı gerekir", y.l); i++; a = dg("Uye", x, { n: a, a: { t: "Deger", d: y.m }, nokta: true }); }
        else if (mi("?.")) { i++; if (mi("(")) a = dg("Cagri", x, { f: a, a: argumanlar(), ops: true }); else if (al("[")) { var q = ifade(); iste("]"); a = dg("Uye", x, { n: a, a: q, ops: true }); } else { var z = b(); i++; a = dg("Uye", x, { n: a, a: { t: "Deger", d: z.m }, ops: true, nokta: true }); } }
        else if (al("[")) { var k = ifade(); iste("]"); a = dg("Uye", x, { n: a, a: k }); }
        else if (!yeniMi && mi("(")) a = dg("Cagri", x, { f: a, a: argumanlar() });
        else if (b().t === "sablon") throw SozHata("Adımlayıcı etiketli şablonları desteklemez", b().l);
        else return a;
      }
    }
    function ozellikAdi() {
      var x = b();
      if (al("[")) { var d = atamaIf(); iste("]"); return { hesap: d }; }
      i++;
      if (x.t === "ad") return { d: x.m }; if (x.t === "metin") return { d: kacis(x.m.slice(1, -1)) }; if (x.t === "sayi") return { d: String(Number(x.m.replace(/_/g, ""))) };
      throw SozHata("Özellik adı bekleniyordu" + (x.m ? ", “" + x.m + "” geldi" : ""), x.l);
    }
    function birincil() {
      var x = b();
      if (x.t === "sayi") { i++; var h = x.m.replace(/_/g, ""); return dg("Deger", x, { d: /n$/.test(h) ? BigInt(h.slice(0, -1)) : Number(h) }); }
      if (x.t === "metin") { i++; return dg("Deger", x, { d: kacis(x.m.slice(1, -1)) }); }
      if (x.t === "sablon") { i++; return dg("Sablon", x, { b: x.bol.map(function (p) { return typeof p === "string" ? kacis(p) : cozumleIfade(p); }) }); }
      if (x.t === "desen") { i++; var m = /^\/([\s\S]*)\/([a-z]*)$/.exec(x.m); return dg("Desen", x, { k: m[1], b: m[2] }); }
      if (x.t === "son") throw SozHata("Kod beklenmedik biçimde bitti: bir şey eksik kaldı", x.l);
      if (x.t === "ad") {
        switch (x.m) {
          case "true": case "false": i++; return dg("Deger", x, { d: x.m === "true" });
          case "null": i++; return dg("Deger", x, { d: null });
          case "this": i++; return dg("Bu", x);
          case "super": i++; return dg("Ust", x);
          case "function": i++; if (mi("*")) throw SozHata("Adımlayıcı üreteç fonksiyonlarını izlemez", x.l); return fonk(x, mi("(") ? "" : ad(), "fonk");
          case "class": i++; return sinif(x);
          case "new": i++; if (al(".")) throw SozHata("Adımlayıcı new.target desteklemez", x.l); var f = sonEk(birincil(), true); return dg("Yeni", x, { f: f, a: mi("(") ? argumanlar() : [] });
        }
        return dg("Ad", x, { ad: ad() });
      }
      if (al("(")) { var e = ifade(); iste(")"); return e; }
      var o = [];
      if (al("[")) { while (!mi("]")) { var z = b(); if (mi(",")) { i++; o.push(null); continue; } if (al("...")) o.push(dg("Yay", z, { d: atamaIf() })); else o.push(atamaIf()); if (!mi("]")) iste(",", "dizi elemanları arasında"); } i++; return dg("Dizi", x, { o: o }); }
      if (al("{")) {
        while (!mi("}")) {
          var bas = b();
          if (al("...")) o.push({ yay: atamaIf() });
          else {
            var tur = null; if ((mi("get") || mi("set")) && !/^[(:,}=]$/.test(b(1).m)) { tur = b().m; i++; }
            if (mi("async") && !/^[(:,}]$/.test(b(1).m)) throw SozHata("Adımlayıcı asenkron kodu izlemez", b().l);
            var a = ozellikAdi();
            if (mi("(")) o.push({ a: a, tur: tur, d: fonk(bas, a.d || "", "metot") });
            else if (al(":")) o.push({ a: a, d: atamaIf() });
            else { var kisa = dg("Ad", bas, { ad: a.d }); if (al("=")) o.push({ a: a, d: { t: "Atama", o: "=", h: kisa, d: atamaIf(), l: bas.l } }); else o.push({ a: a, d: kisa }); }
          }
          if (!mi("}")) iste(",", "özellikler arasında");
        }
        i++; return dg("Nesne", x, { o: o });
      }
      throw SozHata("Beklenmeyen “" + x.m + "”", x.l);
    }
    function cozumleIfade(p) { var a = cozumle(kaynak, p.concat()); if (a.g.length !== 1 || a.g[0].t !== "Ifade") throw SozHata("${ } içinde bir ifade gerekir", p[0] ? p[0].l : 1); return a.g[0].d; }

    var g = []; while (b().t !== "son") g.push(deyim());
    return { t: "Program", g: g, l: 1 };
  }

  I.dil = { parcala: parcala, boya: boya, boyaHtml: boyaHtml, boyaCss: boyaCss, bekci: bekci, cozumle: cozumle, kac: kac };
})(window.Isleyis);
