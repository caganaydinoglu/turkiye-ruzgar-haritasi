import type { Lang } from '../i18n/translations';
import type { BiomeType } from './geographyFeatures';

export type TurbineScale = 'utility' | 'commercial';
export type MapColorMode = 'feasibility' | 'windSpeed' | 'payback' | 'topography';
export type VerdictKey = 'optimal' | 'suitable' | 'moderate' | 'marginal' | 'unsuitable';
export type SlopeClass = 'flat' | 'gentle' | 'hilly' | 'steep';
export type IecWindClass = 'IEC I' | 'IEC II' | 'IEC III' | 'IEC IV';

export type GeoRegionKey =
  | 'marmara'
  | 'aegean'
  | 'mediterranean'
  | 'centralAnatolia'
  | 'blackSea'
  | 'easternAnatolia'
  | 'southeasternAnatolia'
  | 'northernCyprus';

export interface WindAnalysisResult {
  id: string;
  name: string;
  provinceId: string;
  provinceName: string;
  isDistrict: boolean;
  isNorthernCyprus: boolean;
  lon: number;
  lat: number;
  regionKey: GeoRegionKey;
  regionNameTr: string;
  regionNameEn: string;
  // Core wind & site metrics
  windSpeed100m: number; // m/s at 100 m AGL
  windSpeed120m: number; // m/s at 120 m hub (4.5 MW Utility)
  windSpeed60m: number; // m/s at 60 m hub (500 kW Commercial)
  windPowerDensity100m: number; // W/m² at 100 m (Rayleigh k=2 + rho corrected)
  windPowerDensity120m: number; // W/m² at 120 m hub
  windPowerDensity60m: number; // W/m² at 60 m hub
  airDensity: number; // kg/m³ barometric altitude correction
  roughnessZ0: number; // surface roughness length (m)
  shearAlpha: number; // Hellman wind shear exponent
  prevailingDirTr: string;
  prevailingDirEn: string;
  prevailingDeg: number;
  iecClass: IecWindClass;
  elevation: number; // meters
  slopeDeg: number; // degrees (affects crane pads & 70m blade transport)
  slopeClass: SlopeClass;
  biome: BiomeType;
  capacityFactorUtility: number; // % (4.5 MW @ 120 m)
  capacityFactorCommercial: number; // % (500 kW @ 60 m)
  // Computed scores (0 - 100)
  scoreUtility: number;
  scoreCommercial: number;
  paybackUtility: number; // years
  paybackCommercial: number; // years
  verdictUtility: VerdictKey;
  verdictCommercial: VerdictKey;
  annualMwhUtility: number; // single 4.5 MW turbine annual MWh
  annualMwhCommercial: number; // single 500 kW turbine annual MWh
  // Transparent score breakdown components
  windBaseUtility: number;
  slopeDeductionUtility: number;
  roughnessDeductionUtility: number;
  windBaseCommercial: number;
  slopeDeductionCommercial: number;
  roughnessDeductionCommercial: number;
  // Explanations
  advantagesTr: string[];
  advantagesEn: string[];
  constraintsTr: string[];
  constraintsEn: string[];
}

export interface ClimateAnchor {
  lon: number;
  lat: number;
  v100: number; // m/s at 100 m AGL (approximate, hand-entered)
  elev: number;
  slope: number;
  biome: BiomeType;
  region: GeoRegionKey;
  dirDeg: number; // prevailing wind azimuth (deg)
}

