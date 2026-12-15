import type { Lang, TranslationDict } from '../i18n/translations';

interface MethodologyViewProps {
  t: TranslationDict;
  lang: Lang;
}

export function MethodologyView({ t, lang }: MethodologyViewProps) {
  const sections =
    lang === 'tr'
      ? [
          {
            title: '01. Kübik Rüzgar Gücü Yasası ve Hava Yoğunluğu',
            body: 'Rüzgar türbinlerinin ürettiği güç, rüzgar hızının küpüyle (v³) ve hava yoğunluğuyla (ρ) doğru orantılıdır: WPD = 0,5 × ρ × v³ × 1,91 (Rayleigh k=2 dağılımı). Yüksek rakımlı Doğu Anadolu yaylalarında (1.500–1.900 m) düşen barometrik basınç hava yoğunluğunu ~%16 azaltırken, Marmara ve Ege kıyıları yoğun deniz havasıyla maksimum tork sağlar.',
          },
          {
            title: '02. Yüzey Pürüzlülüğü (z₀) ve Dikey Kayma Profili (α)',
            body: '100 m referans rüzgar hızı, Hellman üssel yasası (v_hub = v₁₀₀ × (h/100)^α) ile seçilen türbin göbek yüksekliğine (120 m veya 60 m) taşınır. Açık kıyı ve bozkır ovalarında pürüzlülük düşük (z₀=0,03–0,05 m, α=0,13–0,15), yoğun Karadeniz ormanlarında ise yüksektir (z₀=0,65 m, α=0,25).',
          },
          {
            title: '03. Vinç Platformu Eğimi ve Kanat Nakliye Kısıtları',
            body: 'Modern 4,5 MW türbinlerin 70 metreyi aşan kanatları ve ağır paletli vinçleri 9,5° üzerindeki dik dağ yamaçlarında yüksek hafriyat ve servis yolu maliyeti yaratır. Buna karşın 3,5°–8° arasındaki açık sırt hatları türbülanssız hızlanma (speed-up) sağlayarak en verimli RES sahalarını oluşturur.',
          },
          {
            title: '04. Ölçek Karşılaştırması: Büyük RES vs. Orta Ölçek RES',
            body: '120 m göbek yüksekliğindeki 4,5 MW şebeke ölçekli türbinler orman/arazi pürüzlülüğünün üstüne çıkabildiği için daha yüksek kapasite faktörü sunar. 60 m göbekli 500 kW sanayi/öz tüketim türbinleri ise daha düşük vinç erişim eşiğiyle OSB ve tarım tesisleri için esneklik sağlar.',
          },
        ]
      : [
          {
            title: '01. Cubic Wind Power Law & Air Density Correction',
            body: 'Available wind power scales with the cube of wind speed (v³) and air density (ρ): WPD = 0.5 × ρ × v³ × 1.91 (Rayleigh k=2 factor). On high Eastern Anatolian plateaus (1,500–1,900 m), barometric density drops ~16%, whereas Marmara and Aegean coasts benefit from dense sea-level air.',
          },
          {
            title: '02. Surface Roughness (z₀) & Vertical Shear Exponent (α)',
            body: 'Reference 100 m wind speeds are extrapolated to hub height (120 m or 60 m) via the Hellman power law: v_hub = v₁₀₀ × (h/100)^α. Open coastal plains and steppes exhibit low roughness (z₀=0.03–0.05 m, α=0.13–0.15), while dense Black Sea forests impose steep shear and turbulence (z₀=0.65 m, α=0.25).',
          },
          {
            title: '03. Crane Pad Slope & Long-Blade Logistics',
            body: 'Utility-scale 4.5 MW turbines carry 70 m+ blades and require heavy crawler cranes. Slopes above 9.5° trigger steep civil grading and haul-road penalties, whereas smooth exposed ridges (3.5°–8°) deliver clean topographic speed-up without prohibitive earthworks.',
          },
          {
            title: '04. Scale Comparison: 4.5 MW Utility vs. 500 kW Mid-Scale',
            body: 'A 120 m hub height clears boundary-layer surface drag to capture steadier upper-air jets. Conversely, 60 m 500 kW commercial turbines face lower crane-access thresholds and suit industrial parks and agricultural self-consumption.',
          },
        ];

  const verdictScale =
    lang === 'tr'
      ? [
          { range: '82 – 100', label: 'Çok Uygun', color: '#1B6B45', desc: 'Yüksek rüzgar hızı (genellikle ≥7,6 m/s @ 100 m), açık sırt veya kıyı koridoru ve düşük pürüzlülük. Birincil öncelikli RES yatırım bölgeleri.' },
          { range: '66 – 81', label: 'Mantıklı Yatırım', color: '#4B8B63', desc: 'Güçlü rüzgar güç yoğunluğu ve cazip geri dönüş (yaklaşık 7–9 yıl). Küçük eğim veya arazi kısıtları mikro-yerleşimle yönetilebilir.' },
          { range: '50 – 65', label: 'Koşullu Uygun', color: '#9B998E', desc: 'Orta rüzgar rejimi veya dik yamaç/orman pürüzlülüğü etkisi. Yalnızca yerel sırt tepelerinde direk ölçümü sonrası değerlendirilebilir.' },
          { range: '34 – 49', label: 'Sınırlı (Mikro/Özel)', color: '#C2594B', desc: 'Düşük yıllık ortalama rüzgar (<5,8 m/s) veya yüksek vinç/orman maliyeti nedeniyle büyük ölçekli RES yerine öz tüketim/hibrit önerilir.' },
          { range: '0 – 33', label: 'Düşük Verim', color: '#982727', desc: 'Korunaklı vadi içi düşük rüzgar (<5,2 m/s), yoğun orman pürüzlülüğü ve dik dağlık erişim nedeniyle ticari RES ekonomik değildir.' },
        ]
      : [
          { range: '82 – 100', label: 'Highly Suitable', color: '#1B6B45', desc: 'Strong wind resource (typically ≥7.6 m/s @ 100 m), open coastal or ridge corridor, and low roughness. Tier-1 wind farm zones.' },
          { range: '66 – 81', label: 'Feasible', color: '#4B8B63', desc: 'Solid power density and attractive payback (about 7–9 yrs). Minor terrain or land-cover hurdles are manageable via micro-siting.' },
          { range: '50 – 65', label: 'Conditional', color: '#9B998E', desc: 'Moderate wind speed or notable slope/forest roughness penalties. Viable only on vetted local ridgelines after lidar verification.' },
          { range: '34 – 49', label: 'Marginal (Mid-Scale)', color: '#C2594B', desc: 'Modest mean wind (<5.8 m/s) or high crane/forestry costs make utility farms weak; consider localized commercial or hybrid setups.' },
          { range: '0 – 33', label: 'Low Viability', color: '#982727', desc: 'Sheltered valley winds (<5.2 m/s), heavy forest turbulence, and steep mountain slopes render commercial wind uneconomical.' },
        ];

  const roughnessDeductions =
    lang === 'tr'
      ? [
          { name: 'Kıyı Alüvyal Deltası (z₀ = 0,03 m · α = 0,13)', applied: '−0,8 puan' },
          { name: 'Güneydoğu / Mesarya Ovası (z₀ = 0,04 m · α = 0,14)', applied: '−1,1 puan' },
          { name: 'Bozkır ve Yarı Kurak Plato (z₀ = 0,05 m · α = 0,15)', applied: '−1,5 puan' },
          { name: 'Yüksek Dağlık ve Alpin Çayır (z₀ = 0,12 m · α = 0,17)', applied: '−4,5 puan' },
          { name: 'Ege Zeytinlik ve Maki Kuşağı (z₀ = 0,22 m · α = 0,19)', applied: '−5,6 puan' },
          { name: 'Akdeniz Maki ve Kızılçam (z₀ = 0,30 m · α = 0,21)', applied: '−7,1 puan' },
          { name: 'Karadeniz Nemli Ormanı (z₀ = 0,65 m · α = 0,25)', applied: '−12,4 puan' },
        ]
      : [
          { name: 'Coastal Alluvial Delta (z₀ = 0.03 m · α = 0.13)', applied: '−0.8 pts' },
          { name: 'Southeastern / Mesaoria Plain (z₀ = 0.04 m · α = 0.14)', applied: '−1.1 pts' },
          { name: 'Anatolian Steppe & Plateau (z₀ = 0.05 m · α = 0.15)', applied: '−1.5 pts' },
          { name: 'Alpine Highland & Meadow (z₀ = 0.12 m · α = 0.17)', applied: '−4.5 pts' },
          { name: 'Aegean Olive & Maquis Belt (z₀ = 0.22 m · α = 0.19)', applied: '−5.6 pts' },
          { name: 'Mediterranean Maquis & Pine (z₀ = 0.30 m · α = 0.21)', applied: '−7.1 pts' },
          { name: 'Black Sea Temperate Forest (z₀ = 0.65 m · α = 0.25)', applied: '−12.4 pts' },
        ];

  return (
    <div className="flex-1 overflow-y-auto bg-[#F5F1E8] dark:bg-[#111615] px-4 lg:px-8 py-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="border-b border-[#D8D0C1] dark:border-[#2E3834] pb-6">
          <h1 className="font-display text-2xl lg:text-3xl font-semibold text-[#1C2321] dark:text-[#ECE9E0] text-balance">
            {t.methodologyTitle}
          </h1>
          <p className="mt-2.5 text-sm lg:text-base text-[#4C5652] dark:text-[#A9B2AD] leading-relaxed max-w-3xl">
            {t.methodologySubtitle}
          </p>
        </header>

        {/* Exact Scoring Formula */}
        <section className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
            {lang === 'tr' ? 'Puanlama Formülü ve Fiziksel Model' : 'Scoring Formula & Physics Model'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-[#F5F1E8]/80 dark:bg-[#111615]/80 border border-[#D8D0C1] dark:border-[#2E3834] rounded p-4 space-y-2">
              <div className="font-semibold text-[#1C2321] dark:text-[#ECE9E0]">{t.scaleUtility}</div>
              <div className="font-mono-tabular text-[#1B6B45] dark:text-[#4CD38A] font-medium">
                {lang === 'tr'
                  ? 'Puan = WPD₁₂₀ Tabanı − Eğim/Vinç Kesintisi − Pürüzlülük Kesintisi'
                  : 'Score = WPD₁₂₀ Base − Slope/Crane Deduction − Roughness Deduction'}
              </div>
              <p className="text-[#4C5652] dark:text-[#A9B2AD] leading-relaxed">
                {lang === 'tr'
                  ? '120 m göbek yüksekliğindeki rüzgar güç yoğunluğu (WPD = 0,5·ρ·v³·1,91) esas alınır. 4,5° altında vinç eğim kesintisi 0’dır; 9,5° üzerinde dik yamaç kesintisi artar.'
                  : 'Based on hub-height Wind Power Density at 120 m (WPD = 0.5·ρ·v³·1.91). Terrain below 4.5° incurs 0 crane-access penalty, escalating sharply above 9.5°.'}
              </p>
            </div>
            <div className="bg-[#F5F1E8]/80 dark:bg-[#111615]/80 border border-[#D8D0C1] dark:border-[#2E3834] rounded p-4 space-y-2">
              <div className="font-semibold text-[#1C2321] dark:text-[#ECE9E0]">{t.scaleCommercial}</div>
              <div className="font-mono-tabular text-[#1B6B45] dark:text-[#4CD38A] font-medium">
                {lang === 'tr'
                  ? 'Puan = WPD₆₀ Tabanı − Hafif Vinç Kesintisi − Pürüzlülük Kesintisi'
                  : 'Score = WPD₆₀ Base − Light Crane Deduction − Roughness Deduction'}
              </div>
              <p className="text-[#4C5652] dark:text-[#A9B2AD] leading-relaxed">
                {lang === 'tr'
                  ? '60 m göbek yüksekliği yüzey pürüzlülüğüne daha duyarlıdır; ancak 500 kW türbin kanatları kısa olduğundan 6°’ye kadar yol/vinç kesintisi uygulanmaz.'
                  : 'A 60 m hub height is more sensitive to surface shear, yet shorter 500 kW blades eliminate road/crane penalties up to 6° slope.'}
              </p>
            </div>
          </div>
        </section>

        {/* 5-Tier Verdict Threshold Table */}
        <section className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded overflow-hidden">
          <div className="px-5 py-4 border-b border-[#D8D0C1] dark:border-[#2E3834]">
            <h2 className="font-display text-lg font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
              {lang === 'tr' ? 'Karar Sınıfları ve Puan Aralıkları' : 'Verdict Categories & Score Thresholds'}
            </h2>
          </div>
          <div className="divide-y divide-[#EBE5D8] dark:divide-[#26302C]">
            {verdictScale.map((row) => (
              <div key={row.range} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 text-xs">
                <div className="w-24 shrink-0 font-mono-tabular font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                  {row.range}
                </div>
                <div className="w-44 shrink-0 flex items-center gap-2 font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                  <span
                    className="w-3 h-3 rounded-xs shrink-0"
                    style={{ backgroundColor: row.color }}
                    aria-hidden="true"
                  />
                  <span>{row.label}</span>
                </div>
                <p className="text-[#4C5652] dark:text-[#A9B2AD] leading-relaxed">{row.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4 Core Scientific Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sections.map((sec) => (
            <section
              key={sec.title}
              className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-5 space-y-2.5"
            >
              <h2 className="font-display text-lg font-semibold text-[#1C2321] dark:text-[#ECE9E0]">{sec.title}</h2>
              <p className="text-sm text-[#4C5652] dark:text-[#A9B2AD] leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>

        {/* Roughness Deduction Reference */}
        <section className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded overflow-hidden">
          <div className="px-5 py-4 border-b border-[#D8D0C1] dark:border-[#2E3834]">
            <h2 className="font-display text-lg font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
              {lang === 'tr'
                ? 'Büyük RES (4,5 MW) Yüzey Pürüzlülüğü Kesinti Tablosu'
                : 'Utility Wind (4.5 MW) Surface Roughness Deduction Table'}
            </h2>
          </div>
          <div className="divide-y divide-[#EBE5D8] dark:divide-[#26302C] text-xs">
            {roughnessDeductions.map((b) => (
              <div key={b.name} className="px-5 py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#1C2321] dark:text-[#ECE9E0] font-medium">{b.name}</span>
                <span className="font-mono-tabular font-semibold text-[#982727] dark:text-red-400">{b.applied}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Legal Disclaimer, Permitting & Privacy Notice */}
        <section className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
            {lang === 'tr'
              ? 'Hukuki Uyarı, İzinler ve Sorumluluk Reddi'
              : 'Legal Notice, Permitting & Disclaimer'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#4C5652] dark:text-[#A9B2AD] leading-relaxed">
            <div className="space-y-1.5">
              <div className="font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                {lang === 'tr' ? 'Yatırım Tavsiyesi ve Bankable Rapor Değildir' : 'Not Investment or Bankable Engineering Advice'}
              </div>
              <p>
                {lang === 'tr'
                  ? 'Paylaşılan rüzgar hızı, kapasite faktörü, MWh üretimi, uygunluk puanı ve amortisman süreleri yalnızca bilgilendirme ve ön tarama amaçlı parametrik model çıktılarıdır. Yatırım tavsiyesi veya gelir taahhüdü niteliği taşımaz; nihai yatırım öncesi IEC 61400 uyumlu en az 12 aylık direk/lidar ölçümü şarttır. Rüzgar hızları il ortalaması değil, rüzgar enerjisi için elverişli sahaları temsil eder; ayrıntı için docs/VALIDATION.md dosyasına bakın.'
                  : 'All wind speeds, capacity factors, MWh yields, feasibility scores, and payback years are parametric screening estimates for educational and exploratory use only. They do not constitute financial advice or bankable engineering studies; IEC 61400 compliant 12-month met-mast/lidar measurements are mandatory before financing. Wind speeds represent wind-favourable sites, not province-wide averages; see docs/VALIDATION.md.'}
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                {lang === 'tr' ? 'Mevzuat, İmar ve Resmi Kurum Bağımsızlığı' : 'Permitting Constraints & Non-Affiliation'}
              </div>
              <p>
                {lang === 'tr'
                  ? 'Yüksek puan yasal kurulum izni anlamına gelmez; EPDK lisansı, TEİAŞ bağlantı görüşü, ÇED, SHGM/askeri mania, orman/SİT ve 3573 sayılı Zeytinlik Kanunu kısıtları ayrıca incelenmelidir. Bu yazılım bağımsız bir açık kaynak projedir; ETKB/REPA, MGM, EPDK, TEİAŞ, TÜREB veya Global Wind Atlas ile resmi bağı yoktur. Tarayıcı içinde çalışır; kişisel veri veya çerez toplamaz.'
                  : 'High map scores do not imply permitting eligibility; EPDK licensing, TEİAŞ grid capacity, EIA (ÇED), SHGM/military aviation clearances, and Law No. 3573 olive-grove rules apply. Independent open-source project with no affiliation to ETKB/REPA, MGM, EPDK, TEİAŞ, TÜREB, or DTU Global Wind Atlas. Runs 100% client-side with zero cookies or tracking.'}
              </p>
            </div>
          </div>
        </section>

        <p className="text-xs text-[#59635E] dark:text-[#9CA5A0]">
          {lang === 'tr' ? 'İdari sınırlar ve hidrografi: ' : 'Administrative boundaries & hydrography: '}
          <a href="https://www.geoboundaries.org" target="_blank" rel="noopener noreferrer" className="underline">
            geoBoundaries
          </a>{' '}
          (CC BY 4.0), © OpenStreetMap {lang === 'tr' ? 'katkıcıları' : 'contributors'} (ODbL 1.0),{' '}
          <a href="https://www.naturalearthdata.com" target="_blank" rel="noopener noreferrer" className="underline">
            Natural Earth
          </a>{' '}
          (Public Domain). {lang === 'tr' ? 'Kaynak kod: MIT Lisansı.' : 'Source code: MIT License.'}
        </p>

        <div className="bg-[#1C2321] dark:bg-[#181F1D] dark:border dark:border-[#2E3834] text-[#FCFBF7] rounded p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={`${import.meta.env.BASE_URL}assets/brand/logo-white.png`}
              alt="Çağan Aydınoğlu"
              className="h-10 w-10 object-contain shrink-0"
            />
            <div>
              <div className="font-display text-base font-semibold tracking-tight">
                Çağan Aydınoğlu
              </div>
              <p className="text-xs text-[#C2C7C4] mt-0.5">{t.europeRoadmapNote}</p>
            </div>
          </div>
          <a
            href="https://github.com/caganaydinoglu"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded border border-white/25 text-xs font-mono-tabular font-medium text-[#FCFBF7] hover:bg-white/10 transition-colors shrink-0"
          >
            <span>github.com/caganaydinoglu</span>
          </a>
        </div>
      </div>
    </div>
  );
}
