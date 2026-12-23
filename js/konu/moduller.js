(function (I) {
  "use strict";
  var el = I.el, s = I.s, kap = I.sec("#yukle"), ADLAR = ["ana.js", "ritim.js", "nota.js"];
  var KOD = { "ana.js": "const { notaAdi } = require(\"./nota.js\");\nconst ritim = require(\"./ritim.js\");\n\nfor (let i = 0; i < 4; i++) {\n  console.log(ritim.vur(i), notaAdi(i * 2));\n}", "ritim.js": "const nota = require(\"./nota.js\");  // ikinci istek: yeniden çalışmaz\n\nexports.vur = i => (i % 2 ? \"tak\" : \"DUM\") + \"/\" + nota.sayi;", "nota.js": "console.log(\"(nota.js çalışıyor)\");\nconst adlar = [\"do\", \"re\", \"mi\", \"fa\", \"sol\", \"la\", \"si\"];\n\nexports.notaAdi = i => adlar[i % adlar.length];\nexports.sayi = adlar.length;" };
  var sek = el("div", { class: "sekmeler", style: "padding:0 0 .5rem" }), edKap = el("div", { class: "robot-ed" }), ed = {}, cik = el("div", { class: "cikti" }), graf = el("div", {}), dur = null;
  ADLAR.forEach(function (a) { sek.appendChild(el("button", { type: "button", "data-a": a, onclick: function () { sec(a); } }, a)); ed[a] = I.editor(KOD[a], { ad: a, calistir: bas, degisti: ciz }); edKap.appendChild(ed[a].dugum); });
  kap.appendChild(el("div", { class: "yukle-iki" }, el("div", {}, sek, edKap, el("div", { class: "sira", style: "margin-top:.8rem" }, el("button", { type: "button", class: "ana", onclick: bas }, "ana.js'yi çalıştır"))), el("div", {}, el("p", { class: "solgun", style: "margin:0" }, "Kim kime bağlı? (koddan okunuyor)"), graf)));
  kap.appendChild(cik);
  kap.appendChild(el("style", {}, ".yukle-iki{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:1.5rem}@media(max-width:820px){.yukle-iki{grid-template-columns:minmax(0,1fr)}}.robot-ed{background:#141c1b;border-radius:8px}#yukle .cikti{margin-top:1rem;border-radius:8px}"));
  function sec(a) { ADLAR.forEach(function (x) { ed[x].dugum.hidden = x !== a; }); I.hepsi("button", sek).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-a") === a)); }); }
  function bag(a) { var r = [], m, d = /require\(\s*["']\.\/([^"']+)["']\s*\)/g, k = ed[a].oku().replace(/\/\/.*$/gm, ""); while ((m = d.exec(k))) if (ADLAR.indexOf(m[1]) >= 0 && r.indexOf(m[1]) < 0) r.push(m[1]); return r; }
  function dongu() { var d = {}; return ADLAR.some(function gez(a) { if (d[a] === 1) return true; if (d[a]) return false; d[a] = 1; var v = bag(a).some(gez); d[a] = 2; return v; }); }
  function ciz() {
    var P = { "ana.js": [150, 40], "ritim.js": [70, 140], "nota.js": [220, 225] }, c = []; if (!ed["nota.js"]) return;
    ADLAR.forEach(function (a) { bag(a).forEach(function (b) { var p = P[a], q = P[b], u = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = q[0] - (q[0] - p[0]) / u * 48, y = q[1] - (q[1] - p[1]) / u * 34, ac = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; c.push(s("path", { d: "M" + p + "L" + x + " " + y, stroke: "#b9c4bc", "stroke-width": 2.5 }), s("path", { d: "M0 0l-12 -6v12z", fill: "#b9c4bc", transform: "translate(" + x + " " + y + ") rotate(" + ac + ")" })); }); });
    ADLAR.forEach(function (a) { var p = P[a]; c.push(s("rect", { x: p[0] - 50, y: p[1] - 20, width: 100, height: 40, rx: 5, fill: a === "ana.js" ? "#ffb07a" : "#334645" }), s("text", { x: p[0], y: p[1] + 6, "text-anchor": "middle", class: "kodyazi", "font-size": 16, style: a === "ana.js" ? "fill:#22180f" : "" }, a)); });
    I.bosalt(graf); graf.appendChild(s("svg", { viewBox: "0 0 300 260", style: "max-width:22rem", role: "img", "aria-label": "Bağımlılık çizgesi" }, c));
    if (dongu()) graf.appendChild(el("p", {}, "Döngü var: iki modül birbirini istiyor. Yükleyici sonsuza dek dönmez, ama ikincisi birincinin yarım kalmış exports'unu görür."));
  }
  function bas() {
    if (dur) dur(); I.bosalt(cik); var d = {}; ADLAR.forEach(function (a) { d["./" + a] = ed[a].oku(); });
    dur = I.calistir("const dosyalar=" + JSON.stringify(d) + ",hazir={};function require(ad){if(!(ad in dosyalar))throw new Error('Modül bulunamadı: '+ad+' (var olanlar: '+Object.keys(dosyalar).join(', ')+')');if(!(ad in hazir)){const modul=hazir[ad]={exports:{}};new Function('require','exports','module',dosyalar[ad])(require,modul.exports,modul)}return hazir[ad].exports}require('./ana.js');", { satir: function (m) { m.satir = null; I.satirYaz(cik, m); }, bitti: function () { dur = null; } });
  }
  sec("ana.js"); ciz();
})(window.Isleyis);