// Approximate, hand-entered wind & terrain reference points. Not measured or calibrated data.
export const CLIMATE_ANCHORS: ClimateAnchor[] = [
  // Marmara & North Aegean (Etesian / Poyraz powerhouse)
  { lon: 26.41, lat: 40.15, v100: 8.15, elev: 135, slope: 4.8, biome: 'aegeanOlive', region: 'marmara', dirDeg: 35 }, // Çanakkale
  { lon: 27.88, lat: 39.65, v100: 7.75, elev: 195, slope: 4.5, biome: 'aegeanOlive', region: 'marmara', dirDeg: 35 }, // Balıkesir
  { lon: 27.51, lat: 40.98, v100: 7.45, elev: 120, slope: 3.4, biome: 'steppe', region: 'marmara', dirDeg: 40 }, // Tekirdağ
  { lon: 26.56, lat: 41.68, v100: 6.75, elev: 85, slope: 2.3, biome: 'steppe', region: 'marmara', dirDeg: 35 }, // Edirne
  { lon: 27.22, lat: 41.73, v100: 6.95, elev: 240, slope: 6.0, biome: 'blackSeaForest', region: 'marmara', dirDeg: 35 }, // Kırklareli
  { lon: 28.97, lat: 41.01, v100: 7.15, elev: 110, slope: 4.8, biome: 'blackSeaForest', region: 'marmara', dirDeg: 40 }, // İstanbul
  { lon: 29.06, lat: 40.18, v100: 6.45, elev: 280, slope: 6.5, biome: 'aegeanOlive', region: 'marmara', dirDeg: 45 }, // Bursa
  { lon: 30.39, lat: 40.76, v100: 5.95, elev: 160, slope: 5.2, biome: 'blackSeaForest', region: 'marmara', dirDeg: 40 }, // Sakarya / Kocaeli

  // Aegean (Coastal jets & inland ridges)
  { lon: 27.14, lat: 38.42, v100: 7.85, elev: 185, slope: 5.6, biome: 'aegeanOlive', region: 'aegean', dirDeg: 25 }, // İzmir
  { lon: 27.43, lat: 38.61, v100: 7.25, elev: 240, slope: 5.6, biome: 'aegeanOlive', region: 'aegean', dirDeg: 30 }, // Manisa
  { lon: 27.84, lat: 37.84, v100: 6.95, elev: 220, slope: 6.1, biome: 'aegeanOlive', region: 'aegean', dirDeg: 335 }, // Aydın
  { lon: 28.36, lat: 37.21, v100: 7.15, elev: 520, slope: 9.2, biome: 'medMaquis', region: 'aegean', dirDeg: 325 }, // Muğla
  { lon: 29.09, lat: 37.77, v100: 6.45, elev: 560, slope: 6.5, biome: 'medMaquis', region: 'aegean', dirDeg: 330 }, // Denizli
  { lon: 30.54, lat: 38.76, v100: 6.85, elev: 1050, slope: 4.8, biome: 'steppe', region: 'aegean', dirDeg: 20 }, // Afyonkarahisar
  { lon: 29.98, lat: 39.42, v100: 6.35, elev: 960, slope: 6.2, biome: 'steppe', region: 'aegean', dirDeg: 30 }, // Kütahya

  // Mediterranean & Hatay / Taurus Gateways
  { lon: 36.16, lat: 36.45, v100: 7.75, elev: 310, slope: 8.6, biome: 'medMaquis', region: 'mediterranean', dirDeg: 245 }, // Hatay
  { lon: 36.25, lat: 37.07, v100: 7.15, elev: 420, slope: 8.2, biome: 'medMaquis', region: 'mediterranean', dirDeg: 240 }, // Osmaniye
  { lon: 34.64, lat: 36.81, v100: 6.45, elev: 140, slope: 4.5, biome: 'medMaquis', region: 'mediterranean', dirDeg: 215 }, // Mersin
  { lon: 35.32, lat: 37.00, v100: 6.15, elev: 45, slope: 1.9, biome: 'coastalDelta', region: 'mediterranean', dirDeg: 210 }, // Adana (Çukurova)
  { lon: 36.93, lat: 37.58, v100: 6.85, elev: 1080, slope: 9.8, biome: 'medMaquis', region: 'mediterranean', dirDeg: 245 }, // Kahramanmaraş
  { lon: 30.71, lat: 36.89, v100: 5.95, elev: 95, slope: 3.8, biome: 'medMaquis', region: 'mediterranean', dirDeg: 205 }, // Antalya
  { lon: 30.55, lat: 37.76, v100: 6.35, elev: 1040, slope: 7.2, biome: 'medMaquis', region: 'mediterranean', dirDeg: 210 }, // Isparta / Burdur

  // Central Anatolia (Steppe plateaus & southern/eastern ridges)
  { lon: 30.52, lat: 39.77, v100: 6.55, elev: 860, slope: 3.4, biome: 'steppe', region: 'centralAnatolia', dirDeg: 25 }, // Eskişehir
  { lon: 32.85, lat: 39.93, v100: 6.20, elev: 940, slope: 3.8, biome: 'steppe', region: 'centralAnatolia', dirDeg: 25 }, // Ankara
  { lon: 32.49, lat: 37.87, v100: 5.95, elev: 1025, slope: 2.2, biome: 'steppe', region: 'centralAnatolia', dirDeg: 25 }, // Konya
  { lon: 33.22, lat: 37.18, v100: 6.65, elev: 1060, slope: 3.6, biome: 'steppe', region: 'centralAnatolia', dirDeg: 35 }, // Karaman
  { lon: 34.68, lat: 37.96, v100: 6.75, elev: 1210, slope: 4.4, biome: 'steppe', region: 'centralAnatolia', dirDeg: 40 }, // Niğde
  { lon: 35.48, lat: 38.72, v100: 6.95, elev: 1180, slope: 5.5, biome: 'steppe', region: 'centralAnatolia', dirDeg: 45 }, // Kayseri
  { lon: 37.02, lat: 39.75, v100: 7.05, elev: 1380, slope: 6.4, biome: 'steppe', region: 'centralAnatolia', dirDeg: 40 }, // Sivas
  { lon: 34.16, lat: 39.15, v100: 6.65, elev: 1010, slope: 3.4, biome: 'steppe', region: 'centralAnatolia', dirDeg: 30 }, // Kırşehir / Yozgat

  // Black Sea (Exposed headlands vs sheltered forested valleys)
  { lon: 31.61, lat: 40.73, v100: 5.55, elev: 880, slope: 9.2, biome: 'blackSeaForest', region: 'blackSea', dirDeg: 15 }, // Bolu
  { lon: 31.79, lat: 41.45, v100: 5.85, elev: 290, slope: 12.6, biome: 'blackSeaForest', region: 'blackSea', dirDeg: 25 }, // Zonguldak
  { lon: 33.78, lat: 41.38, v100: 5.65, elev: 860, slope: 11.4, biome: 'blackSeaForest', region: 'blackSea', dirDeg: 20 }, // Kastamonu
  { lon: 35.15, lat: 42.02, v100: 6.95, elev: 120, slope: 6.2, biome: 'blackSeaForest', region: 'blackSea', dirDeg: 35 }, // Sinop
  { lon: 36.33, lat: 41.29, v100: 6.35, elev: 240, slope: 6.8, biome: 'blackSeaForest', region: 'blackSea', dirDeg: 35 }, // Samsun
  { lon: 36.55, lat: 40.31, v100: 6.45, elev: 650, slope: 6.5, biome: 'steppe', region: 'blackSea', dirDeg: 35 }, // Tokat / Amasya
  { lon: 37.88, lat: 40.98, v100: 5.25, elev: 440, slope: 14.2, biome: 'blackSeaForest', region: 'blackSea', dirDeg: 320 }, // Ordu
  { lon: 38.39, lat: 40.91, v100: 5.15, elev: 520, slope: 14.8, biome: 'blackSeaForest', region: 'blackSea', dirDeg: 320 }, // Giresun
  { lon: 39.48, lat: 40.46, v100: 5.65, elev: 1280, slope: 11.8, biome: 'alpine', region: 'blackSea', dirDeg: 325 }, // Gümüşhane
  { lon: 40.23, lat: 40.26, v100: 5.75, elev: 1560, slope: 9.2, biome: 'alpine', region: 'blackSea', dirDeg: 330 }, // Bayburt
  { lon: 39.72, lat: 41.00, v100: 4.95, elev: 620, slope: 16.5, biome: 'blackSeaForest', region: 'blackSea', dirDeg: 315 }, // Trabzon
  { lon: 40.52, lat: 41.02, v100: 4.75, elev: 740, slope: 19.0, biome: 'blackSeaForest', region: 'blackSea', dirDeg: 315 }, // Rize
  { lon: 41.82, lat: 41.18, v100: 5.05, elev: 1150, slope: 18.4, biome: 'blackSeaForest', region: 'blackSea', dirDeg: 315 }, // Artvin

  // Eastern Anatolia (High ridges vs sheltered basins)
  { lon: 38.31, lat: 38.35, v100: 6.25, elev: 980, slope: 5.4, biome: 'steppe', region: 'easternAnatolia', dirDeg: 35 }, // Malatya
  { lon: 39.22, lat: 38.67, v100: 6.05, elev: 1070, slope: 5.8, biome: 'steppe', region: 'easternAnatolia', dirDeg: 35 }, // Elazığ
  { lon: 41.27, lat: 39.90, v100: 6.15, elev: 1890, slope: 8.4, biome: 'alpine', region: 'easternAnatolia', dirDeg: 55 }, // Erzurum
  { lon: 43.09, lat: 40.60, v100: 6.45, elev: 1765, slope: 6.6, biome: 'alpine', region: 'easternAnatolia', dirDeg: 50 }, // Kars
  { lon: 42.70, lat: 41.11, v100: 6.35, elev: 1840, slope: 7.4, biome: 'alpine', region: 'easternAnatolia', dirDeg: 50 }, // Ardahan
  { lon: 43.05, lat: 39.72, v100: 6.05, elev: 1640, slope: 5.8, biome: 'alpine', region: 'easternAnatolia', dirDeg: 45 }, // Ağrı
  { lon: 44.04, lat: 39.92, v100: 5.55, elev: 860, slope: 3.1, biome: 'steppe', region: 'easternAnatolia', dirDeg: 45 }, // Iğdır plain
  { lon: 43.38, lat: 38.50, v100: 6.65, elev: 1740, slope: 6.5, biome: 'alpine', region: 'easternAnatolia', dirDeg: 245 }, // Van
  { lon: 43.74, lat: 37.57, v100: 6.15, elev: 1820, slope: 15.6, biome: 'alpine', region: 'easternAnatolia', dirDeg: 250 }, // Hakkari

  // Southeastern Anatolia (Lowland solar basin with Nurdağı / Karacadağ localized passes)
  { lon: 37.38, lat: 37.07, v100: 6.25, elev: 810, slope: 4.6, biome: 'semiAridPlain', region: 'southeasternAnatolia', dirDeg: 270 }, // Gaziantep
  { lon: 38.79, lat: 37.16, v100: 5.45, elev: 520, slope: 2.2, biome: 'semiAridPlain', region: 'southeasternAnatolia', dirDeg: 280 }, // Şanlıurfa
  { lon: 40.23, lat: 37.91, v100: 5.55, elev: 670, slope: 3.1, biome: 'semiAridPlain', region: 'southeasternAnatolia', dirDeg: 285 }, // Diyarbakır
  { lon: 41.13, lat: 37.88, v100: 5.35, elev: 610, slope: 3.8, biome: 'semiAridPlain', region: 'southeasternAnatolia', dirDeg: 290 }, // Batman / Siirt
  { lon: 42.46, lat: 37.52, v100: 5.75, elev: 1220, slope: 11.8, biome: 'alpine', region: 'southeasternAnatolia', dirDeg: 275 }, // Şırnak

  // Northern Cyprus (approximate: Karpaz & Beşparmak ridges vs calm Mesaoria)
  { lon: 33.36, lat: 35.19, v100: 4.65, elev: 145, slope: 2.0, biome: 'mesaryaPlain', region: 'northernCyprus', dirDeg: 285 }, // Lefkoşa
  { lon: 33.88, lat: 35.14, v100: 5.35, elev: 45, slope: 1.6, biome: 'mesaryaPlain', region: 'northernCyprus', dirDeg: 265 }, // Gazimağusa
  { lon: 34.04, lat: 35.38, v100: 6.25, elev: 95, slope: 3.5, biome: 'mesaryaPlain', region: 'northernCyprus', dirDeg: 260 }, // İskele (Karpaz)
  { lon: 32.99, lat: 35.20, v100: 5.45, elev: 75, slope: 2.2, biome: 'mesaryaPlain', region: 'northernCyprus', dirDeg: 285 }, // Güzelyurt
  { lon: 33.32, lat: 35.33, v100: 5.75, elev: 310, slope: 10.2, biome: 'medMaquis', region: 'northernCyprus', dirDeg: 320 }, // Girne
  { lon: 32.83, lat: 35.11, v100: 5.35, elev: 190, slope: 6.8, biome: 'medMaquis', region: 'northernCyprus', dirDeg: 285 }, // Lefke
];

