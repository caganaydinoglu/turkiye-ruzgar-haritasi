import { useEffect, useState } from 'react';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { aggregateProvinceAnalysis, analyzeLocation, type WindAnalysisResult } from './windEngine';

export interface ProvinceProps {
  id: string;
  name: string;
  region?: string;
  role: 'turkey' | 'northern_cyprus' | 'neighbor';
  centroid?: [number, number];
}

export interface DistrictProps {
  id: string;
  name: string;
  provinceId: string;
  provinceName: string;
  role: 'turkey' | 'northern_cyprus';
  centroid?: [number, number];
}

export interface RiverProps {
  name: string;
  scalerank: number;
}

export interface LakeProps {
  name: string;
  scalerank: number;
}

export interface PhysicalCollection {
  rivers: FeatureCollection<Geometry, RiverProps>;
  lakes: FeatureCollection<Geometry, LakeProps>;
}

export interface AtlasDataset {
  provinces: Feature<Geometry, ProvinceProps>[];
  neighborCyprus: Feature<Geometry, ProvinceProps> | null;
  districts: Feature<Geometry, DistrictProps>[];
  neighbors: Feature<Geometry, { code: string; name: string }>[];
  physical: PhysicalCollection;
  provinceAnalysis: Map<string, WindAnalysisResult>;
  districtAnalysis: Map<string, WindAnalysisResult>;
  districtsByProvince: Map<string, Feature<Geometry, DistrictProps>[]>;
  allAnalyses: WindAnalysisResult[];
}

export function useGeoData() {
  const [data, setData] = useState<AtlasDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [provRes, distRes, neighRes, physRes] = await Promise.all([
          fetch(`${import.meta.env.BASE_URL}data/provinces.json`),
          fetch(`${import.meta.env.BASE_URL}data/districts.json`),
          fetch(`${import.meta.env.BASE_URL}data/neighbors.json`),
          fetch(`${import.meta.env.BASE_URL}data/physical.json`),
        ]);

        if (!provRes.ok || !distRes.ok || !neighRes.ok || !physRes.ok) {
          throw new Error('Failed to load cartographic datasets');
        }

        const [provJson, distJson, neighJson, physJson] = await Promise.all([
          provRes.json() as Promise<FeatureCollection<Geometry, ProvinceProps>>,
          distRes.json() as Promise<FeatureCollection<Geometry, DistrictProps>>,
          neighRes.json() as Promise<FeatureCollection<Geometry, { code: string; name: string }>>,
          physRes.json() as Promise<PhysicalCollection>,
        ]);

        if (!active) return;

        const analyzableProvs = provJson.features.filter(
          (f) => f.properties.role === 'turkey' || f.properties.role === 'northern_cyprus'
        );
        const neighborCyprus = provJson.features.find((f) => f.properties.role === 'neighbor') || null;

        const districtAnalysis = new Map<string, WindAnalysisResult>();
        const districtsByProvince = new Map<string, Feature<Geometry, DistrictProps>[]>();

        for (const df of distJson.features) {
          const p = df.properties;
          const [lon, lat] = p.centroid || [35, 39];
          const res = analyzeLocation({
            id: p.id,
            name: p.name,
            provinceId: p.provinceId,
            provinceName: p.provinceName,
            isDistrict: true,
            lon,
            lat,
          });
          districtAnalysis.set(p.id, res);
          const list = districtsByProvince.get(p.provinceId) || [];
          list.push(df);
          districtsByProvince.set(p.provinceId, list);
        }

        const provinceAnalysis = new Map<string, WindAnalysisResult>();
        for (const pf of analyzableProvs) {
          const p = pf.properties;
          const childDistricts = (districtsByProvince.get(p.id) || [])
            .map((d) => districtAnalysis.get(d.properties.id)!)
            .filter(Boolean);

          const [lon, lat] = p.centroid || [35, 39];
          const base = analyzeLocation({
            id: p.id,
            name: p.name,
            provinceId: p.id,
            provinceName: p.name,
            isDistrict: false,
            lon,
            lat,
          });

          provinceAnalysis.set(p.id, aggregateProvinceAnalysis(base, childDistricts));
        }

        const allAnalyses = [
          ...Array.from(provinceAnalysis.values()),
          ...Array.from(districtAnalysis.values()),
        ];

        setData({
          provinces: analyzableProvs,
          neighborCyprus,
          districts: distJson.features,
          neighbors: neighJson.features,
          physical: physJson,
          provinceAnalysis,
          districtAnalysis,
          districtsByProvince,
          allAnalyses,
        });
        setLoading(false);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unknown dataset error');
        setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return { data, loading, error };
}
