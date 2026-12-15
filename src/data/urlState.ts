import type { Lang } from '../i18n/translations';
import type { MapColorMode, TurbineScale } from './windEngine';

export type SharedView = 'map' | 'rankings' | 'compare' | 'simulator' | 'methodology';

export interface SharedState {
  view: SharedView;
  lang: Lang;
  theme: 'light' | 'dark';
  scale: TurbineScale;
  mapMode: MapColorMode;
  provinceId: string | null;
  districtId: string | null;
  compareIds: string[];
}

export const DEFAULT_SHARED_STATE: SharedState = {
  view: 'map',
  lang: 'tr',
  theme: 'light',
  scale: 'utility',
  mapMode: 'feasibility',
  provinceId: null,
  districtId: null,
  compareIds: [],
};

const VIEWS: SharedView[] = ['map', 'rankings', 'compare', 'simulator', 'methodology'];
const MODES: MapColorMode[] = ['feasibility', 'windSpeed', 'payback', 'topography'];
// Ids come from the bundled datasets: digits, letters, dashes, colons and underscores only.
const ID_RE = /^[\p{L}\p{N}_:.-]{1,64}$/u;

function pick<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function cleanId(value: string | null): string | null {
  return value && ID_RE.test(value) ? value : null;
}

export function parseSharedState(hash: string): SharedState {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const compare = (params.get('c') || '')
    .split(',')
    .map((x) => cleanId(x))
    .filter((x): x is string => x !== null)
    .slice(0, 4);
  return {
    view: pick(params.get('v'), VIEWS, DEFAULT_SHARED_STATE.view),
    lang: pick(params.get('lang'), ['tr', 'en'] as const, DEFAULT_SHARED_STATE.lang),
    theme: pick(params.get('theme'), ['light', 'dark'] as const, DEFAULT_SHARED_STATE.theme),
    scale: pick(params.get('scale'), ['utility', 'commercial'] as const, DEFAULT_SHARED_STATE.scale),
    mapMode: pick(params.get('mode'), MODES, DEFAULT_SHARED_STATE.mapMode),
    provinceId: cleanId(params.get('p')),
    districtId: cleanId(params.get('d')),
    compareIds: compare,
  };
}

export function serializeSharedState(state: SharedState): string {
  const params = new URLSearchParams();
  const d = DEFAULT_SHARED_STATE;
  if (state.view !== d.view) params.set('v', state.view);
  if (state.lang !== d.lang) params.set('lang', state.lang);
  if (state.theme !== d.theme) params.set('theme', state.theme);
  if (state.scale !== d.scale) params.set('scale', state.scale);
  if (state.mapMode !== d.mapMode) params.set('mode', state.mapMode);
  if (state.provinceId) params.set('p', state.provinceId);
  if (state.districtId) params.set('d', state.districtId);
  if (state.compareIds.length) params.set('c', state.compareIds.join(','));
  const s = params.toString();
  return s ? `#${s}` : '';
}
