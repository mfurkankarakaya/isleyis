/* Platform oyunu. Kurallar (Bolum, aktörler, ilerlet) çizimden (ciz) habersizdir. */
(function (I) {
  "use strict";
  var el = I.el, YERCEKIMI = 30, ZIPLAMA = 15.5, YURUME = 7;

  var BOLUMLER = [
    ["......................", "......................", "..............o.......", ".............###......", ".........o............", "........###........o..", "...o..............###.", ".......####...........", ".@..............o.....", "#####......##..####^^#", "#####^^^^^^##..#######", "######################"],
    ["..............................", "....................o.........", "...................###........", "..o.........|.................", "..#...o..............o........", "......#...........#..#..#.....", ".@.......=....................", "####..##########..........###.", "####^^##########^^^^..o.......", "###############..#########..o.", "###############^^#########^^##", "##############################"],
    ["........v.......v.............", "..............................", "...........o........o.........", "..........###......###.....o..", "..o..................=....###.", ".###..##.........########.....", "........................#..o..", ".@....=........o........#.###.", "##########..#######..^..#.....", "##########^^#######^^#^^#=..o.", "##############################"]
  ];

  /* ---- bölüm: ızgara + başlangıçtaki aktörler ---- */
  function Bolum(satirlar) {
    var akt = []; this.en = Math.max.apply(null, satirlar.map(function (s) { return s.length; })); this.yuk = satirlar.length; var en = this.en;
    this.izgara = satirlar.map(function (s, y) { return s.padEnd(en, ".").split("").map(function (k, x) {
      if (k === "#") return "duvar"; if (k === "^") return "diken";
      if (k === "@") akt.push(oyuncu(x, y - .5, 0, 0)); if (k === "o") akt.push(nota(x + .2, y + .1, Math.random() * 6)); if (k === "=") akt.push(kirpi(x, y, 3, 0)); if (k === "|") akt.push(kirpi(x, y, 0, 3)); if (k === "v") akt.push(kirpi(x, y, 0, 5, { x: x, y: y }));
      return "bos";
    }); }); this.aktorler = akt;
  }
  /* Bir kutunun değdiği karelerden biri bu türde mi? Haritanın dışı duvar sayılır. */
  function degiyorMu(b, x, y, w, h, tur) {
    for (var j = Math.floor(y); j < Math.ceil(y + h); j++) for (var i = Math.floor(x); i < Math.ceil(x + w); i++) { var k = i < 0 || i >= b.en ? "duvar" : j < 0 ? "bos" : j >= b.yuk ? "diken" : b.izgara[j][i]; if (k === tur) return true; } return false;
  }
  function ustUste(a, b) { return a.x + a.w > b.x && a.x < b.x + b.w && a.y + a.h > b.y && a.y < b.y + b.h; }

  /* ---- aktörler: hepsi {tur, x, y, w, h, guncelle, carpis} ---- */
  function oyuncu(x, y, hx, hy, yon) {
    return { tur: "oyuncu", x: x, y: y, w: .75, h: 1.4, hy: hy, yon: yon || 1, yuruyor: hx !== 0, guncelle: function (s, d, t) {
      var b = d.bolum, vx = (t.sag ? YURUME : 0) - (t.sol ? YURUME : 0), nx = x + vx * s, px = degiyorMu(b, nx, y, .75, 1.4, "duvar") ? x : nx, vy = hy + YERCEKIMI * s, ny = y + vy * s;
      if (degiyorMu(b, px, ny, .75, 1.4, "duvar")) { ny = y; if (t.yukari && vy > 0) { vy = -ZIPLAMA; d.ses && d.ses("zipla"); } else vy = 0; }
      return oyuncu(px, ny, vx, vy, vx > 0 ? 1 : vx < 0 ? -1 : yon);
    } };
  }
  function nota(x, y, faz) { return { tur: "nota", x: x, y: y + Math.sin(faz) * .08, w: .6, h: .7, guncelle: function (s) { return nota(x, y, faz + s * 6); }, carpis: function (d) { var k = d.aktorler.filter(function (a) { return a !== this; }, this); d.ses && d.ses("nota"); return Object.assign({}, d, { aktorler: k, sonuc: k.some(function (a) { return a.tur === "nota"; }) ? d.sonuc : "kazandı" }); } }; }
  function kirpi(x, y, hx, hy, bas) { return { tur: "kirpi", x: x, y: y, w: 1, h: 1, guncelle: function (s, d) { var nx = x + hx * s, ny = y + hy * s; if (!degiyorMu(d.bolum, nx, ny, 1, 1, "duvar") && ny < d.bolum.yuk - 1 && ny >= 0) return kirpi(nx, ny, hx, hy, bas); return bas ? kirpi(bas.x, bas.y, hx, hy, bas) : kirpi(x, y, -hx, -hy); }, carpis: function (d) { return Object.assign({}, d, { sonuc: "kaybetti" }); } }; }

  function ilerlet(d, sure, tus) {
    var y = Object.assign({}, d, { aktorler: d.aktorler.map(function (a) { return a.guncelle(sure, d, tus); }) }); if (d.sonuc !== "sürüyor") return y;
    var o = y.aktorler.filter(function (a) { return a.tur === "oyuncu"; })[0]; if (degiyorMu(d.bolum, o.x + .12, o.y, .51, 1.35, "diken")) return Object.assign(y, { sonuc: "kaybetti" });
    y.aktorler.forEach(function (a) { if (a !== o && ustUste(a, o)) y = a.carpis(y); }); return y;
  }

  /* ---- çizim ---- */
  var K = 40;
  function ciz(c, d, W, H, zaman) {
    var b = d.bolum, o = d.aktorler.filter(function (a) { return a.tur === "oyuncu"; })[0], gw = W / K, gh = H / K, gx = b.en <= gw ? (b.en - gw) / 2 : Math.max(0, Math.min(b.en - gw, o.x - gw / 2)), gy = b.yuk <= gh ? b.yuk - gh : Math.max(0, Math.min(b.yuk - gh, o.y - gh / 2));
    c.fillStyle = "#223438"; c.fillRect(0, 0, W, H); c.save(); c.translate(-Math.round(gx * K), -Math.round(gy * K));
    for (var j = Math.max(0, Math.floor(gy)); j < Math.min(b.yuk, Math.ceil(gy + gh)); j++) for (var i = Math.max(0, Math.floor(gx)); i < Math.min(b.en, Math.ceil(gx + gw)); i++) {
      var k = b.izgara[j][i], x = i * K, y = j * K;
      if (k === "duvar") { c.fillStyle = "#4d6a68"; c.fillRect(x, y, K, K); if (!j || b.izgara[j - 1][i] !== "duvar") { c.fillStyle = "#b8dc92"; c.fillRect(x, y, K, 6); } }
      if (k === "diken") { c.fillStyle = "#ff9c94"; c.beginPath(); for (var q = 0; q < 3; q++) { c.moveTo(x + q * K / 3, y + K); c.lineTo(x + (q + .5) * K / 3, y + K * .35); c.lineTo(x + (q + 1) * K / 3, y + K); } c.fill(); }
    }
    d.aktorler.forEach(function (a) {
      var x = a.x * K, y = a.y * K;
      if (a.tur === "nota") { c.fillStyle = "#f3d27a"; c.beginPath(); c.ellipse(x + 9, y + 21, 8, 6, -.4, 0, 7); c.fill(); c.fillRect(x + 15, y, 3, 21); c.beginPath(); c.moveTo(x + 18, y); c.quadraticCurveTo(x + 27, y + 4, x + 24, y + 13); c.lineTo(x + 18, y + 7); c.fill(); }
      if (a.tur === "kirpi") { c.fillStyle = "#cfb9f2"; c.beginPath(); for (var n = 0; n < 16; n++) { var ac = n / 16 * 2 * Math.PI + zaman, r = n % 2 ? 12 : 20; c.lineTo(x + 20 + Math.cos(ac) * r, y + 20 + Math.sin(ac) * r); } c.fill(); c.fillStyle = "#1f2b2a"; c.fillRect(x + 13, y + 15, 4, 6); c.fillRect(x + 23, y + 15, 4, 6); }
      if (a.tur === "oyuncu") { c.save(); c.translate(x + 15, y); c.scale(a.yon, 1); c.fillStyle = d.sonuc === "kaybetti" ? "#a66" : "#ffb07a"; c.beginPath(); c.arc(0, 13, 13, 0, 7); c.fill(); c.fillRect(-10, 24, 20, 20); c.fillStyle = "#22180f"; c.fillRect(3, 9, 4, 7); var ad = a.yuruyor ? Math.sin(zaman * 16) * 6 : 0; c.fillStyle = "#d98b57"; c.fillRect(-8 + ad, 44, 7, 12); c.fillRect(1 - ad, 44, 7, 12); c.restore(); }
    }); c.restore();
  }

  /* ---- sahne: tuval + düğmeler + döngü ---- */
  function sahne(kap, bolumler, s) {
    var W = 800, H = 440, tuv = el("canvas", { width: W, height: H, tabindex: "0", role: "img", "aria-label": "Oyun alanı. Ok tuşlarıyla oynanır." }), c = tuv.getContext("2d"), tus = {}, d = null, no = 0, can = 3, kosu = false, once = null, bitis = 0, zaman = 0, sesAc = false, ac = null, sira = 0;
    var bilgi = el("span", { "aria-live": "polite" }), dug = el("button", { type: "button", class: "ana", onclick: tikla }, "Başla"), ses = el("button", { type: "button", "aria-pressed": "false", onclick: function () { sesAc = !sesAc; ses.setAttribute("aria-pressed", String(sesAc)); ses.textContent = sesAc ? "Ses açık" : "Ses kapalı"; if (sesAc && !ac) { var A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); } } }, "Ses kapalı");
    function tutmac(ad, isim, et) { var b = el("button", { type: "button", "aria-label": et }, isim); b.addEventListener("pointerdown", function (o) { o.preventDefault(); try { b.setPointerCapture(o.pointerId); } catch (e) { /* önemsiz */ } tus[ad] = true; b.classList.add("bas"); if (!kosu && d && d.sonuc === "sürüyor") basla(); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (a) { b.addEventListener(a, function () { tus[ad] = false; b.classList.remove("bas"); }); }); b.addEventListener("contextmenu", function (o) { o.preventDefault(); }); return b; }
    kap.appendChild(tuv); kap.appendChild(el("div", { class: "oyun-tus" }, tutmac("sol", "◀", "Sola yürü"), tutmac("sag", "▶", "Sağa yürü"), el("span", { class: "ara" }), tutmac("yukari", "▲", "Zıpla"))); kap.appendChild(el("div", { class: "sira", style: "margin-top:.7rem" }, dug, ses, bilgi));
    var T = { ArrowLeft: "sol", ArrowRight: "sag", ArrowUp: "yukari", " ": "yukari", a: "sol", d: "sag", w: "yukari" };
    tuv.addEventListener("keydown", function (o) { if (o.key === "Escape") { if (kosu) dur("Duraklatıldı"); else if (d.sonuc === "sürüyor") basla(); return; } var t = T[o.key]; if (!t) return; o.preventDefault(); tus[t] = true; if (!kosu && d.sonuc === "sürüyor") basla(); });
    tuv.addEventListener("keyup", function (o) { if (T[o.key]) tus[T[o.key]] = false; }); tuv.addEventListener("blur", function () { tus.sol = tus.sag = tus.yukari = false; }); tuv.addEventListener("click", function () { tuv.focus({ preventScroll: true }); });
    document.addEventListener("visibilitychange", function () { if (document.hidden && kosu) dur("Duraklatıldı"); });
    function cal(ad) { if (!sesAc || !ac) return; var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime, gam = [0, 2, 4, 7, 9, 12, 14, 16]; o.type = "triangle"; o.frequency.value = ad === "nota" ? 440 * Math.pow(2, gam[sira++ % 8] / 12) : 180; g.gain.setValueAtTime(ad === "nota" ? .16 : .05, t); g.gain.exponentialRampToValueAtTime(.001, t + (ad === "nota" ? .45 : .12)); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .5); }
    function yukle(n) { no = n; sira = 0; d = { bolum: new Bolum(bolumler[n]), sonuc: "sürüyor", ses: cal }; d.aktorler = d.bolum.aktorler; bitis = 0; yazi(); ciz(c, d, W, H, 0); }
    function yazi(m) { var k = d.aktorler.filter(function (a) { return a.tur === "nota"; }).length; bilgi.textContent = (m ? m + ". " : "") + (bolumler.length > 1 ? "Bölüm " + (no + 1) + "/" + bolumler.length + ", " + can + " can, " : "") + k + " nota kaldı."; }
    function basla() { if (kosu) return; kosu = true; once = null; dug.textContent = "Duraklat"; requestAnimationFrame(kare); }
    function dur(m) { kosu = false; dug.textContent = "Devam et"; yazi(m); }
    function tikla() { if (kosu) { dur("Duraklatıldı"); return; } if (can <= 0 || (d.sonuc === "kazandı" && no === bolumler.length - 1)) { can = 3; yukle(0); } tuv.focus({ preventScroll: true }); basla(); }
    function kare(t) {
      if (!kosu) return; if (once !== null) {
        var sure = Math.min(t - once, 100) / 1000, k = d.aktorler.length; zaman += sure; for (var kal = sure; kal > 0; kal -= .02) d = ilerlet(d, Math.min(kal, .02), tus); if (d.aktorler.length !== k) yazi(); ciz(c, d, W, H, zaman);
        if (d.sonuc !== "sürüyor") { bitis += sure; if (bitis > .8) { kosu = false; if (d.sonuc === "kazandı") { if (no < bolumler.length - 1) { yukle(no + 1); basla(); } else { dug.textContent = "Yeniden oyna"; bilgi.textContent = bolumler.length > 1 ? "Bütün notalar tamam, oyunu bitirdin!" : "Bölümünü bitirdin!"; } } else { if (bolumler.length > 1) can--; if (can > 0) { yukle(no); basla(); } else { dug.textContent = "Yeniden oyna"; bilgi.textContent = "Canların bitti."; } } return; } }
      } once = t; requestAnimationFrame(kare);
    }
    yukle(0); return { degistir: function (b) { kosu = false; bolumler = b; can = 3; yukle(0); dug.textContent = "Başla"; } };
  }
  I.sec("#oyun").appendChild(el("style", {}, ".oyun-alani,#ciz .sahne{margin:1.6rem 0}.oyun-alani canvas,#ciz canvas{width:100%;height:auto;border-radius:8px;border:2px solid var(--cizgi)}.oyun-tus{display:flex;gap:.6rem;margin-top:.6rem;touch-action:none;user-select:none;-webkit-user-select:none}.oyun-tus .ara{flex:1}.oyun-tus button{width:5rem;height:4rem;font-size:1.5rem;touch-action:none;-webkit-touch-callout:none}.oyun-tus .bas{background:var(--simdi);color:#22180f}#ciz textarea{width:100%;font:1.02rem/1.25 var(--kod);letter-spacing:.12em;white-space:pre;overflow-x:auto}"));
  sahne(I.sec("#oyun"), BOLUMLER);

  /* Bölüm atölyesi */
  (function () {
    var kap = I.sec("#ciz"), ilk = "....................\n..........o.........\n.........###........\n....o............o..\n...###..........###.\n.@.........=........\n#######..###########\n#######^^###########", al = el("textarea", { rows: 9, wrap: "off", spellcheck: "false", autocapitalize: "off", autocomplete: "off", "aria-label": "Bölüm metni" }), not = el("p", { "aria-live": "polite" }), yer = el("div", { class: "sahne" }); al.value = ilk;
    kap.appendChild(al); kap.appendChild(el("div", { class: "sira", style: "margin:.6rem 0" }, el("button", { type: "button", class: "ana", onclick: kur }, "Bu bölümü kur"), el("button", { type: "button", onclick: function () { al.value = ilk; kur(); } }, "İlk hâli"))); kap.appendChild(not); kap.appendChild(yer);
    var sh = sahne(yer, [ilk.split("\n")]);
    function kur() { var l = al.value.replace(/\s+$/, "").split(/\r?\n/), m = l.join(""), yab = m.replace(/[#.@o^=|v ]/g, ""); if ((m.match(/@/g) || []).length !== 1) { not.textContent = "Tam bir tane @ (oyuncu) olmalı."; return; } if (m.indexOf("o") < 0) { not.textContent = "En az bir nota (o) koy, yoksa bölüm bitmez."; return; } if (yab) { not.textContent = "Tanımadığım karakter: " + yab[0]; return; } if (l.length > 40 || l[0].length > 120) { not.textContent = "Bölüm en çok 120 × 40 kare olabilir."; return; } not.textContent = "Kuruldu; aşağıda oyna."; sh.degistir([l]); }
  })();

  /* Eksen karşılaştırması: sağ duvara yaslı düşüş */
  (function () {
    var kap = I.sec("#eksen"), s = I.s, ayri = true, t = 0, svgK = el("div", {}), not = el("p", { class: "sonuc", "aria-live": "polite" });
    var a = el("button", { type: "button", onclick: function () { ayri = true; t = 0; cz(); } }, "x ve y ayrı"), b = el("button", { type: "button", onclick: function () { ayri = false; t = 0; cz(); } }, "x ve y birlikte"); kap.appendChild(el("div", { class: "sira" }, a, b, el("button", { type: "button", class: "ana", onclick: function () { t = (t + 1) % 5; cz(); } }, "Sonraki kare"))); kap.appendChild(svgK); kap.appendChild(not);
    function cz() {
      a.setAttribute("aria-pressed", String(ayri)); b.setAttribute("aria-pressed", String(!ayri)); var y = ayri ? 20 + t * 32 : 20, c = [s("rect", { x: 330, y: 0, width: 90, height: 220, fill: "#4d6a68" }), s("rect", { x: 100, y: 200, width: 320, height: 20, fill: "#4d6a68" })];
      for (var i = 0; i < t; i++) c.push(s("rect", { x: 292, y: ayri ? 20 + i * 32 : 20, width: 38, height: 52, rx: 8, fill: "#ffb07a", opacity: .18 }));
      c.push(s("rect", { x: 292, y: y, width: 38, height: 52, rx: 8, fill: "#ffb07a" }), s("rect", { x: 306, y: Math.min(148, y + 32), width: 38, height: 52, rx: 8, fill: "none", stroke: "#ebe8dc", "stroke-width": 2, "stroke-dasharray": "5 4" }), s("path", { d: "M235 " + (y + 26) + "h40m-9 -7l9 7l-9 7", fill: "none", stroke: "#a6c8f7", "stroke-width": 3 }));
      I.bosalt(svgK); svgK.appendChild(s("svg", { viewBox: "0 0 520 222", style: "max-height:16rem", role: "img", "aria-label": "Duvara yaslanan oyuncu" }, c));
      not.textContent = ayri ? "Sağa gitmek reddediliyor, ama düşmek ayrıca soruluyor ve kabul ediliyor. Oyuncu duvar boyunca kayıyor." : "Kesikli çerçeve gidilmek istenen yer. Sağ tarafı duvara girdiği için hareketin tamamı reddediliyor; sağ ok basılı kaldıkça oyuncu havada asılı.";
    }
    cz();
  })();
  I.oyun = { Bolum: Bolum, ilerlet: ilerlet, BOLUMLER: BOLUMLER };
})(window.Isleyis);
