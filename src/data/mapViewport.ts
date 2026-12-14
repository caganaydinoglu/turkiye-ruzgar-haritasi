export const SVG_WIDTH = 1200;
export const SVG_HEIGHT = 680;
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 12;

export interface TransformState {
  x: number;
  y: number;
  k: number;
}

export interface ViewBoxBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function getLodBucket(k: number): number {
  if (k < 1.55) return 0; // National overview
  if (k < 2.0) return 1;  // Regional + all province labels + ridges
  if (k < 2.9) return 2;  // District polygons + secondary rivers + biomes
  if (k < 3.8) return 3;  // District labels
  return 4;               // District wind speed + detailed zoom
}

export function clampTransform(tx: number, ty: number, k: number): TransformState {
  const clampedK = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, k));
  // Keep pan slack proportional to zoom so zooming out to 1x naturally re-centers Turkiye
  const slackRatio = (clampedK - 1) * 0.42 + 0.04;
  const maxPanX = SVG_WIDTH * slackRatio;
  const minPanX = SVG_WIDTH - SVG_WIDTH * clampedK - SVG_WIDTH * slackRatio;
  const maxPanY = SVG_HEIGHT * slackRatio;
  const minPanY = SVG_HEIGHT - SVG_HEIGHT * clampedK - SVG_HEIGHT * slackRatio;
  return {
    x: Math.min(maxPanX, Math.max(minPanX, tx)),
    y: Math.min(maxPanY, Math.max(minPanY, ty)),
    k: clampedK,
  };
}

export function computeZoomAtTransform(
  cur: TransformState,
  svgPt: [number, number],
  factor: number
): TransformState {
  const nextK = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cur.k * factor));
  const ratio = nextK / cur.k;
  return clampTransform(
    svgPt[0] - (svgPt[0] - cur.x) * ratio,
    svgPt[1] - (svgPt[1] - cur.y) * ratio,
    nextK
  );
}

export function computeZoomByCenterTransform(
  cur: TransformState,
  factor: number
): TransformState {
  return computeZoomAtTransform(cur, [SVG_WIDTH / 2, SVG_HEIGHT / 2], factor);
}

export function computeVisibleBounds(tr: TransformState): ViewBoxBounds {
  const pad = 120 / tr.k;
  return {
    minX: -tr.x / tr.k - pad,
    minY: -tr.y / tr.k - pad,
    maxX: (SVG_WIDTH - tr.x) / tr.k + pad,
    maxY: (SVG_HEIGHT - tr.y) / tr.k + pad,
  };
}