export const PROV_REGION_MAP: Record<string, GeoRegionKey> = {
  '01': 'mediterranean', '02': 'southeasternAnatolia', '03': 'aegean', '04': 'easternAnatolia',
  '05': 'blackSea', '06': 'centralAnatolia', '07': 'mediterranean', '08': 'blackSea',
  '09': 'aegean', '10': 'marmara', '11': 'marmara', '12': 'easternAnatolia',
  '13': 'easternAnatolia', '14': 'blackSea', '15': 'mediterranean', '16': 'marmara',
  '17': 'marmara', '18': 'centralAnatolia', '19': 'blackSea', '20': 'aegean',
  '21': 'southeasternAnatolia', '22': 'marmara', '23': 'easternAnatolia', '24': 'easternAnatolia',
  '25': 'easternAnatolia', '26': 'centralAnatolia', '27': 'southeasternAnatolia', '28': 'blackSea',
  '29': 'blackSea', '30': 'easternAnatolia', '31': 'mediterranean', '32': 'mediterranean',
  '33': 'mediterranean', '34': 'marmara', '35': 'aegean', '36': 'easternAnatolia',
  '37': 'blackSea', '38': 'centralAnatolia', '39': 'marmara', '40': 'centralAnatolia',
  '41': 'marmara', '42': 'centralAnatolia', '43': 'aegean', '44': 'easternAnatolia',
  '45': 'aegean', '46': 'mediterranean', '47': 'southeasternAnatolia', '48': 'aegean',
  '49': 'easternAnatolia', '50': 'centralAnatolia', '51': 'centralAnatolia', '52': 'blackSea',
  '53': 'blackSea', '54': 'marmara', '55': 'blackSea', '56': 'southeasternAnatolia',
  '57': 'blackSea', '58': 'centralAnatolia', '59': 'marmara', '60': 'blackSea',
  '61': 'blackSea', '62': 'easternAnatolia', '63': 'southeasternAnatolia', '64': 'aegean',
  '65': 'easternAnatolia', '66': 'centralAnatolia', '67': 'blackSea', '68': 'centralAnatolia',
  '69': 'blackSea', '70': 'centralAnatolia', '71': 'centralAnatolia', '72': 'southeasternAnatolia',
  '73': 'southeasternAnatolia', '74': 'blackSea', '75': 'easternAnatolia', '76': 'easternAnatolia',
  '77': 'marmara', '78': 'blackSea', '79': 'southeasternAnatolia', '80': 'mediterranean',
  '81': 'blackSea', 'NCY': 'northernCyprus',
};

export interface DistrictOverride {
  vDelta?: number;
  slope?: number;
  biome?: BiomeType;
  elev?: number;
}

