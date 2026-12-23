/* Piksel editörü: durum → eylem → guncelle → uyum(durum). */
(function (I) {
  "use strict";
  var el = I.el;
  function Resim(en, boy, p) { this.en = en; this.boy = boy; this.p = p; }
  Resim.bos = function (en, boy, r) { return new Resim(en, boy, new Array(en * boy).fill(r)); };
  Resim.prototype.al = function (x, y) { return this.p[x + y * this.en]; };
  Resim.prototype.boya = function (n) { var k = this.p.slice(), en = this.en, boy = this.boy; n.forEach(function (q) { if (q.x >= 0 && q.y >= 0 && q.x < en && q.y < boy) k[q.x + q.y * en] = q.renk; }); return new Resim(en, boy, k); };
  function cizgi(a, b, r) { var n = [], dx = b.x - a.x, dy = b.y - a.y, ad = Math.max(Math.abs(dx), Math.abs(dy)); for (var i = 0; i <= ad; i++) { var o = ad ? i / ad : 0; n.push({ x: Math.round(a.x + dx * o), y: Math.round(a.y + dy * o), renk: r }); } return n; }
  var ARAC = {
    "Kalem": function (b, d, g) { var son = b; function c(n, dd) { g({ resim: dd.resim.boya(cizgi(son, n, dd.renk)) }); son = n; } c(b, d); return c; },
    "Çizgi": function (b, d, g) { return function c(n) { g({ resim: d.resim.boya(cizgi(b, n, d.renk)) }); }; },
    "Dikdörtgen": function (b, d, g) { function c(u) { var n = []; for (var y = Math.min(b.y, u.y); y <= Math.max(b.y, u.y); y++) for (var x = Math.min(b.x, u.x); x <= Math.max(b.x, u.x); x++) n.push({ x: x, y: y, renk: d.renk }); g({ resim: d.resim.boya(n) }); } c(b); return c; },
    "Daire": function (b, d, g) { function c(u) { var r = Math.sqrt(Math.pow(u.x - b.x, 2) + Math.pow(u.y - b.y, 2)), k = Math.ceil(r), n = []; for (var y = -k; y <= k; y++) for (var x = -k; x <= k; x++) if (Math.sqrt(x * x + y * y) <= r + .1) n.push({ x: b.x + x, y: b.y + y, renk: d.renk }); g({ resim: d.resim.boya(n) }); } c(b); return c; },
    "Kova": function (b, d, g) { var h = d.resim.al(b.x, b.y), n = [{ x: b.x, y: b.y, renk: d.renk }], gor = {}; gor[b.x + "," + b.y] = 1; for (var i = 0; i < n.length; i++) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (k) { var x = n[i].x + k[0], y = n[i].y + k[1], a = x + "," + y; if (x >= 0 && y >= 0 && x < d.resim.en && y < d.resim.boy && !gor[a] && d.resim.al(x, y) === h) { gor[a] = 1; n.push({ x: x, y: y, renk: d.renk }); } }); g({ resim: d.resim.boya(n) }); },
    "Damlalık": function (b, d, g) { g({ renk: d.resim.al(b.x, b.y) }); }
  };
  function guncelle(d, e) {
    if (e.geriAl) return d.gecmis.length ? Object.assign({}, d, { resim: d.gecmis[0], gecmis: d.gecmis.slice(1), sonKayit: 0 }) : d;
    if (e.resim && (e.ayriAdim || d.sonKayit < Date.now() - 1000)) return Object.assign({}, d, e, { gecmis: [d.resim].concat(d.gecmis).slice(0, 100), sonKayit: Date.now() });
    return Object.assign({}, d, e);
  }

  (function () {
    var kap = I.sec("#editor"), O = 16, durum, cizili = null, tuv = el("canvas", { tabindex: "0", role: "img", "aria-label": "Çizim alanı" }), c = tuv.getContext("2d"), son = el("p", { class: "son-eylem" });
    var PAL = ["#ebe8dc", "#1f2b2a", "#f3d27a", "#ffb07a", "#ff9c94", "#b8dc92", "#84d0cc", "#a6c8f7", "#cfb9f2", "#8a5a3c"];
    var aracB = Object.keys(ARAC).map(function (a) { return el("button", { type: "button", "data-a": a, onclick: function () { gonder({ arac: a }); } }, a); }), renkG = el("input", { type: "color", "aria-label": "Renk", oninput: function () { gonder({ renk: renkG.value }); } });
    var palB = PAL.map(function (r) { return el("button", { type: "button", class: "pal", "data-r": r, style: "background:" + r, "aria-label": "Renk " + r, onclick: function () { gonder({ renk: r }); } }); });
    var geri = el("button", { type: "button", onclick: function () { gonder({ geriAl: true }); } }, "Geri al"), dosya = el("input", { type: "file", accept: "image/*", hidden: true, "aria-label": "Resim dosyası" });
    kap.appendChild(el("div", { class: "sira", role: "group", "aria-label": "Araçlar" }, aracB)); kap.appendChild(el("div", { class: "sira", style: "margin:.7rem 0" }, renkG, palB)); kap.appendChild(tuv); kap.appendChild(son);
    kap.appendChild(el("div", { class: "sira" }, geri, el("button", { type: "button", onclick: function () { gonder({ resim: ornek(), ayriAdim: true }); } }, "Örneğe dön"), el("button", { type: "button", onclick: function () { gonder({ resim: Resim.bos(durum.resim.en, durum.resim.boy, "#ebe8dc"), ayriAdim: true }); } }, "Temizle"), el("button", { type: "button", class: "ana", onclick: kaydet }, "PNG indir"), el("button", { type: "button", onclick: function () { dosya.click(); } }, "Resim aç"), dosya));
    kap.appendChild(el("style", {}, "#editor canvas{width:100%;max-width:46rem;touch-action:none;image-rendering:pixelated;border-radius:6px;cursor:crosshair}.pal{padding:0;width:44px;border-radius:50%}.pal[aria-pressed=true]{outline:3px solid var(--simdi);outline-offset:2px}.son-eylem{font:.95rem/1.5 var(--kod);color:var(--soluk);margin:.8rem 0;min-height:3em;overflow-wrap:anywhere}"));
    function ornek() { var S = ["................................", "................................", "..............ss................", "..............sss...............", "..............s.ss..............", "..............s..s..............", "..............s.................", "..............s........m........", "...........mmms.......mmm.......", "..........mmmms......mmmmm......", "..........mmmm......mmmmmmm.....", "...........mm......mmmmmmmmm....", "......yy..........mmmmmmmmmmm...", ".....yyyy...yy...mmmmmmmmmmmmm..", "yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy", "yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy", "yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy", "yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy"], R = { ".": "#a6c8f7", s: "#1f2b2a", m: "#1f2b2a", y: "#b8dc92" }, p = []; S.forEach(function (s, y) { s.split("").forEach(function (k, x) { p.push(k === "m" && x > 16 ? "#cfb9f2" : R[k]); }); }); return new Resim(32, 18, p); }
    function gonder(e) { durum = guncelle(durum, e); uyum(); yazEylem(e); }
    function yazEylem(e) { var a = Object.keys(e).filter(function (k) { return k !== "ayriAdim"; }).map(function (k) { return k + ": " + (k === "resim" ? "Resim(" + e.resim.en + "×" + e.resim.boy + ")" : JSON.stringify(e[k])); }).join(", "); son.textContent = "Son eylem: { " + a + " }  → geçmişte " + durum.gecmis.length + " resim"; }
    function uyum() {
      if (cizili !== durum.resim) {
        var r = durum.resim, tam = !cizili || cizili.en !== r.en || cizili.boy !== r.boy; if (tam) { O = Math.max(4, Math.floor(736 / r.en)); tuv.width = r.en * O; tuv.height = r.boy * O; }
        for (var i = 0; i < r.p.length; i++) if (tam || cizili.p[i] !== r.p[i]) { c.fillStyle = r.p[i]; c.fillRect(i % r.en * O, Math.floor(i / r.en) * O, O, O); } cizili = r;   /* yalnızca değişen pikseller */
      }
      aracB.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-a") === durum.arac)); }); palB.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-r") === durum.renk)); }); renkG.value = durum.renk; geri.disabled = !durum.gecmis.length;
    }
    function yer(o) { var k = tuv.getBoundingClientRect(); return { x: Math.max(0, Math.min(durum.resim.en - 1, Math.floor((o.clientX - k.left) / k.width * durum.resim.en))), y: Math.max(0, Math.min(durum.resim.boy - 1, Math.floor((o.clientY - k.top) / k.height * durum.resim.boy))) }; }
    var hareket = null, sonYer;
    tuv.addEventListener("pointerdown", function (o) { if (o.button || hareket) return; o.preventDefault(); try { tuv.setPointerCapture(o.pointerId); } catch (e) { /* önemsiz */ } sonYer = yer(o); hareket = ARAC[durum.arac](sonYer, durum, gonder) || null; if (hareket) hareket.kim = o.pointerId; });
    tuv.addEventListener("pointermove", function (o) { if (!hareket || hareket.kim !== o.pointerId) return; var y = yer(o); if (y.x === sonYer.x && y.y === sonYer.y) return; sonYer = y; hareket(y, durum); });
    ["pointerup", "pointercancel"].forEach(function (a) { tuv.addEventListener(a, function (o) { if (hareket && hareket.kim === o.pointerId) hareket = null; }); });
    kap.addEventListener("keydown", function (o) { if ((o.ctrlKey || o.metaKey) && !o.shiftKey && o.key.toLowerCase() === "z") { o.preventDefault(); gonder({ geriAl: true }); } });
    function kaydet() { var t = document.createElement("canvas"), k = t.getContext("2d"), r = durum.resim; t.width = r.en; t.height = r.boy; r.p.forEach(function (p, i) { k.fillStyle = p; k.fillRect(i % r.en, Math.floor(i / r.en), 1, 1); }); var a = el("a", { href: t.toDataURL(), download: "isleyis-resim.png" }); document.body.appendChild(a); a.click(); a.remove(); }
    dosya.addEventListener("change", function () {
      var f = dosya.files[0]; if (!f) return; var o = new FileReader(); o.onerror = function () { son.textContent = "Dosya okunamadı."; };
      o.onload = function () { var im = new Image(); im.onerror = function () { son.textContent = "Bu dosya resim olarak açılamadı."; }; im.onload = function () { var or = Math.min(1, 64 / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * or)), h = Math.max(1, Math.round(im.height * or)), t = document.createElement("canvas"); t.width = w; t.height = h; var k = t.getContext("2d"); k.fillStyle = "#ebe8dc"; k.fillRect(0, 0, w, h); k.drawImage(im, 0, 0, w, h); var v = k.getImageData(0, 0, w, h).data, p = []; for (var i = 0; i < v.length; i += 4) p.push("#" + [v[i], v[i + 1], v[i + 2]].map(function (n) { return n.toString(16).padStart(2, "0"); }).join("")); gonder({ resim: new Resim(w, h, p), ayriAdim: true }); }; im.src = o.result; }; o.readAsDataURL(f); dosya.value = "";
    });
    durum = { arac: "Kalem", renk: "#ffb07a", resim: ornek(), gecmis: [], sonKayit: 0 }; uyum(); son.textContent = "Son eylem: henüz yok. Bir araç seç ya da çizmeye başla.";
  })();

  /* Kovanın yayılışı */
  (function () {
    var kap = I.sec("#kova"), S = ["############", "#....#.....#", "#.##.#.###.#", "#.#..#...#.#", "#.#.####.#.#", "#........#.#", "######.###.#", "#..........#", "############"], svgK = el("div", {}), not = el("p", { class: "sonuc", "aria-live": "polite" }), t = 0, u = {}, en = 0, bas = [1, 1];
    kap.appendChild(svgK); kap.appendChild(not); kap.appendChild(el("div", { class: "sira" }, el("button", { type: "button", class: "ana", onclick: function () { t = t >= en ? 0 : t + 1; ciz(); } }, "Bir halka daha"), el("button", { type: "button", onclick: function () { t = en; ciz(); } }, "Sonuna git")));
    (function () { var l = [bas]; u[bas] = 0; for (var i = 0; i < l.length; i++) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (k) { var y = [l[i][0] + k[0], l[i][1] + k[1]]; if (S[y[1]][y[0]] === "." && !(y in u)) { u[y] = u[l[i]] + 1; en = Math.max(en, u[y]); l.push(y); } }); })();
    function ciz() { var c = [], say = 0; S.forEach(function (s, y) { s.split("").forEach(function (k, x) { var d = u[[x, y]], ic = d != null && d <= t; if (ic) say++; c.push(I.s("rect", { x: x * 40, y: y * 40, width: 38, height: 38, rx: 3, fill: k === "#" ? "#4d6a68" : ic ? (d === t ? "#ffb07a" : "#8a6446") : "#1f2b2a" })); if (ic) c.push(I.s("text", { x: x * 40 + 19, y: y * 40 + 25, "text-anchor": "middle", "font-size": 15, style: d === t ? "fill:#22180f" : "" }, d)); }); }); I.bosalt(svgK); svgK.appendChild(I.s("svg", { viewBox: "0 0 480 360", style: "max-width:34rem", role: "img", "aria-label": "Kova aracının " + t + ". halkası" }, c)); not.textContent = t >= en ? "Bitti: " + say + " piksel, " + en + " halka. Duvarlar farklı renkte olduğu için boya sızmadı." : t + ". halka: " + say + " piksel boyandı. Sıradaki halka, bunların henüz uğranmamış komşuları."; }
    ciz();
  })();
})(window.Isleyis);
