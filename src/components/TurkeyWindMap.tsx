import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import type { Lang, TranslationDict } from '../i18n/translations';
import type { AtlasDataset } from '../data/useGeoData';
import {
  ANATOLIAN_PEAKS,
  MOUNTAIN_RIDGES,
  SUPPLEMENTAL_RIVERS,
  VEGETATION_ZONES,
  WIND_CORRIDORS,
  localizeLakeName,
  localizeRiverName,
} from '../data/geographyFeatures';
import {
  SVG_HEIGHT,
  SVG_WIDTH,
  clampTransform,
  computeVisibleBounds,
  computeZoomAtTransform,
  computeZoomByCenterTransform,
  getLodBucket,
  type TransformState,
  type ViewBoxBounds,
} from '../data/mapViewport';
import {
  getActivePayback,
  formatPayback,
  getActivePowerDensity,
  getActiveScore,
  getActiveVerdict,
  getBiomeColor,
  getFeasibilityColor,
  getPaybackColor,
  getWindSpeedColor,
  type MapColorMode,
  type TurbineScale,
  type VerdictKey,
  type WindAnalysisResult,
} from '../data/windEngine';

export interface MapLayerToggles {
  borders: boolean;
  districts: boolean;
  rivers: boolean;
  mountains: boolean;
  vegetation: boolean;
  windCorridors: boolean;
  labels: boolean;
}

interface SvgMetrics {
  left: number;
  top: number;
  fitScale: number;
  offsetX: number;
  offsetY: number;
}

interface TurkeyWindMapProps {
  dataset: AtlasDataset;
  t: TranslationDict;
  lang: Lang;
  isDark: boolean;
  scale: TurbineScale;
  mapMode: MapColorMode;
  layers: MapLayerToggles;
  selectedProvinceId: string | null;
  selectedDistrictId: string | null;
  flyToTrigger: { lon: number; lat: number; zoom: number; nonce: number } | null;
  onSelectProvince: (provinceId: string) => void;
  onSelectDistrict: (districtId: string, provinceId: string) => void;
  onResetSelection: () => void;
}

const OVERVIEW_PROVINCE_IDS = new Set([
  '34', '06', '35', '07', '42', '63', '01', '16', '25', '65', '21', '61', '55', '38', '27', '48', '33', '44', '17', '10', '31', 'NCY',
]);

function verdictText(v: VerdictKey, t: TranslationDict): string {
  switch (v) {
    case 'optimal': return t.verdictOptimal;
    case 'suitable': return t.verdictSuitable;
    case 'moderate': return t.verdictModerate;
    case 'marginal': return t.verdictMarginal;
    case 'unsuitable': return t.verdictUnsuitable;
  }
}

function buildRidgeHachures(projectedPts: [number, number][], tickLen: number): string {
  if (projectedPts.length < 2) return '';
  let d = '';
  for (let i = 0; i < projectedPts.length - 1; i++) {
    const [x1, y1] = projectedPts[i];
    const [x2, y2] = projectedPts[i + 1];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) continue;
    const nx = -dy / len;
    const ny = dx / len;
    const steps = Math.max(2, Math.floor(len / 8));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const px = x1 + dx * f;
      const py = y1 + dy * f;
      const tLen = tickLen * (0.75 + 0.35 * Math.sin(s * 1.7 + i));
      d += `M${(px - nx * tLen).toFixed(1)},${(py - ny * tLen).toFixed(1)}L${(px + nx * tLen).toFixed(1)},${(py + ny * tLen).toFixed(1)}`;
    }
  }
  return d;
}