export const DISTRICT_OVERRIDES: Record<string, DistrictOverride> = {
  // Çanakkale: World-class North Aegean islands & Dardanelles strait
  '17:bozcaada': { vDelta: 1.05, slope: 2.9, biome: 'steppe', elev: 35 },
  '17:gökçeada': { vDelta: 0.90, slope: 6.4, biome: 'aegeanOlive', elev: 110 },
  '17:ezine': { vDelta: 0.45, slope: 3.8, biome: 'aegeanOlive', elev: 95 },
  '17:gelibolu': { vDelta: 0.40, slope: 4.2, biome: 'aegeanOlive', elev: 120 },
  '17:eceabat': { vDelta: 0.45, slope: 5.1, biome: 'aegeanOlive', elev: 135 },
  '17:ayvacık': { vDelta: 0.35, slope: 6.5, biome: 'aegeanOlive', elev: 210 },
  '17:biga': { vDelta: 0.15, slope: 3.9, biome: 'steppe', elev: 90 },

  // Balıkesir: Bandırma, Marmara Island, Susurluk, Ayvalık wind corridor
  '10:bandırma': { vDelta: 0.70, slope: 3.1, biome: 'steppe', elev: 85 },
  '10:marmara': { vDelta: 0.85, slope: 6.8, biome: 'aegeanOlive', elev: 160 },
  '10:erdek': { vDelta: 0.55, slope: 6.2, biome: 'aegeanOlive', elev: 130 },
  '10:susurluk': { vDelta: 0.30, slope: 3.6, biome: 'steppe', elev: 115 },
  '10:ayvalık': { vDelta: 0.35, slope: 3.4, biome: 'aegeanOlive', elev: 65 },
  '10:balya': { vDelta: 0.30, slope: 6.4, biome: 'aegeanOlive', elev: 280 },

  // İzmir: Çeşme, Karaburun, Aliağa, Foça, Urla, Bergama (exposed coastal garrigue/peninsulas)
  '35:çeşme': { vDelta: 1.05, slope: 3.8, biome: 'aegeanOlive', elev: 75 },
  '35:karaburun': { vDelta: 1.00, slope: 6.9, biome: 'aegeanOlive', elev: 240 },
  '35:foça': { vDelta: 0.55, slope: 4.6, biome: 'aegeanOlive', elev: 110 },
  '35:aliağa': { vDelta: 0.45, slope: 3.9, biome: 'aegeanOlive', elev: 105 },
  '35:urla': { vDelta: 0.45, slope: 5.2, biome: 'aegeanOlive', elev: 145 },
  '35:seferihisar': { vDelta: 0.35, slope: 5.5, biome: 'aegeanOlive', elev: 150 },
  '35:bergama': { vDelta: 0.25, slope: 5.4, biome: 'aegeanOlive', elev: 210 },
  '35:dikili': { vDelta: 0.40, slope: 4.6, biome: 'aegeanOlive', elev: 120 },

  // Manisa: Soma & Kırkağaç wind farms
  '45:soma': { vDelta: 0.60, slope: 5.8, biome: 'aegeanOlive', elev: 310 },
  '45:kırkağaç': { vDelta: 0.35, slope: 4.2, biome: 'aegeanOlive', elev: 220 },
  '45:akhisar': { vDelta: 0.25, slope: 3.5, biome: 'aegeanOlive', elev: 165 },

  // Tekirdağ, Kırklareli & İstanbul: Şarköy, Lüleburgaz, Silivri, Çatalca
  '59:şarköy': { vDelta: 0.70, slope: 5.4, biome: 'aegeanOlive', elev: 185 },
  '59:malkara': { vDelta: 0.30, slope: 3.4, biome: 'steppe', elev: 175 },
  '39:lüleburgaz': { vDelta: 0.20, slope: 2.2, biome: 'steppe', elev: 75 },
  '39:babaeski': { vDelta: 0.15, slope: 2.1, biome: 'steppe', elev: 65 },
  '34:silivri': { vDelta: 0.45, slope: 2.6, biome: 'steppe', elev: 85 },
  '34:çatalca': { vDelta: 0.50, slope: 4.8, biome: 'steppe', elev: 165 },
  '34:arnavutköy': { vDelta: 0.30, slope: 3.8, biome: 'steppe', elev: 140 },
  '34:şile': { vDelta: 0.35, slope: 6.2, biome: 'blackSeaForest', elev: 120 },
  '34:kadıköy': { vDelta: -0.95, slope: 2.5, biome: 'coastalDelta', elev: 30 },
  '34:fatih': { vDelta: -1.05, slope: 2.5, biome: 'coastalDelta', elev: 35 },
  '16:karacabey': { vDelta: 0.65, slope: 3.2, biome: 'steppe', elev: 75 },
  '16:mudanya': { vDelta: 0.55, slope: 5.4, biome: 'aegeanOlive', elev: 145 },
  '77:armutlu': { vDelta: 0.50, slope: 7.2, biome: 'medMaquis', elev: 280 },
  '77:çınarcık': { vDelta: 0.40, slope: 7.8, biome: 'medMaquis', elev: 260 },

  // Hatay, Osmaniye, Gaziantep, Adana, Kahramanmaraş: Belen Pass & Amanos / Nurdağı / Taurus gateways
  '31:belen': { vDelta: 1.00, slope: 7.4, biome: 'medMaquis', elev: 620 },
  '31:samandağ': { vDelta: 0.35, slope: 4.4, biome: 'medMaquis', elev: 85 },
  '31:yayladağı': { vDelta: 0.35, slope: 7.4, biome: 'medMaquis', elev: 540 },
  '80:bahçe': { vDelta: 0.75, slope: 7.6, biome: 'medMaquis', elev: 660 },
  '80:hasanbeyli': { vDelta: 0.65, slope: 8.1, biome: 'medMaquis', elev: 720 },
  '27:nurdağı': { vDelta: 0.90, slope: 6.9, biome: 'steppe', elev: 640 },
  '27:islahiye': { vDelta: 0.55, slope: 5.8, biome: 'steppe', elev: 520 },
  '46:çağlayancerit': { vDelta: 0.45, slope: 8.6, biome: 'steppe', elev: 1180 },
  '46:andırın': { vDelta: 0.40, slope: 9.2, biome: 'medMaquis', elev: 980 },
  '01:pozantı': { vDelta: 0.65, slope: 8.8, biome: 'medMaquis', elev: 1020 },
  '01:tufanbeyli': { vDelta: 0.60, slope: 7.2, biome: 'steppe', elev: 1420 },
  '01:saimbeyli': { vDelta: 0.35, slope: 10.2, biome: 'medMaquis', elev: 1040 },
  '01:feke': { vDelta: 0.30, slope: 9.5, biome: 'medMaquis', elev: 760 },
  '01:aladağ': { vDelta: 0.30, slope: 9.8, biome: 'medMaquis', elev: 920 },
  '01:seyhan': { elev: 25, slope: 1.4, biome: 'coastalDelta' },
  '01:yüreğir': { elev: 25, slope: 1.5, biome: 'coastalDelta' },
  '01:çukurova': { elev: 55, slope: 2.2, biome: 'coastalDelta' },
  '01:karataş': { vDelta: 0.30, elev: 15, slope: 1.2, biome: 'coastalDelta' },
  '01:yumurtalık': { vDelta: 0.35, elev: 20, slope: 1.6, biome: 'coastalDelta' },

  // Antalya & Mersin: coastal plains vs Taurus passes (Mut, Gülnar, Korkuteli, Elmalı)
  '07:muratpaşa': { elev: 35, slope: 1.8, biome: 'medMaquis' },
  '07:kepez': { elev: 75, slope: 2.6, biome: 'medMaquis' },
  '07:serik': { elev: 30, slope: 1.8, biome: 'coastalDelta' },
  '07:manavgat': { elev: 45, slope: 2.4, biome: 'medMaquis' },
  '07:korkuteli': { vDelta: 0.45, elev: 1020, slope: 6.2, biome: 'steppe' },
  '07:elmalı': { vDelta: 0.45, elev: 1120, slope: 5.8, biome: 'steppe' },
  '07:akseki': { elev: 1060, slope: 12.2, biome: 'medMaquis' },
  '07:gündoğmuş': { elev: 920, slope: 12.8, biome: 'medMaquis' },
  '07:ibradı': { elev: 1040, slope: 11.4, biome: 'medMaquis' },
  '07:kaş': { vDelta: 0.35, elev: 220, slope: 8.5, biome: 'medMaquis' },
  '07:gazipaşa': { vDelta: 0.35, elev: 140, slope: 6.8, biome: 'medMaquis' },
  '33:mut': { vDelta: 1.15, slope: 5.8, biome: 'medMaquis', elev: 740 },
  '33:gülnar': { vDelta: 0.90, slope: 7.4, biome: 'medMaquis', elev: 980 },
  '33:çamlıyayla': { vDelta: 0.35, slope: 10.5, biome: 'medMaquis', elev: 1180 },
  '33:anamur': { vDelta: 0.30, slope: 7.4, biome: 'medMaquis', elev: 120 },
  '33:bozyazı': { vDelta: 0.25, slope: 6.9, biome: 'medMaquis', elev: 130 },
  '33:tarsus': { elev: 35, slope: 1.8, biome: 'coastalDelta' },
  '33:akdeniz': { elev: 25, slope: 1.5, biome: 'coastalDelta' },
  '33:yenişehir': { elev: 45, slope: 2.4, biome: 'medMaquis' },

  // Central & Eastern Anatolian wind belts: Kırşehir Mucur (Geycek), Kayseri, Sivas, Konya, Afyon, Malatya
  '40:mucur': { vDelta: 0.45, slope: 3.4, biome: 'steppe', elev: 1080 },
  '38:yahyalı': { vDelta: 0.75, slope: 7.8, biome: 'steppe', elev: 1420 },
  '38:pınarbaşı': { vDelta: 0.55, slope: 5.2, biome: 'steppe', elev: 1520 },
  '58:gürün': { vDelta: 0.65, slope: 5.8, biome: 'steppe', elev: 1460 },
  '58:kangal': { vDelta: 0.45, slope: 4.9, biome: 'steppe', elev: 1540 },
  '42:kadınhanı': { vDelta: 0.35, slope: 2.8, biome: 'steppe', elev: 1120 },
  '42:ereğli': { vDelta: 0.35, slope: 2.4, biome: 'steppe', elev: 1045 },
  '44:arapgir': { vDelta: 0.55, slope: 6.4, biome: 'steppe', elev: 1280 },
  '44:hekimhan': { vDelta: 0.40, slope: 6.8, biome: 'steppe', elev: 1220 },
  '03:dinar': { vDelta: 0.55, slope: 4.4, biome: 'steppe', elev: 960 },
  '48:datça': { vDelta: 0.95, slope: 6.4, biome: 'aegeanOlive', elev: 170 },
  '48:bodrum': { vDelta: 0.70, slope: 6.0, biome: 'aegeanOlive', elev: 130 },
  '09:didim': { vDelta: 0.75, slope: 2.6, biome: 'aegeanOlive', elev: 45 },

  // Şanlıurfa Karacadağ ridge vs lowland
  '63:siverek': { vDelta: 0.75, slope: 4.6, biome: 'steppe', elev: 860 },

  // Sinop İnceburun, Amasya/Tokat, Samsun Canik wind ridges & deltas, Giresun Kelkit highlands
  '57:merkez': { vDelta: 0.55, slope: 4.2, biome: 'coastalDelta', elev: 65 },
  '05:merzifon': { vDelta: 0.50, slope: 4.5, biome: 'steppe', elev: 760 },
  '60:reşadiye': { vDelta: 0.45, slope: 7.4, biome: 'steppe', elev: 740 },
  '55:havza': { vDelta: 0.60, slope: 5.8, biome: 'steppe', elev: 720 },
  '55:ladik': { vDelta: 0.65, slope: 6.4, biome: 'steppe', elev: 920 },
  '55:kavak': { vDelta: 0.50, slope: 6.2, biome: 'steppe', elev: 640 },
  '55:bafra': { elev: 35, slope: 1.8, biome: 'coastalDelta' },
  '55:çarşamba': { elev: 25, slope: 1.5, biome: 'coastalDelta' },
  '28:şebinkarahisar': { vDelta: 0.55, slope: 8.4, biome: 'steppe', elev: 1360 },
  '28:alucra': { vDelta: 0.60, slope: 8.8, biome: 'alpine', elev: 1480 },
  '28:çamoluk': { vDelta: 0.50, slope: 8.6, biome: 'steppe', elev: 1320 },
  '53:çamlıhemşin': { vDelta: -0.45, slope: 21.5, biome: 'blackSeaForest', elev: 1450 },
  '08:yusufeli': { vDelta: -0.35, slope: 22.0, biome: 'blackSeaForest', elev: 1380 },

  // Northern Cyprus Karpaz tip, Beşparmak ridge & Mesaoria
  'NCY:iskele': { vDelta: 0.25, slope: 3.1, biome: 'mesaryaPlain', elev: 85 },
  'NCY:girne': { vDelta: 0.20, slope: 9.2, biome: 'medMaquis', elev: 280 },
  'NCY:lefkoşa': { vDelta: -0.25, slope: 1.8, biome: 'mesaryaPlain', elev: 145 },
};

export const REGION_NAMES: Record<GeoRegionKey, { tr: string; en: string }> = {
  marmara: { tr: 'Marmara Bölgesi', en: 'Marmara Region' },
  aegean: { tr: 'Ege Bölgesi', en: 'Aegean Region' },
  mediterranean: { tr: 'Akdeniz Bölgesi', en: 'Mediterranean Region' },
  centralAnatolia: { tr: 'İç Anadolu Bölgesi', en: 'Central Anatolia' },
  blackSea: { tr: 'Karadeniz Bölgesi', en: 'Black Sea Region' },
  easternAnatolia: { tr: 'Doğu Anadolu Bölgesi', en: 'Eastern Anatolia' },
  southeasternAnatolia: { tr: 'Güneydoğu Anadolu', en: 'Southeastern Anatolia' },
  northernCyprus: { tr: 'Kuzey Kıbrıs', en: 'Northern Cyprus' },
};

export function getBiomeRoughness(biome: BiomeType): { z0: number; alpha: number; penalty: number } {
  switch (biome) {
    case 'coastalDelta':
      return { z0: 0.03, alpha: 0.13, penalty: 1.0 };
    case 'mesaryaPlain':
      return { z0: 0.04, alpha: 0.14, penalty: 1.5 };
    case 'semiAridPlain':
      return { z0: 0.04, alpha: 0.14, penalty: 1.5 };
    case 'steppe':
      return { z0: 0.05, alpha: 0.15, penalty: 2.0 };
    case 'alpine':
      return { z0: 0.12, alpha: 0.17, penalty: 6.0 };
    case 'aegeanOlive':
      return { z0: 0.22, alpha: 0.19, penalty: 7.5 };
    case 'medMaquis':
      return { z0: 0.30, alpha: 0.21, penalty: 9.5 };
    case 'blackSeaForest':
      return { z0: 0.65, alpha: 0.25, penalty: 16.5 };
  }
}

