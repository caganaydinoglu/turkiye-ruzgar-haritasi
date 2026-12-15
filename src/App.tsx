import { useCallback, useEffect, useRef, useState } from 'react';
import { translations, type Lang } from './i18n/translations';
import { useGeoData } from './data/useGeoData';
import type { MapColorMode, TurbineScale, WindAnalysisResult } from './data/windEngine';
import { TopBar, type AppView } from './components/TopBar';
import { TurkeyWindMap, type MapLayerToggles } from './components/TurkeyWindMap';
import { AnalysisSidebar } from './components/AnalysisSidebar';
import { RankingsView } from './components/RankingsView';
import { CompareView } from './components/CompareView';
import { SimulatorView } from './components/SimulatorView';
import { MethodologyView } from './components/MethodologyView';
import { parseSharedState, serializeSharedState } from './data/urlState';

export function App() {
  const { data, loading, error } = useGeoData();
  const [initial] = useState(() => parseSharedState(window.location.hash));
  const [lang, setLang] = useState<Lang>(initial.lang);
  const [theme, setTheme] = useState<'light' | 'dark'>(initial.theme);
  const [activeView, setActiveView] = useState<AppView>(initial.view);
  const [scale, setScale] = useState<TurbineScale>(initial.scale);
  const [mapMode, setMapMode] = useState<MapColorMode>(initial.mapMode);

  const [layers, setLayers] = useState<MapLayerToggles>({
    borders: true,
    districts: true,
    rivers: true,
    mountains: true,
    vegetation: true,
    windCorridors: true,
    labels: true,
  });

  const [selectedProvinceId, setSelectedProvinceId] = useState<string | null>(null);
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>(initial.compareIds);
  const restoredRef = useRef(false);
  const [flyToTrigger, setFlyToTrigger] = useState<{
    lon: number;
    lat: number;
    zoom: number;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Restore a shared selection once the dataset is available, ignoring ids that do not exist.
  useEffect(() => {
    if (!data || restoredRef.current) return;
    restoredRef.current = true;
    setCompareIds((prev) =>
      prev.filter((id) => data.districtAnalysis.has(id) || data.provinceAnalysis.has(id))
    );
    const dist = initial.districtId ? data.districtAnalysis.get(initial.districtId) : undefined;
    const prov = initial.provinceId ? data.provinceAnalysis.get(initial.provinceId) : undefined;
    if (dist) {
      setSelectedProvinceId(dist.provinceId);
      setSelectedDistrictId(dist.id);
      setFlyToTrigger({ lon: dist.lon, lat: dist.lat, zoom: 5.5, nonce: Date.now() });
    } else if (prov) {
      setSelectedProvinceId(prov.provinceId);
      setFlyToTrigger({ lon: prov.lon, lat: prov.lat, zoom: prov.provinceId === 'NCY' ? 4.2 : 3.2, nonce: Date.now() });
    }
  }, [data, initial]);

  // Keep the address bar in sync so any state can be shared as a link.
  useEffect(() => {
    if (!data) return;
    const hash = serializeSharedState({
      view: activeView,
      lang,
      theme,
      scale,
      mapMode,
      provinceId: selectedProvinceId,
      districtId: selectedDistrictId,
      compareIds,
    });
    const url = `${window.location.pathname}${window.location.search}${hash}`;
    try {
      window.history.replaceState(null, '', url);
    } catch {
      /* sandboxed contexts may block history updates */
    }
  }, [data, activeView, lang, theme, scale, mapMode, selectedProvinceId, selectedDistrictId, compareIds]);

  const t = translations[lang];

  const handleToggleLayer = useCallback((key: keyof MapLayerToggles) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleSelectProvince = useCallback(
    (provinceId: string) => {
      setSelectedProvinceId(provinceId);
      setSelectedDistrictId(null);
      if (!data) return;
      const prov = data.provinceAnalysis.get(provinceId);
      if (prov) {
        setFlyToTrigger({
          lon: prov.lon,
          lat: prov.lat,
          zoom: provinceId === 'NCY' ? 4.2 : 3.2,
          nonce: Date.now(),
        });
      }
    },
    [data]
  );

  const handleSelectDistrict = useCallback(
    (districtId: string, provinceId: string) => {
      setSelectedProvinceId(provinceId);
      setSelectedDistrictId(districtId);
      if (!data) return;
      const dist = data.districtAnalysis.get(districtId);
      if (dist) {
        setFlyToTrigger({
          lon: dist.lon,
          lat: dist.lat,
          zoom: 5.5,
          nonce: Date.now(),
        });
      }
    },
    [data]
  );

  const handleResetMap = useCallback(() => {
    setSelectedProvinceId(null);
    setSelectedDistrictId(null);
    setFlyToTrigger({ lon: 35, lat: 39, zoom: 1, nonce: Date.now() });
  }, []);

  const handleToggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }, []);

  const handleInspectOnMap = useCallback(
    (item: WindAnalysisResult) => {
      setActiveView('map');
      if (item.isDistrict) {
        handleSelectDistrict(item.id, item.provinceId);
      } else {
        handleSelectProvince(item.provinceId);
      }
    },
    [handleSelectDistrict, handleSelectProvince]
  );

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#F5F1E8] dark:bg-[#111615] text-[#1C2321] dark:text-[#ECE9E0] gap-3">
        <div className="w-7 h-7 border-2 border-[#1B6B45] dark:border-[#4CD38A] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-[#4C5652] dark:text-[#A9B2AD]">
          {lang === 'tr' ? 'Türkiye Rüzgar Atlası yükleniyor...' : 'Loading Turkiye Wind Atlas...'}
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#F5F1E8] dark:bg-[#111615] text-[#1C2321] dark:text-[#ECE9E0] p-6 text-center">
        <h1 className="font-display text-xl font-semibold">
          {lang === 'tr' ? 'Veri Seti Yüklenemedi' : 'Failed to Load Cartographic Dataset'}
        </h1>
        <p className="text-sm text-[#4C5652] dark:text-[#A9B2AD] mt-2">{error}</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-[#F5F1E8] dark:bg-[#111615] text-[#1C2321] dark:text-[#ECE9E0] overflow-hidden">
      <TopBar
        t={t}
        lang={lang}
        isDark={theme === 'dark'}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        onToggleLang={() => setLang((prev) => (prev === 'tr' ? 'en' : 'tr'))}
        activeView={activeView}
        onChangeView={setActiveView}
        compareCount={compareIds.length}
        onResetMap={handleResetMap}
      />

      {activeView === 'map' ? (
        <main className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
          <div className="flex-1 min-h-[340px] lg:min-h-0 h-full relative">
            <TurkeyWindMap
              dataset={data}
              t={t}
              lang={lang}
              isDark={theme === 'dark'}
              scale={scale}
              mapMode={mapMode}
              layers={layers}
              selectedProvinceId={selectedProvinceId}
              selectedDistrictId={selectedDistrictId}
              flyToTrigger={flyToTrigger}
              onSelectProvince={handleSelectProvince}
              onSelectDistrict={handleSelectDistrict}
              onResetSelection={handleResetMap}
            />
          </div>
          <AnalysisSidebar
            dataset={data}
            t={t}
            lang={lang}
            scale={scale}
            onChangeScale={setScale}
            mapMode={mapMode}
            onChangeMapMode={setMapMode}
            layers={layers}
            onToggleLayer={handleToggleLayer}
            selectedProvinceId={selectedProvinceId}
            selectedDistrictId={selectedDistrictId}
            onSelectProvince={handleSelectProvince}
            onSelectDistrict={handleSelectDistrict}
            onResetSelection={handleResetMap}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onOpenMethodology={() => setActiveView('methodology')}
          />
        </main>
      ) : activeView === 'rankings' ? (
        <RankingsView
          dataset={data}
          t={t}
          lang={lang}
          scale={scale}
          onChangeScale={setScale}
          onInspectOnMap={handleInspectOnMap}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
        />
      ) : activeView === 'compare' ? (
        <CompareView
          dataset={data}
          t={t}
          lang={lang}
          scale={scale}
          onChangeScale={setScale}
          compareIds={compareIds}
          onRemoveCompare={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
          onClearCompare={() => setCompareIds([])}
          onLoadPresetCompare={(ids) => setCompareIds(ids)}
          onInspectOnMap={handleInspectOnMap}
        />
      ) : activeView === 'simulator' ? (
        <SimulatorView
          dataset={data}
          t={t}
          lang={lang}
          initialLocationId={selectedDistrictId || selectedProvinceId}
          onInspectOnMap={handleInspectOnMap}
        />
      ) : (
        <MethodologyView t={t} lang={lang} />
      )}
    </div>
  );
}

export default App;
