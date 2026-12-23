(function (I) {
  "use strict";
  var el = I.el, s = I.s;
  (function () {
    var kap = I.sec("#url"), g = el("input", { id: "url-giris", value: "https://kitaplik.example:8443/raflar/muzik?siralama=ad&sayfa=2#udlar", spellcheck: "false", autocomplete: "off", autocapitalize: "off", inputmode: "url" }), par = el("div", { class: "url-par" }), ac = el("dl", { class: "url-ac" });
    kap.appendChild(g); kap.appendChild(par); kap.appendChild(ac);
    kap.appendChild(el("style", {}, "#url input{width:100%;font-family:var(--kod)}.url-par{font:600 1.15rem/2 var(--kod);margin:1rem 0;overflow-wrap:anywhere}.url-par span{border-bottom:4px solid;padding-bottom:.15rem}.url-ac{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.4rem 1.2rem}.url-ac dt{font-family:var(--kod);border-left:5px solid;padding-left:.6rem;overflow-wrap:anywhere;max-width:18rem}.url-ac dd{margin:0}@media(max-width:560px){.url-ac{grid-template-columns:minmax(0,1fr);gap:.1rem}.url-ac dd{margin-bottom:.7rem;padding-left:.9rem}}"));
    var R = ["#f3adbd", "#a6c8f7", "#f3d27a", "#b8dc92", "#cfb9f2", "#84d0cc"];
    function ciz() {
      var u; I.bosalt(par); I.bosalt(ac); try { u = new URL(g.value); } catch (e) { par.textContent = "Bu tam bir URL değil. Şema (https:) ile başlaması gerekir."; return; }
      var o = [[u.protocol + "//", "Şema: hangi dille konuşulacak. https, şifreli HTTP demek.", 0], [u.hostname, "Sunucunun adı. DNS bunu bir IP adresine çevirir. Sağdan sola okunur: " + u.hostname.split(".").reverse().join(", ") + ".", 1], [u.port ? ":" + u.port : "", "Kapı: sunucudaki hangi program. Yazılmazsa https için 443, http için 80.", 2], [u.pathname, "Yol: sunucudan istenen kaynak. Bir dosyaya karşılık gelmek zorunda değil.", 3], [u.search, "Sorgu: ad=değer çiftleri. " + (u.search ? Array.from(u.searchParams).map(function (p) { return p[0] + " → " + p[1]; }).join("; ") : ""), 4], [u.hash, "Parça: sayfa içindeki yer. Sunucuya hiç gönderilmez, tarayıcıda kalır.", 5]].filter(function (x) { return x[0]; });
      o.forEach(function (x) { par.appendChild(el("span", { style: "border-color:" + R[x[2]] }, x[0])); ac.appendChild(el("dt", { style: "border-color:" + R[x[2]] }, x[0])); ac.appendChild(el("dd", {}, x[1])); });
      if (u.href !== g.value) ac.appendChild(el("dd", { class: "solgun", style: "grid-column:1/-1" }, "Tarayıcı bunu şöyle düzeltti: " + u.href));
    }
    g.addEventListener("input", ciz); ciz();
  })();

  (function () {
    var kap = I.sec("#yolculuk"), i = 0;
    var A = [["Ad çözümleme", "Tarayıcı “kitaplik.example nerede?” diye DNS'e sorar, karşılığında bir IP adresi alır.", 0], ["Bağlantı", "O adrese güvenilir bir hat (TCP) açılır. Paketler kaybolsa da sırası karışsa da hat bunu gizler.", 1], ["Güvenlik", "https ise iki taraf anahtarlaşır (TLS). Sunucu kim olduğunu sertifikayla kanıtlar, bundan sonrasını yoldakiler okuyamaz.", 1], ["İstek", "“GET /raflar/muzik HTTP/1.1” gönderilir: şu kaynağı istiyorum.", 1], ["Yanıt", "Sunucu “200 OK” der ve HTML metnini yollar. Metin daha tamamlanmadan tarayıcı okumaya başlar.", 2], ["Ağaç kurma", "HTML bir belge ağacına (DOM), CSS bir kurallar kümesine çevrilir. Yolda görülen resim, biçem ve betikler için yeni istekler çıkar.", 3], ["Yerleşim ve boya", "Her kutunun yeri ve boyu hesaplanır, pikseller boyanır. Sen sayfayı görürsün.", 3], ["Betikler", "JavaScript ağacı değiştirebilir. Değişen yerler için yerleşim ve boya yeniden yapılır.", 3]];
    var svg = s("svg", { viewBox: "0 0 760 150", role: "img", "aria-label": "Tarayıcı, DNS ve sunucu arasındaki adımlar", style: "min-width:520px" }), not = el("p", { class: "sonuc", "aria-live": "polite" }), geri = el("button", { type: "button", onclick: function () { i--; ciz(); } }, "Geri"), ileri = el("button", { type: "button", class: "ana", onclick: function () { i++; ciz(); } }, "Sonraki an");
    [el("div", { class: "kaydir" }, svg), not, el("div", { class: "sira" }, geri, ileri)].forEach(function (x) { kap.appendChild(x); });
    function kutu(x, y, m, ak) { return [s("rect", { x: x, y: y, width: 150, height: 48, rx: 6, fill: ak ? "#ffb07a" : "#283736", stroke: "#4b6160" }), s("text", { x: x + 75, y: y + 30, "text-anchor": "middle", "font-size": 17, style: ak ? "fill:#22180f;font-weight:600" : "" }, m)]; }
    function ok(x1, y1, x2, y2, cift) { var a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; return [s("path", { d: "M" + x1 + " " + y1 + "L" + x2 + " " + y2, stroke: "#ffb07a", "stroke-width": 4, "stroke-dasharray": cift ? "10 6" : null }), s("path", { d: "M4 0l-14 -8v16z", fill: "#ffb07a", transform: "translate(" + x2 + " " + y2 + ") rotate(" + a + ")" })]; }
    function ciz() {
      var a = A[i], k = a[2]; I.bosalt(svg); geri.disabled = !i; ileri.disabled = i === A.length - 1;
      var c = kutu(10, 80, "Tarayıcı", k === 3).concat(kutu(305, 5, "DNS", k === 0), kutu(600, 80, "Sunucu", k === 2));
      if (k === 0) c = c.concat(ok(165, 80, 298, 32)); if (k === 1) c = c.concat(ok(168, 104, 592, 104, i < 3)); if (k === 2) c = c.concat(ok(592, 104, 170, 104));
      if (k === 3 && i === 5) c = c.concat(ok(168, 96, 592, 96, true)); c.forEach(function (n) { svg.appendChild(n); });
      I.bosalt(not); not.appendChild(el("b", {}, (i + 1) + ". " + a[0] + ". ")); not.appendChild(document.createTextNode(a[1]));
    }
    ciz();
  })();

  (function () {
    var kap = I.sec("#onar"), ed = I.editor("<title>Notlarım</title>\n<h1>Bugün\n<p>İlk paragraf\n<p>İkinci <b>kalın <i>eğik</b> metin</i>\n<table>kaçak<tr><td>hücre</table>", { dil: "html", ad: "Bozuk HTML", degisti: ciz }), cik = el("pre", { tabindex: "0" }, el("code", {}));
    kap.appendChild(el("div", { class: "iki" }, el("div", {}, el("p", { class: "solgun" }, "Senin yazdığın"), el("div", { style: "background:#141c1b;border-radius:8px" }, ed.dugum)), el("div", {}, el("p", { class: "solgun" }, "Tarayıcının kurduğu ağaç"), cik)));
    function ciz() {
      var b = new DOMParser().parseFromString(ed.oku(), "text/html"), o = [];
      (function gez(d, k) { [].forEach.call(d.childNodes, function (n) { var g = "  ".repeat(k); if (n.nodeType === 1) { var oz = [].map.call(n.attributes, function (a) { return " " + a.name + "=\"" + a.value + "\""; }).join(""), ic = n.childNodes; if (ic.length === 1 && ic[0].nodeType === 3 && ic[0].data.trim().length < 28) o.push(g + "<" + n.localName + oz + ">" + ic[0].data.trim() + "</" + n.localName + ">"); else { o.push(g + "<" + n.localName + oz + ">"); gez(n, k + 1); } } else if (n.nodeType === 3 && n.data.trim()) o.push(g + n.data.trim()); }); })(b, 0);
      cik.firstChild.innerHTML = I.dil.boyaHtml(o.join("\n"));
    }
    ciz();
  })();

  (function () {
    var kap = I.sec("#sira"), T = [["<script src>", [["o", 0, 26], ["i", 26, 50], ["ç", 50, 62], ["o", 62, 100]], "Okuma, indirme ve çalışma boyunca durur. Kullanıcı boş sayfaya bakabilir."], ["<script defer src>", [["o", 0, 64], ["i", 26, 50], ["ç", 64, 76]], "İndirme arkada yapılır, betik belge bitince çalışır. Öğelerin hepsi hazırdır."], ["<script async src>", [["o", 0, 50], ["i", 26, 50], ["ç", 50, 62], ["o", 62, 76]], "Arkada iner ama iner inmez okumayı bölüp çalışır. Ne zaman olacağı belli değildir."]], R = { "o": "#a9b8b1", "i": "#a6c8f7", "ç": "#ffb07a" };
    var c = []; T.forEach(function (t, i) { var y = 20 + i * 92; c.push(s("text", { x: 0, y: y, class: "kodyazi", "font-size": 16 }, t[0])); t[1].forEach(function (p) { c.push(s("rect", { x: p[1] * 7.4, y: y + (p[0] === "i" && i ? 34 : 12), width: (p[2] - p[1]) * 7.4, height: 18, rx: 3, fill: R[p[0]] })); }); });
    kap.appendChild(el("div", { class: "kaydir" }, s("svg", { viewBox: "0 0 745 270", style: "min-width:480px", role: "img", "aria-label": "Üç yükleme biçiminin zaman çizelgesi" }, c)));
    kap.appendChild(el("p", { class: "sira" }, [["o", "HTML okunuyor"], ["i", "betik iniyor"], ["ç", "betik çalışıyor"]].map(function (x) { return el("span", {}, el("span", { style: "display:inline-block;width:1rem;height:1rem;border-radius:3px;vertical-align:-2px;margin-right:.4rem;background:" + R[x[0]] }), x[1]); })));
    kap.appendChild(el("ul", {}, T.map(function (t) { return el("li", {}, el("code", {}, t[0]), " ", t[2]); })));
  })();
})(window.Isleyis);