function formatWindDirection(deg: number): { tr: string; en: string } {
  const norm = ((deg % 360) + 360) % 360;
  if (norm >= 337.5 || norm < 22.5) return { tr: 'Kuzey (Yıldız)', en: 'North (N)' };
  if (norm < 67.5) return { tr: 'Kuzeydoğu (Poyraz)', en: 'Northeast (NE)' };
  if (norm < 112.5) return { tr: 'Doğu (Gündoğusu)', en: 'East (E)' };
  if (norm < 157.5) return { tr: 'Güneydoğu (Keşişleme)', en: 'Southeast (SE)' };
  if (norm < 202.5) return { tr: 'Güney (Kıble)', en: 'South (S)' };
  if (norm < 247.5) return { tr: 'Güneybatı (Lodos)', en: 'Southwest (SW)' };
  if (norm < 292.5) return { tr: 'Batı (Günbatısı)', en: 'West (W)' };
  return { tr: 'Kuzeybatı (Karayel)', en: 'Northwest (NW)' };
}

function interpolateAnchors(lon: number, lat: number, regionHint?: GeoRegionKey) {
  let wSum = 0;
  let vSum = 0;
  let elevSum = 0;
  let slopeSum = 0;
  let sinSum = 0;
  let cosSum = 0;
  let nearest: ClimateAnchor = CLIMATE_ANCHORS[0];
  let nearestScore = Infinity;

  for (const a of CLIMATE_ANCHORS) {
    const dLon = (lon - a.lon) * Math.cos((lat * Math.PI) / 180);
    const dLat = lat - a.lat;
    const dist = Math.sqrt(dLon * dLon + dLat * dLat);
    const sameRegionBoost = regionHint && a.region === regionHint ? 3.2 : 1.0;

    const effDist = dist / (regionHint && a.region === regionHint ? 1.45 : 1.0);
    if (effDist < nearestScore) {
      nearestScore = effDist;
      nearest = a;
    }

    const w = sameRegionBoost / Math.pow(dist + 0.14, 2.65);
    wSum += w;
    vSum += w * a.v100;
    elevSum += w * a.elev;
    slopeSum += w * a.slope;
    const rad = (a.dirDeg * Math.PI) / 180;
    sinSum += w * Math.sin(rad);
    cosSum += w * Math.cos(rad);
  }

  const dirDeg = Math.round(((Math.atan2(sinSum, cosSum) * 180) / Math.PI + 360) % 360);

  return {
    v100: vSum / wSum,
    elev: elevSum / wSum,
    slope: slopeSum / wSum,
    biome: nearest.biome,
    region: regionHint || nearest.region,
    dirDeg,
  };
}

// Turkiye's operating fleet averaged roughly 30% in 2025; the best sites reach the low 40s.
export const MAX_CAPACITY_FACTOR_PCT = 45.0;

export function computeCapacityFactor(vHub: number, airDensity: number): number {
  // Smooth IEC Class II/III Weibull/Rayleigh capacity factor curve with cut-in ~3.0 m/s, rated ~11.5 m/s
  const rhoFactor = Math.min(1.06, Math.max(0.82, airDensity / 1.225));
  const rawCf = 0.56 / (1 + Math.exp(-(vHub - 6.35) / 1.38));
  const netCf = rawCf * 0.94 * rhoFactor; // array wake + availability 94%
  return Math.max(8.5, Math.min(MAX_CAPACITY_FACTOR_PCT, +(netCf * 100).toFixed(1)));
}

export function classifyVerdict(score: number): VerdictKey {
  if (score >= 82) return 'optimal';
  if (score >= 66) return 'suitable';
  if (score >= 50) return 'moderate';
  if (score >= 34) return 'marginal';
  return 'unsuitable';
}

export function classifyIec(vHub: number): IecWindClass {
  if (vHub >= 8.5) return 'IEC I';
  if (vHub >= 7.5) return 'IEC II';
  if (vHub >= 6.0) return 'IEC III';
  return 'IEC IV';
}

export function aggregateProvinceAnalysis(
  base: WindAnalysisResult,
  childDistricts: WindAnalysisResult[]
): WindAnalysisResult {
  if (childDistricts.length === 0) return base;

  const avg = (fn: (x: WindAnalysisResult) => number) =>
    childDistricts.reduce((s, d) => s + fn(d), 0) / childDistricts.length;

  const windSpeed100m = +avg((d) => d.windSpeed100m).toFixed(2);
  const windSpeed120m = +avg((d) => d.windSpeed120m).toFixed(2);
  const windSpeed60m = +avg((d) => d.windSpeed60m).toFixed(2);
  const windPowerDensity100m = Math.round(avg((d) => d.windPowerDensity100m));
  const windPowerDensity120m = Math.round(avg((d) => d.windPowerDensity120m));
  const windPowerDensity60m = Math.round(avg((d) => d.windPowerDensity60m));
  const airDensity = +avg((d) => d.airDensity).toFixed(3);
  const elevation = Math.round(avg((d) => d.elevation));
  const slopeDeg = +avg((d) => d.slopeDeg).toFixed(1);
  const scoreUtility = Math.round(avg((d) => d.scoreUtility));
  const scoreCommercial = Math.round(avg((d) => d.scoreCommercial));
  const capacityFactorUtility = +avg((d) => d.capacityFactorUtility).toFixed(1);
  const capacityFactorCommercial = +avg((d) => d.capacityFactorCommercial).toFixed(1);
  const annualMwhUtility = Math.round(avg((d) => d.annualMwhUtility));
  const annualMwhCommercial = Math.round(avg((d) => d.annualMwhCommercial));

  const biomeCounts = new Map<BiomeType, number>();
  for (const d of childDistricts) {
    biomeCounts.set(d.biome, (biomeCounts.get(d.biome) || 0) + 1);
  }
  let modalBiome = base.biome;
  let maxCount = -1;
  for (const [b, c] of biomeCounts.entries()) {
    if (c > maxCount) {
      maxCount = c;
      modalBiome = b;
    }
  }

  const shearAlpha = +avg((d) => d.shearAlpha).toFixed(2);
  const paybackInputs = { windSpeed100m, shearAlpha, airDensity, slopeDeg };
  const paybackUtility = sitePayback(paybackInputs, DEFAULT_CONFIG);
  const paybackCommercial = sitePayback(paybackInputs, { ...DEFAULT_CONFIG, ...COMMERCIAL_PRESET });

  return {
    ...base,
    biome: modalBiome,
    roughnessZ0: +avg((d) => d.roughnessZ0).toFixed(2),
    shearAlpha,
    iecClass: classifyIec(windSpeed120m),
    windSpeed100m,
    windSpeed120m,
    windSpeed60m,
    windPowerDensity100m,
    windPowerDensity120m,
    windPowerDensity60m,
    airDensity,
    elevation,
    slopeDeg,
    slopeClass: slopeDeg < 3.5 ? 'flat' : slopeDeg < 8 ? 'gentle' : slopeDeg < 15 ? 'hilly' : 'steep',
    capacityFactorUtility,
    capacityFactorCommercial,
    scoreUtility,
    scoreCommercial,
    paybackUtility,
    paybackCommercial,
    verdictUtility: classifyVerdict(scoreUtility),
    verdictCommercial: classifyVerdict(scoreCommercial),
    annualMwhUtility,
    annualMwhCommercial,
    windBaseUtility: +avg((d) => d.windBaseUtility).toFixed(1),
    slopeDeductionUtility: +avg((d) => d.slopeDeductionUtility).toFixed(1),
    roughnessDeductionUtility: +avg((d) => d.roughnessDeductionUtility).toFixed(1),
    windBaseCommercial: +avg((d) => d.windBaseCommercial).toFixed(1),
    slopeDeductionCommercial: +avg((d) => d.slopeDeductionCommercial).toFixed(1),
    roughnessDeductionCommercial: +avg((d) => d.roughnessDeductionCommercial).toFixed(1),
  };
}

// Beyond this the site never pays back within a turbine's life; shown as "30+".
export const PAYBACK_CAP_YEARS = 30;

