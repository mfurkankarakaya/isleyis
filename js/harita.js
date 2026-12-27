/* Konu haritası: gezinme, ana sayfa ve sözlük buradan beslenir. Yeni konu eklemek için bir satır eklemek yeterli. */
window.Isleyis = window.Isleyis || {};
Isleyis.bolumler = [
  { ad: "Dilin çekirdeği", ozet: "Değerler, akış ve fonksiyonlar: her programın yapı taşları.", konular: [
    { id: "degerler", ad: "Değerler ve türler", ozet: "Bitlerden sayıya, metinden doğruya. Tür dönüşümleri neden şaşırtır?", oyna: "Bit anahtarları ve dönüşüm makinesi" },
    { id: "akis", ad: "Program akışı", ozet: "Değişkenler, koşullar ve döngüler. Denetim satırdan satıra nasıl gezer?", oyna: "Döngü istasyonu" },
    { id: "fonksiyonlar", ad: "Fonksiyonlar ve kapsam", ozet: "Bir işi adlandırmak, içeriyi dışarıdan ayırmak, çağrı yığınını izlemek.", oyna: "Kapsam evleri" },
    { id: "kapanis", ad: "Kapanış ve özyineleme", ozet: "Doğduğu yeri unutmayan fonksiyonlar ve kendini çağıranlar.", oyna: "Özyineleme ağacı" },
    { id: "nesneler", ad: "Nesneler ve diziler", ozet: "Veriyi gruplamak, başvuruyla kopya arasındaki farkı görmek.", oyna: "Başvuru okları" },
    { id: "ust-duzey", ad: "Üst düzey fonksiyonlar", ozet: "Döngü yazmak yerine niyeti yazmak: filter, map, reduce.", oyna: "Veri bandı" }
  ] },
  { ad: "Büyüyen programlar", ozet: "Nesne tasarımı, hatalar, desenler, modüller ve zaman.", konular: [
    { id: "prototip", ad: "Nesnelerin iç yüzü", ozet: "this, prototip zinciri, sınıflar ve yineleyiciler.", oyna: "Prototip zincirinde arama" },
    { id: "robot", ad: "Proje: Kurye robotu", ozet: "Bir köy, bir çizge ve gitgide akıllanan üç robot.", oyna: "Kendi robotunu yarıştır" },
    { id: "hatalar", ad: "Hatalar ve ayıklama", ozet: "Hatayı aramak bir yöntem işidir; istisnalar da bir kaçış yolu.", oyna: "Hata dedektifi" },
    { id: "regex", ad: "Düzenli ifadeler", ozet: "Metnin içinde desen aramak ve eşleyicinin adımlarını izlemek.", oyna: "Desen tezgâhı" },
    { id: "moduller", ad: "Modüller", ozet: "Programı parçalara bölmek, parçaların birbirine ne söz verdiğini belirlemek.", oyna: "Üç dosyalık modül yükleyici" },
    { id: "asenkron", ad: "Asenkron programlama", ozet: "Beklerken durmamak: geri çağrı, promise, async/await.", oyna: "Zaman çizelgesi" },
    { id: "olay-dongusu", ad: "Olay döngüsü", ozet: "Hangi iş ne zaman sıraya girer, kim önce çalışır?", oyna: "Kuyruk benzetimi" },
    { id: "uretecler", ad: "Üreteçler", ozet: "Ortasında duraklayıp kaldığı yerden süren fonksiyonlar.", oyna: "Üreteç kumandası" },
    { id: "dil", ad: "Proje: Kendi dilin", ozet: "Çözümleyici ve yorumlayıcıyla küçük bir dil: Çekirdek.", oyna: "Canlı sözdizim ağacı" }
  ] },
  { ad: "Tarayıcı", ozet: "Sayfanın ağacı, olaylar, çizim, oyun ve ağ.", konular: [
    { id: "tarayici", ad: "Tarayıcı ve web", ozet: "Bir adres yazılınca olanlar, HTML ve betiklerin yüklenme sırası.", oyna: "URL anatomisi" },
    { id: "dom", ad: "DOM: belge ağacı", ozet: "Sayfayı bir ağaç olarak okumak ve değiştirmek.", oyna: "Canlı DOM ağacı" },
    { id: "olaylar", ad: "Olaylar", ozet: "Tıklama nereden geçer, kim durdurur, ne sıklıkta dinlenir?", oyna: "Olay yayılımı" },
    { id: "oyun", ad: "Proje: Platform oyunu", ozet: "Durum, zaman ve çarpışmayla küçük bir dünya.", oyna: "Oyna, sonra bölümü yeniden çiz" },
    { id: "canvas", ad: "Canvas ile çizim", ozet: "Yollar, eğriler, dönüşümler ve fraktal ağaçlar.", oyna: "Dönüşüm sırası" },
    { id: "http", ad: "HTTP ve formlar", ozet: "İstek ve yanıtın dili, form alanları, tarayıcıda saklama.", oyna: "İstek atölyesi" },
    { id: "piksel", ad: "Proje: Piksel editörü", ozet: "Tek yönlü durum akışıyla kurulan gerçek bir uygulama.", oyna: "Çiz, geri al, indir" }
  ] },
  { ad: "Sunucu", ozet: "JavaScript tarayıcının dışında.", konular: [
    { id: "node", ad: "Node.js", ozet: "Dosyalar, akışlar ve kendi HTTP sunucun.", oyna: "Uçbirim benzetimi" },
    { id: "paylasim", ad: "Proje: Beceri paylaşımı", ozet: "İki tarayıcı, bir sunucu ve anında haberleşme.", oyna: "Uzun yoklama sahnesi" }
  ] }
];
Isleyis.konular = [];
Isleyis.bolumler.forEach(function (b) { b.konular.forEach(function (k) { k.no = Isleyis.konular.length + 1; k.bolum = b.ad; Isleyis.konular.push(k); }); });
