export type Lang = 'tr' | 'en';

export interface TranslationDict {
  brandTitle: string;
  navMap: string;
  navRankings: string;
  navCompare: string;
  navSimulator: string;
  navMethodology: string;
  langSwitchLabel: string;
  primaryActionReset: string;
  searchPlaceholder: string;
  searchNoResults: string;
  allTurkey: string;
  northernCyprus: string;
  southernCyprus: string;
  provincesCountLabel: string;
  districtsCountLabel: string;
  installationScale: string;
  scaleUtility: string;
  scaleUtilityDesc: string;
  scaleCommercial: string;
  scaleCommercialDesc: string;
  mapMode: string;
  modeFeasibility: string;
  modeWindSpeed: string;
  modePayback: string;
  modeTopography: string;
  terrainLayers: string;
  layerBorders: string;
  layerDistricts: string;
  layerRivers: string;
  layerMountains: string;
  layerVegetation: string;
  layerWindCorridors: string;
  layerLabels: string;
  zoomHint: string;
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  selectPromptTitle: string;
  selectPromptBody: string;
  provinceSummary: string;
  districtAnalysis: string;
  backToProvince: string;
  backToCountry: string;
  verdictOptimal: string;
  verdictSuitable: string;
  verdictModerate: string;
  verdictMarginal: string;
  verdictUnsuitable: string;
  metricScore: string;
  metricWindSpeed: string;
  metricHubSpeed: string;
  metricPowerDensity: string;
  metricGeneration: string;
  metricPayback: string;
  metricCapacityFactor: string;
  metricAirDensity: string;
  metricElevation: string;
  metricSlope: string;
  metricBiome: string;
  metricRoughness: string;
  metricIecClass: string;
  metricPrevailingWind: string;
  metricRegion: string;
  slopeFlat: string;
  slopeGentle: string;
  slopeHilly: string;
  slopeSteep: string;
  biomeSteppe: string;
  biomeBlackSeaForest: string;
  biomeMedMaquis: string;
  biomeAegeanOlive: string;
  biomeAlpine: string;
  biomeSemiAridPlain: string;
  biomeMesaryaPlain: string;
  biomeCoastalDelta: string;
  whyThisVerdict: string;
  districtsInProvince: string;
  sortByScore: string;
  sortByWind: string;
  sortByName: string;
  filterAll: string;
  compareAdd: string;
  compareRemove: string;
  comparePanelTitle: string;
  compareEmpty: string;
  rankingsTitle: string;
  rankingsSubtitle: string;
  rankingsTabProvinces: string;
  rankingsTabDistricts: string;
  colRank: string;
  colLocation: string;
  colProvince: string;
  colVerdict: string;
  colWindSpeed: string;
  colPowerDensity: string;
  colPayback: string;
  colScore: string;
  methodologyTitle: string;
  methodologySubtitle: string;
  unitYears: string;
  unitMeters: string;
  unitWindMs: string;
  viewDistrictsHint: string;
  zoomLevelLabel: string;
  neighborLand: string;
  europeRoadmapNote: string;
  clearComparison: string;
  topDistrictsPreview: string;
  constraintsTitle: string;
  advantagesTitle: string;
  seaBlackSea: string;
  seaMarmara: string;
  seaAegean: string;
  seaMed: string;
  disclaimerNoticeShort: string;
  disclaimerOpenDetails: string;
}

