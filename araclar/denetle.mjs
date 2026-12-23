// İşleyiş öz denetimi. Çalıştır:  node araclar/denetle.mjs
// Dış kaynak, modül/fetch, bulanıklık, otomatik kaydırma, kırık bağ ve eski tarayıcı uyumunu metin üzerinden arar.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ATLA = new Set([".git", "node_modules", "ornek-projeler", "araclar"]);
const dosyalar = (function gez(k) {
  return readdirSync(k, { withFileTypes: true }).flatMap(d => ATLA.has(d.name) ? [] : d.isDirectory() ? gez(join(k, d.name)) : [join(k, d.name)]);
})(KOK);
let sorun = 0;
const bildir = (d, m) => { sorun++; console.log("✖", relative(KOK, d) + ":", m); };
// Örnek kodlar ve görünür metin denetim dışı: onlar bu sözcükleri anlatmak için kullanıyor.
const ornekSil = h => h.replace(/<script type="text\/plain"[\s\S]*?<\/script>/g, "").replace(/<(pre|code)\b[\s\S]*?<\/\1>/g, "");
const metinSil = j => j.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'\\])\/\/.*$/gm, "$1").replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""');

for (const d of dosyalar) {
  if (/\.pdf$/i.test(d)) bildir(d, "PDF depoda olmamalı");
  if (/\.html$/.test(d)) {
    const h = ornekSil(readFileSync(d, "utf8"));
    for (const [, u] of h.matchAll(/(?:src|href)="([^"]*)"/g)) {
      if (/^(https?:)?\/\//.test(u)) bildir(d, "dış adres: " + u);
      else if (!/^(data:|#)/.test(u) && !existsSync(resolve(dirname(d), u.split("#")[0]))) bildir(d, "kırık bağ: " + u);
    }
    if (/type="module"/.test(h)) bildir(d, "ES modülü file:// altında yüklenmez");
    if (/<script(?![^>]*\bdefer\b)[^>]*\bsrc=/.test(h)) bildir(d, "defer eksik");
    if (!/js\/kabuk\.js/.test(h)) bildir(d, "kabuk.js yok: altbilgi görünmez");
    const id = [...h.matchAll(/\bid="([^"]+)"/g)].map(x => x[1]);
    id.filter((x, i) => id.indexOf(x) !== i).forEach(x => bildir(d, "yinelenen id: " + x));
  }
  if (/\.css$/.test(d)) {
    const c = readFileSync(d, "utf8");
    for (const [desen, ne] of [[/backdrop-filter|filter:\s*blur/, "bulanıklık"], [/scroll-behavior:\s*smooth/, "yumuşak kaydırma"], [/@import|url\((?!["']?data:)/, "dış dosya"], [/@container|:has\(|color-mix|\boklch|\bdvh\b/, "taban tarayıcıda olmayan CSS"]]) if (desen.test(c)) bildir(d, ne);
  }
  if (/\.js$/.test(d)) {
    const j = metinSil(readFileSync(d, "utf8"));
    for (const [desen, ne] of [[/\bfetch\(|XMLHttpRequest/, "ağ isteği"], [/^\s*(import|export)\s/m, "ES modülü"], [/scrollIntoView|scrollTo\(|scrollBy\(|\.scrollTop\s*=/, "otomatik kaydırma"], [/\bat\(-|structuredClone|Object\.hasOwn|\.toSorted|\.replaceChildren|\bObject\.groupBy|\.#[a-z]/, "taban tarayıcıda olmayan JavaScript"]]) if (desen.test(j)) bildir(d, ne);
  }
}
const harita = readFileSync(join(KOK, "js/harita.js"), "utf8"), idler = [...harita.matchAll(/id: "([\w-]+)"/g)].map(x => x[1]);
for (const i of idler) if (!existsSync(join(KOK, "konular", i + ".html"))) bildir(join(KOK, "js/harita.js"), "sayfası yok: " + i);
if (!/Furkan KARAKAYA/.test(readFileSync(join(KOK, "js/kabuk.js"), "utf8"))) bildir(join(KOK, "js/kabuk.js"), "altbilgi imzası eksik");
console.log(`${dosyalar.length} dosya, ${idler.length} konu, ${Math.round(dosyalar.reduce((t, d) => t + statSync(d).size, 0) / 1024)} KB. ${sorun ? sorun + " sorun" : "Sorun yok."}`);
process.exitCode = sorun ? 1 : 0;