// Turkish writes the percent sign first (%45), English last (45%).
export function formatPct(value: number | string, lang: Lang): string {
  return lang === 'tr' ? `%${value}` : `${value}%`;
}

export function formatPayback(years: number): string {
  return years >= PAYBACK_CAP_YEARS ? `${PAYBACK_CAP_YEARS}+` : String(years);
}

// Simple payback from the simulator's default assumptions, so map and simulator agree.
function sitePayback(site: PaybackInputs, config: WindFarmConfig): number {
  const years = simulateWindFarm(site as WindAnalysisResult, config).simplePaybackYears;
  return Math.min(PAYBACK_CAP_YEARS, years ?? PAYBACK_CAP_YEARS);
}

type PaybackInputs = Pick<WindAnalysisResult, 'windSpeed100m' | 'shearAlpha' | 'airDensity' | 'slopeDeg'>;

export function analyzeLocation(params: {
  id: string;
  name: string;
  provinceId: string;
  provinceName: string;
  isDistrict: boolean;
  lon: number;
  lat: number;
}): WindAnalysisResult {
  const { id, name, provinceId, provinceName, isDistrict, lon, lat } = params;
  const isNorthernCyprus = provinceId === 'NCY';
  const regionKey: GeoRegionKey = PROV_REGION_MAP[provinceId] || 'centralAnatolia';
  const interp = interpolateAnchors(lon, lat, regionKey);

  let v100 = interp.v100;
  let elevation = Math.max(10, Math.round(interp.elev));
  let slopeDeg = Math.max(0.9, +interp.slope.toFixed(1));
  let biome: BiomeType = interp.biome;

  if (isDistrict) {
    const key = `${provinceId}:${name.toLocaleLowerCase('tr-TR')}`;
    const ov = DISTRICT_OVERRIDES[key];
    if (ov) {
      if (ov.vDelta !== undefined) v100 += ov.vDelta;
      if (ov.slope !== undefined) slopeDeg = ov.slope;
      if (ov.biome !== undefined) biome = ov.biome;
      if (ov.elev !== undefined) elevation = ov.elev;
    }
  }

  v100 = Math.max(4.1, Math.min(9.5, +v100.toFixed(2)));
  const rough = getBiomeRoughness(biome);

  // Hub-height wind speeds via Hellman power law: v(h) = v100 * (h/100)^alpha
  const windSpeed120m = +(v100 * Math.pow(120 / 100, rough.alpha)).toFixed(2);
  const windSpeed60m = +(v100 * Math.pow(60 / 100, rough.alpha)).toFixed(2);

  // Air density altitude correction: rho = 1.225 * exp(-0.0001185 * elev)
  const airDensity = +(1.225 * Math.exp(-0.0001185 * elevation)).toFixed(3);

  // Rayleigh Wind Power Density: WPD = 0.5 * rho * v^3 * 1.91
  const rayleighK2 = 1.909859;
  const windPowerDensity100m = Math.round(0.5 * airDensity * Math.pow(v100, 3) * rayleighK2);
  const windPowerDensity120m = Math.round(0.5 * airDensity * Math.pow(windSpeed120m, 3) * rayleighK2);
  const windPowerDensity60m = Math.round(0.5 * airDensity * Math.pow(windSpeed60m, 3) * rayleighK2);

  const capacityFactorUtility = computeCapacityFactor(windSpeed120m, airDensity);
  const capacityFactorCommercial = computeCapacityFactor(windSpeed60m, airDensity);

  // Annual Energy Production per single turbine
  const annualMwhUtility = Math.round(4.5 * 8760 * (capacityFactorUtility / 100));
  const annualMwhCommercial = Math.round(0.5 * 8760 * (capacityFactorCommercial / 100));

  // Feasibility Scoring (0 - 100)
  // Utility (4.5 MW @ 120 m): wind power density base (18..100) - crane/road slope deduction - roughness/forest deduction
  const wpdNormUtility = Math.min(1, Math.max(0, (windPowerDensity120m - 125) / 520));
  const windBaseUtility = 18 + Math.pow(wpdNormUtility, 0.72) * 82;

  // Slope up to 4.5 deg has zero penalty; ridges 4.5..9 deg incur mild road cost; >12 deg heavy crane penalty
  const slopePenaltyUtility =
    slopeDeg <= 4.5
      ? 0
      : slopeDeg <= 9.5
      ? (slopeDeg - 4.5) * 1.35
      : 6.75 + (slopeDeg - 9.5) * 2.45;
  const roughnessDeductionUtility = +(rough.penalty * 0.75).toFixed(1);
  const slopeDeductionUtility = +Math.min(28, slopePenaltyUtility).toFixed(1);

  const scoreUtility = Math.max(
    12,
    Math.min(98, Math.round(windBaseUtility - slopeDeductionUtility - roughnessDeductionUtility))
  );

  // Commercial (500 kW @ 60 m): lower hub suffers from high shear in forests, but needs lighter crane roads
  const wpdNormCommercial = Math.min(1, Math.max(0, (windPowerDensity60m - 95) / 410));
  const windBaseCommercial = 20 + Math.pow(wpdNormCommercial, 0.74) * 80;
  const slopeDeductionCommercial = +Math.min(16, Math.max(0, (slopeDeg - 6.0) * 1.15)).toFixed(1);
  const roughnessDeductionCommercial = +(rough.penalty * 0.85).toFixed(1);

  const scoreCommercial = Math.max(
    14,
    Math.min(97, Math.round(windBaseCommercial - slopeDeductionCommercial - roughnessDeductionCommercial))
  );

  const verdictUtility = classifyVerdict(scoreUtility);
  const verdictCommercial = classifyVerdict(scoreCommercial);

  const paybackInputs = { windSpeed100m: v100, shearAlpha: rough.alpha, airDensity, slopeDeg };
  const paybackUtility = sitePayback(paybackInputs, DEFAULT_CONFIG);
  const paybackCommercial = sitePayback(paybackInputs, { ...DEFAULT_CONFIG, ...COMMERCIAL_PRESET });

  const slopeClass: SlopeClass =
    slopeDeg < 3.5 ? 'flat' : slopeDeg < 8.0 ? 'gentle' : slopeDeg < 15.0 ? 'hilly' : 'steep';

  const dirLabels = formatWindDirection(interp.dirDeg);
  const iecClass = classifyIec(windSpeed120m);

  // Build domain-grounded explanatory advantages & constraints
  const advantagesTr: string[] = [];
  const advantagesEn: string[] = [];
  const constraintsTr: string[] = [];
  const constraintsEn: string[] = [];

  if (v100 >= 7.5) {
    advantagesTr.push(
      `100 m yükseklikte ${v100.toFixed(1)} m/s (${windPowerDensity100m} W/m²) yüksek rüzgar enerjisi potansiyeli (${iecClass}).`
    );
    advantagesEn.push(
      `Strong ${v100.toFixed(1)} m/s wind speed at 100 m (${windPowerDensity100m} W/m² power density, ${iecClass}).`
    );
  } else if (v100 >= 6.4) {
    advantagesTr.push(
      `100 m'de ${v100.toFixed(1)} m/s kararlı rüzgar rejimi (%${capacityFactorUtility} kapasite faktörü) ile fizibil yatırım bölgesi.`
    );
    advantagesEn.push(
      `Steady ${v100.toFixed(1)} m/s wind regime at 100 m (${capacityFactorUtility}% capacity factor) supports viable wind projects.`
    );
  } else {
    constraintsTr.push(
      `100 m ortalama ${v100.toFixed(1)} m/s rüzgar hızı (${windPowerDensity100m} W/m²) ticari RES eşiğinin altında kalır.`
    );
    constraintsEn.push(
      `Modest ${v100.toFixed(1)} m/s mean wind at 100 m (${windPowerDensity100m} W/m²) limits utility-scale capacity factor.`
    );
  }

  if (elevation <= 300) {
    advantagesTr.push(`Düşük rakım (${elevation} m) sayesinde yüksek hava yoğunluğu (${airDensity} kg/m³) türbin verimini destekler.`);
    advantagesEn.push(`Low elevation (${elevation} m) provides dense air (${airDensity} kg/m³), maximizing aerodynamic torque.`);
  } else if (elevation >= 1350) {
    constraintsTr.push(
      `${elevation} m yüksek rakımda hava yoğunluğu ${airDensity} kg/m³'e düşer (~%${Math.round((1 - airDensity / 1.225) * 100)} yoğunluk kaybı) ve kış buzlanma riski artar.`
    );
    constraintsEn.push(
      `High elevation (${elevation} m) reduces air density to ${airDensity} kg/m³ (~${Math.round((1 - airDensity / 1.225) * 100)}% mass-flow loss) and adds icing risk.`
    );
  }

  if (slopeDeg <= 6.5) {
    advantagesTr.push(`Elverişli arazi eğimi (${slopeDeg}°) 70 m+ kanat nakliyesi ve ağır vinç platformu maliyetini düşük tutar.`);
    advantagesEn.push(`Accessible terrain slope (${slopeDeg}°) lowers heavy crane pad and long-blade transport road civil costs.`);
  } else if (slopeDeg >= 12.0) {
    constraintsTr.push(`Dik yamaç eğimi (${slopeDeg}°) ağır vinç kurulumunu, türbin temel hafriyatını ve servis yolu açımını zorlaştırır.`);
    constraintsEn.push(`Steep slopes (${slopeDeg}°) escalate crane pad grading, foundation blasting, and blade haulage costs.`);
  }

  if (rough.z0 <= 0.06) {
    advantagesTr.push(`Düşük yüzey pürüzlülüğü (z₀=${rough.z0} m, α=${rough.alpha}) türbülans yorulmasını azaltır.`);
    advantagesEn.push(`Low surface roughness (z₀=${rough.z0} m, α=${rough.alpha}) minimizes mechanical turbulence and shear losses.`);
  } else if (biome === 'blackSeaForest') {
    constraintsTr.push(`Yoğun orman pürüzlülüğü (z₀=${rough.z0} m, α=${rough.alpha}) alt göbekte hızı düşürür ve orman izinleri gerektirir.`);
    constraintsEn.push(`Dense forest roughness (z₀=${rough.z0} m, α=${rough.alpha}) increases shear losses and forestry permitting hurdles.`);
  } else if (biome === 'medMaquis' || biome === 'aegeanOlive') {
    constraintsTr.push('Zeytinlik / kızılçam koruma kuşakları ve kuş göç yolları saha yerleşiminde (mikro-yerleşim) dikkate alınmalıdır.');
    constraintsEn.push('Olive groves, pine forests, and avian migration corridors must be respected during turbine micro-siting.');
  }

  if (advantagesTr.length === 0) {
    advantagesTr.push(
      `120 m göbek yüksekliğinde ${windSpeed120m.toFixed(1)} m/s rüzgar profili hibrit RES+GES veya yüksek sırt mikro-yerleşimi için değerlendirilebilir.`
    );
    advantagesEn.push(
      `${windSpeed120m.toFixed(1)} m/s hub-height profile at 120 m supports ridge micro-siting or hybrid wind-solar integration.`
    );
  }

  if (constraintsTr.length === 0) {
    constraintsTr.push('Kurulum öncesi 12 aylık direk ölçümü (lidar/met mast) ve TEİAŞ trafo bağlantı kapasitesi doğrulanmalıdır.');
    constraintsEn.push('Verify 12-month met-mast/lidar campaign and local grid substation capacity prior to financial close.');
  }

  return {
    id,
    name,
    provinceId,
    provinceName,
    isDistrict,
    isNorthernCyprus,
    lon,
    lat,
    regionKey,
    regionNameTr: REGION_NAMES[regionKey].tr,
    regionNameEn: REGION_NAMES[regionKey].en,
    windSpeed100m: v100,
    windSpeed120m,
    windSpeed60m,
    windPowerDensity100m,
    windPowerDensity120m,
    windPowerDensity60m,
    airDensity,
    roughnessZ0: rough.z0,
    shearAlpha: rough.alpha,
    prevailingDirTr: dirLabels.tr,
    prevailingDirEn: dirLabels.en,
    prevailingDeg: interp.dirDeg,
    iecClass,
    elevation,
    slopeDeg,
    slopeClass,
    biome,
    capacityFactorUtility,
    capacityFactorCommercial,
    scoreUtility,
    scoreCommercial,
    paybackUtility,
    paybackCommercial,
    verdictUtility,
    verdictCommercial,
    annualMwhUtility,
    annualMwhCommercial,
    windBaseUtility: +windBaseUtility.toFixed(1),
    slopeDeductionUtility,
    roughnessDeductionUtility,
    windBaseCommercial: +windBaseCommercial.toFixed(1),
    slopeDeductionCommercial,
    roughnessDeductionCommercial,
    advantagesTr,
    advantagesEn,
    constraintsTr,
    constraintsEn,
  };
}

