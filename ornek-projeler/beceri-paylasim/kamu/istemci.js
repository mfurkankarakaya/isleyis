// Durum tek yerde; değişince ekran yeniden kurulur. Bağlantı koparsa yeniden denenir.
"use strict";
const sec = s => document.querySelector(s);
const bekle = ms => new Promise(coz => setTimeout(coz, ms));

function oge(ad, ozellikler, ...cocuklar) {
  const d = Object.assign(document.createElement(ad), ozellikler);
  d.append(...cocuklar);
  return d;
}

const adAlani = sec("#ad");
try { adAlani.value = localStorage.getItem("beceri-ad") || ""; } catch (e) { /* depolama kapalı */ }
adAlani.addEventListener("change", () => { try { localStorage.setItem("beceri-ad", adAlani.value); } catch (e) { /* depolama kapalı */ } });
const adim = () => adAlani.value.trim() || "Adsız";

async function istek(yontem, yol, veri) {
  try {
    const y = await fetch("api/sunumlar" + yol, { method: yontem, headers: veri && { "Content-Type": "application/json" }, body: veri && JSON.stringify(veri) });
    if (!y.ok) throw new Error((await y.json()).hata || y.status);
    return true;
  } catch (e) {
    sec("#durum").textContent = "Olmadı: " + e.message;
    return false;
  }
}

function kart(s) {
  const yol = "/" + encodeURIComponent(s.baslik);
  const form = oge("form", {}, oge("input", { name: "ileti", required: true, maxLength: 500, placeholder: "Yorumun", ariaLabel: "Yorum" }), oge("button", {}, "Yorumla"));
  form.addEventListener("submit", async o => {
    o.preventDefault();
    if (await istek("POST", yol + "/yorumlar", { yazan: adim(), ileti: form.elements.ileti.value })) form.reset();
  });
  const yorumlar = oge("div", {});
  const sil = oge("button", { type: "button" }, "Sil");
  sil.addEventListener("click", () => istek("DELETE", yol));
  const d = oge("article", {}, oge("h2", {}, s.baslik), oge("p", { className: "sunan" }, s.sunan), oge("p", {}, s.ozet), yorumlar, form, sil);
  return { d, sunan: s.sunan, ozet: s.ozet, yorumYaz(l) { yorumlar.textContent = ""; yorumlar.append(...l.map(y => oge("p", {}, oge("strong", {}, y.yazan), ": " + y.ileti))); } };
}

// Kartlar yeniden kullanılır; böylece başkası bir şey eklediğinde yarım kalan yorumun silinmez.
const kartlar = new Map();
function ciz(sunumlar) {
  const kap = sec("#sunumlar"), var_ = new Set(sunumlar.map(s => s.baslik));
  for (const [b, k] of kartlar) if (!var_.has(b)) { k.d.remove(); kartlar.delete(b); }
  for (const s of sunumlar) {
    let k = kartlar.get(s.baslik);
    if (!k || k.sunan !== s.sunan || k.ozet !== s.ozet) {
      const yeni = kart(s);
      if (k) k.d.replaceWith(yeni.d); else kap.append(yeni.d);
      kartlar.set(s.baslik, k = yeni);
    }
    k.yorumYaz(s.yorumlar);
  }
}

sec("#yeni").addEventListener("submit", async o => {
  o.preventDefault();
  const f = o.target, { baslik, ozet } = f.elements;
  if (await istek("PUT", "/" + encodeURIComponent(baslik.value.trim()), { sunan: adim(), ozet: ozet.value })) f.reset();
});

// Uzun yoklama: “elimdeki sürüm bu; değişince haber ver, 90 saniye bekleyebilirim”.
(async function yokla() {
  let etiket = null;
  for (;;) {
    try {
      const y = await fetch("api/sunumlar", { headers: etiket ? { "If-None-Match": etiket, Prefer: "wait=90" } : {} });
      if (y.status === 304) continue;
      if (!y.ok) throw new Error(y.status);
      etiket = y.headers.get("ETag");
      ciz(await y.json());
      sec("#durum").textContent = "Bağlı. Değişiklikler kendiliğinden gelir.";
    } catch (e) {
      sec("#durum").textContent = "Sunucuya ulaşılamıyor, yeniden deneniyor…";
      etiket = null;
      await bekle(1000);
    }
  }
})();
