# İşleyiş

JavaScript'in içeride nasıl çalıştığını gösteren, tamamen çevrimdışı ve etkileşimli bir Türkçe rehber. 23 konu, bir kod atölyesi ve bir sözlük içerir.

## Açmak

`index.html` dosyasına çift tıkla. Kurulum, sunucu ya da internet gerekmez.

- Taban hedef: Chrome 88, Firefox 89. Birkaç örnek daha yeni bir özellik kullanır; eski tarayıcıda kutunun içinde bunu söyler.
- Bitirilen konular ve atölye taslağı tarayıcının `localStorage` alanında `isleyis` anahtarıyla durur.

## Klasörler

| Yer | İçinde ne var |
| --- | --- |
| `index.html`, `atolye.html`, `sozluk.html` | Ana sayfa, serbest kod tezgâhı, terimler ve hata iletileri |
| `konular/` | Her konu bir HTML dosyası; metni doğrudan düzenleyebilirsin |
| `css/isleyis.css` | Tek biçem dosyası. Renkler en üstteki `:root` bölümünde |
| `js/harita.js` | Konu listesi. Gezinme ve ana sayfa buradan üretilir |
| `js/kabuk.js` | Üst çubuk, yan liste ve **altbilgi metni** |
| `js/dil.js`, `js/yorumla.js` | Kod renklendirme, çözümleyici ve adım kaydeden yorumlayıcı |
| `js/calistir.js`, `js/bilesen.js` | Kod çalıştırma (Worker ve sandbox) ve canlı kutular |
| `js/konu/` | Yalnızca o konuya ait düzenekler |
| `ornek-projeler/` | Node.js ile çalışan iki gerçek proje (site bunlara bağımlı değildir) |
| `araclar/denetle.mjs` | Bağımsız denetim betiği: `node araclar/denetle.mjs` |

## Yeni örnek eklemek

```html
<div class="deney" data-ad="Başlık" data-adim>
<script type="text/plain">
console.log("Merhaba");
</script>
</div>
```

- `data-adim`: “Adım adım izle” düğmesi ekler.
- `data-tur="sayfa"`: HTML, CSS ve JavaScript sekmeleri. Parçalar `data-dil="html|css|js"` ile ayrılır.
- `data-dil="test"` ve `data-dil="cozum"`: kutuyu göreve çevirir. Testte `kontrol("açıklama", koşul)` ve `ciktilar` kullanılır.
- `<div class="adimlayici">`: doğrudan ileri geri adımlanan program.

## Kaynak

İşleyiş, Furkan KARAKAYA tarafından Marijn Haverbeke'nin *Eloquent JavaScript* (4. baskı) kitabındaki fikirlerden yola çıkılarak hazırlanmış bağımsız bir Türkçe çalışmadır. Anlatım, çizimler, örnekler ve kod bu site için özgün olarak yazıldı. Kitabın kendisi: https://eloquentjavascript.net
