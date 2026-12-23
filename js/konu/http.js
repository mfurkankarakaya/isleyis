(function (I) {
  "use strict";
  var el = I.el;
  (function () {
    var kap = I.sec("#atolye"), depo = { "ud": { tel: 11 }, "kanun": { tel: 78 } }, sayac = 1;
    var H = [["Listeyi al", "GET", "/calgilar", ""], ["Birini al", "GET", "/calgilar/ud", ""], ["Olmayanı iste", "GET", "/calgilar/tuba", ""], ["Yeni yaz", "PUT", "/calgilar/ney", "{\"tel\": 0}"], ["Bozuk gövde", "PUT", "/calgilar/ney", "{tel: 0"], ["Sil", "DELETE", "/calgilar/ud", ""], ["Kökü sil", "DELETE", "/calgilar", ""]];
    var y = el("select", { "aria-label": "Yöntem" }, ["GET", "POST", "PUT", "DELETE"].map(function (m) { return el("option", {}, m); })), yol = el("input", { "aria-label": "Yol", spellcheck: "false", autocomplete: "off", autocapitalize: "off" }), kab = el("select", { "aria-label": "Accept başlığı" }, ["application/json", "text/plain", "image/png"].map(function (m) { return el("option", {}, m); })), gov = el("input", { "aria-label": "Gövde (JSON)", placeholder: "gövde (JSON)", spellcheck: "false", autocomplete: "off", autocapitalize: "off" });
    var is = el("pre", { tabindex: "0" }), ya = el("pre", { tabindex: "0", "aria-live": "polite" });
    kap.appendChild(el("div", { class: "sira" }, H.map(function (h) { return el("button", { type: "button", onclick: function () { y.value = h[1]; yol.value = h[2]; gov.value = h[3]; gonder(); } }, h[0]); })));
    kap.appendChild(el("div", { class: "ist-satir" }, y, yol, kab, gov, el("button", { type: "button", class: "ana", onclick: gonder }, "Gönder")));
    kap.appendChild(el("div", { class: "iki" }, el("div", {}, el("p", { class: "solgun" }, "Tarayıcıdan giden"), is), el("div", {}, el("p", { class: "solgun" }, "Sunucudan gelen"), ya)));
    kap.appendChild(el("style", {}, ".ist-satir{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:.5rem;margin:1rem 0;font-family:var(--kod)}.ist-satir input:last-of-type{grid-column:1/3}#atolye pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#141c1b;min-height:11rem}@media(max-width:640px){.ist-satir{grid-template-columns:auto minmax(0,1fr)}.ist-satir>*:nth-child(n+3){grid-column:1/-1!important}}"));
    function bol(k, bas, ic, r) { I.bosalt(k); var l = bas.split("\n"); k.appendChild(el("b", { class: r }, l[0])); l.slice(1).forEach(function (x) { var i = x.indexOf(":"); k.appendChild(document.createTextNode("\n")); k.appendChild(el("span", { class: "t-fonk" }, x.slice(0, i))); k.appendChild(document.createTextNode(x.slice(i))); }); k.appendChild(document.createTextNode("\n\n" + (ic || ""))); }
    function gonder() {
      var g = /^(PUT|POST)$/.test(y.value) ? gov.value : "", b = new Blob([g]).size, p = yol.value.trim(); if (p[0] !== "/") p = "/" + p;
      bol(is, y.value + " " + encodeURI(decodeSafe(p)) + " HTTP/1.1\nHost: calgi.example\nAccept: " + kab.value + (g ? "\nContent-Type: application/json\nContent-Length: " + b : ""), g, "t-sayi");
      var r = sunucu(y.value, decodeSafe(p), g, kab.value); bol(ya, "HTTP/1.1 " + r[0] + (r[2] ? "\nContent-Type: " + r[1] + "\nContent-Length: " + new Blob([r[2]]).size : "") + (r[3] ? "\n" + r[3] : ""), r[2], r[0][0] === "2" ? "t-metin" : "t-hata");
    }
    function decodeSafe(p) { try { return decodeURIComponent(p); } catch (e) { return p; } }
    function sunucu(m, p, g, a) {
      var T = "text/plain; charset=utf-8", e = /^\/calgilar(?:\/([^/]+))?\/?$/.exec(p); if (!e) return ["404 Not Found", T, "Böyle bir yol yok. /calgilar ile başla."]; var ad = e[1];
      function ver(o) { if (a === "application/json") return ["200 OK", a, JSON.stringify(o, null, 2)]; if (a === "text/plain") return ["200 OK", T, ad ? ad + ": " + o.tel + " tel" : o.map(function (x) { return x.ad + ": " + x.tel + " tel"; }).join("\n")]; return ["406 Not Acceptable", T, "Bu kaynağı resim olarak veremem."]; }
      if (!ad) { if (m === "GET") return ver(Object.keys(depo).map(function (k) { return Object.assign({ ad: k }, depo[k]); })); if (m === "POST") { var yo = coz(g); if (typeof yo === "string") return ["400 Bad Request", T, yo]; var n = yo.ad || "adsiz-" + sayac++; depo[n] = { tel: yo.tel }; return ["201 Created", T, "", "Location: /calgilar/" + encodeURIComponent(n)]; } return ["405 Method Not Allowed", T, m + " listenin tamamına uygulanamaz.", "Allow: GET, POST"]; }
      var var_ = Object.prototype.hasOwnProperty.call(depo, ad); if (m === "GET") return var_ ? ver(Object.assign({ ad: ad }, depo[ad])) : ["404 Not Found", T, "“" + ad + "” kayıtlı değil."]; if (m === "DELETE") { delete depo[ad]; return ["204 No Content", T, ""]; } if (m === "PUT") { var o = coz(g); if (typeof o === "string") return ["400 Bad Request", T, o]; depo[ad] = { tel: o.tel }; return [var_ ? "204 No Content" : "201 Created", T, ""]; } return ["405 Method Not Allowed", T, "", "Allow: GET, PUT, DELETE"];
    }
    function coz(g) { var o; try { o = JSON.parse(g); } catch (e) { return "Gövde geçerli JSON değil."; } return o && typeof o.tel === "number" ? o : "Gövdede sayı olan bir tel alanı bekliyorum."; }
    y.value = "GET"; yol.value = "/calgilar"; gonder();
  })();

  (function () {
    var kap = I.sec("#form"), cik = el("pre", { tabindex: "0", "aria-live": "polite", style: "background:#141c1b;white-space:pre-wrap;overflow-wrap:anywhere" }), son = el("p", { class: "sonuc", "aria-live": "polite" });
    var f = el("form", { class: "iki", onsubmit: function (o) { o.preventDefault(); son.textContent = "submit olayı geldi, preventDefault ile durduruldu. Yoksa sayfa bu adrese giderdi."; } },
      el("div", {}, el("p", {}, el("label", {}, "Ad", el("br"), el("input", { name: "ad", value: "Şirin & Ferhat", autocomplete: "off" }))), el("p", {}, el("label", {}, "Çalgı", el("br"), el("select", { name: "calgi" }, ["ud", "ney", "bendir"].map(function (x) { return el("option", {}, x); })))), el("p", {}, el("label", { class: "secim" }, el("input", { type: "checkbox", name: "yeni" }), "İlk kez geliyorum"))),
      el("div", {}, el("fieldset", { style: "border:1px solid var(--cizgi);border-radius:8px;margin:0 0 1rem" }, el("legend", {}, "Gün"), ["salı", "cuma"].map(function (g, i) { return el("label", { class: "secim", style: "margin-right:1.2rem" }, el("input", { type: "radio", name: "gun", value: g, checked: !i }), g); })), el("button", { type: "submit", class: "ana" }, "Gönder")));
    kap.appendChild(f); kap.appendChild(cik); kap.appendChild(son);
    f.addEventListener("input", ciz); f.addEventListener("change", ciz);
    function ciz() { var d = new FormData(f), q = new URLSearchParams(d).toString(); I.bosalt(cik); cik.appendChild(el("span", { class: "solgun" }, "GET ile: adresin sonuna eklenir\n")); cik.appendChild(document.createTextNode("/kayit?" + q + "\n\n")); cik.appendChild(el("span", { class: "solgun" }, "new FormData(form)\n")); d.forEach(function (v, a) { cik.appendChild(document.createTextNode(a + " → " + JSON.stringify(v) + "\n")); }); }
    ciz();
  })();
})(window.Isleyis);
