import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import type { FeatureCollection, Geometry } from 'geojson';
import type { BiomeType } from '../src/data/geographyFeatures.ts';
import type { DistrictProps, ProvinceProps } from '../src/data/useGeoData.ts';
import {
  aggregateProvinceAnalysis,
  analyzeLocation,
  classifyIec,
  classifyVerdict,
  formatBiomeLabel,
  getActiveCapacityFactor,
  getActiveGenerationMwh,
  getActiveHubSpeed,
  getActivePayback,
  getActivePowerDensity,
  getActiveScore,
  getActiveVerdict,
  getBiomeColor,
  getBiomeRoughness,
  getFeasibilityColor,
  getPaybackColor,
  getWindSpeedColor,
  simulateWindFarm,
  DEFAULT_CONFIG,
  formatPct,
} from '../src/data/windEngine.ts';
import { translations } from '../src/i18n/translations.ts';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');
const provincesJson = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'provinces.json'), 'utf8')
) as FeatureCollection<Geometry, ProvinceProps>;
const districtsJson = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'districts.json'), 'utf8')
) as FeatureCollection<Geometry, DistrictProps>;

test('Hellman wind shear, barometric air density, and Rayleigh WPD follow physical laws', () => {
  const sample = analyzeLocation({
    id: 'TR-17-BOZCAADA',
    name: 'Bozcaada',
    provinceId: '17',
    provinceName: 'Çanakkale',
    isDistrict: true,
    lon: 26.03,
    lat: 39.83,
  });

  // Hub height shear monotonicity: v(120m) > v(100m) > v(60m)
  assert.ok(sample.windSpeed120m > sample.windSpeed100m);
  assert.ok(sample.windSpeed100m > sample.windSpeed60m);

  // Hellman law precision
  const expectedV120 = +(sample.windSpeed100m * Math.pow(1.2, sample.shearAlpha)).toFixed(2);
  const expectedV60 = +(sample.windSpeed100m * Math.pow(0.6, sample.shearAlpha)).toFixed(2);
  assert.equal(sample.windSpeed120m, expectedV120);
  assert.equal(sample.windSpeed60m, expectedV60);

  // Power density monotonicity: WPD scales with v^3
  assert.ok(sample.windPowerDensity120m > sample.windPowerDensity100m);
  assert.ok(sample.windPowerDensity100m > sample.windPowerDensity60m);

  // Barometric density decrease with altitude
  const lowElev = analyzeLocation({
    id: 'LOW',
    name: 'Seyhan',
    provinceId: '01',
    provinceName: 'Adana',
    isDistrict: true,
    lon: 35.32,
    lat: 37.0,
  });
  const highElev = analyzeLocation({
    id: 'HIGH',
    name: 'Palandöken',
    provinceId: '25',
    provinceName: 'Erzurum',
    isDistrict: true,
    lon: 41.27,
    lat: 39.9,
  });
  assert.ok(lowElev.airDensity > highElev.airDensity);
  assert.ok(lowElev.airDensity <= 1.225 && lowElev.airDensity > 1.19);
  assert.ok(highElev.airDensity < 1.05 && highElev.airDensity > 0.92);
});

