import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { geoMercator, geoPath } from 'd3-geo';
import type { FeatureCollection, Geometry } from 'geojson';
import {
  MAX_ZOOM,
  MIN_ZOOM,
  SVG_HEIGHT,
  SVG_WIDTH,
  clampTransform,
  computeVisibleBounds,
  computeZoomAtTransform,
  computeZoomByCenterTransform,
  getLodBucket,
  type TransformState,
} from '../src/data/mapViewport.ts';
import type { DistrictProps, ProvinceProps } from '../src/data/useGeoData.ts';
import { analyzeLocation } from '../src/data/windEngine.ts';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');

const provincesJson = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'provinces.json'), 'utf8')
) as FeatureCollection<Geometry, ProvinceProps>;

const districtsJson = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'districts.json'), 'utf8')
) as FeatureCollection<Geometry, DistrictProps>;

test('Zoom clamping and 1x pan re-centering bounds', () => {
  const minClamped = clampTransform(-900, 700, 0.4);
  assert.equal(minClamped.k, MIN_ZOOM);
  assert.ok(Math.abs(minClamped.x) <= SVG_WIDTH * 0.04 + 1e-6);
  assert.ok(Math.abs(minClamped.y) <= SVG_HEIGHT * 0.04 + 1e-6);

  const maxClamped = clampTransform(0, 0, 25);
  assert.equal(maxClamped.k, MAX_ZOOM);

  // Zooming out from deep off-center pan back to 1x re-centers within tiny 4% slack
  const zoomedOutFromCorner = clampTransform(-4200, -2500, 1);
  assert.equal(zoomedOutFromCorner.k, 1);
  assert.equal(zoomedOutFromCorner.x, -SVG_WIDTH * 0.04);
  assert.equal(zoomedOutFromCorner.y, -SVG_HEIGHT * 0.04);
});

test('Focal-point zoom-in and zoom-out keeps cursor world coordinate anchored', () => {
  const focusPt: [number, number] = [340, 260];
  let tr: TransformState = { x: 0, y: 0, k: 1 };

  const worldAt = (t: TransformState, pt: [number, number]): [number, number] => [
    (pt[0] - t.x) / t.k,
    (pt[1] - t.y) / t.k,
  ];

  const initialWorld = worldAt(tr, focusPt);

  // Simulate multi-step wheel zoom in
  for (let i = 0; i < 6; i++) {
    tr = computeZoomAtTransform(tr, focusPt, 1.25);
  }
  assert.ok(tr.k > 3.5 && tr.k <= MAX_ZOOM);
  const zoomedInWorld = worldAt(tr, focusPt);
  assert.ok(Math.hypot(zoomedInWorld[0] - initialWorld[0], zoomedInWorld[1] - initialWorld[1]) < 1e-4);

  // Simulate multi-step wheel zoom out back to initial zoom
  for (let i = 0; i < 6; i++) {
    tr = computeZoomAtTransform(tr, focusPt, 1 / 1.25);
  }
  assert.ok(Math.abs(tr.k - 1) < 1e-6);
  assert.ok(Math.abs(tr.x) < 1e-4);
  assert.ok(Math.abs(tr.y) < 1e-4);
});

test('Center button zoom-in and zoom-out symmetry (+ / -)', () => {
  let tr: TransformState = { x: 0, y: 0, k: 1 };
  for (let i = 0; i < 5; i++) {
    tr = computeZoomByCenterTransform(tr, 1.45);
  }
  assert.ok(tr.k > 6 && tr.k <= MAX_ZOOM);

  for (let i = 0; i < 5; i++) {
    tr = computeZoomByCenterTransform(tr, 1 / 1.45);
  }
  assert.ok(Math.abs(tr.k - 1) < 1e-5);
  assert.ok(Math.abs(tr.x) < 1e-4);
  assert.ok(Math.abs(tr.y) < 1e-4);

  // Over-zooming out clamps cleanly at 1.0x centered
  const overOut = computeZoomByCenterTransform({ x: 0, y: 0, k: 1 }, 1 / 1.45);
  assert.equal(overOut.k, 1);
  assert.equal(overOut.x, 0);
  assert.equal(overOut.y, 0);
});

