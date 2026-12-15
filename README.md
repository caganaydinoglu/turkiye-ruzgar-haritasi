<p align="left">
  <img src="public/assets/brand/logo-white.png" alt="Çağan Aydınoğlu Logo" width="56" />
</p>

# Türkiye Rüzgar Atlası

**Türkiye ve Kuzey Kıbrıs — İl ve İlçe Bazlı Rüzgar Enerjisi Santrali (RES) Potansiyel ve Fizibilite Atlası**

  **Dil / Language:** [Türkçe](#türkiye-rüzgar-atlası) | [English](#turkiye-wind-atlas)

  **Canlı Demo:** [caganaydinoglu.github.io/turkiye-ruzgar-haritasi](https://caganaydinoglu.github.io/turkiye-ruzgar-haritasi/)

Türkiye'nin **81 ili ve 973 ilçesi** ile **Kuzey Kıbrıs'ın 6 ilçesi** (toplam 82 bölge, 979 ilçe) için rüzgar hızı, güç yoğunluğu, arazi eğimi, yüzey pürüzlülüğü, hava yoğunluğu ve geri dönüş süresi analizlerini interaktif bir kartografik harita üzerinde sunan mühendislik ve fizibilite uygulaması.

<p align="center">
  <img src="docs/screenshots/map.png" alt="Rüzgar hızı modunda Türkiye haritası" width="100%" />
</p>

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/simulator.png" alt="Türbin ve santral simülatörü" /></td>
    <td width="33%"><img src="docs/screenshots/rankings.png" alt="İl ve ilçe sıralaması" /></td>
    <td width="33%"><img src="docs/screenshots/compare.png" alt="Dört bölgenin karşılaştırması" /></td>
  </tr>
</table>

*Ekran görüntüleri: harita, simülatör, sıralama ve karşılaştırma.*

---

## Temel Özellikler

- **İki Türbin Ölçeği İçin Ayrı Simülasyon:**
  - **Büyük RES (4,5 MW · 120 m Göbek Yüksekliği):** Şebeke ölçekli türbinler için rüzgar güç yoğunluğu ($WPD_{120}$), kapasite faktörü, vinç platformu / 70 m+ kanat nakliye eğimi ve orman pürüzlülüğü analizi.
  - **Orta Ölçek RES (500 kW · 60 m Göbek Yüksekliği):** Sanayi bölgeleri (OSB) ve öz tüketim projeleri için daha düşük vinç erişim eşiği ve yüzey kayması duyarlılığı modeli.
- **4 Farklı Harita Katmanı (Görünüm Modu):**
  - **RES Uygunluk Puanı (0–100):** Rüzgar enerjisi taban puanı ile arazi eğimi ve yüzey pürüzlülüğü kesintilerinden oluşan net fizibilite skoru.
  - **Rüzgar Hızı ($V_{100}$ m/s):** 100 m yükseklikteki ortalama rüzgar hızı gradyanı.
  - **Geri Dönüş Süresi (Yıl):** Simülatörün varsayılan yatırım, işletme ve satış fiyatı kabulleriyle hesaplanan tahmini basit geri dönüş süresi.
  - **Doğal Arazi / Biyom:** Bozkır, Ege zeytinlik/maki, Akdeniz kızılçam, Karadeniz nemli ormanı, kıyı deltası ve yüksek alpin çayır dokuları.
- **Çok Seviyeli Kartografik Harita (5 LOD Katmanı):**
  - GPU hızlandırmalı SVG Mercator projeksiyonu, yakınlaştırmaya duyarlı ilçe sınırları, hakim rüzgar koridorları (Poyraz, Etesian, Belen/Amik, Akdeniz), dağ sırtları, akarsular, göller ve çakışmasız etiket yerleştirme.
- **Paylaşılabilir Bağlantılar:** Görünüm, seçili il/ilçe, harita modu, dil, tema ve karşılaştırma listesi adres çubuğuna yazılır; üst çubuktaki bağlantı düğmesiyle kopyalanıp paylaşılabilir.
- **Sıralamalar, Karşılaştırma, Simülatör ve Metodoloji:**
  - 82 bölge ve 979 ilçe arasında bölge/karar/puan filtrelemeli tam sıralama tablosu.
  - En fazla dört il veya ilçeyi rüzgar hızı, WPD, kapasite faktörü, geri dönüş süresi ve yıllık MWh üretimi açısından yan yana kıyaslama ekranı.
  - Seçili saha için özel türbin gücü, göbek yüksekliği, adet, CAPEX/OPEX, LCOE, IRR, başabaş nakit akışı grafiği ve CSV dışa aktarım destekli **Santral Simülatörü**.
  - Açık ve koyu (parşömen & gece kartografyası) tema desteği, **TR / EN** anlık dil değişimi.

---

## Fiziksel Model ve Metodoloji

Modelleme, elle girilmiş yaklaşık referans noktaları arasında enterpolasyon yapar ve aşağıdaki fiziksel bağıntıları kullanır. Değerler ölçüm ya da kalibre edilmiş veri değildir:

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
- **Yazı tipleri:** DM Sans ve Outfit (SIL OFL 1.1), `@fontsource-variable` ile uygulamaya gömülüdür; Google Fonts'a istek yapılmaz.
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

---

# Turkiye Wind Atlas

**Turkiye & Northern Cyprus — Province & District Wind Turbine (RES) Feasibility and Potential Atlas**

🚀 **Live Demo:** [caganaydinoglu.github.io/turkiye-ruzgar-haritasi](https://caganaydinoglu.github.io/turkiye-ruzgar-haritasi/)

An interactive cartographic wind-resource engineering and feasibility platform covering **all 81 provinces and 973 districts of Turkiye** alongside **6 districts of Northern Cyprus** (82 regions, 979 districts total). Compare hub-height wind speed, Rayleigh wind power density, terrain slope, surface roughness, air density, and estimated payback on a parchment-inspired multi-LOD map.

<p align="center">
  <img src="docs/screenshots/map.png" alt="Turkiye wind speed map" width="100%" />
</p>

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/simulator.png" alt="Turbine and wind farm simulator" /></td>
    <td width="33%"><img src="docs/screenshots/rankings.png" alt="Province and district rankings" /></td>
    <td width="33%"><img src="docs/screenshots/compare.png" alt="Four-region comparison" /></td>
  </tr>
</table>

*Screenshots: map, simulator, rankings and comparison (Turkish interface).*

---

## Key Features

- **Dual Turbine Scale Simulation:**
  - **Utility Wind (4.5 MW · 120 m Hub Height):** Evaluates grid-scale capacity factor, hub-height power density ($WPD_{120}$), crawler crane pad slope, 70 m+ blade transport logistics, and forest shear penalties.
  - **Mid-Scale / Industrial (500 kW · 60 m Hub Height):** Models industrial park and self-consumption installations with lower crane access thresholds and stronger sensitivity to surface roughness.
- **4 Interactive Cartographic Map Modes:**
  - **Feasibility Score (0–100):** Wind power density base minus transparent crane-slope and surface-roughness deductions.
  - **Mean Wind Speed ($V_{100}$ m/s):** 100 m AGL spatial wind-speed gradient.
  - **Simple Payback (Years):** Estimated simple payback using the simulator's default CAPEX, OPEX and tariff assumptions.
  - **Natural Land Cover / Biome:** Anatolian steppe, Aegean olive & maquis belt, Mediterranean pine, Black Sea temperate forest, coastal deltas, and alpine highlands.
- **Multi-LOD Vector Cartography (5 Detail Tiers):**
  - GPU-accelerated SVG Mercator projection with viewport-culled district borders, prevailing wind jet corridors (Etesian / Poyraz, Belen / Amik Pass, Aegean headlands), mountain ridges, rivers, lakes, and collision-free labels.
- **Shareable Links:** The view, selected province or district, map mode, language, theme and comparison list are stored in the address bar and can be copied with the link button in the top bar.
- **Rankings, Comparison, Simulator & Methodology:**
  - Full filterable ranking table across all 82 regions and 979 districts.
  - Direct comparison view for up to four provinces or districts across wind speed, power density, capacity factor, payback, and annual MWh output.
  - Interactive **Wind Farm & LCOE Simulator** allowing custom turbine capacity, hub height, array size, CAPEX/OPEX, IRR/NPV cashflow break-even curve, and CSV export.
  - Light (cartographic parchment) and dark modes with instant **TR / EN** language switching.

---

## Physics Model & Methodology

Site metrics are interpolated from approximate, hand-entered reference points and combined with the relations below. They are not measured or calibrated data:

1. **Hellman Wind Shear Power Law:**
   $$v(h) = v_{100} \cdot \left(\frac{h}{100}\right)^{\alpha}$$
   Extrapolates 100 m wind speed to 120 m and 60 m hub heights using biome-specific roughness length ($z_0 = 0.03\text{–}0.65\text{ m}$) and shear exponent ($\alpha = 0.13\text{–}0.25$).
2. **Barometric Altitude Air Density Correction:**
   $$\rho = 1.225 \cdot e^{-0.0001185 \cdot \text{elevation}}$$
   Accounts for reduced air mass flow on high Anatolian plateaus (1,200–1,900 m).
3. **Rayleigh ($k=2$) Wind Power Density:**
   $$WPD = 0.5 \cdot \rho \cdot v^3 \cdot 1.909859$$
4. **Transparent Feasibility Scoring:**
   - **Verdict Tiers:** `82–100` Highly Suitable · `66–81` Feasible · `50–65` Conditional · `34–49` Marginal · `0–33` Low Viability.
   - **Deductions:** Terrain slope penalty (crane pads & long-blade haulage above 4.5°) and aerodynamic roughness/forest penalty ($z_0$, $\alpha$).

> **Disclaimer:** Designed for comparative screening and early-stage site exploration. Always confirm bankable yield with a 12-month met-mast/lidar campaign and local grid substation capacity prior to investment.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4
- **Mapping & Projections:** `d3-geo`, `topojson-client`, custom SVG Mercator multi-LOD engine
- **Fonts:** DM Sans and Outfit (SIL OFL 1.1), self-hosted via `@fontsource-variable`; no requests to Google Fonts.
- **UI & Motion:** `lucide-react`, `motion`
- **Build Tooling:** Vite

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Run TypeScript type check
npm run lint

# Run automated data integrity, physics & accuracy tests
npm test

# Build production bundle
npm run build
```

---

## Attribution & Third-Party Licenses

- **Administrative boundaries:** [geoBoundaries](https://www.geoboundaries.org) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) and © OpenStreetMap contributors ([ODbL 1.0](https://opendatacommons.org/licenses/odbl/1.0/)).
- **Physical hydrography (rivers & lakes):** [Natural Earth](https://www.naturalearthdata.com) (Public Domain).
- See [`NOTICE`](NOTICE) for full third-party dataset license boundaries and personal brand asset terms.

---

## Legal Disclaimer, Non-Affiliation & Privacy

- **Not Investment or Bankable Engineering Advice:** All outputs are exploratory parametric approximations and do not constitute financial advice or bankable engineering studies. See [`DISCLAIMER.md`](DISCLAIMER.md) for full terms and permitting caveats (EPDK, TEİAŞ, EIA/ÇED, SHGM aviation, Law No. 3573).
- **No Official Affiliation:** This project is an independent open-source tool with no official affiliation with **ETKB (REPA), MGM, EPDK, TEİAŞ, TÜREB, DTU / Global Wind Atlas**, or the **TRNC Meteorology Department**.
- **Privacy (GDPR / KVKK):** Runs 100% client-side with zero personal data collection, zero cookies, and zero tracking analytics.

---

## Author & License

- **Author:** **Çağan Aydınoğlu** — [github.com/caganaydinoglu](https://github.com/caganaydinoglu)
- **License:** Source code is released under the [MIT License](LICENSE). Third-party cartographic datasets and brand assets remain subject to [`NOTICE`](NOTICE).
