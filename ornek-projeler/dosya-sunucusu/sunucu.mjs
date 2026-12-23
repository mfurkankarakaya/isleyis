// Dosya sunucusu: "kamu" klasörünü HTTP üzerinden okur, yazar, siler.
// Çalıştırmak için:  node sunucu.mjs   →   http://localhost:8000
// Yalnızca bu bilgisayardan erişilir (127.0.0.1). Parolası yoktur; internete açma.
import { createServer } from "node:http";
import { createReadStream, createWriteStream } from "node:fs";
import { stat, readdir, rm, mkdir, realpath } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { resolve, sep, extname, dirname } from "node:path";

const KOK = await realpath(resolve(dirname(fileURLToPath(import.meta.url)), "kamu"));
const KAPI = Number(process.env.KAPI) || 8000;
const TURLER = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml"
};

class HttpHatasi extends Error {
  constructor(kod, ileti) { super(ileti); this.kod = kod; }
}

// İstenen adresi klasörün içinde bir yola çevirir; dışarı çıkmaya çalışanı geri çevirir.
function guvenliYol(url) {
  let yol;
  try { yol = decodeURIComponent(new URL(url, "http://yerel").pathname); } catch { throw new HttpHatasi(400, "Bozuk adres"); }
  const tam = resolve(KOK, "." + yol);
  if (yol.includes("\0") || (tam !== KOK && !tam.startsWith(KOK + sep))) throw new HttpHatasi(403, "Klasörün dışına çıkılamaz");
  return tam;
}

async function bilgi(yol) {
  try {
    const gercek = await realpath(yol);                    // kısayollar da dışarı götürmesin
    if (gercek !== KOK && !gercek.startsWith(KOK + sep)) throw new HttpHatasi(403, "Klasörün dışına çıkılamaz");
    return await stat(gercek);
  } catch (e) {
    if (e.code === "ENOENT" || e.code === "ENOTDIR") return null;
    throw e;
  }
}

const YONTEMLER = {
  async GET(istek, yanit) {
    const yol = guvenliYol(istek.url), b = await bilgi(yol);
    if (!b) throw new HttpHatasi(404, "Dosya yok");
    if (b.isDirectory()) return yaz(yanit, 200, (await readdir(yol)).join("\n"));
    yanit.writeHead(200, { "Content-Type": TURLER[extname(yol).toLowerCase()] ?? "application/octet-stream", "Content-Length": b.size });
    await pipeline(createReadStream(yol), yanit);          // dosya belleğe topluca alınmaz
  },
  async PUT(istek, yanit) {
    const yol = guvenliYol(istek.url), b = await bilgi(yol);
    if (yol === KOK || b?.isDirectory()) throw new HttpHatasi(409, "Bu bir klasör");
    if (!(await bilgi(dirname(yol)))?.isDirectory()) throw new HttpHatasi(409, "Önce klasörü oluştur");
    await pipeline(istek, createWriteStream(yol));
    yaz(yanit, b ? 204 : 201);
  },
  async DELETE(istek, yanit) {
    const yol = guvenliYol(istek.url);
    if (yol === KOK) throw new HttpHatasi(403, "Ana klasör silinemez");
    const b = await bilgi(yol);
    if (b?.isDirectory() && (await readdir(yol)).length) throw new HttpHatasi(409, "Klasör boş değil");
    if (b) await rm(yol, { recursive: b.isDirectory() });
    yaz(yanit, 204);                                       // yoksa da sonuç aynı: artık yok
  },
  async MKCOL(istek, yanit) {
    const yol = guvenliYol(istek.url), b = await bilgi(yol);
    if (b && !b.isDirectory()) throw new HttpHatasi(409, "Bu adda bir dosya var");
    if (!b) await mkdir(yol);
    yaz(yanit, b ? 204 : 201);
  }
};

function yaz(yanit, kod, metin = "") {
  yanit.writeHead(kod, metin ? { "Content-Type": "text/plain; charset=utf-8" } : {});
  yanit.end(metin);
}

createServer(async (istek, yanit) => {
  try {
    const is = Object.hasOwn(YONTEMLER, istek.method) && YONTEMLER[istek.method];
    if (!is) throw new HttpHatasi(405, istek.method + " desteklenmiyor");
    await is(istek, yanit);
  } catch (e) {
    if (!(e instanceof HttpHatasi)) console.error(e);
    if (yanit.headersSent) yanit.destroy();
    else yaz(yanit, e.kod > 399 ? e.kod : 500, e instanceof HttpHatasi ? e.message : "Sunucu hatası");
  }
}).listen(KAPI, "127.0.0.1", () => console.log(`Hazır: http://localhost:${KAPI}`));
