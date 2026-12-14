import { useEffect, useMemo, useState } from 'react';
import { Download, MapPin, RotateCcw, Search } from 'lucide-react';
import type { Lang, TranslationDict } from '../i18n/translations';
import type { AtlasDataset } from '../data/useGeoData';
import {
  formatBiomeLabel,
  simulateWindFarm,
  type WindAnalysisResult,
  type WindFarmConfig,
} from '../data/windEngine';

interface SimulatorViewProps {
  dataset: AtlasDataset;
  t: TranslationDict;
  lang: Lang;
  initialLocationId: string | null;
  onInspectOnMap: (item: WindAnalysisResult) => void;
}

const DEFAULT_CONFIG: WindFarmConfig = {
  turbineCount: 6,
  ratedPowerMw: 4.5,
  hubHeightM: 120,
  capexPerMwUsd: 1_350_000,
  opexPctPerYear: 2.5,
  tariffUsdPerMwh: 72,
  discountRatePct: 8.5,
  projectLifeYears: 25,
};

function formatCurrencyCompact(valUsd: number, lang: Lang): string {
  const abs = Math.abs(valUsd);
  const sign = valUsd < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}$${(abs / 1_000_000).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}M`;
  }
  return `${sign}$${Math.round(abs / 1000).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')}K`;
}

