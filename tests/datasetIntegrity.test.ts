import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import type { FeatureCollection, Geometry } from 'geojson';
import {
  ANATOLIAN_PEAKS,
  MOUNTAIN_RIDGES,
  SUPPLEMENTAL_RIVERS,
  VEGETATION_ZONES,
  WIND_CORRIDORS,
} from '../src/data/geographyFeatures.ts';
import type { DistrictProps, PhysicalCollection, ProvinceProps } from '../src/data/useGeoData.ts';
import { CLIMATE_ANCHORS, DISTRICT_OVERRIDES, PROV_REGION_MAP, REGION_NAMES } from '../src/data/windEngine.ts';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');

const provincesJson = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'provinces.json'), 'utf8')
) as FeatureCollection<Geometry, ProvinceProps>;

const districtsJson = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'districts.json'), 'utf8')
) as FeatureCollection<Geometry, DistrictProps>;

const neighborsJson = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'neighbors.json'), 'utf8')
) as FeatureCollection<Geometry, { code: string; name: string }>;

const physicalJson = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'physical.json'), 'utf8')
) as PhysicalCollection;

test('Dataset counts: 81 Turkish provinces + Northern Cyprus (82 analyzable) & 979 districts', () => {
  const analyzable = provincesJson.features.filter(
    (f) => f.properties.role === 'turkey' || f.properties.role === 'northern_cyprus'
  );
  const turkeyProvs = provincesJson.features.filter((f) => f.properties.role === 'turkey');
  const ncyProvs = provincesJson.features.filter((f) => f.properties.role === 'northern_cyprus');
  const neighborCyprus = provincesJson.features.filter((f) => f.properties.role === 'neighbor');

  assert.equal(turkeyProvs.length, 81);
  assert.equal(ncyProvs.length, 1);
  assert.equal(analyzable.length, 82);
  assert.equal(neighborCyprus.length, 1);
  assert.equal(districtsJson.features.length, 979);
  assert.ok(neighborsJson.features.length > 0);
});

test('Zero duplicate IDs and valid province-district relational integrity', () => {
  const provIds = new Set<string>();
  for (const pf of provincesJson.features) {
    const id = pf.properties.id;
    assert.ok(id, 'Province must have non-empty id');
    assert.ok(!provIds.has(id), `Duplicate province id: ${id}`);
    provIds.add(id);

    if (pf.properties.role !== 'neighbor') {
      assert.ok(pf.properties.centroid && pf.properties.centroid.length === 2, `Missing centroid for ${id}`);
      const [lon, lat] = pf.properties.centroid;
      assert.ok(lon >= 25.5 && lon <= 45.0, `Province ${id} lon out of bounds: ${lon}`);
      assert.ok(lat >= 34.5 && lat <= 42.3, `Province ${id} lat out of bounds: ${lat}`);
      assert.ok(PROV_REGION_MAP[id], `Province ${id} missing from PROV_REGION_MAP`);
      assert.ok(REGION_NAMES[PROV_REGION_MAP[id]], `Invalid regionKey for province ${id}`);
    }
  }

  const distIds = new Set<string>();
  const childCountByProv = new Map<string, number>();

  for (const df of districtsJson.features) {
    const p = df.properties;
    assert.ok(p.id, 'District must have non-empty id');
    assert.ok(!distIds.has(p.id), `Duplicate district id: ${p.id}`);
    distIds.add(p.id);

    assert.ok(provIds.has(p.provinceId), `District ${p.id} references unknown provinceId ${p.provinceId}`);
    assert.ok(p.name.trim().length > 0, `District ${p.id} has empty name`);
    assert.ok(p.centroid && p.centroid.length === 2, `Missing centroid for district ${p.id}`);

    const [lon, lat] = p.centroid;
    assert.ok(lon >= 25.5 && lon <= 45.0, `District ${p.id} (${p.name}) lon out of bounds: ${lon}`);
    assert.ok(lat >= 34.5 && lat <= 42.3, `District ${p.id} (${p.name}) lat out of bounds: ${lat}`);
    assert.ok(df.geometry && df.geometry.type, `District ${p.id} missing geometry`);

    childCountByProv.set(p.provinceId, (childCountByProv.get(p.provinceId) || 0) + 1);
  }

  for (const pf of provincesJson.features) {
    if (pf.properties.role !== 'neighbor') {
      assert.ok(
        (childCountByProv.get(pf.properties.id) || 0) >= 1,
        `Province ${pf.properties.id} (${pf.properties.name}) has zero districts`
      );
    }
  }
});

test('Every DISTRICT_OVERRIDES key resolves to a real district in districts.json', () => {
  const validKeys = new Set<string>();
  for (const df of districtsJson.features) {
    const { provinceId, name } = df.properties;
    validKeys.add(`${provinceId}:${name.toLocaleLowerCase('tr-TR')}`);
  }

  const unmatched = Object.keys(DISTRICT_OVERRIDES).filter((k) => !validKeys.has(k));
  assert.deepEqual(unmatched, [], `Unmatched DISTRICT_OVERRIDES keys found: ${unmatched.join(', ')}`);
});

test('CLIMATE_ANCHORS and cartographic geographyFeatures are physically valid', () => {
  assert.ok(CLIMATE_ANCHORS.length >= 50);
  for (const a of CLIMATE_ANCHORS) {
    assert.ok(a.lon >= 25.5 && a.lon <= 45.0, `Anchor lon out of bounds: ${a.lon}`);
    assert.ok(a.lat >= 34.5 && a.lat <= 42.3, `Anchor lat out of bounds: ${a.lat}`);
    assert.ok(a.v100 >= 4.0 && a.v100 <= 9.5, `Anchor v100 unrealistic: ${a.v100}`);
    assert.ok(a.elev >= 0 && a.elev <= 2500, `Anchor elev unrealistic: ${a.elev}`);
    assert.ok(a.slope >= 0.5 && a.slope <= 25, `Anchor slope unrealistic: ${a.slope}`);
    assert.ok(a.dirDeg >= 0 && a.dirDeg < 360, `Anchor dirDeg out of range: ${a.dirDeg}`);
  }

  assert.ok(physicalJson.rivers.features.length > 0);
  assert.ok(physicalJson.lakes.features.length > 0);
  assert.ok(MOUNTAIN_RIDGES.length >= 10);
  assert.ok(ANATOLIAN_PEAKS.length >= 15);
  assert.ok(WIND_CORRIDORS.length >= 6);
  assert.ok(VEGETATION_ZONES.length >= 8);
  assert.ok(SUPPLEMENTAL_RIVERS.length >= 8);

  for (const peak of ANATOLIAN_PEAKS) {
    assert.ok(peak.elevation >= 500 && peak.elevation <= 5137);
    assert.ok(peak.nameTr.length > 0 && peak.nameEn.length > 0);
  }
  for (const corridor of WIND_CORRIDORS) {
    assert.ok(corridor.coords.length >= 2);
    assert.ok(corridor.nameTr.length > 0 && corridor.nameEn.length > 0);
  }
});

test('Legal compliance, license, notice, disclaimer, and bilingual documentation files exist', () => {
  const rootDir = process.cwd();
  for (const file of ['LICENSE', 'NOTICE', 'DISCLAIMER.md', 'README.md', 'README.en.md']) {
    const full = path.join(rootDir, file);
    assert.ok(fs.existsSync(full), `Missing required legal/documentation file: ${file}`);
    assert.ok(fs.readFileSync(full, 'utf8').trim().length > 100, `${file} is unexpectedly empty`);
  }
});