test('All 979 districts and 82 aggregated provinces produce finite, bounded metrics', () => {
  const byProv = new Map<string, ReturnType<typeof analyzeLocation>[]>();

  for (const df of districtsJson.features) {
    const p = df.properties;
    const [lon, lat] = p.centroid!;
    const r = analyzeLocation({
      id: p.id,
      name: p.name,
      provinceId: p.provinceId,
      provinceName: p.provinceName,
      isDistrict: true,
      lon,
      lat,
    });

    assert.ok(Number.isFinite(r.windSpeed100m) && r.windSpeed100m >= 4.1 && r.windSpeed100m <= 9.5);
    assert.ok(Number.isFinite(r.windSpeed120m) && r.windSpeed120m > r.windSpeed100m);
    assert.ok(Number.isFinite(r.windSpeed60m) && r.windSpeed60m < r.windSpeed100m);
    assert.ok(Number.isFinite(r.windPowerDensity100m) && r.windPowerDensity100m > 50);
    assert.ok(Number.isFinite(r.scoreUtility) && r.scoreUtility >= 12 && r.scoreUtility <= 98);
    assert.ok(Number.isFinite(r.scoreCommercial) && r.scoreCommercial >= 14 && r.scoreCommercial <= 97);
    assert.ok(r.paybackUtility > 0 && r.paybackUtility <= 30);
    assert.ok(r.paybackCommercial > 0 && r.paybackCommercial <= 30);
    assert.ok(r.capacityFactorUtility >= 8.5 && r.capacityFactorUtility <= 45.0);
    assert.ok(r.annualMwhUtility > r.annualMwhCommercial);
    assert.equal(r.verdictUtility, classifyVerdict(r.scoreUtility));
    assert.equal(r.verdictCommercial, classifyVerdict(r.scoreCommercial));
    assert.equal(r.iecClass, classifyIec(r.windSpeed120m));
    assert.ok(r.advantagesTr.length >= 1, `Missing TR advantage for ${p.id}`);
    assert.ok(r.constraintsTr.length >= 1, `Missing TR constraint for ${p.id}`);
    assert.ok(r.advantagesEn.length >= 1, `Missing EN advantage for ${p.id}`);
    assert.ok(r.constraintsEn.length >= 1, `Missing EN constraint for ${p.id}`);

    const arr = byProv.get(p.provinceId) || [];
    arr.push(r);
    byProv.set(p.provinceId, arr);
  }

  const analyzable = provincesJson.features.filter(
    (f) => f.properties.role === 'turkey' || f.properties.role === 'northern_cyprus'
  );
  for (const pf of analyzable) {
    const p = pf.properties;
    const [lon, lat] = p.centroid!;
    const base = analyzeLocation({
      id: p.id,
      name: p.name,
      provinceId: p.id,
      provinceName: p.name,
      isDistrict: false,
      lon,
      lat,
    });
    const agg = aggregateProvinceAnalysis(base, byProv.get(p.id) || []);

    assert.equal(agg.verdictUtility, classifyVerdict(agg.scoreUtility));
    assert.equal(agg.verdictCommercial, classifyVerdict(agg.scoreCommercial));
    assert.equal(agg.iecClass, classifyIec(agg.windSpeed120m));
    assert.ok(agg.scoreUtility >= 12 && agg.scoreUtility <= 98);
    assert.ok(agg.windSpeed100m >= 4.1 && agg.windSpeed100m <= 9.5);
  }
});

