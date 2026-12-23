(function (I) {
  "use strict";
  var el = I.el, s = I.s;
  /* Köyün kuralları: hem bu sayfa hem de yarıştaki işçi aynı kaynağı kullanır. */
  var KURAL = function () {
    var yollar = ["Postane-Fırın", "Fırın-Çeşme", "Çeşme-Okul", "Okul-Kitaplık", "Kitaplık-Muhtarlık", "Muhtarlık-Postane", "Muhtarlık-Pazar", "Kitaplık-Bağevi", "Okul-Değirmen", "Pazar-Çiftlik", "Çiftlik-Bağevi", "Bağevi-Değirmen", "Değirmen-İskele", "İskele-Pazar"], harita = {};
    yollar.forEach(function (y) { var p = y.split("-"); (harita[p[0]] = harita[p[0]] || []).push(p[1]); (harita[p[1]] = harita[p[1]] || []).push(p[0]); });
    function sec(d) { return d[Math.floor(Math.random() * d.length)]; }
    function git(durum, hedef) {
      if (!harita[durum.yer].includes(hedef)) return durum;
      return { yer: hedef, paketler: durum.paketler.map(function (p) { return p.yer === durum.yer ? Object.assign({}, p, { yer: hedef }) : p; }).filter(function (p) { return p.yer !== p.adres; }) };
    }
    function yolBul(a, b) {
      if (a === b) return [];
      var is = [{ yer: a, yol: [] }], gor = {}; gor[a] = 1;
      for (var i = 0; i < is.length; i++) for (var k = 0; k < harita[is[i].yer].length; k++) { var y = harita[is[i].yer][k]; if (y === b) return is[i].yol.concat(y); if (!gor[y]) { gor[y] = 1; is.push({ yer: y, yol: is[i].yol.concat(y) }); } }
    }
    function yeni(n) { var yerler = Object.keys(harita), p = []; for (var i = 0; i < n; i++) { var adres = sec(yerler), yer; do { yer = sec(yerler); } while (yer === adres); p.push({ no: i + 1, yer: yer, adres: adres }); } return { yer: "Postane", paketler: p }; }
    var TUR = ["Fırın", "Çeşme", "Okul", "Değirmen", "İskele", "Pazar", "Çiftlik", "Bağevi", "Kitaplık", "Muhtarlık", "Postane"];
    var robotlar = {
      "Şaşkın": function (d) { return { yon: sec(harita[d.yer]), hafiza: [] }; },
      "Dolmuş": function (d, h) { if (!h.length) h = TUR; return { yon: h[0], hafiza: h.slice(1) }; },
      "Navigasyon": function (d, h) { if (!h.length) { var p = d.paketler[0]; h = p.yer !== d.yer ? yolBul(d.yer, p.yer) : yolBul(d.yer, p.adres); } return { yon: h[0], hafiza: h.slice(1) }; }
    };
    return { yollar: yollar, harita: harita, git: git, yolBul: yolBul, yeni: yeni, robotlar: robotlar };
  };
  var K = KURAL();
  var YER = { "Postane": [90, 70], "Fırın": [70, 205], "Çeşme": [120, 335], "Okul": [290, 365], "Kitaplık": [310, 220], "Muhtarlık": [285, 75], "Pazar": [495, 65], "Çiftlik": [552, 172], "Bağevi": [490, 235], "Değirmen": [520, 360], "İskele": [715, 215] };
  function harita(ekle) {
    var y = K.yollar.map(function (r) { var p = r.split("-").map(function (a) { return YER[a]; }); return s("path", { d: "M" + p[0] + "L" + p[1], stroke: "#5b7371", "stroke-width": 7, "stroke-linecap": "round" }); });
    var ev = Object.keys(YER).map(function (a) { var p = YER[a], g = a.length * 9 + 26; return s("g", { "data-yer": a }, s("rect", { x: p[0] - g / 2, y: p[1] - 18, width: g, height: 36, rx: 6, fill: "#283736", stroke: "#4b6160", "stroke-width": 2 }), s("text", { x: p[0], y: p[1] + 6, "text-anchor": "middle", "font-size": 16 }, a)); });
    return s("svg", { viewBox: "0 0 790 415", role: "img", "aria-label": "Köy haritası", style: "min-width:600px" }, y, ev, ekle);
  }

  /* Ana sahne */
  (function () {
    var kap = I.sec("#koy"), durum, hafiza, ilk, adim, saat = null, ustKat = s("g", {}), secili = "Navigasyon";
    var robotG = s("g", { class: "robot" }, s("circle", { r: 19, fill: "#ffb07a" }), s("rect", { x: -9, y: -7, width: 18, height: 12, rx: 3, fill: "#22180f" }), s("circle", { cx: -4, cy: -1, r: 2.4, fill: "#ffb07a" }), s("circle", { cx: 4, cy: -1, r: 2.4, fill: "#ffb07a" }));
    var svg = harita([ustKat, robotG]), bilgi = el("p", { class: "sonuc", "aria-live": "polite" }), liste = el("ul", { class: "paketler" });
    var sec = el("div", { class: "sira", role: "group", "aria-label": "Robot" }, Object.keys(K.robotlar).map(function (a) { return el("button", { type: "button", "data-r": a, onclick: function () { secili = a; dur(); bas(ilk); } }, a); }));
    var oyna = el("button", { type: "button", class: "ana", onclick: function () { if (saat) dur(); else { if (!durum.paketler.length) bas(ilk); saat = setInterval(yuru, 620); ciz(); } } }), bir = el("button", { type: "button", onclick: function () { dur(); yuru(); } }, "Bir adım");
    kap.appendChild(sec); kap.appendChild(el("div", { class: "kaydir" }, svg)); kap.appendChild(bilgi); kap.appendChild(el("div", { class: "sira" }, oyna, bir, el("button", { type: "button", onclick: function () { dur(); bas(ilk); } }, "Başa sar"), el("button", { type: "button", onclick: function () { dur(); bas(K.yeni(5)); } }, "Yeni paketler"))); kap.appendChild(liste);
    kap.appendChild(el("style", {}, ".robot{transition:transform .5s ease-in-out}.paketler{list-style:none;padding:0;margin:1rem 0 0;display:flex;flex-wrap:wrap;gap:.4rem .9rem}.paketler li{margin:0}.paketler .teslim{color:var(--soluk);text-decoration:line-through}.paketler b{display:inline-block;background:var(--t-sayi);color:#2a2206;border-radius:3px;padding:0 .4rem;margin-right:.3rem}"));
    function dur() { clearInterval(saat); saat = null; ciz(); }
    function bas(d) { ilk = durum = d; hafiza = []; adim = 0; ciz(); }
    function yuru() { if (!durum.paketler.length) { dur(); return; } var r = K.robotlar[secili](durum, hafiza); durum = K.git(durum, r.yon); hafiza = r.hafiza; adim++; if (!durum.paketler.length) { clearInterval(saat); saat = null; } ciz(); }
    function ciz() {
      if (!durum) return;
      I.hepsi("button", sec).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-r") === secili)); });
      var p = YER[durum.yer]; robotG.style.transform = "translate(" + p[0] + "px," + (p[1] - 36) + "px)"; I.bosalt(ustKat); var say = {};
      durum.paketler.forEach(function (k) { var y = YER[k.yer], elde = k.yer === durum.yer, n = say[k.yer] = (say[k.yer] || 0) + 1; ustKat.appendChild(s("g", {}, s("rect", { x: y[0] - 52 + n * 22, y: y[1] + (elde ? -64 : 20), width: 20, height: 18, rx: 2, fill: "#f3d27a", stroke: "#1f2b2a", "stroke-width": 1.5 }), s("text", { x: y[0] - 42 + n * 22, y: y[1] + (elde ? -50 : 34), "text-anchor": "middle", "font-size": 13, style: "fill:#2a2206;font-weight:700" }, k.no))); });
      I.bosalt(liste); ilk.paketler.forEach(function (k) { var v = durum.paketler.some(function (x) { return x.no === k.no; }); liste.appendChild(el("li", { class: v ? null : "teslim" }, el("b", {}, k.no), k.yer + " → " + k.adres)); });
      bilgi.textContent = (durum.paketler.length ? "Adım " + adim + ". " + durum.paketler.length + " paket kaldı." : "Hepsi teslim edildi: " + adim + " adım.") + (hafiza.length ? " Hafızasındaki yol: " + hafiza.join(", ") + "." : "");
      oyna.textContent = saat ? "Duraklat" : durum.paketler.length ? "Oynat" : "Yeniden oynat"; bir.disabled = !durum.paketler.length;
    }
    bas({ yer: "Postane", paketler: [{ no: 1, yer: "Okul", adres: "İskele" }, { no: 2, yer: "Fırın", adres: "Çiftlik" }, { no: 3, yer: "Pazar", adres: "Çeşme" }, { no: 4, yer: "Bağevi", adres: "Postane" }, { no: 5, yer: "Kitaplık", adres: "Değirmen" }] });
  })();

  /* Dalga */
  (function () {
    var kap = I.sec("#dalga"), svg = harita([]), not = el("p", { class: "sonuc", "aria-live": "polite" }), a = "Postane", b = "Bağevi", kat = 0;
    var ops = Object.keys(YER);
    function secim(v, f, ad) { return el("select", { "aria-label": ad, onchange: function (o) { f(o.target.value); kat = 0; ciz(); } }, ops.map(function (o) { return el("option", { selected: o === v }, o); })); }
    kap.appendChild(el("div", { class: "sira" }, el("label", {}, "Nereden", secim(a, function (v) { a = v; }, "Nereden")), el("label", {}, "Nereye", secim(b, function (v) { b = v; }, "Nereye")), el("button", { type: "button", class: "ana", onclick: function () { kat = uzak()[b] <= kat ? 0 : kat + 1; ciz(); } }, "Dalgayı büyüt")));
    kap.appendChild(el("div", { class: "kaydir" }, svg)); kap.appendChild(not);
    function uzak() { var u = {}; ops.forEach(function (o) { u[o] = K.yolBul(a, o).length; }); return u; }
    function ciz() {
      var u = uzak(), RENK = ["#ffb07a", "#8a6446", "#6f5a47", "#5a5146", "#4d4f47", "#46504a"], var_ = u[b] <= kat, yol = [a].concat(K.yolBul(a, b));
      I.hepsi("[data-yer]", svg).forEach(function (g) { var y = g.getAttribute("data-yer"), r = g.firstChild, t = g.lastChild, ic = u[y] <= kat; r.setAttribute("fill", ic ? RENK[u[y]] : "#283736"); r.setAttribute("stroke", y === b ? "#ebe8dc" : var_ && yol.indexOf(y) >= 0 ? "#ffb07a" : "#4b6160"); r.setAttribute("stroke-width", y === b || (var_ && yol.indexOf(y) >= 0) ? 3.5 : 2); t.textContent = y + (ic && u[y] ? " " + u[y] : ""); t.style.fill = ic && !u[y] ? "#22180f" : ""; });
      var yeni = ops.filter(function (o) { return u[o] === kat; });
      not.textContent = a === b ? "Zaten oradasın; yol boş." : var_ ? "Dalga " + b + " noktasına " + u[b] + " adımda değdi. En kısa yol: " + yol.join(" → ") + "." : kat ? kat + " adımda ulaşılan yeni yerler: " + yeni.join(", ") + "." : "Dalga henüz " + a + " noktasında.";
    }
    ciz();
  })();

  /* Yarış */
  (function () {
    var kap = I.sec("#yaris"), kod = I.kirp("\nfunction robot(durum, hafiza) {\n  if (hafiza.length === 0) {\n    const paket = durum.paketler[0];\n    if (paket.yer !== durum.yer) {\n      hafiza = yolBul(durum.yer, paket.yer);     // almaya git\n    } else {\n      hafiza = yolBul(durum.yer, paket.adres);   // teslim et\n    }\n  }\n  return { yon: hafiza[0], hafiza: hafiza.slice(1) };\n}");
    var ed = I.editor(kod, { ad: "Robot kodu", calistir: bas }), cik = el("div", { class: "cikti" }), cubuk = el("div", { "aria-live": "polite" }), dug = el("button", { type: "button", class: "ana", onclick: bas }, "200 dünyada yarıştır"), durdur = null;
    kap.appendChild(el("div", { class: "robot-ed" }, ed.dugum)); kap.appendChild(el("div", { class: "sira", style: "margin:.8rem 0" }, dug)); kap.appendChild(cik); kap.appendChild(cubuk);
    kap.appendChild(el("style", {}, ".robot-ed{background:#141c1b;border-radius:8px}.cubuk{display:grid;grid-template-columns:7.5rem 1fr;gap:.8rem;align-items:center;margin:.35rem 0}.cubuk i{display:block;height:1.7rem;background:var(--yuzey-2);border-radius:3px;font-style:normal;padding-left:.6rem;line-height:1.7rem;min-width:3.2rem}.cubuk.sen i{background:var(--simdi);color:#22180f;font-weight:600}"));
    function bas() {
      if (durdur) { durdur(); return; }
      I.bosalt(cik); I.bosalt(cubuk); dug.textContent = "Durdur";
      var test = "const __d=Array.from({length:200},()=>yeni(5));const __o=[];for(const [ad,r] of [...Object.entries(robotlar),['Seninki',robot]]){let t=0;for(let d of __d){let h=[],n=0;while(d.paketler.length){const c=r(d,h);if(!c||!harita[d.yer].includes(c.yon))throw new Error('Robot '+d.yer+' noktasından gidilemeyen bir yer istedi: '+(c&&c.yon));d=git(d,c.yon);h=c.hafiza;if(++n>3000)throw new Error('Robot 3000 adımda bitiremedi, muhtemelen dolanıp duruyor.')}t+=n}__o.push([ad,t/200])}console.log('@@'+JSON.stringify(__o));";
      durdur = I.calistir("const {harita,git,yolBul,yeni,robotlar,yollar}=(" + KURAL.toString() + ")();" + ed.oku(), { test: test,
        satir: function (m) { var x = m.p[0] && m.p[0][0] && m.p[0][0][1]; if (typeof x === "string" && x.slice(0, 2) === "@@") goster(JSON.parse(x.slice(2))); else I.satirYaz(cik, m); },
        bitti: function (n) { durdur = null; dug.textContent = "200 dünyada yarıştır"; if (n === "sonsuz") I.satirYaz(cik, { tur: "error", p: [[["hata", "Robot hiç cevap vermedi; bir döngü bitmiyor olabilir."]]] }); } });
    }
    function goster(o) { var en = Math.max.apply(null, o.map(function (x) { return x[1]; })); o.forEach(function (x) { cubuk.appendChild(el("div", { class: "cubuk" + (x[0] === "Seninki" ? " sen" : "") }, el("span", {}, x[0]), el("i", { style: "width:" + (x[1] / en * 100) + "%" }, x[1].toFixed(1)))); }); var f = o[2][1] - o[3][1]; cubuk.appendChild(el("p", { style: "margin-top:.8rem" }, f > .5 ? "Navigasyondan ortalama " + f.toFixed(1) + " adım daha kısa sürdü." : f < -.5 ? "Navigasyon hâlâ daha hızlı." : "Navigasyonla başa baş; kodun şimdilik onun aynısı.")); }
  })();
})(window.Isleyis);
