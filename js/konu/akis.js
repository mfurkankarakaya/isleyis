(function (I) {
  "use strict";
  var el = I.el, s = I.s;
  /* Yol ayrımı */
  (function () {
    var kap = I.sec("#ayrim"), DAL = [["yas < 7", "ücretsiz"], ["yas < 18", "yarım"], ["yas < 65", "tam"], ["else", "indirimli"]];
    var g = el("input", { type: "range", min: 0, max: 90, value: 12, "aria-label": "Yaş", oninput: ciz }), etk = el("span", { class: "buyuk t-sayi" });
    var svg = s("svg", { viewBox: "0 0 720 250", role: "img", "aria-label": "if zinciri: seçilen dal vurgulanır" }), son = el("p", { class: "sonuc", "aria-live": "polite" });
    kap.appendChild(el("div", { class: "sira" }, el("span", { class: "buyuk" }, "yas = "), etk)); kap.appendChild(g); kap.appendChild(el("div", { class: "kaydir" }, svg)); kap.appendChild(son);
    svg.style.minWidth = "560px";
    function ciz() {
      var y = +g.value, sec = y < 7 ? 0 : y < 18 ? 1 : y < 65 ? 2 : 3; etk.textContent = y; I.bosalt(svg);
      function yol(d, a) { return s("path", { d: d, fill: "none", stroke: a ? "#ffb07a" : "#4b6160", "stroke-width": a ? 5 : 3 }); }
      var arka = [], on = [];
      DAL.forEach(function (d, i) {
        var x = 95 + i * 175, ak = i <= sec;
        if (i < 3) (i < sec ? on : arka).push(yol("M" + (x + 70) + " 60H" + (x + 105), i < sec));
        (i === sec ? on : arka).push(yol("M" + x + " 85V170", i === sec));
        on.push(s("rect", { x: x - 70, y: 35, width: 140, height: 50, rx: i < 3 ? 25 : 6, fill: ak ? "#4a3a2e" : "#283736", stroke: ak ? "#ffb07a" : "#4b6160", "stroke-width": 2 }), s("text", { x: x, y: 66, "text-anchor": "middle", class: "kodyazi", "font-size": 17, style: ak ? "" : "fill:#b9c4bc" }, d[0]));
        if (i < sec) on.push(s("text", { x: x + 88, y: 28, "text-anchor": "middle", "font-size": 14, style: "fill:#b9c4bc" }, "yanlış"));
        on.push(s("rect", { x: x - 60, y: 170, width: 120, height: 48, rx: 6, fill: i === sec ? "#ffb07a" : "#283736" }), s("text", { x: x, y: 200, "text-anchor": "middle", "font-size": 17, style: i === sec ? "fill:#22180f;font-weight:600" : "fill:#b9c4bc" }, d[1]));
      });
      arka.concat(on).forEach(function (n) { svg.appendChild(n); });
      son.textContent = (sec === 0 ? "İlk koşul doğru çıktı; ötekilere hiç bakılmadı." : sec === 3 ? "Üç koşul da yanlış çıktı, else dalı çalıştı." : sec + " koşul yanlış çıktı, sonraki doğru. Kalanlara bakılmadı.") + " Bilet: " + DAL[sec][1] + ".";
    }
    ciz();
  })();

  /* Döngü istasyonu */
  (function () {
    var kap = I.sec("#istasyon"), durak = 0, i = 0, cik = [], bitti = false;
    var YER = [[110, 60], [330, 60], [560, 130], [330, 210]], AD = ["let i = 0", "i < 4", "gövde", "i++"], ALT = ["başlat", "sına", "çalış", "güncelle"];
    var svg = s("svg", { viewBox: "0 0 720 270", role: "img", "aria-label": "for döngüsünün durakları" }), kod = el("p", { class: "buyuk" }), acik = el("p", { class: "aciklama", "aria-live": "polite" });
    var ileri = el("button", { type: "button", class: "ana", onclick: adim }, "Sonraki durak"), bas = el("button", { type: "button", onclick: function () { durak = 0; i = 0; cik = []; bitti = false; ciz(); } }, "Baştan");
    kap.appendChild(kod); kap.appendChild(el("div", { class: "kaydir" }, svg)); kap.appendChild(acik); kap.appendChild(el("div", { class: "sira" }, ileri, bas)); svg.style.minWidth = "540px";
    function adim() {
      if (durak === 0) durak = 1;
      else if (durak === 1) { if (i < 4) { durak = 2; cik.push(i * 10); } else { bitti = true; } }
      else if (durak === 2) { durak = 3; i++; }
      else durak = 1;
      ciz();
    }
    function ciz() {
      I.bosalt(svg); I.bosalt(kod); ileri.disabled = bitti;
      ["for (", "let i = 0", "; ", "i < 4", "; ", "i++", ") { ", "yaz(i * 10)", " }"].forEach(function (p) { var ak = !bitti && p === [AD[0], AD[1], "yaz(i * 10)", AD[3]][durak]; kod.appendChild(ak ? el("mark", {}, p) : document.createTextNode(p)); });
      [["M180 60H250", 0], ["M410 72Q520 80 552 98", 1], ["M530 165Q480 210 412 210", 2], ["M330 180V92", 3]].forEach(function (y) { svg.appendChild(s("path", { d: y[0], fill: "none", stroke: "#4b6160", "stroke-width": 5 })); });
      svg.appendChild(s("path", { d: "M330 32V8H700", fill: "none", stroke: bitti ? "#ffb07a" : "#4b6160", "stroke-width": 5, "stroke-dasharray": bitti ? null : "7 7" }));
      svg.appendChild(s("text", { x: 700, y: 34, "text-anchor": "end", "font-size": 15, style: "fill:#b9c4bc" }, "koşul yanlışsa çıkış"));
      YER.forEach(function (p, n) {
        var ak = n === durak && !bitti;
        svg.appendChild(s("rect", { x: p[0] - 80, y: p[1] - 30, width: 160, height: 62, rx: n === 1 ? 31 : 7, fill: ak ? "#ffb07a" : "#283736", stroke: ak ? "#ffb07a" : "#4b6160", "stroke-width": 2 }));
        svg.appendChild(s("text", { x: p[0], y: p[1] - 2, "text-anchor": "middle", class: "kodyazi", "font-size": 18, style: ak ? "fill:#22180f;font-weight:600" : "" }, AD[n]));
        svg.appendChild(s("text", { x: p[0], y: p[1] + 20, "text-anchor": "middle", "font-size": 14, style: ak ? "fill:#22180f" : "fill:#b9c4bc" }, ALT[n]));
      });
      svg.appendChild(s("text", { x: 20, y: 160, "font-size": 18 }, "i = " + i)); svg.appendChild(s("text", { x: 20, y: 188, "font-size": 18 }, "çıktı: " + (cik.join(" ") || "–")));
      acik.textContent = bitti ? "i 4 oldu, 4 < 4 yanlış. Gövde dört kez çalıştı ama koşula beş kez bakıldı." : [i === 0 && !cik.length ? "Sayaç bir kez kurulur." : "", "Soru: " + i + " < 4? " + (i < 4 ? "Doğru, gövdeye gir." : "Yanlış, çıkışa git."), "Gövde i = " + i + " ile çalıştı.", "i bir arttı, şimdi " + i + ". Yeniden sınamaya."][durak];
    }
    kap.appendChild(el("style", {}, "#istasyon mark{background:var(--simdi);color:#22180f;border-radius:4px;padding:0 .15em}#istasyon .buyuk{font-size:1.15rem}"));
    ciz();
  })();
})(window.Isleyis);
