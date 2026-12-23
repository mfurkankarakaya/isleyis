(function (I) {
  "use strict";
  var el = I.el, s = I.s;
  /* Zaman çizelgesi */
  (function () {
    var kap = I.sec("#cizelge"), A = ["çay", "tost", "kahve"], T = [2, 4, 3], t = null, kare = null, bas0 = 0, svgK = el("div", { class: "kaydir" }), not = el("p", { class: "sonuc", "aria-live": "polite" });
    kap.appendChild(el("div", { class: "uc-surgu" }, A.map(function (a, i) { var o = el("b", { class: "t-sayi" }, T[i]); return el("label", {}, el("span", {}, a + ": ", o, " dk"), el("input", { type: "range", min: 1, max: 6, value: T[i], oninput: function (x) { T[i] = +x.target.value; o.textContent = T[i]; dur(); t = null; ciz(); } })); })));
    kap.appendChild(svgK); var dug = el("button", { type: "button", class: "ana", onclick: function () { dur(); bas0 = performance.now(); (function k(n) { t = Math.max(0, (n || bas0) - bas0) / 420; ciz(); if (t < T[0] + T[1] + T[2]) kare = requestAnimationFrame(k); else { t = T[0] + T[1] + T[2]; ciz(); } })(); } }, "Saati başlat"); kap.appendChild(el("div", { class: "sira" }, dug)); kap.appendChild(not);
    kap.appendChild(el("style", {}, ".uc-surgu{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;margin-bottom:1rem}.uc-surgu label{display:block}"));
    function dur() { cancelAnimationFrame(kare); }
    function ciz() {
      var c = [], top = T[0] + T[1] + T[2], en = Math.max.apply(null, T), B = 640 / 18, X = 150, R = ["#f3d27a", "#b8dc92", "#a6c8f7"], su = t == null ? 99 : t;
      function seri(y, ad, baslar, bit) {
        c.push(s("text", { x: 8, y: y + 40, "font-size": 16 }, ad)); if (bit <= su) c.push(s("text", { x: 8, y: y + 62, "font-size": 14, style: "fill:#ffb07a" }, bit + " dk"));
        T.forEach(function (d, i) { var x = X + baslar[i] * B, w = d * B, dolu = Math.max(0, Math.min(1, (su - baslar[i]) / d)); c.push(s("rect", { x: x, y: y + i * 28, width: w, height: 23, rx: 4, fill: "none", stroke: R[i], "stroke-opacity": .6, "stroke-dasharray": "4 4" })); if (dolu > 0) c.push(s("rect", { x: x, y: y + i * 28, width: w * dolu, height: 23, rx: 4, fill: R[i] })); if (dolu > .35 || dolu === 1) c.push(s("text", { x: x + 8, y: y + 17 + i * 28, "font-size": 14, style: "fill:#1a2423;font-weight:600" }, A[i])); });
      }
      seri(24, "Art arda", [0, T[0], T[0] + T[1]], top); seri(140, "Birlikte", [0, 0, 0], en);
      for (var i = 0; i <= 18; i += 3) c.unshift(s("path", { d: "M" + (X + i * B) + " 14V236", stroke: "#394c4b" }), s("text", { x: X + i * B, y: 252, "text-anchor": "middle", "font-size": 13, style: "fill:#b9c4bc" }, i));
      if (t != null && t < top) c.push(s("path", { d: "M" + (X + t * B) + " 10V238", stroke: "#ffb07a", "stroke-width": 3 }));
      I.bosalt(svgK); svgK.appendChild(s("svg", { viewBox: "0 0 800 258", style: "min-width:560px", role: "img", "aria-label": "Art arda " + top + " dakika, birlikte " + en + " dakika" }, c));
      if (t == null || t >= top) not.textContent = "Art arda " + top + " dakika, birlikte " + en + " dakika. Birlikte başlatınca toplam süreyi en yavaş iş belirler.";
      else not.textContent = "Garson siparişleri mutfağa verdi" + (t >= en ? "; birlikte başlatılanlar bitti bile." : ", bekliyor.");
    }
    ciz();
  })();

  /* Promise zinciri */
  (function () {
    var kap = I.sec("#zincir"), H = [["then", "menüyü getir", "\"menü\""], ["then", "çorbayı seç", "\"mercimek\""], ["catch", "özür dile", "\"ayran\""], ["then", "servis et", "\"afiyet olsun\""]], patla = 0, svgK = el("div", { class: "kaydir" }), not = el("p", { class: "sonuc", "aria-live": "polite" });
    var sec = el("div", { class: "sira", role: "group", "aria-label": "Hata nerede olsun" }, ["Hata yok", "Baştaki istek", "1. then", "2. then", "catch"].map(function (a, i) { return el("button", { type: "button", onclick: function () { patla = i; ciz(); } }, a); }));
    kap.appendChild(sec); kap.appendChild(svgK); kap.appendChild(not);
    function ciz() {
      I.hepsi("button", sec).forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === patla)); });
      var hata = patla === 1, c = [], x = 100, W = 178, atl = [], cal = [];
      function boru(x1, x2, h) { var y = h ? 150 : 80; c.push(s("path", { d: "M" + x1 + " " + y + "H" + x2, stroke: h ? "#ff9c94" : "#9fdca6", "stroke-width": 7 })); }
      c.push(s("text", { x: 8, y: 85, "font-size": 14, style: "fill:#9fdca6" }, "değer yolu"), s("text", { x: 8, y: 155, "font-size": 14, style: "fill:#ff9c94" }, "hata yolu"));
      H.forEach(function (h, i) {
        var once = hata, ilgili = (h[0] === "catch") === once, bx = x + 26, yk = h[0] === "catch" ? 128 : 58; boru(x, bx, once);
        if (ilgili) { cal.push(h[1]); hata = (i < 2 && patla === i + 2) || (h[0] === "catch" && patla === 4); }
        else { atl.push(h[1]); boru(bx, bx + 132, once); }
        c.push(s("rect", { x: bx, y: yk, width: 132, height: 46, rx: 6, fill: ilgili ? "#ffb07a" : "#1f2b2a", stroke: ilgili ? "#ffb07a" : "#4b6160", "stroke-dasharray": ilgili ? null : "5 4", "stroke-width": 2 }));
        c.push(s("text", { x: bx + 66, y: yk + 19, "text-anchor": "middle", class: "kodyazi", "font-size": 13, style: ilgili ? "fill:#22180f;font-weight:700" : "fill:#b9c4bc" }, h[0]), s("text", { x: bx + 66, y: yk + 37, "text-anchor": "middle", "font-size": 14, style: ilgili ? "fill:#22180f" : "fill:#b9c4bc" }, h[1]));
        if (ilgili && hata !== once) c.push(s("path", { d: "M" + (bx + 132) + " " + (once ? 150 : 80) + "L" + (bx + 152) + " " + (hata ? 150 : 80), stroke: hata ? "#ff9c94" : "#9fdca6", "stroke-width": 7 })); else boru(bx + 132, bx + 152, hata);
        x += W;
      });
      boru(x, x + 26, hata); c.push(s("text", { x: 455, y: 212, "text-anchor": "middle", "font-size": 15, style: hata ? "fill:#ff9c94" : "fill:#9fdca6" }, hata ? "Zincir reddedildi: kimse yakalamadı" : "Zincir yerine geldi"));
      I.bosalt(svgK); svgK.appendChild(s("svg", { viewBox: "0 0 850 225", style: "min-width:680px", role: "img", "aria-label": "Promise zinciri" }, c));
      not.textContent = "Çalışan: " + cal.join(", ") + ". Atlanan: " + (atl.join(", ") || "yok") + ". " + (patla === 4 ? "catch'e hiç sıra gelmedi, çünkü ondan önce hata yoktu. İçindeki hata uyuyor!" : hata ? "" : patla ? "catch hatayı bir değere çevirdi; zincir normal yola döndü." : "Hata olmayınca catch atlanır.");
    }
    ciz();
  })();
})(window.Isleyis);