export function TurkeyWindMap({
  dataset,
  t,
  lang,
  isDark,
  scale,
  mapMode,
  layers,
  selectedProvinceId,
  selectedDistrictId,
  flyToTrigger,
  onSelectProvince,
  onSelectDistrict,
  onResetSelection,
}: TurkeyWindMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const mapGroupRef = useRef<SVGGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const cursorLabelRef = useRef<HTMLSpanElement>(null);
  const zoomLabelRef = useRef<HTMLSpanElement>(null);

  const transformRef = useRef<TransformState>({ x: 0, y: 0, k: 1 });
  const targetTransformRef = useRef<TransformState>({ x: 0, y: 0, k: 1 });
  const isAnimatingRef = useRef(false);
  const animFrameRef = useRef<number | null>(null);
  const lodTimerRef = useRef<number | null>(null);
  const wheelEndTimerRef = useRef<number | null>(null);
  const wheelRafRef = useRef<number | null>(null);
  const moveRafRef = useRef<number | null>(null);
  const pendingWheelRef = useRef<{ factor: number; clientX: number; clientY: number } | null>(null);
  const isInteractingRef = useRef(false);
  const svgMetricsRef = useRef<SvgMetrics | null>(null);

  const [lodState, setLodState] = useState<{ lod: number; k: number; viewBounds: ViewBoxBounds }>({
    lod: 0,
    k: 1,
    viewBounds: { minX: -80, minY: -80, maxX: SVG_WIDTH + 80, maxY: SVG_HEIGHT + 80 },
  });

  const [hoveredItem, setHoveredItem] = useState<WindAnalysisResult | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());

  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origTx: number;
    origTy: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, origTx: 0, origTy: 0, moved: false });

  const { projection, pathGen } = useMemo(() => {
    const fc = {
      type: 'FeatureCollection' as const,
      features: dataset.provinces,
    };
    const proj = geoMercator().fitExtent(
      [
        [44, 34],
        [SVG_WIDTH - 44, SVG_HEIGHT - 36],
      ],
      fc
    );
    const pg = geoPath(proj);
    return { projection: proj, pathGen: pg };
  }, [dataset.provinces]);

  const updateSvgMetrics = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const fitScale = Math.min(rect.width / SVG_WIDTH, rect.height / SVG_HEIGHT);
    svgMetricsRef.current = {
      left: rect.left,
      top: rect.top,
      fitScale,
      offsetX: (rect.width - SVG_WIDTH * fitScale) / 2,
      offsetY: (rect.height - SVG_HEIGHT * fitScale) / 2,
    };
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    updateSvgMetrics();
    const ro = new ResizeObserver(updateSvgMetrics);
    ro.observe(svg);
    window.addEventListener('resize', updateSvgMetrics, { passive: true });
    window.addEventListener('scroll', updateSvgMetrics, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSvgMetrics);
      window.removeEventListener('scroll', updateSvgMetrics);
    };
  }, [updateSvgMetrics]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (wheelRafRef.current) cancelAnimationFrame(wheelRafRef.current);
      if (moveRafRef.current) cancelAnimationFrame(moveRafRef.current);
      if (lodTimerRef.current) window.clearTimeout(lodTimerRef.current);
      if (wheelEndTimerRef.current) window.clearTimeout(wheelEndTimerRef.current);
    };
  }, []);

  const syncLod = useCallback((tr: TransformState, immediate = false) => {
    const nextLod = getLodBucket(tr.k);
    const fineK = Math.max(1, Number(tr.k.toFixed(2)));

    if (immediate) {
      if (lodTimerRef.current) window.clearTimeout(lodTimerRef.current);
      setLodState({ lod: nextLod, k: fineK, viewBounds: computeVisibleBounds(tr) });
      return;
    }

    // Only force an immediate React LOD commit while zooming if crossing an LOD tier boundary;
    // defer fine scale/bounds re-renders until the wheel/pinch gesture pauses.
    setLodState((prev) => {
      if (prev.lod !== nextLod) {
        return { lod: nextLod, k: Math.max(1, Math.round(tr.k * 2) / 2), viewBounds: computeVisibleBounds(tr) };
      }
      return prev;
    });

    if (lodTimerRef.current) window.clearTimeout(lodTimerRef.current);
    lodTimerRef.current = window.setTimeout(() => {
      const cur = transformRef.current;
      setLodState({
        lod: getLodBucket(cur.k),
        k: Math.max(1, Number(cur.k.toFixed(2))),
        viewBounds: computeVisibleBounds(cur),
      });
    }, 85);
  }, []);

  const applyTransformDom = useCallback(
    (tr: TransformState) => {
      transformRef.current = tr;
      if (mapGroupRef.current) {
        mapGroupRef.current.setAttribute(
          'transform',
          `translate(${tr.x.toFixed(2)}, ${tr.y.toFixed(2)}) scale(${tr.k.toFixed(4)})`
        );
      }
      if (zoomLabelRef.current) {
        zoomLabelRef.current.textContent = `${t.zoomLevelLabel}: ${tr.k.toFixed(1)}x`;
      }
    },
    [t.zoomLevelLabel]
  );

  const animateTo = useCallback(
    (target: TransformState) => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      targetTransformRef.current = target;
      isAnimatingRef.current = true;
      const start = { ...transformRef.current };
      const startTime = performance.now();
      const duration = 280;

      const step = (now: number) => {
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / duration);
        const ease = 1 - Math.pow(1 - p, 3);
        const next = clampTransform(
          start.x + (target.x - start.x) * ease,
          start.y + (target.y - start.y) * ease,
          start.k + (target.k - start.k) * ease
        );
        applyTransformDom(next);
        if (p < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          isAnimatingRef.current = false;
          syncLod(next, true);
        }
      };
      animFrameRef.current = requestAnimationFrame(step);
    },
    [applyTransformDom, syncLod]
  );

  useEffect(() => {
    if (zoomLabelRef.current) {
      zoomLabelRef.current.textContent = `${t.zoomLevelLabel}: ${transformRef.current.k.toFixed(1)}x`;
    }
  }, [t.zoomLevelLabel]);

  useEffect(() => {
    if (!flyToTrigger) return;
    if (flyToTrigger.zoom <= 1.01) {
      animateTo({ x: 0, y: 0, k: 1 });
      return;
    }
    const pt = projection([flyToTrigger.lon, flyToTrigger.lat]);
    if (!pt) return;
    const k = flyToTrigger.zoom;
    const tx = SVG_WIDTH / 2 - pt[0] * k;
    const ty = SVG_HEIGHT / 2 - pt[1] * k;
    animateTo(clampTransform(tx, ty, k));
  }, [flyToTrigger, projection, animateTo]);

  const precomputed = useMemo(() => {
    const neighborPaths = dataset.neighbors.map((f, idx) => ({
      id: `${f.properties.code}-${idx}`,
      name: f.properties.name,
      d: pathGen(f) || '',
    }));

    const neighborCyprusPath = dataset.neighborCyprus
      ? { id: 'neighbor-cyprus', d: pathGen(dataset.neighborCyprus) || '' }
      : null;

    const provincePaths = dataset.provinces
      .map((f) => {
        const centroid = f.properties.centroid ? projection(f.properties.centroid) : null;
        const c = centroid || pathGen.centroid(f);
        return {
          props: f.properties,
          d: pathGen(f) || '',
          cx: Number.isFinite(c[0]) ? c[0] : 0,
          cy: Number.isFinite(c[1]) ? c[1] : 0,
          isOverview: OVERVIEW_PROVINCE_IDS.has(f.properties.id),
        };
      })
      .sort((a, b) => Number(b.isOverview) - Number(a.isOverview));

    const districtPaths = dataset.districts
      .map((f) => {
        const centroid = f.properties.centroid ? projection(f.properties.centroid) : null;
        const c = centroid || pathGen.centroid(f);
        const b = pathGen.bounds(f);
        const minX = Number.isFinite(b[0][0]) ? b[0][0] : 0;
        const minY = Number.isFinite(b[0][1]) ? b[0][1] : 0;
        const maxX = Number.isFinite(b[1][0]) ? b[1][0] : 0;
        const maxY = Number.isFinite(b[1][1]) ? b[1][1] : 0;
        return {
          props: f.properties,
          d: pathGen(f) || '',
          cx: Number.isFinite(c[0]) ? c[0] : 0,
          cy: Number.isFinite(c[1]) ? c[1] : 0,
          minX,
          minY,
          maxX,
          maxY,
          area: Math.max(0, (maxX - minX) * (maxY - minY)),
        };
      })
      .sort((a, b) => b.area - a.area);

    const riverPaths = [
      ...dataset.physical.rivers.features.map((f, idx) => {
        const b = pathGen.bounds(f);
        return {
          id: `rv-${idx}`,
          name: f.properties.name,
          nameTr: f.properties.name,
          nameEn: f.properties.name,
          scalerank: f.properties.scalerank,
          d: pathGen(f) || '',
          mx: (b[0][0] + b[1][0]) / 2,
          my: (b[0][1] + b[1][1]) / 2,
          minX: b[0][0],
          minY: b[0][1],
          maxX: b[1][0],
          maxY: b[1][1],
          isSupplemental: false,
        };
      }),
      ...SUPPLEMENTAL_RIVERS.map((r) => {
        const line = {
          type: 'Feature' as const,
          properties: {},
          geometry: { type: 'LineString' as const, coordinates: r.coords },
        };
        const d = pathGen(line) || '';
        const b = pathGen.bounds(line);
        const mid = r.coords[Math.floor(r.coords.length / 2)];
        const mPt = projection(mid) || [0, 0];
        return {
          id: r.id,
          nameTr: r.nameTr,
          nameEn: r.nameEn,
          name: r.nameTr,
          scalerank: r.scalerank,
          d,
          mx: mPt[0],
          my: mPt[1],
          minX: b[0][0],
          minY: b[0][1],
          maxX: b[1][0],
          maxY: b[1][1],
          isSupplemental: true,
        };
      }),
    ];

    const lakePaths = dataset.physical.lakes.features.map((f, idx) => {
      const c = pathGen.centroid(f);
      return {
        id: `lake-${idx}`,
        name: f.properties.name,
        d: pathGen(f) || '',
        cx: Number.isFinite(c[0]) ? c[0] : 0,
        cy: Number.isFinite(c[1]) ? c[1] : 0,
      };
    });

    const ridgePaths = MOUNTAIN_RIDGES.map((r) => {
      const projPts = r.coords
        .map((c) => projection(c))
        .filter((p): p is [number, number] => Boolean(p));
      const spineD = projPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
      const hachureD = buildRidgeHachures(projPts, r.widthClass === 'major' ? 5.0 : 3.5);
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const [px, py] of projPts) {
        if (px < minX) minX = px;
        if (py < minY) minY = py;
        if (px > maxX) maxX = px;
        if (py > maxY) maxY = py;
      }
      return { ...r, spineD, hachureD, minX: minX - 10, minY: minY - 10, maxX: maxX + 10, maxY: maxY + 10 };
    });

    const peakPoints = ANATOLIAN_PEAKS.map((pk) => {
      const pt = projection([pk.lon, pk.lat]) || [0, 0];
      return { ...pk, px: pt[0], py: pt[1] };
    });

    const vegetationPaths = VEGETATION_ZONES.map((vz) => {
      const poly = {
        type: 'Feature' as const,
        properties: {},
        geometry: { type: 'Polygon' as const, coordinates: [vz.ring] },
      };
      const c = pathGen.centroid(poly);
      return {
        ...vz,
        d: pathGen(poly) || '',
        cx: Number.isFinite(c[0]) ? c[0] : 0,
        cy: Number.isFinite(c[1]) ? c[1] : 0,
      };
    });

    const corridorPaths = WIND_CORRIDORS.map((wc) => {
      const projPts = wc.coords
        .map((c) => projection(c))
        .filter((p): p is [number, number] => Boolean(p));
      let d = '';
      if (projPts.length >= 2) {
        d = `M${projPts[0][0].toFixed(1)},${projPts[0][1].toFixed(1)}`;
        for (let i = 1; i < projPts.length - 1; i++) {
          const xc = (projPts[i][0] + projPts[i + 1][0]) / 2;
          const yc = (projPts[i][1] + projPts[i + 1][1]) / 2;
          d += ` Q${projPts[i][0].toFixed(1)},${projPts[i][1].toFixed(1)} ${xc.toFixed(1)},${yc.toFixed(1)}`;
        }
        const last = projPts[projPts.length - 1];
        d += ` L${last[0].toFixed(1)},${last[1].toFixed(1)}`;
      }
      const midPt = projPts[Math.floor(projPts.length / 2)] || [0, 0];
      return { ...wc, d, mx: midPt[0], my: midPt[1] };
    });

    const graticuleLines: { id: string; d: string }[] = [];
    for (let lon = 26; lon <= 44; lon += 2) {
      const pts: [number, number][] = [];
      for (let lat = 34; lat <= 43; lat += 1) {
        const p = projection([lon, lat]);
        if (p) pts.push(p);
      }
      if (pts.length > 1) {
        graticuleLines.push({
          id: `lon-${lon}`,
          d: pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(''),
        });
      }
    }
    for (let lat = 35; lat <= 42; lat += 1) {
      const pts: [number, number][] = [];
      for (let lon = 24; lon <= 46; lon += 2) {
        const p = projection([lon, lat]);
        if (p) pts.push(p);
      }
      if (pts.length > 1) {
        graticuleLines.push({
          id: `lat-${lat}`,
          d: pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(''),
        });
      }
    }

    const seaLabels = [
      { id: 'sea-black', lon: 34.8, lat: 42.65, text: t.seaBlackSea },
      { id: 'sea-marmara', lon: 28.25, lat: 40.72, text: t.seaMarmara },
      { id: 'sea-aegean', lon: 25.15, lat: 38.25, text: t.seaAegean },
      { id: 'sea-med', lon: 30.9, lat: 35.45, text: t.seaMed },
    ].map((s) => {
      const pt = projection([s.lon, s.lat]) || [0, 0];
      return { ...s, px: pt[0], py: pt[1] };
    });

    return {
      neighborPaths,
      neighborCyprusPath,
      provincePaths,
      districtPaths,
      riverPaths,
      lakePaths,
      ridgePaths,
      peakPoints,
      vegetationPaths,
      corridorPaths,
      graticuleLines,
      seaLabels,
    };
  }, [dataset, pathGen, projection, t.seaBlackSea, t.seaMarmara, t.seaAegean, t.seaMed]);

  // Precompute province and district fill colors only when analytical layer/theme changes (never on zoom/pan)
  const { provinceFillMap, districtFillMap } = useMemo(() => {
    const fallback = isDark ? '#2A332F' : '#DDD4C3';
    const resolveColor = (analysis: WindAnalysisResult | undefined): string => {
      if (!analysis) return fallback;
      switch (mapMode) {
        case 'feasibility':
          return getFeasibilityColor(getActiveScore(analysis, scale));
        case 'windSpeed':
          return getWindSpeedColor(analysis.windSpeed100m);
        case 'payback':
          return getPaybackColor(getActivePayback(analysis, scale));
        case 'topography':
          return getBiomeColor(analysis.biome);
      }
    };

    const pMap = new Map<string, string>();
    for (const p of dataset.provinces) {
      pMap.set(p.properties.id, resolveColor(dataset.provinceAnalysis.get(p.properties.id)));
    }
    const dMap = new Map<string, string>();
    for (const d of dataset.districts) {
      dMap.set(d.properties.id, resolveColor(dataset.districtAnalysis.get(d.properties.id)));
    }
    return { provinceFillMap: pMap, districtFillMap: dMap };
  }, [dataset, mapMode, scale, isDark]);

  const clientToSvgPoint = useCallback(
    (clientX: number, clientY: number): [number, number] | null => {
      let m = svgMetricsRef.current;
      if (!m) {
        updateSvgMetrics();
        m = svgMetricsRef.current;
      }
      if (!m || !m.fitScale) return null;
      return [(clientX - m.left - m.offsetX) / m.fitScale, (clientY - m.top - m.offsetY) / m.fitScale];
    },
    [updateSvgMetrics]
  );

  const zoomAt = useCallback(
    (clientX: number, clientY: number, factor: number) => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        isAnimatingRef.current = false;
      }
      const pt = clientToSvgPoint(clientX, clientY);
      if (!pt) return;
      const next = computeZoomAtTransform(transformRef.current, pt, factor);
      targetTransformRef.current = next;
      applyTransformDom(next);
      syncLod(next, false);
    },
    [clientToSvgPoint, applyTransformDom, syncLod]
  );

  useEffect(() => {
    const el = svgRef.current?.parentElement;
    if (!el) return;
    let lastScale = 1;

    const flushWheelZoom = () => {
      wheelRafRef.current = null;
      const pending = pendingWheelRef.current;
      if (!pending) return;
      pendingWheelRef.current = null;
      zoomAt(pending.clientX, pending.clientY, pending.factor);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      isInteractingRef.current = true;
      if (hoveredIdRef.current) {
        hoveredIdRef.current = null;
        setHoveredItem(null);
      }

      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 120 : 1);
      const speed = e.ctrlKey ? 0.01 : 0.0016;
      const stepFactor = Math.exp(-Math.max(-100, Math.min(100, delta)) * speed);

      if (pendingWheelRef.current) {
        pendingWheelRef.current.factor *= stepFactor;
        pendingWheelRef.current.clientX = e.clientX;
        pendingWheelRef.current.clientY = e.clientY;
      } else {
        pendingWheelRef.current = { factor: stepFactor, clientX: e.clientX, clientY: e.clientY };
      }

      if (!wheelRafRef.current) {
        wheelRafRef.current = requestAnimationFrame(flushWheelZoom);
      }

      if (wheelEndTimerRef.current) window.clearTimeout(wheelEndTimerRef.current);
      wheelEndTimerRef.current = window.setTimeout(() => {
        isInteractingRef.current = false;
      }, 110);
    };

    const onGestureStart = (e: Event) => {
      e.preventDefault();
      lastScale = 1;
      isInteractingRef.current = true;
    };

    const onGestureChange = (e: Event) => {
      e.preventDefault();
      if (pointersRef.current.size > 0) return;
      const g = e as Event & { scale: number; clientX: number; clientY: number };
      const ratio = lastScale > 0 && Number.isFinite(g.scale) && g.scale > 0 ? g.scale / lastScale : 1;
      zoomAt(g.clientX, g.clientY, ratio);
      lastScale = g.scale > 0 ? g.scale : lastScale;
    };

    const onGestureEnd = () => {
      isInteractingRef.current = false;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('gesturestart', onGestureStart, { passive: false });
    el.addEventListener('gesturechange', onGestureChange, { passive: false });
    el.addEventListener('gestureend', onGestureEnd, { passive: true });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('gesturestart', onGestureStart);
      el.removeEventListener('gesturechange', onGestureChange);
      el.removeEventListener('gestureend', onGestureEnd);
    };
  }, [zoomAt]);

  const handlePointerDown = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    updateSvgMetrics();
    if (e.pointerType === 'touch') {
      if (e.isPrimary) pointersRef.current.clear();
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointersRef.current.size > 1) {
        dragStateRef.current.active = false;
        dragStateRef.current.moved = true;
        isInteractingRef.current = true;
        return;
      }
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      isAnimatingRef.current = false;
    }
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origTx: transformRef.current.x,
      origTy: transformRef.current.y,
      moved: false,
    };
  }, [updateSvgMetrics]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      pointerPosRef.current = { x: e.clientX, y: e.clientY };

      const pointers = pointersRef.current;
      const prev = pointers.get(e.pointerId);
      if (prev) {
        const before = Array.from(pointers.values());
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2) {
          const after = Array.from(pointers.values());
          const dist = (p: typeof after) => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
          const d0 = dist(before);
          if (d0 > 0) {
            zoomAt((after[0].x + after[1].x) / 2, (after[0].y + after[1].y) / 2, dist(after) / d0);
          }
          return;
        }
      }

      const ds = dragStateRef.current;
      if (ds.active) {
        const dx = e.clientX - ds.startX;
        const dy = e.clientY - ds.startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          if (!ds.moved) {
            e.currentTarget.setPointerCapture(e.pointerId);
            isInteractingRef.current = true;
            if (hoveredIdRef.current) {
              hoveredIdRef.current = null;
              setHoveredItem(null);
            }
          }
          ds.moved = true;
        }
        if (ds.moved) {
          const fitScale = svgMetricsRef.current?.fitScale || 1;
          const next = clampTransform(ds.origTx + dx / fitScale, ds.origTy + dy / fitScale, transformRef.current.k);
          targetTransformRef.current = next;
          applyTransformDom(next);
          return;
        }
      }

      if (!moveRafRef.current) {
        moveRafRef.current = requestAnimationFrame(() => {
          moveRafRef.current = null;
          const { x, y } = pointerPosRef.current;
          if (tooltipRef.current && hoveredIdRef.current) {
            const tx = Math.min(window.innerWidth - 235, x + 14);
            const ty = Math.max(60, y - 12);
            tooltipRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
          }
          if (cursorLabelRef.current && projection.invert && !isInteractingRef.current) {
            const pt = clientToSvgPoint(x, y);
            if (pt) {
              const cur = transformRef.current;
              const geo = projection.invert([(pt[0] - cur.x) / cur.k, (pt[1] - cur.y) / cur.k]);
              if (geo && Number.isFinite(geo[0]) && Number.isFinite(geo[1])) {
                cursorLabelRef.current.textContent = `· ${geo[1].toFixed(2)}°N, ${geo[0].toFixed(2)}°E`;
              }
            }
          }
        });
      }
    },
    [clientToSvgPoint, applyTransformDom, projection, zoomAt]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      pointersRef.current.delete(e.pointerId);
      isInteractingRef.current = pointersRef.current.size > 0;
      if (dragStateRef.current.active) {
        const wasMoved = dragStateRef.current.moved;
        dragStateRef.current.active = false;
        try {
          (e.currentTarget as Element).releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        if (wasMoved) {
          if (transformRef.current.k >= 1.55) {
            syncLod(transformRef.current, true);
          }
          window.setTimeout(() => {
            dragStateRef.current.moved = false;
          }, 0);
        }
      }
    },
    [syncLod]
  );

  const zoomByCenter = useCallback(
    (factor: number) => {
      const base = isAnimatingRef.current ? targetTransformRef.current : transformRef.current;
      animateTo(computeZoomByCenterTransform(base, factor));
    },
    [animateTo]
  );

  const handleHoverEnter = useCallback((analysis: WindAnalysisResult | undefined) => {
    if (!analysis || isInteractingRef.current) return;
    if (hoveredIdRef.current === analysis.id) return;
    hoveredIdRef.current = analysis.id;
    setHoveredItem(analysis);
    if (tooltipRef.current) {
      const tx = Math.min(window.innerWidth - 235, pointerPosRef.current.x + 14);
      const ty = Math.max(60, pointerPosRef.current.y - 12);
      tooltipRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    }
  }, []);

  const handleHoverLeave = useCallback(() => {
    if (!hoveredIdRef.current) return;
    hoveredIdRef.current = null;
    setHoveredItem(null);
  }, []);

  const handleProvinceClick = useCallback(
    (provinceId: string) => {
      if (dragStateRef.current.moved) return;
      onSelectProvince(provinceId);
    },
    [onSelectProvince]
  );

  const handleDistrictClick = useCallback(
    (districtId: string, provinceId: string) => {
      if (dragStateRef.current.moved) return;
      onSelectDistrict(districtId, provinceId);
    },
    [onSelectDistrict]
  );

  const legendItems = useMemo(() => {
    if (mapMode === 'feasibility') {
      return [
        { color: '#1B6B45', label: `${t.verdictOptimal} (82–100)` },
        { color: '#4B8B63', label: `${t.verdictSuitable} (66–81)` },
        { color: '#9B998E', label: `${t.verdictModerate} (50–65)` },
        { color: '#C2594B', label: `${t.verdictMarginal} (34–49)` },
        { color: '#982727', label: `${t.verdictUnsuitable} (<34)` },
      ];
    }
    if (mapMode === 'windSpeed') {
      return [
        { color: '#1B6B45', label: '≥ 7.8 m/s' },
        { color: '#3E7F57', label: '7.1–7.8' },
        { color: '#679B79', label: '6.4–7.1' },
        { color: '#9B998E', label: '5.8–6.4' },
        { color: '#C2594B', label: '5.2–5.8' },
        { color: '#982727', label: '< 5.2 m/s' },
      ];
    }
    if (mapMode === 'payback') {
      return [
        { color: '#1B6B45', label: `≤ 7.0 ${t.unitYears}` },
        { color: '#4B8B63', label: `7.1–9.0 ${t.unitYears}` },
        { color: '#9B998E', label: `9.1–12 ${t.unitYears}` },
        { color: '#C2594B', label: `12.1–18 ${t.unitYears}` },
        { color: '#982727', label: `> 18 ${t.unitYears}` },
      ];
    }
    return [
      { color: '#2F5E46', label: lang === 'tr' ? 'Orman (z₀=0.65m)' : 'Forest (z₀=0.65m)' },
      { color: '#5D7D53', label: lang === 'tr' ? 'Maki (z₀=0.30m)' : 'Maquis (z₀=0.30m)' },
      { color: '#7B8F63', label: lang === 'tr' ? 'Zeytinlik (z₀=0.22m)' : 'Olives (z₀=0.22m)' },
      { color: '#B7AF9C', label: lang === 'tr' ? 'Bozkır (z₀=0.05m)' : 'Steppe (z₀=0.05m)' },
      { color: '#C4AE97', label: lang === 'tr' ? 'Ova (z₀=0.04m)' : 'Plain (z₀=0.04m)' },
      { color: '#9E9C94', label: lang === 'tr' ? 'Alpin (z₀=0.12m)' : 'Alpine (z₀=0.12m)' },
    ];
  }, [mapMode, t, lang]);

  return (
    <div
      className="relative w-full h-full bg-[#D8E4E8] dark:bg-[#0F1D24] overflow-hidden select-none"
      onMouseLeave={() => {
        hoveredIdRef.current = null;
        setHoveredItem(null);
        if (cursorLabelRef.current) cursorLabelRef.current.textContent = '';
      }}
    >
      {/* Top-right Zoom & Reset Controls */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1 bg-[#FCFBF7]/95 dark:bg-[#181F1D]/95 border border-[#D8D0C1] dark:border-[#2E3834] rounded p-1 shadow-xs">
        <button
          type="button"
          onClick={() => zoomByCenter(1.45)}
          title={t.zoomIn}
          aria-label={t.zoomIn}
          className="w-8 h-8 flex items-center justify-center rounded text-[#1C2321] dark:text-[#ECE9E0] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => zoomByCenter(1 / 1.45)}
          title={t.zoomOut}
          aria-label={t.zoomOut}
          className="w-8 h-8 flex items-center justify-center rounded text-[#1C2321] dark:text-[#ECE9E0] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28] transition-colors cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <div className="h-px bg-[#D8D0C1] dark:bg-[#2E3834] mx-1" />
        <button
          type="button"
          onClick={() => {
            animateTo({ x: 0, y: 0, k: 1 });
            onResetSelection();
          }}
          title={t.resetView}
          aria-label={t.resetView}
          className="w-8 h-8 flex items-center justify-center rounded text-[#1C2321] dark:text-[#ECE9E0] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Vector Cartography Canvas */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={(e) => {
          const pt = clientToSvgPoint(e.clientX, e.clientY);
          if (!pt) return;
          const base = isAnimatingRef.current ? targetTransformRef.current : transformRef.current;
          animateTo(computeZoomAtTransform(base, pt, 1.85));
        }}
      >
        <defs>
          <pattern id="pat-blackSeaForest" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M4 10 L6.5 4 L9 10 Z" fill="#1A4230" fillOpacity="0.55" />
            <path d="M10 12 L11.8 7.5 L13.5 12 Z" fill="#23543E" fillOpacity="0.45" />
          </pattern>
          <pattern id="pat-medMaquis" width="16" height="14" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="5" r="1.3" fill="#3B5B35" fillOpacity="0.4" />
            <path d="M11 5 L12.5 2 L14 5 Z" fill="#3B5B35" fillOpacity="0.42" />
          </pattern>
          <pattern id="pat-aegeanOlive" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="1.1" fill="#526938" fillOpacity="0.38" />
            <circle cx="11" cy="10" r="1.1" fill="#526938" fillOpacity="0.35" />
          </pattern>
          <pattern id="pat-steppe" width="16" height="12" patternUnits="userSpaceOnUse">
            <path d="M2 5 L6 5 M9 10 L14 10" stroke="#7A6538" strokeWidth="0.6" strokeOpacity="0.3" />
          </pattern>
          <pattern id="pat-semiAridPlain" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="0.55" fill="#855E2D" fillOpacity="0.35" />
            <circle cx="9" cy="8" r="0.55" fill="#855E2D" fillOpacity="0.35" />
          </pattern>
          <pattern id="pat-alpine" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M2 10 L5 6 L8 10" stroke="#57534E" strokeWidth="0.65" fill="none" strokeOpacity="0.35" />
          </pattern>
          <marker
            id="wind-arrow-light"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 9 5 L 1 8.5 L 3 5 z" fill="#183A37" fillOpacity="0.82" />
          </marker>
          <marker
            id="wind-arrow-dark"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 9 5 L 1 8.5 L 3 5 z" fill="#BCE3D3" fillOpacity="0.88" />
          </marker>
        </defs>

        <rect width={SVG_WIDTH} height={SVG_HEIGHT} fill={isDark ? '#0F1D24' : '#D8E4E8'} />

        <g ref={mapGroupRef} transform="translate(0, 0) scale(1)" style={{ willChange: 'transform' }}>
          <MemoizedMapLayers
            precomputed={precomputed}
            dataset={dataset}
            provinceFillMap={provinceFillMap}
            districtFillMap={districtFillMap}
            mapMode={mapMode}
            lang={lang}
            isDark={isDark}
            layers={layers}
            selectedProvinceId={selectedProvinceId}
            selectedDistrictId={selectedDistrictId}
            lodState={lodState}
            onHoverEnter={handleHoverEnter}
            onHoverLeave={handleHoverLeave}
            onProvinceClick={handleProvinceClick}
            onDistrictClick={handleDistrictClick}
          />
        </g>

        {/* Cartographic Compass Rose */}
        <g transform="translate(46, 582)" pointerEvents="none" opacity={0.88}>
          <circle
            cx="0"
            cy="0"
            r="18"
            fill={isDark ? '#181F1D' : '#FCFBF7'}
            fillOpacity="0.92"
            stroke={isDark ? '#4A5751' : '#8C8374'}
            strokeWidth="0.9"
          />
          <polygon points="0,-14 3.2,-3 0,-5 -3.2,-3" fill={isDark ? '#ECE9E0' : '#1C2321'} />
          <polygon points="0,14 3.2,3 0,5 -3.2,3" fill={isDark ? '#7B8580' : '#8C8374'} />
          <polygon points="14,0 3,3 5,0 3,-3" fill={isDark ? '#7B8580' : '#8C8374'} />
          <polygon points="-14,0 -3,3 -5,0 -3,-3" fill={isDark ? '#7B8580' : '#8C8374'} />
          <text
            x="0"
            y="-20.5"
            textAnchor="middle"
            fontSize="8"
            fontWeight="700"
            fill={isDark ? '#ECE9E0' : '#1C2321'}
          >
            {lang === 'tr' ? 'K' : 'N'}
          </text>
        </g>
      </svg>

      {/* Bottom-Left Scale & Cursor Coordinates HUD */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2 bg-[#FCFBF7]/95 dark:bg-[#181F1D]/95 border border-[#D8D0C1] dark:border-[#2E3834] px-3 py-1.5 rounded text-[11px] font-mono-tabular text-[#4C5652] dark:text-[#CBD3CE]">
        <span ref={zoomLabelRef}>{t.zoomLevelLabel}: 1.0x</span>
        <span ref={cursorLabelRef} />
      </div>

      {/* Bottom-Right Map Legend */}
      <div className="pointer-events-none absolute bottom-3 right-3 z-10 bg-[#FCFBF7]/95 dark:bg-[#181F1D]/95 border border-[#D8D0C1] dark:border-[#2E3834] px-3 py-2 rounded max-w-md">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#353D39] dark:text-[#ECE9E0]">
          {legendItems.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5 whitespace-nowrap">
              <span
                className="w-2.5 h-2.5 rounded-xs border border-black/15 dark:border-white/15 shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Hover Tooltip */}
      <div
        ref={tooltipRef}
        className={`pointer-events-none fixed top-0 left-0 z-50 bg-[#1C2321] text-[#FCFBF7] px-3 py-2 rounded shadow-lg border border-[#3B4440] text-xs min-w-[215px] will-change-transform ${
          hoveredItem ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transform: 'translate3d(-9999px, -9999px, 0)' }}
      >
        {hoveredItem && (
          <>
            <div className="font-semibold text-sm leading-tight">
              {hoveredItem.name === 'Kuzey Kıbrıs' ? t.northernCyprus : hoveredItem.name}
            </div>
            <div className="text-[11px] text-[#C2C7C4] mb-1.5">
              {hoveredItem.isDistrict
                ? `${
                    hoveredItem.provinceName === 'Kuzey Kıbrıs'
                      ? t.northernCyprus
                      : hoveredItem.provinceName
                  } · ${lang === 'tr' ? hoveredItem.regionNameTr : hoveredItem.regionNameEn}`
                : lang === 'tr'
                ? hoveredItem.regionNameTr
                : hoveredItem.regionNameEn}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 font-mono-tabular text-[11px] border-t border-white/15 pt-1.5">
              <span className="text-[#C2C7C4]">{t.colVerdict}:</span>
              <span
                className={`text-right font-semibold ${
                  getActiveScore(hoveredItem, scale) >= 66
                    ? 'text-emerald-300'
                    : getActiveScore(hoveredItem, scale) >= 50
                    ? 'text-stone-300'
                    : 'text-red-300'
                }`}
              >
                {verdictText(getActiveVerdict(hoveredItem, scale), t)}
              </span>
              <span className="text-[#C2C7C4]">V₁₀₀:</span>
              <span className="text-right">{hoveredItem.windSpeed100m.toFixed(1)} m/s</span>
              <span className="text-[#C2C7C4]">WPD:</span>
              <span className="text-right">{getActivePowerDensity(hoveredItem, scale)} W/m²</span>
              <span className="text-[#C2C7C4]">{t.colPayback}:</span>
              <span className="text-right">
                {formatPayback(getActivePayback(hoveredItem, scale))} {t.unitYears}
              </span>
              <span className="text-[#C2C7C4]">{t.metricScore}:</span>
              <span className="text-right font-semibold">
                {getActiveScore(hoveredItem, scale)} / 100
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface MemoizedMapLayersProps {
  precomputed: {
    neighborPaths: { id: string; name: string; d: string }[];
    neighborCyprusPath: { id: string; d: string } | null;
    provincePaths: { props: any; d: string; cx: number; cy: number; isOverview: boolean }[];
    districtPaths: {
      props: any;
      d: string;
      cx: number;
      cy: number;
      minX: number;
      minY: number;
      maxX: number;
      maxY: number;
      area: number;
    }[];
    riverPaths: any[];
    lakePaths: { id: string; name: string; d: string; cx: number; cy: number }[];
    ridgePaths: any[];
    peakPoints: any[];
    vegetationPaths: any[];
    corridorPaths: any[];
    graticuleLines: { id: string; d: string }[];
    seaLabels: { id: string; text: string; px: number; py: number }[];
  };
  dataset: AtlasDataset;
  provinceFillMap: Map<string, string>;
  districtFillMap: Map<string, string>;
  mapMode: MapColorMode;
  lang: Lang;
  isDark: boolean;
  layers: MapLayerToggles;
  selectedProvinceId: string | null;
  selectedDistrictId: string | null;
  lodState: { lod: number; k: number; viewBounds: ViewBoxBounds };
  onHoverEnter: (analysis: WindAnalysisResult | undefined) => void;
  onHoverLeave: () => void;
  onProvinceClick: (provinceId: string) => void;
  onDistrictClick: (districtId: string, provinceId: string) => void;
}

const MemoizedMapLayers = React.memo(function MemoizedMapLayers({
  precomputed,
  dataset,
  provinceFillMap,
  districtFillMap,
  mapMode,
  lang,
  isDark,
  layers,
  selectedProvinceId,
  selectedDistrictId,
  lodState,
  onHoverEnter,
  onHoverLeave,
  onProvinceClick,
  onDistrictClick,
}: MemoizedMapLayersProps) {
  const { lod, k: quantK, viewBounds } = lodState;
  const approxK = Math.max(1, quantK);
  const invSqrtK = 1 / Math.sqrt(approxK);
  const invK = 1 / approxK;
  const showDistrictLayer = layers.districts && (lod >= 2 || selectedProvinceId !== null);

  const vegOpacity =
    mapMode === 'topography'
      ? Math.min(0.62, 0.32 + lod * 0.08)
      : Math.min(0.42, 0.08 + lod * 0.09);

  const visibleDistricts = useMemo(() => {
    if (!showDistrictLayer) return [];
    return precomputed.districtPaths.filter((d) => {
      const isInSel = d.props.provinceId === selectedProvinceId;
      if (lod < 2 && !isInSel) return false;
      if (lod >= 2) {
        if (
          d.maxX < viewBounds.minX ||
          d.minX > viewBounds.maxX ||
          d.maxY < viewBounds.minY ||
          d.minY > viewBounds.maxY
        ) {
          return false;
        }
      }
      return true;
    });
  }, [showDistrictLayer, precomputed.districtPaths, selectedProvinceId, lod, viewBounds]);

  // Event-delegated province handlers (eliminates 82 × 3 inline arrow functions per render)
  const handleProvGroupMove = useCallback(
    (e: React.MouseEvent<SVGGElement>) => {
      const target = e.target as Element | null;
      const pid = target?.getAttribute('data-pid');
      if (pid) onHoverEnter(dataset.provinceAnalysis.get(pid));
    },
    [dataset.provinceAnalysis, onHoverEnter]
  );

  const handleProvGroupClick = useCallback(
    (e: React.MouseEvent<SVGGElement>) => {
      const target = e.target as Element | null;
      const pid = target?.getAttribute('data-pid');
      if (pid) onProvinceClick(pid);
    },
    [onProvinceClick]
  );

  // Event-delegated district handlers (eliminates up to 979 × 3 inline arrow functions per render)
  const handleDistGroupMove = useCallback(
    (e: React.MouseEvent<SVGGElement>) => {
      const target = e.target as Element | null;
      const did = target?.getAttribute('data-did');
      if (did) onHoverEnter(dataset.districtAnalysis.get(did));
    },
    [dataset.districtAnalysis, onHoverEnter]
  );

  const handleDistGroupClick = useCallback(
    (e: React.MouseEvent<SVGGElement>) => {
      const target = e.target as Element | null;
      const did = target?.getAttribute('data-did');
      const pid = target?.getAttribute('data-pid');
      if (did && pid) {
        e.stopPropagation();
        onDistrictClick(did, pid);
      }
    },
    [onDistrictClick]
  );

  return (
    <>
      {/* Graticule Lat/Lon Grid */}
      <g
        pointerEvents="none"
        stroke={isDark ? '#1D333E' : '#BACBD1'}
        strokeWidth={0.6 * invK}
        strokeDasharray={`${3 * invK} ${3 * invK}`}
        fill="none"
      >
        {precomputed.graticuleLines.map((g) => (
          <path key={g.id} d={g.d} />
        ))}
      </g>

      {/* Coastal Shelf Halo (scaled stroke without per-frame non-scaling CPU re-tessellation) */}
      <g pointerEvents="none" fill="none" stroke={isDark ? '#162C36' : '#EBF2F4'} strokeWidth={5.2 * invSqrtK} strokeLinejoin="round">
        {precomputed.provincePaths.map((p) => (
          <path key={`shelf-${p.props.id}`} d={p.d} />
        ))}
        {precomputed.neighborCyprusPath && <path d={precomputed.neighborCyprusPath.d} />}
      </g>

      {/* Neighboring Countries Context */}
      <g pointerEvents="none">
        {precomputed.neighborPaths.map((n) => (
          <path
            key={n.id}
            d={n.d}
            fill={isDark ? '#1B221F' : '#E8E1D3'}
            stroke={isDark ? '#2E3834' : '#C9C0B0'}
            strokeWidth={0.8 * invK}
          />
        ))}
        {precomputed.neighborCyprusPath && (
          <path
            d={precomputed.neighborCyprusPath.d}
            fill={isDark ? '#1B221F' : '#E8E1D3'}
            stroke={isDark ? '#3B4641' : '#9C9282'}
            strokeWidth={0.9 * invK}
          />
        )}
      </g>

      {/* Sea Labels */}
      <g pointerEvents="none">
        {precomputed.seaLabels.map((s) => (
          <text
            key={s.id}
            x={s.px}
            y={s.py}
            textAnchor="middle"
            fill={isDark ? '#5A8596' : '#5A7A87'}
            fontSize={Math.max(11.5 * invK, 13.5 * invSqrtK)}
            fontStyle="italic"
            fontFamily="var(--font-display)"
            letterSpacing="0.14em"
            opacity={0.85}
          >
            {s.text}
          </text>
        ))}
      </g>

      {/* Base Province Choropleth Fills (Event-Delegated) */}
      <g
        className="cursor-pointer"
        onMouseMove={handleProvGroupMove}
        onMouseLeave={onHoverLeave}
        onClick={handleProvGroupClick}
      >
        {precomputed.provincePaths.map((p) => {
          const isSelected = selectedProvinceId === p.props.id;
          return (
            <path
              key={`prov-fill-${p.props.id}`}
              data-pid={p.props.id}
              d={p.d}
              fill={provinceFillMap.get(p.props.id) || (isDark ? '#2A332F' : '#DDD4C3')}
              fillOpacity={showDistrictLayer && (isSelected || lod >= 2) ? 0.24 : 0.88}
              stroke="none"
            />
          );
        })}
      </g>

      {/* Viewport-Culled District Fills (Event-Delegated) */}
      {showDistrictLayer && (
        <g
          className="cursor-pointer"
          onMouseMove={handleDistGroupMove}
          onMouseLeave={onHoverLeave}
          onClick={handleDistGroupClick}
        >
          {visibleDistricts.map((d) => {
            const isInSelectedProv = d.props.provinceId === selectedProvinceId;
            const isSelectedDist = selectedDistrictId === d.props.id;
            return (
              <path
                key={`dist-fill-${d.props.id}`}
                data-did={d.props.id}
                data-pid={d.props.provinceId}
                d={d.d}
                fill={districtFillMap.get(d.props.id) || (isDark ? '#2A332F' : '#DDD4C3')}
                fillOpacity={isSelectedDist ? 0.98 : isInSelectedProv ? 0.9 : 0.85}
                stroke={
                  layers.borders
                    ? isSelectedDist
                      ? isDark ? '#ECE9E0' : '#1C2321'
                      : isInSelectedProv
                      ? isDark ? '#1A211E' : '#2E3632'
                      : isDark ? '#161C1A' : '#4C544F'
                    : 'none'
                }
                strokeWidth={(isSelectedDist ? 1.8 : isInSelectedProv ? 0.9 : 0.55) * invK}
                strokeOpacity={isSelectedDist ? 1 : 0.72}
              />
            );
          })}
        </g>
      )}

      {/* Vegetation & Biome Roughness Patterns */}
      {layers.vegetation && (
        <g pointerEvents="none" opacity={vegOpacity}>
          {precomputed.vegetationPaths.map((vz) => {
            const patId =
              vz.biome === 'blackSeaForest'
                ? 'pat-blackSeaForest'
                : vz.biome === 'medMaquis'
                ? 'pat-medMaquis'
                : vz.biome === 'aegeanOlive'
                ? 'pat-aegeanOlive'
                : vz.biome === 'alpine'
                ? 'pat-alpine'
                : vz.biome === 'semiAridPlain' || vz.biome === 'mesaryaPlain'
                ? 'pat-semiAridPlain'
                : 'pat-steppe';
            return (
              <path
                key={vz.id}
                d={vz.d}
                fill={`url(#${patId})`}
                stroke="#3B5343"
                strokeOpacity={lod >= 2 ? 0.16 : 0.05}
                strokeWidth={0.7 * invK}
                strokeDasharray={`${3 * invK} ${3 * invK}`}
              />
            );
          })}
        </g>
      )}

      {/* Rivers & Lakes Layer (Viewport-Culled at Zoom) */}
      {layers.rivers && (
        <g pointerEvents="none">
          {precomputed.lakePaths.map((lk) => (
            <path
              key={lk.id}
              d={lk.d}
              fill={isDark ? '#194559' : '#87B5CA'}
              stroke={isDark ? '#3E7D9C' : '#3E748F'}
              strokeWidth={0.8 * invK}
            />
          ))}
          {precomputed.riverPaths.map((rv) => {
            if (lod < 1 && rv.scalerank > 4) return null;
            if (lod < 2 && rv.scalerank > 6) return null;
            if (
              lod >= 2 &&
              (rv.maxX < viewBounds.minX ||
                rv.minX > viewBounds.maxX ||
                rv.maxY < viewBounds.minY ||
                rv.minY > viewBounds.maxY)
            ) {
              return null;
            }
            const baseW = rv.scalerank <= 3 ? 1.8 : rv.scalerank <= 5 ? 1.3 : 0.9;
            return (
              <path
                key={rv.id}
                d={rv.d}
                fill="none"
                stroke={isDark ? '#3F8FB5' : '#2E6F92'}
                strokeWidth={baseW * invK}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      )}

      {/* Mountain Ridges & Elevation Peaks (Viewport-Culled) */}
      {layers.mountains && (
        <g pointerEvents="none">
          {precomputed.ridgePaths.map((r) => {
            if (approxK < r.minZoom) return null;
            if (
              lod >= 2 &&
              (r.maxX < viewBounds.minX ||
                r.minX > viewBounds.maxX ||
                r.maxY < viewBounds.minY ||
                r.minY > viewBounds.maxY)
            ) {
              return null;
            }
            return (
              <g key={r.id} opacity={0.75}>
                <path
                  d={r.hachureD}
                  stroke={isDark ? '#9A8871' : '#4E4234'}
                  strokeWidth={0.7 * invK}
                  strokeLinecap="round"
                />
                <path
                  d={r.spineD}
                  fill="none"
                  stroke={isDark ? '#B5A28B' : '#3B3025'}
                  strokeWidth={(r.widthClass === 'major' ? 1.3 : 0.9) * invK}
                  strokeLinecap="round"
                />
              </g>
            );
          })}
          {precomputed.peakPoints.map((pk) => {
            if (approxK < pk.minZoom) return null;
            if (
              lod >= 2 &&
              (pk.px < viewBounds.minX ||
                pk.px > viewBounds.maxX ||
                pk.py < viewBounds.minY ||
                pk.py > viewBounds.maxY)
            ) {
              return null;
            }
            const sz = 4.2 * invK;
            return (
              <g key={pk.id} transform={`translate(${pk.px}, ${pk.py})`}>
                <polygon
                  points={`0,${-sz} ${sz * 0.85},${sz * 0.65} ${-sz * 0.85},${sz * 0.65}`}
                  fill={isDark ? '#ECE9E0' : '#2B231A'}
                  stroke={isDark ? '#141917' : '#FCFBF7'}
                  strokeWidth={0.7 * invK}
                />
              </g>
            );
          })}
        </g>
      )}

      {/* Prevailing Wind Corridors Layer */}
      {layers.windCorridors && (
        <g pointerEvents="none">
          {precomputed.corridorPaths.map((wc) => (
            <path
              key={wc.id}
              d={wc.d}
              fill="none"
              stroke={isDark ? '#BCE3D3' : '#183A37'}
              strokeOpacity={wc.speedClass === 'strong' ? 0.72 : 0.5}
              strokeWidth={(wc.speedClass === 'strong' ? 1.8 : 1.3) * invK}
              strokeDasharray={`${6 * invK} ${4 * invK}`}
              strokeLinecap="round"
              markerEnd={isDark ? 'url(#wind-arrow-dark)' : 'url(#wind-arrow-light)'}
            />
          ))}
        </g>
      )}

      {/* Province Borders */}
      {layers.borders && (
        <g pointerEvents="none">
          {precomputed.provincePaths.map((p) => {
            const isSelected = selectedProvinceId === p.props.id;
            return (
              <path
                key={`prov-border-${p.props.id}`}
                d={p.d}
                fill="none"
                stroke={isSelected ? (isDark ? '#ECE9E0' : '#1C2321') : isDark ? '#0D1210' : '#2C322E'}
                strokeWidth={(isSelected ? 2.2 : 0.95) * invK}
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      )}

      {/* Collision-Free Progressive Labels */}
      {layers.labels &&
        (() => {
          const placed: [number, number, number, number][] = [];

          const tryPlace = (
            cx: number,
            cy: number,
            textLen: number,
            fontSz: number,
            hasSubline = false
          ): boolean => {
            const w = Math.max(textLen * fontSz * 0.58, hasSubline ? 72 * invK : 0) + 6 * invK;
            const h = (hasSubline ? fontSz * 2.15 : fontSz * 1.2) + 4 * invK;
            const x1 = cx - w / 2;
            const y1 = cy - h / 2;
            const x2 = cx + w / 2;
            const y2 = cy + h / 2;
            for (let i = 0; i < placed.length; i++) {
              const b = placed[i];
              if (!(b[2] < x1 || b[0] > x2 || b[3] < y1 || b[1] > y2)) {
                return false;
              }
            }
            placed.push([x1, y1, x2, y2]);
            return true;
          };

          const districtLabelNodes: React.ReactNode[] = [];
          if (showDistrictLayer) {
            // visibleDistricts is already pre-sorted by area descending; lift selected item/province to front in O(N)
            const prioritized =
              selectedDistrictId || selectedProvinceId
                ? [
                    ...visibleDistricts.filter((d) => d.props.id === selectedDistrictId),
                    ...visibleDistricts.filter(
                      (d) => d.props.id !== selectedDistrictId && d.props.provinceId === selectedProvinceId
                    ),
                    ...visibleDistricts.filter(
                      (d) => d.props.id !== selectedDistrictId && d.props.provinceId !== selectedProvinceId
                    ),
                  ]
                : visibleDistricts;

            for (const d of prioritized) {
              const isInSel = d.props.provinceId === selectedProvinceId;
              if (lod < 3 && !(isInSel && lod >= 2)) continue;
              const isSelDist = selectedDistrictId === d.props.id;
              const screenW = (d.maxX - d.minX) * approxK;
              if (!isSelDist && screenW < 24) continue;

              const analysis = dataset.districtAnalysis.get(d.props.id);
              const fontSz = (isSelDist ? 16 : 13.8) * invK;
              const showWind = Boolean(analysis && lod >= 4 && (isSelDist || screenW >= 72));

              if (!tryPlace(d.cx, showWind ? d.cy + 4.5 * invK : d.cy, d.props.name.length, fontSz, showWind)) {
                continue;
              }

              districtLabelNodes.push(
                <g key={`dlbl-${d.props.id}`} transform={`translate(${d.cx}, ${d.cy})`}>
                  <text
                    x={0}
                    y={0}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={fontSz}
                    fontWeight={isSelDist ? 700 : 600}
                    fill={isDark ? '#F3F0E6' : '#141A18'}
                    stroke={isDark ? '#141917' : '#FCFBF7'}
                    strokeWidth={3.0 * invK}
                    paintOrder="stroke"
                  >
                    {d.props.name}
                  </text>
                  {showWind && analysis && (
                    <text
                      x={0}
                      y={13.5 * invK}
                      textAnchor="middle"
                      fontSize={11 * invK}
                      fontFamily="var(--font-mono)"
                      fontWeight={500}
                      fill={isDark ? '#D5DDD8' : '#26302C'}
                      stroke={isDark ? '#141917' : '#FCFBF7'}
                      strokeWidth={2.4 * invK}
                      paintOrder="stroke"
                    >
                      {`${analysis.windSpeed100m.toFixed(1)} m/s`}
                    </text>
                  )}
                </g>
              );
            }
          }

          const provinceLabelNodes: React.ReactNode[] = [];
          if (lod < 3) {
            const orderedProvs = selectedProvinceId
              ? [
                  ...precomputed.provincePaths.filter((p) => p.props.id === selectedProvinceId),
                  ...precomputed.provincePaths.filter((p) => p.props.id !== selectedProvinceId),
                ]
              : precomputed.provincePaths;

            for (const p of orderedProvs) {
              const isSelected = selectedProvinceId === p.props.id;
              if (isSelected && showDistrictLayer && lod >= 2) continue;
              if (lod === 0 && !p.isOverview && !isSelected) continue;

              const displayName =
                p.props.id === 'NCY'
                  ? lang === 'tr'
                    ? 'Kuzey Kıbrıs'
                    : 'Northern Cyprus'
                  : p.props.name;
              const fontSz = (isSelected ? 16.5 : 14) * invK;

              if (!tryPlace(p.cx, p.cy, displayName.length, fontSz, false) && !isSelected) continue;

              provinceLabelNodes.push(
                <text
                  key={`plbl-${p.props.id}`}
                  x={p.cx}
                  y={p.cy}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={fontSz}
                  fontWeight={isSelected ? 700 : 600}
                  fill={isDark ? '#F3F0E6' : '#161C1A'}
                  stroke={isDark ? '#141917' : '#FCFBF7'}
                  strokeWidth={2.8 * invK}
                  paintOrder="stroke"
                >
                  {displayName}
                </text>
              );
            }
          }

          const peakLabelNodes: React.ReactNode[] = [];
          if (layers.mountains && lod >= 1) {
            for (const pk of precomputed.peakPoints) {
              if (approxK < pk.minZoom) continue;
              if (
                lod >= 2 &&
                (pk.px < viewBounds.minX ||
                  pk.px > viewBounds.maxX ||
                  pk.py < viewBounds.minY ||
                  pk.py > viewBounds.maxY)
              ) {
                continue;
              }
              const lbl = `${lang === 'tr' ? pk.nameTr : pk.nameEn} (${pk.elevation}m)`;
              const fontSz = 11.8 * invK;
              const ly = pk.py - 7.5 * invK;
              if (!tryPlace(pk.px, ly, lbl.length, fontSz, false)) continue;
              peakLabelNodes.push(
                <text
                  key={`pklbl-${pk.id}`}
                  x={pk.px}
                  y={ly}
                  textAnchor="middle"
                  fontSize={fontSz}
                  fontWeight={600}
                  fill={isDark ? '#E4D8C5' : '#2B231A'}
                  stroke={isDark ? '#141917' : '#FCFBF7'}
                  strokeWidth={2.5 * invK}
                  paintOrder="stroke"
                >
                  {lbl}
                </text>
              );
            }
          }

          const waterLabelNodes: React.ReactNode[] = [];
          if (layers.rivers && lod >= 1) {
            for (const lk of precomputed.lakePaths) {
              const label = localizeLakeName(lk.name, lang);
              if (!label || !lk.cx) continue;
              const fontSz = 11.8 * invK;
              if (!tryPlace(lk.cx, lk.cy, label.length, fontSz, false)) continue;
              waterLabelNodes.push(
                <text
                  key={`lbl-${lk.id}`}
                  x={lk.cx}
                  y={lk.cy}
                  textAnchor="middle"
                  fontSize={fontSz}
                  fontStyle="italic"
                  fill={isDark ? '#88CBE7' : '#1B4D66'}
                  stroke={isDark ? '#102029' : '#E9F2F5'}
                  strokeWidth={2.4 * invK}
                  paintOrder="stroke"
                >
                  {label}
                </text>
              );
            }
          }
          if (layers.rivers && lod >= 2) {
            for (const rv of precomputed.riverPaths) {
              if (!(rv.isSupplemental || (rv.name && rv.scalerank <= 4))) continue;
              if (
                rv.mx < viewBounds.minX ||
                rv.mx > viewBounds.maxX ||
                rv.my < viewBounds.minY ||
                rv.my > viewBounds.maxY
              ) {
                continue;
              }
              const label = rv.isSupplemental
                ? lang === 'tr'
                  ? rv.nameTr
                  : rv.nameEn
                : localizeRiverName(rv.name, lang);
              if (!label) continue;
              const fontSz = 11.5 * invK;
              const ly = rv.my - 5.5 * invK;
              if (!tryPlace(rv.mx, ly, label.length, fontSz, false)) continue;
              waterLabelNodes.push(
                <text
                  key={`rlbl-${rv.id}`}
                  x={rv.mx}
                  y={ly}
                  textAnchor="middle"
                  fontSize={fontSz}
                  fontStyle="italic"
                  fill={isDark ? '#85C4E0' : '#1D5573'}
                  stroke={isDark ? '#141917' : '#FCFBF7'}
                  strokeWidth={2.4 * invK}
                  paintOrder="stroke"
                >
                  {label}
                </text>
              );
            }
          }

          const vegLabelNodes: React.ReactNode[] = [];
          if (layers.vegetation && lod >= 2 && lod < 4) {
            for (const vz of precomputed.vegetationPaths) {
              const lbl = lang === 'tr' ? vz.labelTr : vz.labelEn;
              const fontSz = 11.8 * invK;
              if (!tryPlace(vz.cx, vz.cy, lbl.length, fontSz, false)) continue;
              vegLabelNodes.push(
                <text
                  key={`vlbl-${vz.id}`}
                  x={vz.cx}
                  y={vz.cy}
                  textAnchor="middle"
                  fontSize={fontSz}
                  fontWeight={500}
                  fill={isDark ? '#A5D4B6' : '#264231'}
                  stroke={isDark ? '#141917' : '#FCFBF7'}
                  strokeWidth={2.4 * invK}
                  paintOrder="stroke"
                  opacity={0.88}
                >
                  {lbl}
                </text>
              );
            }
          }

          return (
            <g pointerEvents="none">
              {vegLabelNodes}
              {waterLabelNodes}
              {peakLabelNodes}
              {provinceLabelNodes}
              {districtLabelNodes}
            </g>
          );
        })()}
    </>
  );
});
