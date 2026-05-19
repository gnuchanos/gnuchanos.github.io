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

## Devam (Diğer)

- [ ] Büyük `games.json`: isteğe bağlı sayfalama / sanal liste (şu an liste üst sınırı + arama)
- [ ] GitHub Pages: `main` + **root** doğrula; `.nojekyll` gerekirse ekle
- [ ] TS `src/` ile web kökü arasında otomatik `gnuchanos.json` üretimi

## Notlar

- Yerel: depo kökünde `python -m http.server` veya `npm run build:start`.
- Oyun iframe'i üçüncü parti `X-Frame-Options` ile engellenebilir; **Tarayıcıda aç** yedek olarak kalmalı.
- Tema: yeni pencereler `--lavender`, `--glass-border`, `--purple-panel` ile uyumlu tutulmalı; tek renk paleti dışına çıkma.
- Merkezi dil sistemi: Modüler, genişletilebilir, tüm dillerde eşit destek amaçlı.
- Pencere yöneticisi: Özgür masaüstü ve i3wm esintili; kullanıcı verimliği odaklı.