test('LOD buckets transition monotonically across zoom tiers', () => {
  assert.equal(getLodBucket(1.0), 0);
  assert.equal(getLodBucket(1.54), 0);
  assert.equal(getLodBucket(1.55), 1);
  assert.equal(getLodBucket(1.99), 1);
  assert.equal(getLodBucket(2.0), 2);
  assert.equal(getLodBucket(2.89), 2);
  assert.equal(getLodBucket(2.9), 3);
  assert.equal(getLodBucket(3.79), 3);
  assert.equal(getLodBucket(3.8), 4);
  assert.equal(getLodBucket(12.0), 4);
});

test('Viewport culling filters distant districts cleanly when zoomed into Izmir or Ankara', () => {
  const proj = geoMercator().fitExtent(
    [
      [44, 34],
      [SVG_WIDTH - 44, SVG_HEIGHT - 36],
    ],
    provincesJson as any
  );
  const pathGen = geoPath(proj);

  const projectedDistricts = districtsJson.features.map((f) => {
    const b = pathGen.bounds(f as any);
    return {
      id: f.properties.id,
      provinceId: f.properties.provinceId,
      minX: b[0][0],
      minY: b[0][1],
      maxX: b[1][0],
      maxY: b[1][1],
    };
  });

  // Zoom 4.5x centered on Izmir (27.14°E, 38.42°N)
  const izmirPt = proj([27.14, 38.42]);
  assert.ok(izmirPt);
  const izmirZoom = clampTransform(
    SVG_WIDTH / 2 - izmirPt[0] * 4.5,
    SVG_HEIGHT / 2 - izmirPt[1] * 4.5,
    4.5
  );
  const izmirBounds = computeVisibleBounds(izmirZoom);
  const visibleIzmir = projectedDistricts.filter(
    (d) =>
      d.maxX >= izmirBounds.minX &&
      d.minX <= izmirBounds.maxX &&
      d.maxY >= izmirBounds.minY &&
      d.minY <= izmirBounds.maxY
  );

  // Must dramatically cull the 979 SVG district paths while keeping Izmir's own districts
  assert.ok(visibleIzmir.length > 20 && visibleIzmir.length < 240, `Unexpected culled count: ${visibleIzmir.length}`);
  assert.ok(visibleIzmir.some((d) => d.provinceId === '35'), 'Izmir province districts must be visible');
  assert.ok(!visibleIzmir.some((d) => d.provinceId === '76'), 'Far eastern Igdir should be culled at Izmir 4.5x');
});

test('Dataset analysis and projection performance stays fast without UI blocking', () => {
  const t0 = performance.now();
  const proj = geoMercator().fitExtent(
    [
      [44, 34],
      [SVG_WIDTH - 44, SVG_HEIGHT - 36],
    ],
    provincesJson as any
  );
  const pathGen = geoPath(proj);

  let validCount = 0;
  for (const d of districtsJson.features) {
    assert.ok(d.properties.centroid);
    const res = analyzeLocation({
      id: d.properties.id,
      name: d.properties.name,
      provinceId: d.properties.provinceId,
      provinceName: d.properties.provinceName,
      lon: d.properties.centroid[0],
      lat: d.properties.centroid[1],
      isDistrict: true,
    });
    const pathStr = pathGen(d as any);
    if (Number.isFinite(res.windSpeed100m) && res.windSpeed100m > 0 && pathStr) validCount++;
  }
  const elapsedMs = performance.now() - t0;

  assert.equal(validCount, 979);
  assert.ok(elapsedMs < 1500, `District analysis + projection took too long: ${elapsedMs.toFixed(1)}ms`);
});
