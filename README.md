# Windows 8.1 · tarayıcıda

Tarayıcıda çalışan bir Windows 8.1 klonu. Next.js + TypeScript, iki dilli (TR/EN).
Masaüstü ve tablette Windows 8.1, telefonda Windows Phone 8.1 düzeni açılır.

![Başlangıç ekranı](docs/screenshots/start.png)

| Charm çubuğu                                 | Masaüstü                                  |
| -------------------------------------------- | ----------------------------------------- |
| ![Charm çubuğu](docs/screenshots/charms.png) | ![Masaüstü](docs/screenshots/desktop.png) |

![Yan yana iki uygulama](docs/screenshots/split.png)

![Metro uygulama simgeleri](docs/screenshots/icons.png)

## Neler var

- **Gerçek masaüstü:** Windows 8 pencere çerçevesi (ortalanmış başlık, küçült / büyüt / kırmızı kapat), Aero Snap, kenarlardan boyutlandırma,
  görev çubuğu (Başlat düğmesi, sabitlenmiş ve çalışan programlar, önizleme, saat/takvim, ses, dil, İşlem Merkezi, Ağlar paneli, Masaüstünü göster),
  Win+X menüsü, masaüstü simgeleri (sürükle-bırak, seçim dikdörtgeni, yeniden adlandırma, Geri Dönüşüm Kutusu), sağ tık menüleri, Özellikler penceresi.
- **Sanal dosya sistemi** (`src/lib/fs.ts`): `C:\Users\User\Belgeler`, Resimler, Müzik… localStorage'da kalıcı; Aç / Farklı Kaydet iletişim kutuları, pano (kes/kopyala/yapıştır).
- **Pencere yöneticisi** (`src/lib/wm.ts`): odak, z-sırası, modal iletişim kutuları, "değişiklikleri kaydet?" kapatma koruması. Pencereler Başlangıç'a gidip gelince kaybolmaz.
- **Yan yana uygulamalar:** bir uygulamayı üst kenarından tutup sağa ya da sola bırak; aradaki siyah çubukla boyutlandır, kenara iterek kapat (`src/components/Split.tsx`).
- **Ayarlar charm'ı:** 8.1'deki altı hızlı ayar (ağ, ses, parlaklık, bildirimleri gizleme, güç, klavye), kutucuk ayarları, ayrı arka plan ve vurgu rengi.
- **Bilgisayar ayarları:** iki düzeyli 8.1 menüsü; köşeler, bildirimler ve gizlilik anahtarları gerçekten çalışır (kamera anahtarı kapalıyken Kamera uygulaması kamerayı açamaz).
- **Windows 8 görünümü:** açılırken dönerek büyüyen kutucuklar, Windows logosu, Segoe UI Symbol tarzında yeniden çizilmiş Metro glifleri, Selawik yazı tipi (Segoe UI yoksa), Windows 8.1 varsayılan Başlangıç düzeni,
  çalışan kutucuk sürükleme, grup adlandırma, masaüstü arka planını Başlangıç'ta gösterme, kategoriye göre Uygulamalar görünümü, dosya ve program arayan Ara charm'ı.
- Masaüstü programları: Dosya Gezgini (şerit, ağaç, altı görünüm, arama, sürükle-bırak, Geri Dönüşüm Kutusu), Paint, WordPad,
  Internet Explorer 11 (sekmeler, yerel .html dosyaları), Komut İstemi (`dir`, `cd`, `copy`, `tasklist`… sanal dosya sisteminde),
  Görev Yöneticisi, Denetim Masası (Kişiselleştirme ve Bölge ayarları gerçek tercihlere bağlı), Mayın Tarlası, Not Defteri,
  Hesap Makinesi, Çalıştır ve Windows Hakkında.
