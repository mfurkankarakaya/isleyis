(function (I) {
  "use strict";
  var el = I.el;
  (function () {
    var kap = I.sec("#ucb"), ek = el("pre", { tabindex: "0", "aria-live": "polite", class: "ucbirim" }), g = el("input", { "aria-label": "Komut", spellcheck: "false", autocomplete: "off", autocapitalize: "off", placeholder: "yardim" }), D = { "selam.js": "const ad = process.argv[2] ?? \"dünya\";\nconsole.log(`Merhaba ${ad}!`);", "say.js": "import { readFile } from \"node:fs/promises\";\nconst metin = await readFile(process.argv[2], \"utf8\");\nconsole.log(metin.split(\"\\n\").length, \"satır\");", "liste.txt": "ud\nney\nkanun", "package.json": "{\n  \"name\": \"deneme\",\n  \"type\": \"module\",\n  \"dependencies\": {}\n}" }, tarih = [];
    kap.appendChild(el("div", { class: "sira" }, ["ls", "cat selam.js", "node selam.js", "node selam.js Elif", "node say.js liste.txt", "node say.js yok.txt", "npm install ini"].map(function (k) { return el("button", { type: "button", style: "font-family:var(--kod)", onclick: function () { calis(k); } }, k); })));
    kap.appendChild(ek); kap.appendChild(el("form", { class: "ucb-satir", onsubmit: function (o) { o.preventDefault(); if (g.value.trim()) calis(g.value.trim()); g.value = ""; } }, el("span", {}, "$"), g, el("button", { type: "submit", class: "ana" }, "Çalıştır")));
    kap.appendChild(el("style", {}, ".ucbirim{background:#121918;min-height:14rem;margin:1rem 0 .6rem;white-space:pre-wrap;overflow-wrap:anywhere}.ucb-satir{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:.6rem;align-items:center;font-family:var(--kod)}.ucb-satir input{font-family:var(--kod)}"));
    function calis(k) { tarih.push([k, sonuc(k)]); tarih = tarih.slice(-6); I.bosalt(ek); tarih.forEach(function (t) { ek.appendChild(el("span", { class: "t-anahtar" }, "$ " + t[0] + "\n")); ek.appendChild(document.createTextNode(t[1] ? t[1] + "\n" : "")); }); }
    function sonuc(k) {
      var p = k.split(/\s+/), c = p[0];
      if (c === "yardim") return "Bu benzetim şunları bilir: ls, cat <dosya>, node <dosya> [argüman], node --version, npm install <paket>, clear"; if (c === "clear") { tarih = []; return ""; }
      if (c === "ls") return Object.keys(D).join("  "); if (c === "cat") return D[p[1]] || "cat: " + (p[1] || "") + ": böyle bir dosya yok";
      if (c === "node") { if (/^(-v|--version)$/.test(p[1] || "")) return "v26.15.1"; if (!p[1]) return "(Tek başına node, satır satır deneyebileceğin bir ortam açar. Çıkmak için iki kez Ctrl+C.)"; if (p[1] === "selam.js") return "Merhaba " + (p[2] || "dünya") + "!"; if (p[1] === "say.js") { if (!p[2]) return "TypeError [ERR_INVALID_ARG_TYPE]: The \"path\" argument must be of type string… Received undefined\n(argv[2] boş: dosya adını yazmadın)"; return p[2] in D ? D[p[2]].split("\n").length + " satır" : "Error: ENOENT: no such file or directory, open '" + p[2] + "'\n(ENOENT = böyle bir dosya yok; e.code ile yakalanır)"; } return p[1] in D ? "SyntaxError: bu bir JavaScript dosyası değil" : "Error: Cannot find module '" + p[1] + "'"; }
      if (c === "npm" && /^(i|install)$/.test(p[1] || "")) { if (!p[2]) return "package.json'daki bağımlılıklar node_modules klasörüne kurulur."; var j = JSON.parse(D["package.json"]); j.dependencies[p[2]] = "^1.0.0"; D["package.json"] = JSON.stringify(j, null, 2); if (!D["node_modules/"]) D["node_modules/"] = "cat: node_modules/: bu bir klasör"; return "added 1 package\n(package.json'a \"" + p[2] + "\" eklendi; cat package.json ile bak. Bu yalnızca benzetim, gerçekte bir şey inmedi.)"; }
      return c + ": komut bulunamadı. yardim yazarak bilinenleri gör.";
    }
    calis("ls"); calis("node selam.js");
  })();
  (function () {
    var kap = I.sec("#akis"), v = 400, o = el("b", { class: "t-sayi" }), c = el("div", {});
    kap.appendChild(el("label", {}, "Dosya boyu: ", o, el("input", { type: "range", min: 1, max: 4000, value: v, "aria-label": "Dosya boyu, MB", oninput: function (x) { v = +x.target.value; ciz(); } }))); kap.appendChild(c);
    kap.appendChild(el("style", {}, ".bellek-cubuk{display:grid;grid-template-columns:8rem 1fr;gap:.8rem;align-items:center;margin:.6rem 0}.bellek-cubuk code{background:none;padding:0}.bellek-cubuk i{display:block;height:1.6rem;border-radius:3px;min-width:3px}"));
    function satir(ad, mb, r, t) { return el("div", { class: "bellek-cubuk" }, el("code", {}, ad), el("div", {}, el("i", { style: "background:" + r + ";width:" + Math.max(.3, mb / 40) + "%" }), el("small", {}, t))); }
    function ciz() { o.textContent = v + " MB"; I.bosalt(c); c.appendChild(satir("readFile", v, "#ff9c94", "bellekte en az " + v + " MB" + (v > 2000 ? "; aynı anda birkaç kullanıcı isterse sunucu çöker" : ""))); c.appendChild(satir("pipeline", .0625, "#9fdca6", "bellekte birkaç parça, her biri 64 KB. Dosya büyüse de değişmez")); }
    ciz();
  })();
})(window.Isleyis);
