<p align="left">
  <img src="public/assets/brand/logo-white.png" alt="Çağan Aydınoğlu Logo" width="56" />
</p>

# Türkiye Rüzgar Atlası

**Türkiye ve Kuzey Kıbrıs — İl ve İlçe Bazlı Rüzgar Enerjisi Santrali (RES) Potansiyel ve Fizibilite Atlası**

🌐 **Dil / Language:** **Türkçe** | [English](README.en.md)

🚀 **Canlı Demo:** [caganaydinoglu.github.io/turkiye-ruzgar-haritasi](https://caganaydinoglu.github.io/turkiye-ruzgar-haritasi/)

Türkiye'nin **81 ili ve 973 ilçesi** ile **Kuzey Kıbrıs'ın 6 ilçesi** (toplam 82 bölge, 979 ilçe) için rüzgar hızı, güç yoğunluğu, arazi eğimi, yüzey pürüzlülüğü, hava yoğunluğu ve geri dönüş süresi analizlerini interaktif bir kartografik harita üzerinde sunan mühendislik ve fizibilite uygulaması.

---

## Temel Özellikler

- **İki Türbin Ölçeği İçin Ayrı Simülasyon:**
  - **Büyük RES (4,5 MW · 120 m Göbek Yüksekliği):** Şebeke ölçekli türbinler için rüzgar güç yoğunluğu ($WPD_{120}$), kapasite faktörü, vinç platformu / 70 m+ kanat nakliye eğimi ve orman pürüzlülüğü analizi.
  - **Orta Ölçek RES (500 kW · 60 m Göbek Yüksekliği):** Sanayi bölgeleri (OSB) ve öz tüketim projeleri için daha düşük vinç erişim eşiği ve yüzey kayması duyarlılığı modeli.
- **4 Farklı Harita Katmanı (Görünüm Modu):**
  - **RES Uygunluk Puanı (0–100):** Rüzgar enerjisi taban puanı ile arazi eğimi ve yüzey pürüzlülüğü kesintilerinden oluşan net fizibilite skoru.
  - **Rüzgar Hızı ($V_{100}$ m/s):** 100 m yükseklikteki ortalama rüzgar hızı gradyanı.
  - **Geri Dönüş Süresi (Yıl):** Kapasite faktörü ve arazi/vinç kurulum çarpanlarına göre tahmini amortisman süresi.
  - **Doğal Arazi / Biyom:** Bozkır, Ege zeytinlik/maki, Akdeniz kızılçam, Karadeniz nemli ormanı, kıyı deltası ve yüksek alpin çayır dokuları.
- **Çok Seviyeli Kartografik Harita (5 LOD Katmanı):**
  - GPU hızlandırmalı SVG Mercator projeksiyonu, yakınlaştırmaya duyarlı ilçe sınırları, hakim rüzgar koridorları (Poyraz, Etesian, Belen/Amik, Akdeniz), dağ sırtları, akarsular, göller ve çakışmasız etiket yerleştirme.
- **Sıralamalar, Karşılaştırma, Simülatör ve Metodoloji:**
  - 82 bölge ve 979 ilçe arasında bölge/karar/puan filtrelemeli tam sıralama tablosu.
  - İki il veya ilçeyi rüzgar hızı, WPD, kapasite faktörü, geri dönüş süresi ve yıllık MWh üretimi açısından yan yana kıyaslama ekranı.
  - Seçili saha için özel türbin gücü, göbek yüksekliği, adet, CAPEX/OPEX, LCOE, IRR, başabaş nakit akışı grafiği ve CSV dışa aktarım destekli **Santral Simülatörü**.
  - Açık ve koyu (parşömen & gece kartografyası) tema desteği, **TR / EN** anlık dil değişimi.

---

## Fiziksel Model ve Metodoloji

Modelleme, REPA referans rüzgar koridorları ve Türkiye topografyası esas alınarak aşağıdaki fiziksel bağıntılarla çalışır:

1. **Hellman Dikey Rüzgar Kayması:**
   $$v(h) = v_{100} \cdot \left(\frac{h}{100}\right)^{\alpha}$$
   Biyom bazlı pürüzlülük uzunluğu ($z_0 = 0{,}03\text{–}0{,}65\text{ m}$) ve kayma üssü ($\alpha = 0{,}13\text{–}0{,}25$) ile 100 m hızları 120 m ve 60 m göbek yüksekliklerine taşınır.
2. **Rakıma Bağlı Hava Yoğunluğu Düzeltmesi:**
   $$\rho = 1{,}225 \cdot e^{-0{,}0001185 \cdot \text{rakım}}$$
   Yüksek rakımlı Anadolu yaylalarındaki barometrik yoğunluk düşüşü aerodinamik güç hesabına doğrudan yansıtılır.
3. **Rayleigh ($k=2$) Rüzgar Güç Yoğunluğu (WPD):**
   $$WPD = 0{,}5 \cdot \rho \cdot v^3 \cdot 1{,}909859$$
4. **Şeffaf Fizibilite Puanlaması:**
   - **Karar Eşikleri:** `82–100` Çok Uygun · `66–81` Mantıklı Yatırım · `50–65` Koşullu Uygun · `34–49` Sınırlı · `0–33` Düşük Verim.
   - **Kesintiler:** Arazi eğimi (4,5° üzeri büyük vinç/yol kesintisi) ve yüzey pürüzlülüğü/orman örtüsü ($z_0$, $\alpha$).

> **Uyarı:** Bu uygulama planlama ve karşılaştırmalı ön fizibilite amaçlıdır. Yatırım öncesi 12 aylık direk/lidar ölçümü ve TEİAŞ trafo bağlantı kapasitesi ayrıca doğrulanmalıdır.

---

## Teknoloji Yığını

- **Arayüz:** React 19, TypeScript, Tailwind CSS v4
- **Harita ve Projeksiyon:** `d3-geo`, `topojson-client`, özel SVG Mercator LOD motoru
- **İkonlar ve Hareket:** `lucide-react`, `motion`
- **Derleme:** Vite

---

## Kurulum ve Çalıştırma

```bash
# Bağımlılıkları yükleyin
npm install

# Geliştirme sunucusunu başlatın (http://localhost:3000)
npm run dev

# Tür kontrolü yapın
npm run lint

# Otomatik veri ve fizik testlerini çalıştırın
npm test

# Üretim paketini oluşturun
npm run build
```

---

## Veri Kaynakları ve Üçüncü Taraf Lisansları

- **İl ve ilçe idari sınırları:** [geoBoundaries](https://www.geoboundaries.org) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) ve © OpenStreetMap katkıcıları ([ODbL 1.0](https://opendatacommons.org/licenses/odbl/1.0/)).
- **Fiziksel hidrografi (akarsu ve göller):** [Natural Earth](https://www.naturalearthdata.com) (Kamu Malı / Public Domain).
- Üçüncü taraf veri setlerinin ve kişisel marka/logo varlıklarının lisans kapsamı için [`NOTICE`](NOTICE) dosyasına bakınız.

---

## Hukuki Uyarı, Resmi Kurum Bağımsızlığı ve Gizlilik

- **Yatırım ve Mühendislik Uyarısı:** Tüm sonuçlar ön fizibilite ve eğitim amaçlı parametrik model çıktılarıdır; yatırım tavsiyesi, EPDK/TEİAŞ resmi verisi veya bankable mühendislik raporu yerine geçmez. Ayrıntılı şartlar için [`DISCLAIMER.md`](DISCLAIMER.md) dosyasına bakınız.
- **Resmi Kurum Bağımsızlığı:** Bu proje **ETKB (REPA), MGM, EPDK, TEİAŞ, TÜREB, Global Wind Atlas** veya **KKTC Meteoroloji Dairesi** ile resmi bir bağa ya da ortaklığa sahip değildir.
- **Gizlilik (KVKK / GDPR):** Uygulama tamamen tarayıcıda çalışır; kişisel veri toplamaz, çerez veya izleme analitiği kullanmaz.

---

## Yazar ve Lisans

- **Geliştirici:** **Çağan Aydınoğlu** — [github.com/caganaydinoglu](https://github.com/caganaydinoglu)
- **Lisans:** Kaynak kod [MIT Lisansı](LICENSE) altında lisanslanmıştır. Üçüncü taraf harita verileri ve marka varlıkları için [`NOTICE`](NOTICE) dosyası geçerlidir.