export function getActiveScore(item: WindAnalysisResult, scale: TurbineScale): number {
  return scale === 'utility' ? item.scoreUtility : item.scoreCommercial;
}

export function getActiveVerdict(item: WindAnalysisResult, scale: TurbineScale): VerdictKey {
  return scale === 'utility' ? item.verdictUtility : item.verdictCommercial;
}

export function getActivePayback(item: WindAnalysisResult, scale: TurbineScale): number {
  return scale === 'utility' ? item.paybackUtility : item.paybackCommercial;
}

export function getActiveHubSpeed(item: WindAnalysisResult, scale: TurbineScale): number {
  return scale === 'utility' ? item.windSpeed120m : item.windSpeed60m;
}

export function getActivePowerDensity(item: WindAnalysisResult, scale: TurbineScale): number {
  return scale === 'utility' ? item.windPowerDensity120m : item.windPowerDensity60m;
}

export function getActiveCapacityFactor(item: WindAnalysisResult, scale: TurbineScale): number {
  return scale === 'utility' ? item.capacityFactorUtility : item.capacityFactorCommercial;
}

export function getActiveGenerationMwh(item: WindAnalysisResult, scale: TurbineScale): number {
  return scale === 'utility' ? item.annualMwhUtility : item.annualMwhCommercial;
}

// Cartographic color ramp: Deep Forest Green (Optimal) -> Moss -> Neutral Stone -> Muted Crimson -> Brick Red
export function getFeasibilityColor(score: number): string {
  if (score >= 82) return '#1B6B45';
  if (score >= 66) return '#4B8B63';
  if (score >= 50) return '#9B998E';
  if (score >= 34) return '#C2594B';
  return '#982727';
}

export function getWindSpeedColor(v100: number): string {
  if (v100 >= 7.8) return '#1B6B45';
  if (v100 >= 7.1) return '#3E7F57';
  if (v100 >= 6.4) return '#679B79';
  if (v100 >= 5.8) return '#9B998E';
  if (v100 >= 5.2) return '#C2594B';
  return '#982727';
}

export function getPaybackColor(years: number): string {
  if (years <= 7.0) return '#1B6B45';
  if (years <= 9.0) return '#4B8B63';
  if (years <= 12.0) return '#9B998E';
  if (years <= 18.0) return '#C2594B';
  return '#982727';
}

export function getBiomeColor(biome: BiomeType): string {
  switch (biome) {
    case 'blackSeaForest':
      return '#2F5E46';
    case 'medMaquis':
      return '#5D7D53';
    case 'aegeanOlive':
      return '#7B8F63';
    case 'steppe':
      return '#B7AF9C';
    case 'semiAridPlain':
      return '#C4AE97';
    case 'mesaryaPlain':
      return '#C7B29A';
    case 'alpine':
      return '#9E9C94';
    case 'coastalDelta':
      return '#859D73';
  }
}

export function getVerdictBadgeStyle(verdict: VerdictKey): { bg: string; text: string; dot: string } {
  switch (verdict) {
    case 'optimal':
      return {
        bg: 'bg-emerald-950/10 border-emerald-900/30 dark:bg-emerald-950/55 dark:border-emerald-700/40',
        text: 'text-emerald-900 dark:text-emerald-300',
        dot: '#1B6B45',
      };
    case 'suitable':
      return {
        bg: 'bg-emerald-800/10 border-emerald-800/25 dark:bg-emerald-900/40 dark:border-emerald-700/35',
        text: 'text-emerald-800 dark:text-emerald-300',
        dot: '#4B8B63',
      };
    case 'moderate':
      return {
        bg: 'bg-stone-500/10 border-stone-500/25 dark:bg-stone-800/65 dark:border-stone-600/40',
        text: 'text-stone-700 dark:text-stone-300',
        dot: '#7D7B70',
      };
    case 'marginal':
      return {
        bg: 'bg-red-800/10 border-red-800/25 dark:bg-red-950/45 dark:border-red-700/35',
        text: 'text-red-800 dark:text-red-300',
        dot: '#C2594B',
      };
    case 'unsuitable':
      return {
        bg: 'bg-red-950/10 border-red-900/30 dark:bg-red-950/65 dark:border-red-700/45',
        text: 'text-red-900 dark:text-red-300',
        dot: '#982727',
      };
  }
}

