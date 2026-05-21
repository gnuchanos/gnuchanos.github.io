# GNUCHANOS — Yapılacaklar

Son güncelleme: 2026-05-19

## Tamamlanan

- [x] Kök statik site: mor tema, barlar, kısayollar, `gnuchanos.json`, sürüklenebilir pencereler (`gnuchanos-wm.js`)
- [x] `shell-apps.js` modallar + launcher entegrasyonu; `ALT+G` Game Library
- [x] `npm run gnuchanos:state` → `gnuchanos.json` üretimi
- [x] Hoş geldin penceresi: yalnızca ilk yüklemede; metin `welcome-message.html` → `#welcome-content`
- [x] Statik demo pencereler kaldırıldı (doc / log)
- [x] Music Player: masaüstü oranı (~%35×%75), ortalı; içerik `shell-apps.js` ile paylaşımlı
- [x] Alarm: ~%35×%24 ortalı kart; Saat : Dk : Sn kadranı + `shell-apps` paylaşımlı HTML
- [x] Game Library: `games.json` → sol liste / sağ detay; PLAY → ayrı iframe penceresi (`games-library.js` + `__gnuchanosSpawnIframePlayWindow`)
- [x] Çalışma alanları: `ALT+1`…`9` + üst nokta tıklaması; pencereler `data-gchu-ws` ile gruplanır, aktif olmayan masaüstünde gizlenir (`__gnuchanosSyncWorkspace`)

## Devam (Merkezi Dil Sistemi — i18n.js)

- [ ] Tüm diller tam tercume: EN, TR, DE, FR, ES, IT, PT, RU, JA, KO, ZH, AR
- [ ] Çoğul desteği: `__gnuchanosTP(key, count)` → ör. "1 oyun" / "5 oyun"
- [ ] Tarih/saat formatı: `Intl.DateTimeFormat` ile yerel tarih gösterimi
- [ ] Sayı formatı: `Intl.NumberFormat` → para, yüzde, büyük sayılar
- [ ] RTL desteği: Arapça / İbrani pencereler sağdan sola hizalama
- [ ] Bağlam desteği: `__gnuchanosT(key, {context: 'plural'|'gender'})` fonksiyonu
- [ ] Yerel kütüphane: Dinamik çeviriler yüklenebilir modüler format

## Devam (Pencere Yöneticisi — gnuchanos-wm.js)

- [ ] Pencere yapıştırma: Ekran kenarı, diğer pencerelere veya ızgaraya yapışma
- [ ] Patlama kipi: 2×2, 3×3, 1×2 ızgarası; `ALT+S` hızlı döşeme
- [ ] Döşeme modları: Yan yana (50/50), dikey yığın, maksimal + kısmi
- [ ] Durum kalıcılığı: `localStorage` → pencere konumları, boyutlar, yapılandırma
- [ ] Gelişmiş tuşlar: `ALT+Tab` (pencere döngü), `ALT+Q` (kapatma), `ALT+M` (küçültme)
- [ ] Pencere grubu: Uygulama aileleri (ör. Müzik + Player); `__gnuchanosGroupWindow()`
- [ ] Görev çubuğu: Masaüstü simgeleri, pencere listesi, hızlı erişim butonu
- [ ] Pencere başlığı çubuk: Minimalist kontrol, tema seçici, sabitlen/serbest kal

## Öncelikli Hedefler

- [ ] Kitap kütüphanesini büyüt ve `Advanced Library` için altyapı oluştur
  - [ ] Programlama dilleri koleksiyonunu belirle ve kitap / rehberler için önceliklendirme yap
  - [ ] Her dil için kısa tanıtım, kullanım alanı ve temel sözdizimi örnekleri hazırla
  - [ ] `en.json` ve `tr.json` içinde dil başlıklarını, açıklamaları ve içerik anahtarlarını destekle
  - [ ] Kütüphane sayfasında arama, filtreleme ve kategori kartları tasarla
- [ ] Mevcut kitapları güçlendir ve içerikleri netleştir
  - [ ] `C 101 and more` kitabını tam bir başlangıç + ileri seviye rehberine dönüştür
  - [ ] `Algorithm 101 and Advanced` kitabını yeni başlayanlar için sadeleştir, ileri içeriği adım adım anlat
  - [ ] `books.json` yapısını yeni bölüm ve anahtar destekleriyle güncelle
  - [ ] Kitaplara pratiğe yönelik görevler, karşılaştırma örnekleri ve hızlı alıştırmalar ekle

## Uygulama ve Altyapı

- [ ] Kitap uygulamasını daha modüler ve dayanıklı hale getir
  - [x] `books-app.js` içinde kitap yüklemesini modülerleştir
  - [x] `books.json` / `languages/*.json` anahtar uyumsuzluklarını kontrol eden basit bir doğrulama kuralı ekle
  - [x] Bölüm ilerlemesini kaydeden ve geri dönen kullanıcı deneyimini iyileştir
- [ ] Merkezi dil sistemini tamamla
  - [ ] Tüm diller için tam çeviri desteği: EN, TR, DE, FR, ES, IT, PT, RU, JA, KO, ZH, AR
  - [ ] Çoğul, bağlam, tarih/sayı formatı ve RTL destekleri ekle
- [ ] Pencere yöneticisini geliştir
  - [ ] Pencere yapıştırma, döşeme modları ve durum kalıcılığı
  - [ ] Gelişmiş kısayollar: `ALT+Tab`, `ALT+Q`, `ALT+M`
  - [ ] Görev çubuğu ile pencere listesi ve hızlı erişim desteği
- [ ] Diğer altyapı işleri
  - [ ] `games.json` için isteğe bağlı sayfalama / sanal liste desteği
  - [ ] GitHub Pages `main` / root dağıtımını doğrula
  - [ ] `src/` → web kökü arasında otomatik `gnuchanos.json` üretimini kur

## Notlar

- Yerel: depo kökünde `python -m http.server` veya `npm run build:start`.
- Oyun iframe'i üçüncü parti `X-Frame-Options` ile engellenebilir; **Tarayıcıda aç** yedek olarak kalmalı.
- Tema: yeni pencereler `--lavender`, `--glass-border`, `--purple-panel` ile uyumlu tutulmalı; tek renk paleti dışına çıkma.
- Merkezi dil sistemi: Modüler, genişletilebilir, tüm dillerde eşit destek amaçlı.
- Pencere yöneticisi: Özgür masaüstü ve i3wm esintili; kullanıcı verimliği odaklı.
