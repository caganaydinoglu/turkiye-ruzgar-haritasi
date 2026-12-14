import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import type { FeatureCollection, Geometry } from 'geojson';
import type { DistrictProps, ProvinceProps } from '../src/data/useGeoData.ts';
import { aggregateProvinceAnalysis, analyzeLocation, type WindAnalysisResult } from '../src/data/windEngine.ts';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');
const provincesJson = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'provinces.json'), 'utf8')
) as FeatureCollection<Geometry, ProvinceProps>;
const districtsJson = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'districts.json'), 'utf8')
) as FeatureCollection<Geometry, DistrictProps>;

function buildAtlasSnapshot() {
  const districtMap = new Map<string, WindAnalysisResult>();
  const byProv = new Map<string, WindAnalysisResult[]>();

  for (const df of districtsJson.features) {
    const p = df.properties;
    const [lon, lat] = p.centroid!;
    const res = analyzeLocation({
      id: p.id,
      name: p.name,
      provinceId: p.provinceId,
      provinceName: p.provinceName,
      isDistrict: true,
      lon,
      lat,
    });
    districtMap.set(`${p.provinceId}:${p.name.toLocaleLowerCase('tr-TR')}`, res);
    const arr = byProv.get(p.provinceId) || [];
    arr.push(res);
    byProv.set(p.provinceId, arr);
  }

  const provinceList: WindAnalysisResult[] = [];
  const provinceById = new Map<string, WindAnalysisResult>();
  for (const pf of provincesJson.features) {
    if (pf.properties.role === 'neighbor') continue;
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
    provinceList.push(agg);
    provinceById.set(p.id, agg);
  }

  return { provinceList, provinceById, districtMap };
}

const snapshot = buildAtlasSnapshot();

test('REPA & TÜREB Tier-1 wind provinces lead national rankings', () => {
  const sorted = [...snapshot.provinceList].sort((a, b) => b.scoreUtility - a.scoreUtility);
  const top10Ids = new Set(sorted.slice(0, 10).map((p) => p.provinceId));

  // Marmara, North Aegean & Hatay are Turkiye's premier REPA wind corridors
  for (const id of ['17', '10', '35', '59', '31', '22', '45']) {
    assert.ok(top10Ids.has(id), `Expected province ${id} in top 10 wind feasibility`);
  }

  assert.ok(snapshot.provinceById.get('17')!.windSpeed100m >= 8.0, 'Çanakkale V100 >= 8.0 m/s');
  assert.ok(snapshot.provinceById.get('10')!.windSpeed100m >= 7.4, 'Balıkesir V100 >= 7.4 m/s');
  assert.ok(snapshot.provinceById.get('35')!.windSpeed100m >= 7.4, 'İzmir V100 >= 7.4 m/s');
  assert.ok(snapshot.provinceById.get('31')!.windSpeed100m >= 7.3, 'Hatay V100 >= 7.3 m/s');
});

test('Sheltered Eastern Black Sea valleys remain in bottom feasibility tier', () => {
  const sorted = [...snapshot.provinceList].sort((a, b) => a.scoreUtility - b.scoreUtility);
  const bottom12Ids = new Set(sorted.slice(0, 12).map((p) => p.provinceId));

  for (const id of ['53', '61', '08', '28', '29', '69']) {
    assert.ok(bottom12Ids.has(id), `Expected sheltered steep province ${id} in bottom 12`);
  }
  assert.ok(snapshot.provinceById.get('53')!.windSpeed100m < 5.3, 'Rize sheltered wind speed < 5.3 m/s');
  assert.ok(snapshot.provinceById.get('61')!.windSpeed100m < 5.4, 'Trabzon sheltered wind speed < 5.4 m/s');
});

test('Iconic REPA wind-farm districts outperform sheltered urban & valley districts', () => {
  const premierDistricts = [
    '17:bozcaada',
    '17:gökçeada',
    '35:çeşme',
    '35:karaburun',
    '31:belen',
    '10:bandırma',
    '48:datça',
    '33:mut',
    '59:şarköy',
  ];

  for (const k of premierDistricts) {
    const d = snapshot.districtMap.get(k);
    assert.ok(d, `Missing district ${k}`);
    assert.ok(d.windSpeed100m >= 7.4, `Expected ${k} wind >= 7.4 m/s, got ${d.windSpeed100m}`);
    assert.ok(d.scoreUtility >= 74, `Expected ${k} utility score >= 74, got ${d.scoreUtility}`);
  }

  // Operational inland & Black Sea wind districts outperform provincial lows
  assert.ok(snapshot.districtMap.get('55:havza')!.windSpeed100m > snapshot.districtMap.get('55:çarşamba')!.windSpeed100m);
  assert.ok(snapshot.districtMap.get('40:mucur')!.windSpeed100m > 6.6);
  assert.ok(snapshot.districtMap.get('38:yahyalı')!.windSpeed100m > 7.2);
  assert.ok(snapshot.districtMap.get('58:gürün')!.windSpeed100m > 7.0);
  assert.ok(snapshot.districtMap.get('34:çatalca')!.scoreUtility > snapshot.districtMap.get('34:fatih')!.scoreUtility + 15);
  assert.ok(snapshot.districtMap.get('53:çamlıhemşin')!.scoreUtility <= 20);
});

test('Northern Cyprus wind profile matches Global Wind Atlas ordering (Karpaz > Girne > Lefkoşa)', () => {
  const ncy = snapshot.provinceById.get('NCY')!;
  const iskele = snapshot.districtMap.get('NCY:iskele')!;
  const girne = snapshot.districtMap.get('NCY:girne')!;
  const lefkosa = snapshot.districtMap.get('NCY:lefkoşa')!;

  assert.ok(ncy.windSpeed100m >= 4.9 && ncy.windSpeed100m <= 5.9, `NCY V100 calibrated: ${ncy.windSpeed100m}`);
  assert.ok(iskele.windSpeed100m > girne.windSpeed100m);
  assert.ok(girne.windSpeed100m > lefkosa.windSpeed100m);
  assert.ok(lefkosa.windSpeed100m < 5.0, `Mesaoria Lefkoşa should stay < 5.0 m/s, got ${lefkosa.windSpeed100m}`);
});

test('Anatolian plateau elevations and coastal deltas align with real topography', () => {
  // High Eastern & Central Anatolian plateaus
  assert.ok(snapshot.provinceById.get('25')!.elevation >= 1500, 'Erzurum high plateau');
  assert.ok(snapshot.provinceById.get('75')!.elevation >= 1650, 'Ardahan high plateau');
  assert.ok(snapshot.provinceById.get('30')!.elevation >= 1650, 'Hakkari mountainous elevation');
  assert.ok(snapshot.provinceById.get('69')!.elevation >= 1300, 'Bayburt plateau elevation');
  assert.ok(snapshot.provinceById.get('76')!.elevation <= 1050, 'Iğdır Aras lowland below surrounding highlands');
  assert.ok(snapshot.provinceById.get('42')!.elevation >= 900 && snapshot.provinceById.get('42')!.elevation <= 1150);

  // Coastal plains stay low & flat
  assert.ok(snapshot.districtMap.get('01:seyhan')!.elevation <= 60);
  assert.ok(snapshot.districtMap.get('07:muratpaşa')!.elevation <= 60);
  assert.ok(snapshot.districtMap.get('55:bafra')!.elevation <= 60);
  assert.ok(snapshot.districtMap.get('33:tarsus')!.elevation <= 60);
  assert.equal(snapshot.provinceById.get('52')!.biome, 'blackSeaForest');
  assert.equal(snapshot.provinceById.get('58')!.biome, 'steppe');
});
