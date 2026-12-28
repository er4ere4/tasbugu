# Kurulum

Temayı görmek için bir WordPress gerekiyor. Bilgisayarında denemenin en kolay yolu ücretsiz **Local** programı (localwp.com).

1. Local'i kur, "Create a new site" ile boş bir site aç, **WP Admin** ile panele gir.
2. **Eklentiler > Yeni ekle**: "WooCommerce" ara, kur ve etkinleştir. Kurulum sihirbazını atlayabilirsin.
3. **Görünüm > Temalar > Yeni ekle > Tema yükle**: `salep-demo.zip` dosyasını seç, kur ve etkinleştir.
4. **Görünüm > Demo kurulumu**: "Demoyu kur" düğmesine bas. 8 ürün, 6 tarif, sorular, örnek yorumlar, `HOSGELDIN` indirim kodu, sayfalar ve üyelik gelir. Eski sürümü kurduysan bu düğmeye yeniden bas; yeni içerik eklenir, var olanlar çoğalmaz.
5. Bazı metinler İngilizce kalırsa **Pano > Güncellemeler** sayfasından çevirileri güncelle.

Demo kurulumu site adını ve mağaza ayarlarını değiştirir. Dolu bir sitede çalıştırma.

## Neyi nereden değiştiririm?

| Ne | Nereden |
|---|---|
| Marka adı (menü, alt bölüm) | Ayarlar > Genel > Site başlığı |
| Kavanoz etiketindeki ad | Görsellerin içinde. `blender/etiket/` resimlerini değiştirip yeniden render almak gerekir. |
| Açılış, film, duyuru şeridi, iletişim yazıları ve renkler | Görünüm > Özelleştir > Taşbuğu |
| Sık sorulanlar | Panelde Sorular |
| İndirimli fiyat ve stok | Ürünü düzenle > Varyasyonlar |
| İndirim kodu | Pazarlama > Kuponlar |
| Ürün yorumlarını onaylama | Ürünler > Yorumlar |
| Sipariş aşaması (Hazırlanıyor, Kargoda...) | WooCommerce > Siparişler |
| Ürün, fiyat, gramaj | Ürünler |
| Ürün fotoğrafı | Ürünü düzenle > Ürün görseli. Fotoğraf eklemezsen hazır Blender görseli görünür. |
| Tarifler | Yazılar, "Tarifler" kategorisi. Malzeme ve adımlar "Tarif bilgileri" kutusunda. |
| İletişim formundan gelenler | Panelde Mesajlar |
| Üyeler | Kullanıcılar |
| Sepet, giriş, iletişim, hakkımızda görünümü | `assets/css/pages.css` |
| Animasyonlar | `assets/js/motion.js` |

## Kurmadan göstermek

`blueprint.json` dosyası siteyi WordPress Playground'da açar. Hosting gerekmez; WordPress açan kişinin tarayıcısında çalışır. Her açılışta temiz bir kopya gelir, yapılan değişiklikler kalıcı değildir.

## Görselleri yeniden üretmek

Görseller `blender/` klasöründeki Python dosyalarıyla Blender'da hazırlandı. Değiştirmek istersen:

```bash
pip install bpy numpy pillow
```

```bash
python blender/render.py cikti
```

```bash
python blender/isle.py cikti theme/salep-demo/assets/img
```

Ana sayfadaki kaydırmalı film ayrı bir dosyadır (`yatay` bilgisayar, `dikey` telefon içindir):

```bash
python blender/film.py cikti yatay
```

```bash
python blender/film.py cikti dikey
```

Ürün sayfalarındaki 360 derece kareleri:

```bash
python blender/dondur.py cikti
```

Filmden ve döndürme karelerinden sonra `isle.py` komutunu yeniden çalıştır.

İlk komut Blender'ı kurar, ikincisi render alır (ekran kartı olmadan yaklaşık bir saat, film için de bir o kadar), üçüncüsü parlama ve sıkıştırmayı yapar.

## Kullanılanlar

Blender (Cycles), Python, PHP, HTML, CSS, JavaScript, WordPress, WooCommerce, GSAP ve ScrollTrigger (GSAP standart lisansı), Lenis (MIT), Corben ve Figtree fontları (OFL).