export const translations: Record<Lang, TranslationDict> = {
  tr: {
    brandTitle: 'Türkiye Rüzgar Atlası',
    navMap: 'Harita',
    navRankings: 'Sıralama',
    navCompare: 'Karşılaştır',
    navSimulator: 'Simülatör',
    navMethodology: 'Metodoloji',
    langSwitchLabel: 'EN',
    primaryActionReset: 'Tam Görünüm',
    searchPlaceholder: 'İl veya ilçe ara (ör. Çeşme, Bandırma, Belen, Bozcaada)...',
    searchNoResults: 'Aranan il veya ilçe bulunamadı.',
    allTurkey: 'Türkiye ve Kuzey Kıbrıs',
    northernCyprus: 'Kuzey Kıbrıs',
    southernCyprus: 'Güney Kıbrıs',
    provincesCountLabel: '81 İl · Kuzey Kıbrıs',
    districtsCountLabel: '979 İlçe',
    installationScale: 'Türbin Ölçeği ve Göbek Yüksekliği',
    scaleUtility: 'Büyük RES (4,5 MW · 120 m)',
    scaleUtilityDesc: 'Şebeke Ölçekli Türbin',
    scaleCommercial: 'Orta RES (500 kW · 60 m)',
    scaleCommercialDesc: 'Sanayi / Öz Tüketim',
    mapMode: 'Analiz Katmanı',
    modeFeasibility: 'RES Uygunluk',
    modeWindSpeed: 'Rüzgar Hızı (100 m)',
    modePayback: 'Amortisman Süresi',
    modeTopography: 'Arazi ve Pürüzlülük',
    terrainLayers: 'Harita Katmanları',
    layerBorders: 'İl ve İlçe Sınırları',
    layerDistricts: 'İlçe Poligonları',
    layerRivers: 'Akarsu ve Göller',
    layerMountains: 'Dağ Sıraları ve Zirveler',
    layerVegetation: 'Bitki Örtüsü / Pürüzlülük',
    layerWindCorridors: 'Hakim Rüzgar Koridorları',
    layerLabels: 'Yer Adları',
    zoomHint: 'İlçe sınırlarını, dağ sırtlarını ve rüzgar koridorlarını görmek için yakınlaşın',
    zoomIn: 'Yakınlaş',
    zoomOut: 'Uzaklaş',
    resetView: 'Türkiye Görünümüne Dön',
    selectPromptTitle: 'Bir İl veya İlçe Seçin',
    selectPromptBody:
      'Harita üzerinden bir il seçin veya yakınlaşarak ilçe bazlı analizleri inceleyin. Her bölge için 100 m / göbek yüksekliği rüzgar hızı, rüzgar güç yoğunluğu (W/m²), hava yoğunluğu, vinç/eğim kısıtları ve amortisman hesaplarını görüntüleyin. Değerler saha ölçümü değil, model tahminidir; il ortalaması değil, rüzgar enerjisi için elverişli sahaları temsil eder.',
    provinceSummary: 'İl Geneli Rüzgar Özeti',
    districtAnalysis: 'İlçe Bazlı RES Analizi',
    backToProvince: 'İl Görünümüne Dön',
    backToCountry: 'Tüm Haritaya Dön',
    verdictOptimal: 'Çok Uygun',
    verdictSuitable: 'Mantıklı Yatırım',
    verdictModerate: 'Koşullu Uygun',
    verdictMarginal: 'Sınırlı (Mikro/Özel)',
    verdictUnsuitable: 'Düşük Verim',
    metricScore: 'Uygunluk Puanı',
    metricWindSpeed: 'Rüzgar Hızı (100 m)',
    metricHubSpeed: 'Göbek Hızı',
    metricPowerDensity: 'Güç Yoğunluğu',
    metricGeneration: 'Yıllık Üretim (1 Türbin)',
    metricPayback: 'Geri Dönüş (Amortisman)',
    metricCapacityFactor: 'Kapasite Faktörü',
    metricAirDensity: 'Hava Yoğunluğu (ρ)',
    metricElevation: 'Ortalama Rakım',
    metricSlope: 'Arazi Eğimi / Vinç Erişimi',
    metricBiome: 'Baskın Arazi ve Bitki',
    metricRoughness: 'Yüzey Pürüzlülüğü (z₀)',
    metricIecClass: 'IEC Türbin Sınıfı',
    metricPrevailingWind: 'Hakim Rüzgar Yönü',
    metricRegion: 'Coğrafi Bölge',
    slopeFlat: 'Düz Ova (<3,5°)',
    slopeGentle: 'Hafif Eğimli Sırt (3,5°–8°)',
    slopeHilly: 'Engebeli Sırt (8°–15°)',
    slopeSteep: 'Dik Dağlık (>15°)',
    biomeSteppe: 'Bozkır ve Yarı Kurak Plato',
    biomeBlackSeaForest: 'Karadeniz Nemli Ormanı',
    biomeMedMaquis: 'Akdeniz Maki ve Kızılçam',
    biomeAegeanOlive: 'Ege Zeytinlik ve Maki Kuşağı',
    biomeAlpine: 'Yüksek Dağlık ve Alpin Çayır',
    biomeSemiAridPlain: 'Yarı Kurak Güneydoğu Ovası',
    biomeMesaryaPlain: 'Mesarya Yarı Kurak Ovası',
    biomeCoastalDelta: 'Kıyı Alüvyal Deltası',
    whyThisVerdict: 'Fizibilite Değerlendirmesi',
    districtsInProvince: 'İlçeler',
    sortByScore: 'Puana Göre',
    sortByWind: 'Hıza Göre',
    sortByName: 'Ada Göre',
    filterAll: 'Tümü',
    compareAdd: 'Karşılaştırmaya Ekle',
    compareRemove: 'Karşılaştırmadan Çıkar',
    comparePanelTitle: 'Bölge Karşılaştırma',
    compareEmpty: 'Karşılaştırmak için en fazla 4 il veya ilçe seçin.',
    rankingsTitle: 'İl ve İlçe Rüzgar Enerjisi Sıralaması',
    rankingsSubtitle: '100 m rüzgar hızı, güç yoğunluğu, topoğrafik vinç erişimi, yüzey pürüzlülüğü ve amortismana göre sıralama.',
    rankingsTabProvinces: 'İller ve Kuzey Kıbrıs (82)',
    rankingsTabDistricts: 'Tüm İlçeler (979)',
    colRank: 'Sıra',
    colLocation: 'Bölge',
    colProvince: 'İl',
    colVerdict: 'Değerlendirme',
    colWindSpeed: 'V₁₀₀ (m/s)',
    colPowerDensity: 'Güç (W/m²)',
    colPayback: 'Amortisman',
    colScore: 'Puan',
    methodologyTitle: 'Rüzgar Analiz Metodolojisi ve Fizik Modeli',
    methodologySubtitle:
      'Rüzgar türbini yatırımı yalnızca ortalama rüzgar hızına değil; güç yoğunluğunun hızın küpüyle (v³) değişmesine, yüzey pürüzlülüğü kayma üssüne (α), rakım kaynaklı hava yoğunluğu düşüşüne ve ağır vinç/kanat nakliye eğimine bağlıdır.',
    unitYears: 'yıl',
    unitMeters: 'm',
    unitWindMs: 'm/s',
    viewDistrictsHint: 'İlçeleri görmek için yakınlaşın veya bir il seçin',
    zoomLevelLabel: 'Ölçek',
    neighborLand: 'Komşu Ülke',
    europeRoadmapNote: 'Kapsam: Türkiye (81 il, 973 ilçe) ve Kuzey Kıbrıs (6 ilçe).',
    clearComparison: 'Listeyi Temizle',
    topDistrictsPreview: 'En Yüksek Potansiyelli İlçeler',
    constraintsTitle: 'Kısıtlar ve Dikkat Edilecekler',
    advantagesTitle: 'Öne Çıkan Avantajlar',
    seaBlackSea: 'Karadeniz',
    seaMarmara: 'Marmara Denizi',
    seaAegean: 'Ege Denizi',
    seaMed: 'Akdeniz',
    disclaimerNoticeShort:
      'Ön fizibilite ve bilgilendirme amaçlı parametrik modeldir; yatırım tavsiyesi, resmi EPDK/REPA verisi veya saha ölçümü yerine geçmez.',
    disclaimerOpenDetails: 'Hukuki Uyarı',
  },
  en: {
    brandTitle: 'Turkiye Wind Atlas',
    navMap: 'Map',
    navRankings: 'Rankings',
    navCompare: 'Compare',
    navSimulator: 'Simulator',
    navMethodology: 'Methodology',
    langSwitchLabel: 'TR',
    primaryActionReset: 'Full Extent',
    searchPlaceholder: 'Search province or district (e.g. Çeşme, Bandırma, Belen, Bozcaada)...',
    searchNoResults: 'No matching province or district found.',
    allTurkey: 'Turkiye & Northern Cyprus',
    northernCyprus: 'Northern Cyprus',
    southernCyprus: 'Southern Cyprus',
    provincesCountLabel: '81 Provinces · Northern Cyprus',
    districtsCountLabel: '979 Districts',
    installationScale: 'Turbine Scale & Hub Height',
    scaleUtility: 'Utility Wind (4.5 MW · 120 m)',
    scaleUtilityDesc: 'Grid-Scale Turbine',
    scaleCommercial: 'Mid-Scale (500 kW · 60 m)',
    scaleCommercialDesc: 'Industrial / Self-Consumption',
    mapMode: 'Analytical Layer',
    modeFeasibility: 'Wind Feasibility',
    modeWindSpeed: 'Wind Speed (100 m)',
    modePayback: 'Payback Period',
    modeTopography: 'Terrain & Roughness',
    terrainLayers: 'Cartographic Layers',
    layerBorders: 'Province & District Borders',
    layerDistricts: 'District Polygons',
    layerRivers: 'Rivers & Lakes',
    layerMountains: 'Mountains & Relief',
    layerVegetation: 'Land Cover / Roughness',
    layerWindCorridors: 'Prevailing Wind Corridors',
    layerLabels: 'Place Labels',
    zoomHint: 'Zoom in to reveal district borders, mountain ridges, and wind corridors',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    resetView: 'Reset Map',
    selectPromptTitle: 'Select a Province or District',
    selectPromptBody:
      'Click any province on the map, or zoom in to inspect individual districts. Examine 100 m and hub-height wind speed, wind power density (W/m²), air density, crane access slope, and payback horizon. Values are model estimates, not site measurements, and represent wind-favourable sites rather than province-wide averages.',
    provinceSummary: 'Province Wind Overview',
    districtAnalysis: 'District-Level Wind Feasibility',
    backToProvince: 'Back to Province',
    backToCountry: 'Back to Atlas',
    verdictOptimal: 'Highly Suitable',
    verdictSuitable: 'Feasible',
    verdictModerate: 'Conditional',
    verdictMarginal: 'Marginal (Mid-Scale)',
    verdictUnsuitable: 'Low Viability',
    metricScore: 'Feasibility Score',
    metricWindSpeed: 'Wind Speed (100 m)',
    metricHubSpeed: 'Hub Speed',
    metricPowerDensity: 'Power Density',
    metricGeneration: 'Annual Yield (1 Turbine)',
    metricPayback: 'Simple Payback',
    metricCapacityFactor: 'Capacity Factor',
    metricAirDensity: 'Air Density (ρ)',
    metricElevation: 'Mean Elevation',
    metricSlope: 'Terrain Slope / Access',
    metricBiome: 'Dominant Cover',
    metricRoughness: 'Surface Roughness (z₀)',
    metricIecClass: 'IEC Wind Class',
    metricPrevailingWind: 'Prevailing Wind',
    metricRegion: 'Geographical Region',
    slopeFlat: 'Flat Plain (<3.5°)',
    slopeGentle: 'Gentle Ridge (3.5°–8°)',
    slopeHilly: 'Hilly Terrain (8°–15°)',
    slopeSteep: 'Steep Mountainous (>15°)',
    biomeSteppe: 'Anatolian Steppe & Plateau',
    biomeBlackSeaForest: 'Black Sea Temperate Forest',
    biomeMedMaquis: 'Mediterranean Maquis & Pine',
    biomeAegeanOlive: 'Aegean Olive & Maquis Belt',
    biomeAlpine: 'Alpine Highland & Meadow',
    biomeSemiAridPlain: 'Southeastern Semi-Arid Plain',
    biomeMesaryaPlain: 'Mesaoria Semi-Arid Plain',
    biomeCoastalDelta: 'Coastal Alluvial Delta',
    whyThisVerdict: 'Feasibility Assessment',
    districtsInProvince: 'Districts',
    sortByScore: 'By Score',
    sortByWind: 'By Wind Speed',
    sortByName: 'By Name',
    filterAll: 'All',
    compareAdd: 'Add to Compare',
    compareRemove: 'Remove from Compare',
    comparePanelTitle: 'Regional Comparison',
    compareEmpty: 'Select up to 4 provinces or districts to compare side by side.',
    rankingsTitle: 'Wind Feasibility Rankings',
    rankingsSubtitle: 'Comprehensive ranking across 100 m wind speed, power density, crane access slope, roughness, and payback years.',
    rankingsTabProvinces: 'Provinces & Northern Cyprus (82)',
    rankingsTabDistricts: 'All Districts (979)',
    colRank: 'Rank',
    colLocation: 'Location',
    colProvince: 'Province',
    colVerdict: 'Verdict',
    colWindSpeed: 'V₁₀₀ (m/s)',
    colPowerDensity: 'WPD (W/m²)',
    colPayback: 'Payback',
    colScore: 'Score',
    methodologyTitle: 'Wind Analytical Methodology & Physics Model',
    methodologySubtitle:
      'Wind turbine viability depends not only on mean wind speed, but also on the cubic wind power law (v³), surface roughness wind shear (α), altitude air density derating, and heavy crane road slope.',
    unitYears: 'yrs',
    unitMeters: 'm',
    unitWindMs: 'm/s',
    viewDistrictsHint: 'Zoom in or select a province to inspect its districts',
    zoomLevelLabel: 'Scale',
    neighborLand: 'Neighboring Territory',
    europeRoadmapNote: 'Coverage: Turkiye (81 provinces, 973 districts) and Northern Cyprus (6 districts).',
    clearComparison: 'Clear List',
    topDistrictsPreview: 'Top Performing Districts',
    constraintsTitle: 'Site Constraints',
    advantagesTitle: 'Key Advantages',
    seaBlackSea: 'Black Sea',
    seaMarmara: 'Sea of Marmara',
    seaAegean: 'Aegean Sea',
    seaMed: 'Mediterranean Sea',
    disclaimerNoticeShort:
      'Parametric pre-screening model for informational use only; not investment advice, official REPA/EPDK data, or a bankable site measurement.',
    disclaimerOpenDetails: 'Legal Notice',
  },
};