export function SimulatorView({
  dataset,
  t,
  lang,
  initialLocationId,
  onInspectOnMap,
}: SimulatorViewProps) {
  const defaultSiteId = useMemo(() => {
    if (initialLocationId && (dataset.districtAnalysis.has(initialLocationId) || dataset.provinceAnalysis.has(initialLocationId))) {
      return initialLocationId;
    }
    const cesme = dataset.districts.find(
      (d) => d.properties.provinceId === '35' && d.properties.name.toLocaleLowerCase('tr-TR') === 'çeşme'
    );
    return cesme ? cesme.properties.id : '35';
  }, [dataset, initialLocationId]);

  const [selectedId, setSelectedId] = useState<string>(defaultSiteId);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [config, setConfig] = useState<WindFarmConfig>(DEFAULT_CONFIG);
  const [hoverYear, setHoverYear] = useState<number | null>(null);

  useEffect(() => {
    if (
      initialLocationId &&
      (dataset.districtAnalysis.has(initialLocationId) || dataset.provinceAnalysis.has(initialLocationId))
    ) {
      setSelectedId(initialLocationId);
    }
  }, [initialLocationId, dataset]);

  const site = useMemo(() => {
    return (
      dataset.districtAnalysis.get(selectedId) ||
      dataset.provinceAnalysis.get(selectedId) ||
      Array.from(dataset.provinceAnalysis.values())[0]
    );
  }, [dataset, selectedId]);

  const allLocations = useMemo(() => {
    return [
      ...Array.from(dataset.provinceAnalysis.values()),
      ...Array.from(dataset.districtAnalysis.values()),
    ];
  }, [dataset]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    if (!q) return [];
    const matches: WindAnalysisResult[] = [];
    for (const item of allLocations) {
      const name = (item.name === 'Kuzey Kıbrıs' ? t.northernCyprus : item.name).toLocaleLowerCase('tr-TR');
      const prov = (item.provinceName === 'Kuzey Kıbrıs' ? t.northernCyprus : item.provinceName).toLocaleLowerCase('tr-TR');
      if (name.includes(q) || prov.includes(q)) {
        matches.push(item);
        if (matches.length >= 10) break;
      }
    }
    return matches;
  }, [allLocations, searchQuery, t.northernCyprus]);

  const quickPresets = useMemo(() => {
    const findDistrict = (provId: string, nameTr: string) =>
      dataset.districts.find(
        (d) => d.properties.provinceId === provId && d.properties.name.toLocaleLowerCase('tr-TR') === nameTr
      )?.properties.id;

    return [
      { label: 'Çeşme', id: findDistrict('35', 'çeşme') || '35' },
      { label: 'Bandırma', id: findDistrict('10', 'bandırma') || '10' },
      { label: 'Belen', id: findDistrict('31', 'belen') || '31' },
      { label: 'Gökçeada', id: findDistrict('17', 'gökçeada') || '17' },
      { label: 'Mut', id: findDistrict('33', 'mut') || '33' },
      { label: lang === 'tr' ? 'Kuzey Kıbrıs' : 'Northern Cyprus', id: 'NCY' },
    ];
  }, [dataset.districts, lang]);

  const sim = useMemo(() => simulateWindFarm(site, config), [site, config]);

  const handleExportCsv = () => {
    const siteLabel =
      site.name === 'Kuzey Kıbrıs'
        ? t.northernCyprus
        : site.isDistrict
        ? `${site.name} (${site.provinceName === 'Kuzey Kıbrıs' ? t.northernCyprus : site.provinceName})`
        : site.name;

    const rows = [
      ['Parameter', 'Value'],
      ['Site', siteLabel],
      ['Turbine Count', String(config.turbineCount)],
      ['Rated Power (MW)', String(config.ratedPowerMw)],
      ['Total Capacity (MW)', String(sim.totalCapacityMw)],
      ['Hub Height (m)', String(config.hubHeightM)],
      ['Hub Wind Speed (m/s)', String(sim.hubWindSpeedMs)],
      ['Hub Power Density (W/m2)', String(sim.hubWpdWPerM2)],
      ['Net Capacity Factor (%)', String(sim.netCapacityFactorPct)],
      ['Array Wake Loss (%)', String(sim.wakeLossPct)],
      ['Terrain Cost Multiplier', String(sim.terrainCostMultiplier)],
      ['Annual Generation (MWh)', String(sim.annualGenerationMwh)],
      ['Total CAPEX (USD)', String(sim.totalCapexUsd)],
      ['Annual OPEX (USD)', String(sim.annualOpexUsd)],
      ['Tariff (USD/MWh)', String(config.tariffUsdPerMwh)],
      ['LCOE (USD/MWh)', String(sim.lcoeUsdPerMwh)],
      ['Simple Payback (Years)', sim.simplePaybackYears !== null ? String(sim.simplePaybackYears) : 'N/A'],
      ['NPV (USD)', String(sim.npvUsd)],
      ['IRR (%)', sim.irrPct !== null ? String(sim.irrPct) : 'N/A'],
      [],
      ['Year', 'Cumulative Nominal Cashflow (USD)', 'Cumulative Discounted Cashflow (USD)'],
      ...sim.yearlyCashflows.map((pt) => [
        String(pt.year),
        String(pt.cumulativeNominalUsd),
        String(pt.cumulativeDiscountedUsd),
      ]),
    ];

    const csvContent = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `res-simulasyon-${site.id}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Cashflow SVG Chart Geometry
  const chartGeom = useMemo(() => {
    const W = 680;
    const H = 220;
    const padL = 62;
    const padR = 18;
    const padT = 18;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const vals = sim.yearlyCashflows.flatMap((p) => [p.cumulativeNominalUsd, p.cumulativeDiscountedUsd, 0]);
    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);
    const span = Math.max(1, maxVal - minVal);
    const maxYear = Math.max(1, config.projectLifeYears);

    const xOf = (year: number) => padL + (year / maxYear) * plotW;
    const yOf = (usd: number) => padT + ((maxVal - usd) / span) * plotH;

    const nominalPath = sim.yearlyCashflows
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${xOf(p.year).toFixed(1)},${yOf(p.cumulativeNominalUsd).toFixed(1)}`)
      .join(' ');
    const discountedPath = sim.yearlyCashflows
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${xOf(p.year).toFixed(1)},${yOf(p.cumulativeDiscountedUsd).toFixed(1)}`)
      .join(' ');

    return { W, H, padL, padR, padT, padB, plotW, plotH, zeroY: yOf(0), minVal, maxVal, xOf, yOf, nominalPath, discountedPath };
  }, [sim.yearlyCashflows, config.projectLifeYears]);

  const activePoint =
    hoverYear !== null
      ? sim.yearlyCashflows[Math.max(0, Math.min(sim.yearlyCashflows.length - 1, hoverYear))]
      : sim.yearlyCashflows[sim.yearlyCashflows.length - 1];

  const siteDisplayName = site.name === 'Kuzey Kıbrıs' ? t.northernCyprus : site.name;
  const siteSubtitle = site.isDistrict
    ? `${site.provinceName === 'Kuzey Kıbrıs' ? t.northernCyprus : site.provinceName} · ${
        lang === 'tr' ? site.regionNameTr : site.regionNameEn
      }`
    : lang === 'tr'
    ? site.regionNameTr
    : site.regionNameEn;

  const lcoeAdvantage = config.tariffUsdPerMwh - sim.lcoeUsdPerMwh;

  return (
    <div className="flex-1 overflow-y-auto bg-[#F5F1E8] dark:bg-[#111615] px-4 lg:px-8 py-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Page Header & Site Context */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#D8D0C1] dark:border-[#2E3834] pb-5">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl lg:text-3xl font-semibold text-[#1C2321] dark:text-[#ECE9E0] text-balance">
              {lang === 'tr' ? 'Özel Türbin ve Santral Simülatörü' : 'Custom Turbine & Wind Farm Simulator'}
            </h1>
            <p className="text-sm text-[#4C5652] dark:text-[#A9B2AD] mt-1">
              {lang === 'tr'
                ? 'Seçili il veya ilçenin rüzgar kayması (α), hava yoğunluğu (ρ) ve arazi eğimi verilerini kullanarak özel türbin gücü, göbek yüksekliği, adet ve LCOE/IRR fizibilitesini modelleyin.'
                : 'Model custom turbine capacity, hub height, array size, LCOE, and IRR directly from site wind shear (α), air density (ρ), and terrain slope.'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onInspectOnMap(site)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1C2321] dark:text-[#ECE9E0] border border-[#D8D0C1] dark:border-[#2E3834] bg-[#FCFBF7] dark:bg-[#181F1D] rounded hover:bg-[#EBE5D8] dark:hover:bg-[#222B28] transition-colors cursor-pointer whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{lang === 'tr' ? 'Haritada Gör' : 'View on Map'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FCFBF7] dark:text-[#111615] bg-[#1C2321] dark:bg-[#ECE9E0] rounded hover:bg-[#313B38] dark:hover:bg-[#D8D2C5] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'tr' ? 'CSV İndir' : 'Download CSV'}</span>
            </button>
          </div>
        </div>

        {/* Asymmetric Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Site Selection & Engineering/Financial Parameters */}
          <section className="lg:col-span-5 bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-5 space-y-5">
            {/* Location Picker */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[#4C5652] dark:text-[#CBD3CE]">
                  {lang === 'tr' ? 'Santral Sahası (İl / İlçe)' : 'Project Site (Province / District)'}
                </label>
                <span className="text-[11px] font-mono-tabular text-[#59635E] dark:text-[#9CA5A0]">
                  V₁₀₀ {site.windSpeed100m.toFixed(2)} m/s
                </span>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#767E79] dark:text-[#8E9893] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onBlur={() => setTimeout(() => setSearchOpen(false), 160)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder={t.searchPlaceholder}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-[#F5F1E8] dark:bg-[#111615] border border-[#D8D0C1] dark:border-[#2E3834] rounded text-[#1C2321] dark:text-[#ECE9E0] placeholder-[#767E79] dark:placeholder-[#8E9893] focus:outline-none focus:border-[#1B6B45] dark:focus:border-[#4CD38A]"
                />
                {searchOpen && searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded shadow-lg max-h-60 overflow-y-auto z-30 divide-y divide-[#EBE5D8] dark:divide-[#26302C]">
                    {searchResults.length === 0 ? (
                      <div className="px-3 py-2.5 text-xs text-[#767E79] dark:text-[#8E9893]">
                        {t.searchNoResults}
                      </div>
                    ) : (
                      searchResults.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onMouseDown={() => {
                            setSelectedId(item.id);
                            setSearchQuery('');
                            setSearchOpen(false);
                          }}
                          className="w-full px-3 py-2 text-left hover:bg-[#EBE5D8] dark:hover:bg-[#222B28] flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-[#1C2321] dark:text-[#ECE9E0] truncate">
                              {item.name === 'Kuzey Kıbrıs' ? t.northernCyprus : item.name}
                            </div>
                            <div className="text-[11px] text-[#767E79] dark:text-[#8E9893] truncate">
                              {item.isDistrict
                                ? item.provinceName === 'Kuzey Kıbrıs'
                                  ? t.northernCyprus
                                  : item.provinceName
                                : lang === 'tr'
                                ? item.regionNameTr
                                : item.regionNameEn}
                            </div>
                          </div>
                          <span className="text-[11px] font-mono-tabular text-[#1B6B45] dark:text-[#4CD38A] shrink-0">
                            {item.windSpeed100m.toFixed(1)} m/s
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Active Site Readout + Quick Site Switches */}
              <div className="pt-1 flex flex-wrap items-center gap-1.5">
                {quickPresets.map((p) => {
                  const active = selectedId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedId(p.id)}
                      className={`px-2 py-1 text-[11px] rounded border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#1C2321] dark:bg-[#ECE9E0] text-[#FCFBF7] dark:text-[#111615] border-[#1C2321] dark:border-[#ECE9E0] font-semibold'
                          : 'bg-[#F5F1E8] dark:bg-[#111615] text-[#4C5652] dark:text-[#CBD3CE] border-[#D8D0C1] dark:border-[#2E3834] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28]'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[#EBE5D8] dark:border-[#26302C]">
                <div className="font-display text-base font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                  {siteDisplayName}
                </div>
                <div className="text-[11px] text-[#59635E] dark:text-[#9CA5A0] mt-0.5">
                  {siteSubtitle} · {formatBiomeLabel(site.biome, lang)}
                </div>
              </div>
            </div>

            {/* Turbine Presets */}
            <div className="space-y-2 border-t border-[#EBE5D8] dark:border-[#26302C] pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4C5652] dark:text-[#CBD3CE]">
                  {lang === 'tr' ? 'Hazır Türbin Profilleri' : 'Turbine Presets'}
                </span>
                <button
                  type="button"
                  onClick={() => setConfig(DEFAULT_CONFIG)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#59635E] dark:text-[#9CA5A0] hover:text-[#1C2321] dark:hover:text-[#ECE9E0] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{lang === 'tr' ? 'Varsayılan' : 'Reset'}</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  {
                    label: '500 kW · 60m',
                    patch: { ratedPowerMw: 0.5, hubHeightM: 60, capexPerMwUsd: 1_550_000 },
                  },
                  {
                    label: '4.5 MW · 120m',
                    patch: { ratedPowerMw: 4.5, hubHeightM: 120, capexPerMwUsd: 1_350_000 },
                  },
                  {
                    label: '6.2 MW · 140m',
                    patch: { ratedPowerMw: 6.2, hubHeightM: 140, capexPerMwUsd: 1_280_000 },
                  },
                ].map((preset) => {
                  const isMatch =
                    Math.abs(config.ratedPowerMw - preset.patch.ratedPowerMw) < 0.05 &&
                    config.hubHeightM === preset.patch.hubHeightM;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setConfig((c) => ({ ...c, ...preset.patch }))}
                      className={`px-2 py-1.5 text-[11px] font-mono-tabular rounded border transition-colors cursor-pointer whitespace-nowrap ${
                        isMatch
                          ? 'border-[#1B6B45] dark:border-[#4CD38A] bg-[#1B6B45]/10 dark:bg-[#4CD38A]/10 text-[#1B6B45] dark:text-[#4CD38A] font-semibold'
                          : 'border-[#D8D0C1] dark:border-[#2E3834] text-[#4C5652] dark:text-[#CBD3CE] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Technical & Economic Sliders */}
            <div className="space-y-3.5 border-t border-[#EBE5D8] dark:border-[#26302C] pt-4">
              <SliderRow
                label={lang === 'tr' ? 'Türbin Adedi' : 'Turbine Count'}
                valueDisplay={`${config.turbineCount} ${lang === 'tr' ? 'adet' : 'units'} (${sim.totalCapacityMw} MW)`}
                min={1}
                max={40}
                step={1}
                value={config.turbineCount}
                onChange={(v) => setConfig((c) => ({ ...c, turbineCount: v }))}
              />
              <SliderRow
                label={lang === 'tr' ? 'Türbin Kurulu Gücü' : 'Rated Turbine Power'}
                valueDisplay={`${config.ratedPowerMw.toFixed(1)} MW`}
                min={0.5}
                max={8.0}
                step={0.1}
                value={config.ratedPowerMw}
                onChange={(v) => setConfig((c) => ({ ...c, ratedPowerMw: v }))}
              />
              <SliderRow
                label={lang === 'tr' ? 'Göbek Yüksekliği (Hub)' : 'Hub Height'}
                valueDisplay={`${config.hubHeightM} m`}
                min={50}
                max={160}
                step={5}
                value={config.hubHeightM}
                onChange={(v) => setConfig((c) => ({ ...c, hubHeightM: v }))}
              />
              <SliderRow
                label={lang === 'tr' ? 'Baz Yatırım (CAPEX)' : 'Base CAPEX'}
                valueDisplay={`$${(config.capexPerMwUsd / 1_000_000).toFixed(2)}M / MW`}
                min={850_000}
                max={2_200_000}
                step={25_000}
                value={config.capexPerMwUsd}
                onChange={(v) => setConfig((c) => ({ ...c, capexPerMwUsd: v }))}
              />
              <SliderRow
                label={lang === 'tr' ? 'Elektrik Satış Fiyatı' : 'Electricity Tariff / PPA'}
                valueDisplay={`$${config.tariffUsdPerMwh} / MWh`}
                min={40}
                max={120}
                step={1}
                value={config.tariffUsdPerMwh}
                onChange={(v) => setConfig((c) => ({ ...c, tariffUsdPerMwh: v }))}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <SliderRow
                  label="OPEX"
                  valueDisplay={`%${config.opexPctPerYear.toFixed(1)}`}
                  min={1.5}
                  max={4.5}
                  step={0.1}
                  value={config.opexPctPerYear}
                  onChange={(v) => setConfig((c) => ({ ...c, opexPctPerYear: v }))}
                />
                <SliderRow
                  label="WACC"
                  valueDisplay={`%${config.discountRatePct.toFixed(1)}`}
                  min={4.0}
                  max={15.0}
                  step={0.5}
                  value={config.discountRatePct}
                  onChange={(v) => setConfig((c) => ({ ...c, discountRatePct: v }))}
                />
                <SliderRow
                  label={lang === 'tr' ? 'Ömür' : 'Life'}
                  valueDisplay={`${config.projectLifeYears} ${t.unitYears}`}
                  min={15}
                  max={30}
                  step={1}
                  value={config.projectLifeYears}
                  onChange={(v) => setConfig((c) => ({ ...c, projectLifeYears: v }))}
                />
              </div>
            </div>
          </section>

          {/* Right Column: KPIs, Physics Metrics, Cashflow Curve & Grid Impact */}
          <div className="lg:col-span-7 space-y-5">
            {/* 4-Column Primary Financial & Yield Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-3.5">
                <div className="text-[11px] text-[#59635E] dark:text-[#9CA5A0]">
                  {lang === 'tr' ? 'Yıllık Net Üretim' : 'Annual Net Yield'}
                </div>
                <div className="font-mono-tabular text-xl font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-1">
                  {(sim.annualGenerationMwh / 1000).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US', {
                    maximumFractionDigits: 1,
                  })}{' '}
                  <span className="text-xs font-normal text-[#59635E] dark:text-[#9CA5A0]">GWh</span>
                </div>
                <div className="text-[11px] font-mono-tabular text-[#59635E] dark:text-[#9CA5A0] mt-0.5">
                  {lang === 'tr' ? `Net KF %${sim.netCapacityFactorPct}` : `Net CF ${sim.netCapacityFactorPct}%`}
                </div>
              </div>

              <div className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-3.5">
                <div className="text-[11px] text-[#59635E] dark:text-[#9CA5A0]">
                  {lang === 'tr' ? 'Birim Maliyet (LCOE)' : 'Levelized Cost (LCOE)'}
                </div>
                <div
                  className={`font-mono-tabular text-xl font-semibold mt-1 ${
                    lcoeAdvantage >= 8
                      ? 'text-[#1B6B45] dark:text-[#4CD38A]'
                      : lcoeAdvantage >= 0
                      ? 'text-[#1C2321] dark:text-[#ECE9E0]'
                      : 'text-[#C2594B] dark:text-[#F87171]'
                  }`}
                >
                  ${sim.lcoeUsdPerMwh.toFixed(1)}{' '}
                  <span className="text-xs font-normal text-[#59635E] dark:text-[#9CA5A0]">/MWh</span>
                </div>
                <div className="text-[11px] font-mono-tabular text-[#59635E] dark:text-[#9CA5A0] mt-0.5">
                  {lcoeAdvantage >= 0
                    ? lang === 'tr'
                      ? `+$${lcoeAdvantage.toFixed(1)} marj`
                      : `+$${lcoeAdvantage.toFixed(1)} margin`
                    : lang === 'tr'
                    ? `-$${Math.abs(lcoeAdvantage).toFixed(1)} açık`
                    : `-$${Math.abs(lcoeAdvantage).toFixed(1)} deficit`}
                </div>
              </div>

              <div className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-3.5">
                <div className="text-[11px] text-[#59635E] dark:text-[#9CA5A0]">
                  {lang === 'tr' ? 'Basit Geri Dönüş' : 'Simple Payback'}
                </div>
                <div className="font-mono-tabular text-xl font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-1">
                  {sim.simplePaybackYears !== null ? sim.simplePaybackYears.toFixed(1) : '—'}{' '}
                  <span className="text-xs font-normal text-[#59635E] dark:text-[#9CA5A0]">{t.unitYears}</span>
                </div>
                <div className="text-[11px] font-mono-tabular text-[#59635E] dark:text-[#9CA5A0] mt-0.5">
                  CAPEX {formatCurrencyCompact(sim.totalCapexUsd, lang)}
                </div>
              </div>

              <div className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-3.5">
                <div className="text-[11px] text-[#59635E] dark:text-[#9CA5A0]">
                  {lang === 'tr' ? 'İç Verim / NPV' : 'Project IRR / NPV'}
                </div>
                <div
                  className={`font-mono-tabular text-xl font-semibold mt-1 ${
                    sim.npvUsd >= 0 ? 'text-[#1B6B45] dark:text-[#4CD38A]' : 'text-[#C2594B] dark:text-[#F87171]'
                  }`}
                >
                  {sim.irrPct !== null ? `%${sim.irrPct}` : '—'}
                </div>
                <div className="text-[11px] font-mono-tabular text-[#59635E] dark:text-[#9CA5A0] mt-0.5">
                  NPV {formatCurrencyCompact(sim.npvUsd, lang)}
                </div>
              </div>
            </div>

            {/* Site Aerodynamic & Terrain Adjustment Strip */}
            <div className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4 text-xs">
                <div>
                  <div className="text-[11px] text-[#59635E] dark:text-[#9CA5A0]">
                    {lang === 'tr' ? `Göbek Hızı (${config.hubHeightM} m)` : `Hub Speed (${config.hubHeightM} m)`}
                  </div>
                  <div className="font-mono-tabular font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-0.5">
                    {sim.hubWindSpeedMs.toFixed(2)} m/s · {sim.iecClass}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#59635E] dark:text-[#9CA5A0]">
                    {lang === 'tr' ? 'Göbek Güç Yoğunluğu' : 'Hub Power Density'}
                  </div>
                  <div className="font-mono-tabular font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-0.5">
                    {sim.hubWpdWPerM2} W/m²
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#59635E] dark:text-[#9CA5A0]">
                    {lang === 'tr' ? 'Hava Yoğunluğu / Kayma' : 'Air Density / Shear'}
                  </div>
                  <div className="font-mono-tabular font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-0.5">
                    {site.airDensity} kg/m³ · α={site.shearAlpha}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#59635E] dark:text-[#9CA5A0]">
                    {lang === 'tr' ? 'Dizi Gölgeleme (Wake)' : 'Array Wake Loss'}
                  </div>
                  <div className="font-mono-tabular font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-0.5">
                    -{sim.wakeLossPct}% ({lang === 'tr' ? 'Brüt' : 'Gross'} %{sim.grossCapacityFactorPct})
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#59635E] dark:text-[#9CA5A0]">
                    {lang === 'tr' ? 'Arazi Eğim Çarpanı' : 'Terrain Slope Factor'}
                  </div>
                  <div className="font-mono-tabular font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-0.5">
                    ×{sim.terrainCostMultiplier.toFixed(2)} ({site.slopeDeg}°)
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#59635E] dark:text-[#9CA5A0]">
                    {lang === 'tr' ? 'Yıllık Net Nakit Akışı' : 'Annual Net Cashflow'}
                  </div>
                  <div className="font-mono-tabular font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-0.5">
                    {formatCurrencyCompact(sim.annualNetCashflowUsd, lang)} / {t.unitYears}
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Cumulative Cashflow Curve */}
            <div className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-sm font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                    {lang === 'tr' ? 'Kümülatif Nakit Akışı ve Başabaş Analizi' : 'Cumulative Cashflow & Break-Even Curve'}
                  </h2>
                  <p className="text-[11px] text-[#59635E] dark:text-[#9CA5A0]">
                    {lang === 'tr'
                      ? `Yıl ${activePoint.year}: Nominal ${formatCurrencyCompact(activePoint.cumulativeNominalUsd, lang)} · İskontolu ${formatCurrencyCompact(activePoint.cumulativeDiscountedUsd, lang)}`
                      : `Year ${activePoint.year}: Nominal ${formatCurrencyCompact(activePoint.cumulativeNominalUsd, lang)} · Discounted ${formatCurrencyCompact(activePoint.cumulativeDiscountedUsd, lang)}`}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-[#4C5652] dark:text-[#CBD3CE]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#1B6B45] dark:bg-[#4CD38A]" />
                    <span>{lang === 'tr' ? 'Nominal' : 'Nominal'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 border-t border-dashed border-[#6E7A74] dark:border-[#9CA5A0]" />
                    <span>{lang === 'tr' ? 'İskontolu (NPV)' : 'Discounted (NPV)'}</span>
                  </span>
                </div>
              </div>

              <svg
                viewBox={`0 0 ${chartGeom.W} ${chartGeom.H}`}
                className="w-full h-auto overflow-visible select-none cursor-crosshair"
                onMouseLeave={() => setHoverYear(null)}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const relX = ((e.clientX - rect.left) / rect.width) * chartGeom.W;
                  const frac = Math.max(0, Math.min(1, (relX - chartGeom.padL) / chartGeom.plotW));
                  setHoverYear(Math.round(frac * config.projectLifeYears));
                }}
              >
                {/* Break-even 0 line */}
                <line
                  x1={chartGeom.padL}
                  y1={chartGeom.zeroY}
                  x2={chartGeom.W - chartGeom.padR}
                  y2={chartGeom.zeroY}
                  stroke="currentColor"
                  className="text-[#8C8374] dark:text-[#4A5751]"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <text
                  x={chartGeom.padL - 8}
                  y={chartGeom.zeroY + 3}
                  textAnchor="end"
                  className="fill-[#59635E] dark:fill-[#9CA5A0] text-[10px] font-mono-tabular"
                >
                  $0
                </text>
                <text
                  x={chartGeom.padL - 8}
                  y={chartGeom.padT + 8}
                  textAnchor="end"
                  className="fill-[#59635E] dark:fill-[#9CA5A0] text-[10px] font-mono-tabular"
                >
                  {formatCurrencyCompact(chartGeom.maxVal, lang)}
                </text>
                <text
                  x={chartGeom.padL - 8}
                  y={chartGeom.H - chartGeom.padB}
                  textAnchor="end"
                  className="fill-[#59635E] dark:fill-[#9CA5A0] text-[10px] font-mono-tabular"
                >
                  {formatCurrencyCompact(chartGeom.minVal, lang)}
                </text>

                {/* X-Axis year ticks */}
                {[0, Math.round(config.projectLifeYears / 2), config.projectLifeYears].map((yr) => (
                  <text
                    key={yr}
                    x={chartGeom.xOf(yr)}
                    y={chartGeom.H - 8}
                    textAnchor="middle"
                    className="fill-[#59635E] dark:fill-[#9CA5A0] text-[10px] font-mono-tabular"
                  >
                    {lang === 'tr' ? `Yıl ${yr}` : `Yr ${yr}`}
                  </text>
                ))}

                {/* Discounted cashflow dashed curve */}
                <path
                  d={chartGeom.discountedPath}
                  fill="none"
                  stroke="currentColor"
                  className="text-[#6E7A74] dark:text-[#9CA5A0]"
                  strokeWidth={1.6}
                  strokeDasharray="4 3"
                />
                {/* Nominal cashflow solid curve */}
                <path
                  d={chartGeom.nominalPath}
                  fill="none"
                  stroke="currentColor"
                  className="text-[#1B6B45] dark:text-[#4CD38A]"
                  strokeWidth={2.2}
                />

                {/* Interactive Crosshair & Point Marker */}
                <line
                  x1={chartGeom.xOf(activePoint.year)}
                  y1={chartGeom.padT}
                  x2={chartGeom.xOf(activePoint.year)}
                  y2={chartGeom.H - chartGeom.padB}
                  stroke="currentColor"
                  className="text-[#D8D0C1] dark:text-[#2E3834]"
                  strokeWidth={1}
                />
                <circle
                  cx={chartGeom.xOf(activePoint.year)}
                  cy={chartGeom.yOf(activePoint.cumulativeNominalUsd)}
                  r={3.5}
                  className="fill-[#1B6B45] dark:fill-[#4CD38A]"
                />
                <circle
                  cx={chartGeom.xOf(activePoint.year)}
                  cy={chartGeom.yOf(activePoint.cumulativeDiscountedUsd)}
                  r={3}
                  className="fill-[#6E7A74] dark:fill-[#9CA5A0]"
                />
              </svg>
            </div>

            {/* Societal Impact & Disclaimer Footer */}
            <div className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                <div>
                  <span className="text-[#59635E] dark:text-[#9CA5A0]">
                    {lang === 'tr' ? 'Karşılanan Hane: ' : 'Households Powered: '}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                    ~{sim.householdsServed.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')}
                  </span>
                </div>
                <div>
                  <span className="text-[#59635E] dark:text-[#9CA5A0]">
                    {lang === 'tr' ? 'Önlenen Emisyon: ' : 'CO₂ Avoided: '}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#1B6B45] dark:text-[#4CD38A]">
                    ~{sim.co2AvoidedTonsPerYear.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')} tCO₂/{t.unitYears}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-[#767E79] dark:text-[#8E9893] sm:text-right max-w-md">
                {t.disclaimerNoticeShort}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SliderRow({
  label,
  valueDisplay,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  valueDisplay: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-[#4C5652] dark:text-[#CBD3CE]">{label}</span>
        <span className="font-mono-tabular font-semibold text-[#1C2321] dark:text-[#ECE9E0] whitespace-nowrap">
          {valueDisplay}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-[#1B6B45] dark:accent-[#4CD38A] cursor-pointer"
      />
    </div>
  );
}