export function formatBiomeLabel(biome: BiomeType, lang: Lang): string {
  const tr: Record<BiomeType, string> = {
    steppe: 'Bozkır ve Yarı Kurak Plato',
    blackSeaForest: 'Karadeniz Nemli Ormanı',
    medMaquis: 'Akdeniz Maki ve Kızılçam',
    aegeanOlive: 'Ege Zeytinlik ve Maki',
    alpine: 'Yüksek Dağlık ve Alpin Çayır',
    semiAridPlain: 'Yarı Kurak Güneydoğu Ovası',
    mesaryaPlain: 'Mesarya Yarı Kurak Ovası',
    coastalDelta: 'Kıyı Alüvyal Deltası',
  };
  const en: Record<BiomeType, string> = {
    steppe: 'Anatolian Steppe & Plateau',
    blackSeaForest: 'Black Sea Temperate Forest',
    medMaquis: 'Mediterranean Maquis & Pine',
    aegeanOlive: 'Aegean Olive & Maquis Belt',
    alpine: 'Alpine Highland & Meadow',
    semiAridPlain: 'Southeastern Semi-Arid Plain',
    mesaryaPlain: 'Mesaoria Semi-Arid Plain',
    coastalDelta: 'Coastal Alluvial Delta',
  };
  return lang === 'tr' ? tr[biome] : en[biome];
}

export interface WindFarmConfig {
  turbineCount: number;
  ratedPowerMw: number;
  hubHeightM: number;
  capexPerMwUsd: number;
  opexPctPerYear: number;
  tariffUsdPerMwh: number;
  discountRatePct: number;
  projectLifeYears: number;
}

export const DEFAULT_CONFIG: WindFarmConfig = {
  turbineCount: 6,
  ratedPowerMw: 4.5,
  hubHeightM: 120,
  capexPerMwUsd: 1_350_000,
  opexPctPerYear: 2.5,
  tariffUsdPerMwh: 72,
  discountRatePct: 8.5,
  projectLifeYears: 25,
};

export const COMMERCIAL_PRESET = { ratedPowerMw: 0.5, hubHeightM: 60, capexPerMwUsd: 1_550_000 };

export interface WindFarmCashflowPoint {
  year: number;
  cumulativeNominalUsd: number;
  cumulativeDiscountedUsd: number;
}

export interface WindFarmSimulationResult {
  hubWindSpeedMs: number;
  hubWpdWPerM2: number;
  iecClass: IecWindClass;
  grossCapacityFactorPct: number;
  wakeLossPct: number;
  netCapacityFactorPct: number;
  totalCapacityMw: number;
  annualGenerationMwh: number;
  terrainCostMultiplier: number;
  totalCapexUsd: number;
  annualOpexUsd: number;
  annualRevenueUsd: number;
  annualNetCashflowUsd: number;
  simplePaybackYears: number | null;
  lcoeUsdPerMwh: number;
  npvUsd: number;
  irrPct: number | null;
  householdsServed: number;
  co2AvoidedTonsPerYear: number;
  yearlyCashflows: WindFarmCashflowPoint[];
}

export function simulateWindFarm(
  site: WindAnalysisResult,
  config: WindFarmConfig
): WindFarmSimulationResult {
  const turbineCount = Math.max(1, Math.min(100, Math.round(config.turbineCount)));
  const ratedPowerMw = Math.max(0.1, Math.min(15, config.ratedPowerMw));
  const hubHeightM = Math.max(30, Math.min(200, config.hubHeightM));
  const capexPerMwUsd = Math.max(400_000, Math.min(4_000_000, config.capexPerMwUsd));
  const opexPctPerYear = Math.max(0.5, Math.min(10, config.opexPctPerYear));
  const tariffUsdPerMwh = Math.max(10, Math.min(250, config.tariffUsdPerMwh));
  const discountRatePct = Math.max(0.5, Math.min(25, config.discountRatePct));
  const projectLifeYears = Math.max(5, Math.min(35, Math.round(config.projectLifeYears)));

  const hubWindSpeedMs = +(site.windSpeed100m * Math.pow(hubHeightM / 100, site.shearAlpha)).toFixed(2);
  const hubWpdWPerM2 = Math.round(0.5 * site.airDensity * Math.pow(hubWindSpeedMs, 3) * 1.909859);
  const iecClass = classifyIec(hubWindSpeedMs);

  const grossCapacityFactorPct = computeCapacityFactor(hubWindSpeedMs, site.airDensity);
  const wakeLossPct = turbineCount <= 1 ? 0 : +Math.min(8.5, 1.8 * Math.log(turbineCount)).toFixed(1);
  const netCapacityFactorPct = +(grossCapacityFactorPct * (1 - wakeLossPct / 100)).toFixed(1);

  const totalCapacityMw = +(turbineCount * ratedPowerMw).toFixed(2);
  const annualGenerationMwh = Math.round(totalCapacityMw * 8760 * (netCapacityFactorPct / 100));

  // Steep terrain increases crane pad grading, foundation blasting & haulage CAPEX
  const terrainCostMultiplier = +(1 + Math.min(0.28, Math.max(0, site.slopeDeg - 4.5) * 0.014)).toFixed(3);
  const totalCapexUsd = Math.round(totalCapacityMw * capexPerMwUsd * terrainCostMultiplier);
  const annualOpexUsd = Math.round(totalCapexUsd * (opexPctPerYear / 100));
  const annualRevenueUsd = Math.round(annualGenerationMwh * tariffUsdPerMwh);
  const annualNetCashflowUsd = annualRevenueUsd - annualOpexUsd;

  const simplePaybackYears =
    annualNetCashflowUsd > 0 ? +(totalCapexUsd / annualNetCashflowUsd).toFixed(1) : null;

  const r = discountRatePct / 100;
  const powN = Math.pow(1 + r, projectLifeYears);
  const crf = (r * powN) / (powN - 1);
  const lcoeUsdPerMwh =
    annualGenerationMwh > 0 ? +((totalCapexUsd * crf + annualOpexUsd) / annualGenerationMwh).toFixed(1) : 0;

  const pvFactor = (1 - Math.pow(1 + r, -projectLifeYears)) / r;
  const npvUsd = Math.round(-totalCapexUsd + annualNetCashflowUsd * pvFactor);

  let irrPct: number | null = null;
  if (annualNetCashflowUsd > 0 && annualNetCashflowUsd * projectLifeYears > totalCapexUsd * 0.25) {
    let low = -0.15;
    let high = 0.85;
    const npvAt = (rate: number) => {
      if (Math.abs(rate) < 1e-6) return -totalCapexUsd + annualNetCashflowUsd * projectLifeYears;
      return -totalCapexUsd + annualNetCashflowUsd * ((1 - Math.pow(1 + rate, -projectLifeYears)) / rate);
    };
    if (npvAt(low) > 0 && npvAt(high) < 0) {
      for (let i = 0; i < 40; i++) {
        const mid = (low + high) / 2;
        if (npvAt(mid) > 0) low = mid;
        else high = mid;
      }
      irrPct = +(((low + high) / 2) * 100).toFixed(1);
    }
  }

  const yearlyCashflows: WindFarmCashflowPoint[] = [
    { year: 0, cumulativeNominalUsd: -totalCapexUsd, cumulativeDiscountedUsd: -totalCapexUsd },
  ];
  let cumNom = -totalCapexUsd;
  let cumDisc = -totalCapexUsd;
  for (let y = 1; y <= projectLifeYears; y++) {
    cumNom += annualNetCashflowUsd;
    cumDisc += annualNetCashflowUsd / Math.pow(1 + r, y);
    yearlyCashflows.push({
      year: y,
      cumulativeNominalUsd: Math.round(cumNom),
      cumulativeDiscountedUsd: Math.round(cumDisc),
    });
  }

  return {
    hubWindSpeedMs,
    hubWpdWPerM2,
    iecClass,
    grossCapacityFactorPct,
    wakeLossPct,
    netCapacityFactorPct,
    totalCapacityMw,
    annualGenerationMwh,
    terrainCostMultiplier,
    totalCapexUsd,
    annualOpexUsd,
    annualRevenueUsd,
    annualNetCashflowUsd,
    simplePaybackYears,
    lcoeUsdPerMwh,
    npvUsd,
    irrPct,
    householdsServed: Math.round(annualGenerationMwh / 3.2),
    co2AvoidedTonsPerYear: Math.round(annualGenerationMwh * 0.44),
    yearlyCashflows,
  };
}