- Metro uygulamaları (hepsi anahtarsız, tarayıcıdan):
  **Hava Durumu** (Open-Meteo; saatlik ve 7 günlük tahmin, şehir arama, konumum), **Haberler** ve **Spor** (RSS akışları, aşağıya bak),
  **Finans** (Frankfurter / ECB kurları, 3 aylık grafik, çevirici), **Haritalar** (OpenStreetMap karoları, arama, konumum),
  **Seyahat** (Türkiye'den sekiz yer; Haritalar ve Hava Durumu'na bağlı), **Alarmlar** (sürüklenen kadran, yinelenen günler, erteleme; zamanlayıcı ve kronometre),
  **Kişiler** (kendi kişilerin ve doğum günleri), **Yiyecek ve İçecek** (kişi sayısına göre ölçeklenen tarifler, alışveriş listesi),
  **Sağlık ve Fitness** (vücut kitle indeksi, su takibi, 5 dakikalık antrenman), **Yardım ve İpuçları** (hareketli anlatımlar),
  **Ses Kaydedici**, **Video** (Blender'ın açık filmleri, Kamera kayıtları ve yerel dosyalar), **SkyDrive** (sanal dosya sistemi) ve Kamera.
- **Kişiselleştirme:** Windows, Dünya, Çiçekler ve Çizgiler ve renkler temaları; birden fazla resim seçince masaüstü slayt gösterisi, resim konumu ve değiştirme sıklığı.
- Canlı kutucuklar: Hava Durumu, Haberler, Spor ve Finans kutucukları uygulamalarla aynı önbellekten (`src/lib/live.ts`, localStorage) beslenir.

Derin bağlantı: `?boot=1&open=notepad` açılışı, kilit ve oturum açmayı atlayıp doğrudan bir uygulamayı açar.

> Hayran yapımıdır, Microsoft ile bağlantılı değildir. Windows adı ve logosu Microsoft'un ticari markasıdır; tüm simgeler sıfırdan SVG olarak çizildi, fotoğraflar Microsoft'a ait değildir (aşağıda "Fotoğraflar").
> Selawik yazı tipi Microsoft tarafından SIL Open Font License ile yayımlanmıştır (`src/app/fonts/Selawik-OFL.txt`).

## Bölümler ve karşılıkları

| Windows'ta             | Bu sitede                                                                                                                   |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Kilit ekranı           | Saat, tarih, bildirim sayıları; tıklayarak ya da yukarı sürükleyerek açılır. Resmi Fotoğraflar'dan ya da ayarlardan seçilir |
| Oturum açma            | Genel bir kullanıcı hesabı ve Misafir; dil (TUR/ENG) ve güç düğmesi                                                         |
| İlk açılış ("Merhaba") | Renk değiştiren kurulum ekranı ve köşeleri anlatan kısa tanıtım                                                             |
| Başlangıç ekranı       | Gruplar halinde canlı kutucuklar: uygulamalar, bilgi, projeler, masaüstü programları                                        |
| Projeler (Mağaza)      | Tüm projeler; her proje kendi mağaza sayfasında: genel bakış, ekran görüntüleri, özellikler, ayrıntılar, kilometre taşları  |
| Posta                  | Siteyi tanıtan iletiler; "Yeni" ziyaretçinin kendi e-posta uygulamasını açar                                                |
| Okuyucu (Haberler)     | Blog yazıları, eğitimler ve konuşmalar                                                                                      |
| Fotoğraflar            | Dünya, Çiçekler, Türkiye ve Kilit ekranı albümleri, proje ve yazı görselleri; slayt gösterisi, kilit ekranı yapma           |
| Müzik                  | Tarayıcıda anlık sentezlenen üç parça ve canlı spektrum                                                                     |
| Başarılar              | Sertifikalar ve ödüller + ziyaretçinin gezerken kazandığı başarılar                                                         |
| Takvim                 | Yazılar ve sertifikalar ay görünümünde ve zaman çizelgesinde                                                                |
| Masaüstü               | Görev çubuğu, sürüklenebilir pencereler: Dosya Gezgini (her proje bir klasör), Not Defteri, resim görüntüleyici             |
| Charm çubuğu           | Ara, Paylaş, Başlangıç, Cihazlar, Ayarlar (kişiselleştir, kutucuklar, altı hızlı ayar)                                      |
| Bilgisayar ayarları    | Kilit ekranı, ekran, köşeler, disk alanı, hesap, bildirimler, gizlilik, ağ, dil, erişim kolaylığı, kurtarma                 |

## Kontroller

|                             | Fare / klavye                                                                                    | Dokunmatik                  |
| --------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------- |
| Charm çubuğu                | Sağ üst ya da sağ alt köşe                                                                       | Sağ kenardan içeri kaydır   |
| Önceki uygulama             | Sol üst köşe                                                                                     | Sol kenardan içeri kaydır   |
| Başlangıç'a dön             | Sol alt köşe, Windows tuşu                                                                       | Charm çubuğundaki Başlangıç |
| Kutucuk menüsü              | Sağ tık (yeniden boyutlandır, kaldır, canlı kutucuk)                                             | Basılı tut                  |
| Kutucuğu taşı               | Tıkla ve sürükle                                                                                 | Kutucuğu aşağı/yukarı çek   |
| Uygulamayı kapat            | Üst kenara gel → X; ya da üst kenardan aşağı sürükle                                             | Üst kenardan aşağı sürükle  |
| İki uygulamayı yan yana koy | Üst kenardan tutup sağa ya da sola bırak; ya da sol üst köşedeki küçük resme sağ tık             | Üst kenardan yana sürükle   |
| Win+X menüsü                | Sol alt köşeye ya da görev çubuğundaki Başlat'a sağ tık                                          |                             |
| Masaüstü pencereleri        | Kenara sürükle: yarım ekran / tam ekran (Aero Snap); kenarlardan boyutlandır; masaüstüne sağ tık |                             |
| Uzaklaştır                  | Sağ alttaki "−" ya da Ctrl + tekerlek                                                            | Sağ alttaki "−"             |
| Ara                         | Başlangıç'ta yazmaya başla                                                                       | Charm'daki Ara              |
| Geri                        | Esc / Backspace / yuvarlak geri oku                                                              | Geri oku                    |

Telefonda: alttaki gezinme çubuğu (geri, Başlangıç, ara), sola kaydırınca uygulama listesi, üst çubuktan aşağı çekince işlem merkezi.

## İçeriği değiştirmek

- `src/content/portfolio.ts`: hesap adı, projeler, yazılar ve sertifikalar. Site bilerek kişisel bilgi (özgeçmiş, iletişim, sosyal bağlantılar) içermez.
- `src/content/mailbox.ts`: Posta uygulamasındaki tanıtım iletileri.
- `src/lib/model.ts`: Başlangıç ekranının varsayılan kutucuk düzeni, renkler ve ziyaretçi başarıları.

`sample: true` işaretli girdiler örnek içeriktir ve "Örnek içerik" rozetiyle görünür; kendi bilginle değiştirince bayrağı sil.
`#` olan bağlantılar açılmaz, "Bu bağlantı henüz eklenmedi" der.

## Kod düzeni

| Klasör           | İçinde ne var                                                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app`        | Next.js sayfası, genel stiller, yazı tipleri, site haritası ve paylaşım görseli                                                                   |
| `src/components` | Kabuk (kilit, Başlangıç, charm'lar, yan yana görünüm), `apps/` ve `metro/` altında Metro uygulamaları, `desktop/` altında masaüstü ve programları |
| `src/content`    | Projeler, yazılar, Posta iletileri; Seyahat, Yiyecek, Kişiler ve Video içerikleri; fotoğraf albümleri ve künyeleri                                |
| `src/lib`        | Tercihler ve işletim sistemi durumu, pencere yöneticisi, sanal dosya sistemi, canlı veriler, sesler, çeviriler                                    |
| `scripts`        | Haber akışını çeken ve tek dosyalık önizlemeyi üreten betikler                                                                                    |

## Fotoğraflar

`public/photos` içindeki fotoğraflar Wikimedia Commons'tan alındı; hepsi kamu malı ya da CC BY / CC BY-SA lisanslıdır. Her birinin
adı, sahibi, lisansı ve kaynak sayfası `src/content/photos.ts` dosyasındadır; sitede Yardım ve İpuçları → "Fotoğraf künyeleri" altında,
fotoğrafın açıldığı sayfada da görünür. Dosyalar küçültülüp WebP'ye çevrildi; masaüstündeki papatyanın zemini sola doğru uzatıldı,
portreler kare kırpıldı. CC BY-SA olanları değiştirip paylaşırsan aynı lisansla paylaşman gerekir.

`art-*` dosyaları (proje ve yazı kapakları) bu site için üretildi. Yeni fotoğraf eklemek için dosyayı iki boyda koy
(`public/photos/<id>.webp` en çok 1920 px, `public/photos/s/<id>.webp` 640 px) ve `src/content/photos.ts`'e künyesini yaz.

## Çalıştırma

```bash
npm install         # Node 26 ile denendi
npm run dev        # http://localhost:3200
npm run build      # statik export: out/
npm start          # Docker imajını kurar ve http://localhost:3200 adresinde çalıştırır
npm run lint       # ESLint + Prettier kontrolü (npm run format düzeltir)
npm run preview    # preview/index.html: kurulum gerektirmeyen tek dosyalık sürüm
```

Haberler: `npm run build` önce `scripts/fetch-news.mjs`'i çalıştırır; BBC Türkçe, NTV, Webrazzi, NTV Spor ve AA Spor RSS'lerini
`public/news.json`'a yazar (kaynaklar betiğin başında). Bir kaynak yanıt vermezse atlanır, build hiçbir zaman bu yüzden düşmez.
GitHub Pages iş akışı saatte bir yeniden build ettiği için akış en fazla bir saat gecikir; Docker imajı ise yalnızca yeniden build edilince tazelenir.
Not: GitHub, 60 gün commit görmeyen depolarda zamanlanmış iş akışlarını durdurur; Actions sekmesinden yeniden açılabilir.

Nasıl çalışır: uygulamanın sunucu tarafı yok (dosya sistemi, ayarlar, başarılar tarayıcının localStorage'ında),
bu yüzden `next build` her şeyi `out/` klasörüne düz HTML/JS/CSS olarak yazar (`output: "export"`).
`Dockerfile` iki aşamalıdır: Node imajında derler, sonra yalnızca `out/` klasörünü nginx'e kopyalar; çalışan imajda Node yoktur.
`nginx.conf` gzip açar ve adında hash olan `/_next/static/` dosyalarını bir yıl önbelleğe aldırır.

Bu klasör kökteki blogdan ve `ps5-showcase`'ten bağımsızdır. Vercel'de ayrı bir proje olarak yayınlamak için "Root Directory" olarak
`win8-metro` seçilir.