test('Analysis determinism, scale accessors, color scales, and TR/EN translation parity', () => {
  const a = analyzeLocation({
    id: 'TR-35-CESME',
    name: 'Çeşme',
    provinceId: '35',
    provinceName: 'İzmir',
    isDistrict: true,
    lon: 26.3,
    lat: 38.32,
  });
  const b = analyzeLocation({
    id: 'TR-35-CESME',
    name: 'Çeşme',
    provinceId: '35',
    provinceName: 'İzmir',
    isDistrict: true,
    lon: 26.3,
    lat: 38.32,
  });
  assert.deepEqual(a, b);

  assert.equal(getActiveScore(a, 'utility'), a.scoreUtility);
  assert.equal(getActiveScore(a, 'commercial'), a.scoreCommercial);
  assert.equal(getActiveVerdict(a, 'utility'), a.verdictUtility);
  assert.equal(getActivePayback(a, 'commercial'), a.paybackCommercial);
  assert.equal(getActiveHubSpeed(a, 'utility'), a.windSpeed120m);
  assert.equal(getActivePowerDensity(a, 'commercial'), a.windPowerDensity60m);
  assert.equal(getActiveCapacityFactor(a, 'utility'), a.capacityFactorUtility);
  assert.equal(getActiveGenerationMwh(a, 'utility'), a.annualMwhUtility);

  const biomes: BiomeType[] = [
    'steppe',
    'blackSeaForest',
    'medMaquis',
    'aegeanOlive',
    'alpine',
    'semiAridPlain',
    'mesaryaPlain',
    'coastalDelta',
  ];
  for (const bm of biomes) {
    const r = getBiomeRoughness(bm);
    assert.ok(r.z0 > 0 && r.alpha > 0 && r.penalty > 0);
    assert.match(getBiomeColor(bm), /^#[0-9A-F]{6}$/i);
    assert.ok(formatBiomeLabel(bm, 'tr').length > 3);
    assert.ok(formatBiomeLabel(bm, 'en').length > 3);
  }

  for (const s of [15, 40, 55, 72, 90]) {
    assert.match(getFeasibilityColor(s), /^#[0-9A-F]{6}$/i);
  }
  for (const v of [4.8, 5.5, 6.0, 6.6, 7.3, 8.2]) {
    assert.match(getWindSpeedColor(v), /^#[0-9A-F]{6}$/i);
  }
  for (const y of [4.5, 5.5, 7.0, 8.5, 12.0]) {
    assert.match(getPaybackColor(y), /^#[0-9A-F]{6}$/i);
  }

  const trKeys = Object.keys(translations.tr).sort();
  const enKeys = Object.keys(translations.en).sort();
  assert.deepEqual(trKeys, enKeys, 'TR and EN translation dictionaries must share identical keys');
  for (const k of trKeys) {
    assert.ok(
      translations.tr[k as keyof typeof translations.tr].trim().length > 0,
      `Empty TR translation for ${k}`
    );
    assert.ok(
      translations.en[k as keyof typeof translations.en].trim().length > 0,
      `Empty EN translation for ${k}`
    );
  }
});

test('Custom wind farm simulator models hub shear, array wake, terrain CAPEX, LCOE, and IRR consistently', () => {
  const cesme = analyzeLocation({
    id: 'TR-35-CESME',
    name: 'Çeşme',
    provinceId: '35',
    provinceName: 'İzmir',
    isDistrict: true,
    lon: 26.3,
    lat: 38.32,
  });
  const rize = analyzeLocation({
    id: 'TR-53-CAMLIHEMSIN',
    name: 'Çamlıhemşin',
    provinceId: '53',
    provinceName: 'Rize',
    isDistrict: true,
    lon: 41.0,
    lat: 41.05,
  });

  const baseCfg = {
    turbineCount: 6,
    ratedPowerMw: 4.5,
    hubHeightM: 120,
    capexPerMwUsd: 1_350_000,
    opexPctPerYear: 2.5,
    tariffUsdPerMwh: 72,
    discountRatePct: 8.5,
    projectLifeYears: 25,
  };

  const single = simulateWindFarm(cesme, { ...baseCfg, turbineCount: 1 });
  const farmCesme = simulateWindFarm(cesme, baseCfg);
  const tallerCesme = simulateWindFarm(cesme, { ...baseCfg, hubHeightM: 145 });
  const farmRize = simulateWindFarm(rize, baseCfg);

  // Single turbine has zero array wake loss; multi-turbine farm incurs wake loss
  assert.equal(single.wakeLossPct, 0);
  assert.ok(farmCesme.wakeLossPct > 0 && farmCesme.netCapacityFactorPct < single.netCapacityFactorPct);

  // Taller hub yields higher wind speed, higher generation, and lower LCOE
  assert.ok(tallerCesme.hubWindSpeedMs > farmCesme.hubWindSpeedMs);
  assert.ok(tallerCesme.annualGenerationMwh > farmCesme.annualGenerationMwh);
  assert.ok(tallerCesme.lcoeUsdPerMwh < farmCesme.lcoeUsdPerMwh);

  // Strong Aegean site achieves much lower LCOE and positive NPV vs steep sheltered valley
  assert.ok(farmCesme.lcoeUsdPerMwh < farmRize.lcoeUsdPerMwh);
  assert.ok(farmCesme.npvUsd > 0 && farmCesme.irrPct !== null && farmCesme.irrPct > 8.5);
  assert.ok(farmRize.terrainCostMultiplier > farmCesme.terrainCostMultiplier);

  // Yearly cashflow timeline spans Year 0..projectLifeYears and matches NPV at end
  assert.equal(farmCesme.yearlyCashflows.length, baseCfg.projectLifeYears + 1);
  assert.equal(farmCesme.yearlyCashflows[0].year, 0);
  assert.equal(farmCesme.yearlyCashflows[0].cumulativeNominalUsd, -farmCesme.totalCapexUsd);
  const lastDisc = farmCesme.yearlyCashflows[farmCesme.yearlyCashflows.length - 1].cumulativeDiscountedUsd;
  assert.ok(Math.abs(lastDisc - farmCesme.npvUsd) < 250);
});

test('Map payback matches the simulator default for the same site', () => {
  const site = analyzeLocation({
    id: 'TR-35-CESME',
    name: 'Çeşme',
    provinceId: '35',
    provinceName: 'İzmir',
    isDistrict: true,
    lon: 26.37,
    lat: 38.32,
  });
  assert.equal(site.paybackUtility, simulateWindFarm(site, DEFAULT_CONFIG).simplePaybackYears);
});

test('Percent sign follows the language convention', () => {
  assert.equal(formatPct(44.8, 'tr'), '%44.8');
  assert.equal(formatPct(44.8, 'en'), '44.8%');
});
