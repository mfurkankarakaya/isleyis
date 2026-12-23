(function (I) {
  "use strict";
  var el = I.el;
  (function () {
    var kap = I.sec("#yay"), iz = [], saat = [], dur = el("input", { type: "checkbox" }), yak = el("input", { type: "checkbox", checked: true }), AD = ["dış", "orta", "düğme"], gunluk = el("ol", { class: "olay-gunluk" }), not = el("p", { class: "sonuc", "aria-live": "polite" }, "Düğmeye ya da kutulara dokun.");
    var dugme = el("button", { type: "button", class: "ykutu d" }, "düğme"), orta = el("div", { class: "ykutu" }, el("b", {}, "orta"), dugme), dis = el("div", { class: "ykutu" }, el("b", {}, "dış"), orta), K = [dis, orta, dugme];
    kap.appendChild(el("div", { class: "sira" }, el("label", { class: "secim" }, yak, "Yakalama dinleyicileri de olsun"), el("label", { class: "secim" }, dur, "orta, çıkışta stopPropagation() desin")));
    kap.appendChild(el("div", { class: "iki" }, dis, el("div", {}, gunluk))); kap.appendChild(not);
    kap.appendChild(el("style", {}, ".ykutu{border:3px solid var(--cizgi);border-radius:8px;padding:.7rem 1rem 1.2rem;background:var(--zemin)}.ykutu .ykutu{margin-top:.5rem;background:var(--yuzey)}.ykutu b{font-family:var(--baslik);display:block}button.ykutu{padding:.7rem 1.4rem!important;display:inline-flex}.ykutu.in{border-color:var(--t-fonk)}.ykutu.cik{border-color:var(--simdi)}.olay-gunluk{min-height:12.5rem;margin:0}.olay-gunluk .y{color:var(--t-fonk)}.olay-gunluk .k{color:var(--simdi)}"));
    K.forEach(function (k, i) {
      k.addEventListener("click", function (o) { if (yak.checked) iz.push([i, "y", o.target]); }, true);
      k.addEventListener("click", function (o) { iz.push([i, "k", o.target]); if (i === 1 && dur.checked) { iz.push([i, "s", o.target]); o.stopPropagation(); setTimeout(goster); } });
    });
    dis.addEventListener("click", function () { setTimeout(goster); });
    function goster() {
      saat.forEach(clearTimeout); saat = []; var l = iz; iz = []; I.bosalt(gunluk); if (!l.length) return; not.textContent = "target (tıklanan): " + AD[K.indexOf(l[0][2])] + ". currentTarget (dinleyen) ise her satırda değişiyor.";
      K.forEach(function (k) { k.classList.remove("in", "cik"); });
      l.forEach(function (x, n) { saat.push(setTimeout(function () { K.forEach(function (k) { k.classList.remove("in", "cik"); }); if (x[1] !== "s") K[x[0]].classList.add(x[1] === "y" ? "in" : "cik"); gunluk.appendChild(el("li", { class: x[1] === "y" ? "y" : "k" }, x[1] === "s" ? "stopPropagation(): dış, olayı hiç duymayacak" : AD[x[0]] + (x[1] === "y" ? ", inerken (yakalama)" : ", çıkarken (kabarcık)"))); }, n * 480)); });
      saat.push(setTimeout(function () { K.forEach(function (k) { k.classList.remove("in", "cik"); }); }, l.length * 480 + 300));
    }
  })();

  (function () {
    var kap = I.sec("#tus"), basili = {}, g = el("input", { "aria-label": "Tuş okuyucu alanı", placeholder: "Buraya dokun, bir tuşa bas", autocomplete: "off", style: "width:100%" }), cik = el("div", { class: "tus-cik", "aria-live": "polite" });
    kap.appendChild(g); kap.appendChild(cik); kap.appendChild(el("style", {}, ".tus-cik{margin-top:.9rem;font-family:var(--kod);min-height:5.2rem}.tus-cik big{font-size:1.5rem;color:var(--t-metin)}"));
    g.addEventListener("keydown", function (o) { basili[o.code] = 1; yaz(o, o.repeat ? "yineleniyor" : "basıldı"); if (o.key !== "Tab") g.value = ""; });
    g.addEventListener("keyup", function (o) { delete basili[o.code]; yaz(o, "bırakıldı"); }); g.addEventListener("blur", function () { basili = {}; });
    g.addEventListener("input", function () { if (g.value) { I.bosalt(cik).appendChild(el("p", {}, "input olayı: ", el("big", {}, JSON.stringify(g.value)))); if (g.value.length > 12) g.value = ""; } });
    function yaz(o, ne) { var ek = [o.ctrlKey && "Ctrl", o.shiftKey && "Shift", o.altKey && "Alt", o.metaKey && "Meta"].filter(Boolean).join(" + "); I.bosalt(cik); cik.appendChild(el("p", {}, "key: ", el("big", {}, JSON.stringify(o.key)), "  code: ", el("big", {}, JSON.stringify(o.code || "")))); cik.appendChild(el("p", { class: "solgun" }, ne + (ek ? ", birlikte: " + ek : "") + ", şu an basılı: " + (Object.keys(basili).join(", ") || "yok"))); }
  })();

  (function () {
    var kap = I.sec("#sik"), S = 4000, iz = [[], [], []], sonT = 0, bek, kare = null, durma = 0, ped = el("div", { class: "ped", tabindex: "0", role: "img", "aria-label": "Hareket alanı" }, "gezdir"), say = el("p", { "aria-live": "off" }), tuv = el("canvas", { width: 1000, height: 170, role: "img", "aria-label": "Üç şerit: ham olaylar, seyreltilmiş, bekletilmiş" });
    kap.appendChild(ped); kap.appendChild(tuv); kap.appendChild(say); kap.appendChild(el("style", {}, ".ped{height:9rem;display:grid;place-items:center;background:var(--yuzey-2);border-radius:8px;touch-action:none;color:var(--soluk);margin-bottom:1rem;user-select:none}#sik canvas{width:100%;height:auto}"));
    ped.addEventListener("pointermove", function () {
      var t = performance.now(); iz[0].push(t); if (t - sonT > 250) { sonT = t; iz[1].push(t); }
      clearTimeout(bek); bek = setTimeout(function () { iz[2].push(performance.now()); }, 250); durma = t + S; if (!kare) kare = requestAnimationFrame(ciz);
    });
    function ciz(t) {
      var c = tuv.getContext("2d"), R = ["#b9c4bc", "#a6c8f7", "#ffb07a"], A = ["her olay", "seyreltme, 250 ms", "bekletme, 250 ms"]; t = performance.now(); c.clearRect(0, 0, 1000, 170); c.font = "19px sans-serif";
      iz.forEach(function (l, i) { c.fillStyle = "#283736"; c.fillRect(200, 12 + i * 54, 800, 38); c.fillStyle = R[i]; c.fillText(A[i], 0, 38 + i * 54); while (l.length && t - l[0] > S) l.shift(); l.forEach(function (x) { c.fillRect(996 - (t - x) / S * 796, 12 + i * 54, i ? 6 : 3, 38); }); });
      say.textContent = "Son dört saniyede: " + iz[0].length + " olay geldi; seyrelten " + iz[1].length + ", bekleten " + iz[2].length + " kez çalıştı."; kare = t < durma + 400 ? requestAnimationFrame(ciz) : null;
    }
    ciz();
  })();
})(window.Isleyis);
