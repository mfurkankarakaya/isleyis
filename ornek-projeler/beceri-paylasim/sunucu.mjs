// Beceri paylaşımı sunucusu. Çalıştırmak için:  node sunucu.mjs   →   http://localhost:8000
// İki sekmede aç; birinde yaptığın ötekinde hemen görünür (uzun yoklama).
// Yalnızca bu bilgisayardan erişilir. Aynı ağdaki sınıfa açmak istersen:  ADRES=0.0.0.0 node sunucu.mjs
// (Parola yoktur: ağdaki herkes ekleyip silebilir. Güvenmediğin bir ağda yapma.)
import { createServer } from "node:http";
import { readFile, writeFile, rename } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const BURASI = dirname(fileURLToPath(import.meta.url));
const DEPO = join(BURASI, "sunumlar.json");
const KAPI = Number(process.env.KAPI) || 8000, ADRES = process.env.ADRES || "127.0.0.1";
const DOSYALAR = { "/": ["index.html", "text/html"], "/istemci.js": ["istemci.js", "text/javascript"], "/bicem.css": ["bicem.css", "text/css"] };

const sunumlar = new Map(await oku());
let surum = 0, bekleyenler = new Set(), yazma = Promise.resolve();

async function oku() {
  try { return Object.entries(JSON.parse(await readFile(DEPO, "utf8"))); }
  catch (e) { if (e.code !== "ENOENT") console.warn("Kayıt okunamadı, boş başlanıyor:", e.message); return []; }
}

// Bir şey değişince: sürümü artır, bekleyen herkese haber ver, diske yaz.
function degisti() {
  surum++;
  for (const b of bekleyenler) b();
  yazma = yazma.then(async () => {
    await writeFile(DEPO + ".yeni", JSON.stringify(Object.fromEntries(sunumlar), null, 2));
    await rename(DEPO + ".yeni", DEPO);          // yarım yazılmış dosya kalmasın
  }).catch(e => console.error("Kaydedilemedi:", e.message));
}

function json(yanit, kod, veri, basliklar = {}) {
  yanit.writeHead(kod, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...basliklar });
  yanit.end(veri === undefined ? "" : JSON.stringify(veri));
}
const liste = () => [...sunumlar].map(([baslik, s]) => ({ baslik, ...s }));
const metinMi = (x, en) => typeof x === "string" && x.trim() !== "" && x.length <= en;

async function govde(istek) {
  let m = "";
  for await (const parca of istek.setEncoding("utf8")) if ((m += parca).length > 10000) throw new RangeError("Gövde çok uzun");
  return JSON.parse(m);
}

const YOLLAR = [
  ["GET", /^\/api\/sunumlar$/, (istek, yanit) => {
    const gonder = () => json(yanit, 200, liste(), { ETag: `"${surum}"` });
    const etiket = /"(\d+)"/.exec(istek.headers["if-none-match"] ?? ""), bekle = /\bwait=(\d+)/.exec(istek.headers.prefer ?? "");
    if (!etiket || Number(etiket[1]) !== surum) return gonder();
    if (!bekle) return json(yanit, 304);
    const bitir = f => () => { bekleyenler.delete(uyandir); clearTimeout(saat); if (!yanit.writableEnded) f(); };
    const uyandir = bitir(gonder), saat = setTimeout(bitir(() => json(yanit, 304)), Math.min(bekle[1], 120) * 1000);
    bekleyenler.add(uyandir);
    yanit.on("close", bitir(() => {}));          // sekme kapandıysa unut
  }],
  ["PUT", /^\/api\/sunumlar\/([^/]+)$/, async (istek, yanit, baslik) => {
    const s = await govde(istek);
    if (!metinMi(baslik, 100) || !metinMi(s?.sunan, 60) || !metinMi(s?.ozet, 500)) return json(yanit, 400, { hata: "sunan ve ozet gerekli" });
    sunumlar.set(baslik, { sunan: s.sunan, ozet: s.ozet, yorumlar: [] });
    degisti(); json(yanit, 204);
  }],
  ["DELETE", /^\/api\/sunumlar\/([^/]+)$/, (istek, yanit, baslik) => {
    if (sunumlar.delete(baslik)) degisti();
    json(yanit, 204);
  }],
  ["POST", /^\/api\/sunumlar\/([^/]+)\/yorumlar$/, async (istek, yanit, baslik) => {
    const y = await govde(istek);
    if (!metinMi(y?.yazan, 60) || !metinMi(y?.ileti, 500)) return json(yanit, 400, { hata: "yazan ve ileti gerekli" });
    const s = sunumlar.get(baslik);
    if (!s) return json(yanit, 404, { hata: "Böyle bir sunum yok" });
    s.yorumlar.push({ yazan: y.yazan, ileti: y.ileti });
    degisti(); json(yanit, 204);
  }]
];

createServer(async (istek, yanit) => {
  try {
    const yol = new URL(istek.url, "http://yerel").pathname;
    const dosya = Object.hasOwn(DOSYALAR, yol) && DOSYALAR[yol];
    if (dosya && istek.method === "GET") {
      const icerik = await readFile(join(BURASI, "kamu", dosya[0]));
      yanit.writeHead(200, { "Content-Type": dosya[1] + "; charset=utf-8" });
      return yanit.end(icerik);
    }
    for (const [yontem, desen, is] of YOLLAR) {
      const e = desen.exec(yol);
      if (e && yontem === istek.method) return await is(istek, yanit, ...e.slice(1).map(decodeURIComponent));
    }
    json(yanit, 404, { hata: "Böyle bir yol yok" });
  } catch (e) {
    if (yanit.headersSent) return yanit.destroy();
    const kotu = e instanceof SyntaxError || e instanceof URIError || e instanceof RangeError;
    if (!kotu) console.error(e);
    json(yanit, kotu ? 400 : 500, { hata: kotu ? "İstek anlaşılamadı" : "Sunucu hatası" });
  }
}).listen(KAPI, ADRES, () => console.log(`Hazır: http://localhost:${KAPI}`));
