import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Layers, Info, MapPin } from 'lucide-react';
import type { Language, Plantation } from '../types';
import { TREE_GROWTH_TIMELINE } from '../data/demoData';

interface SatelliteMonitorProps {
  language: Language;
  plantations: Plantation[];
}

const STATUS_LABELS: Record<string, { en: string; hi: string; color: string }> = {
  verified: { en: 'Verified', hi: 'सत्यापित', color: '#16A34A' },
  under_inspection: { en: 'Under Inspection', hi: 'निरीक्षण जारी', color: '#D97706' },
  pending: { en: 'Pending Review', hi: 'समीक्षा लंबित', color: '#6B7280' },
  rejected: { en: 'Action Required', hi: 'सुधार आवश्यक', color: '#DC2626' },
};

export const SatelliteMonitor: React.FC<SatelliteMonitorProps> = ({ language, plantations }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const overlaysRef = useRef<L.LayerGroup | null>(null);

  const [basemap, setBasemap] = useState<'satellite' | 'street'>('satellite');
  const [selectedId, setSelectedId] = useState<string>(plantations[0]?.id ?? '');
  const [compareDate, setCompareDate] = useState<'2024 H1' | '2025 H1' | '2026 H2'>('2026 H2');

  const selected = plantations.find((p) => p.id === selectedId) ?? plantations[0];

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [21.5, 80.5],
      zoom: 5,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    const satLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Imagery © Esri, Maxar, Earthstar Geographics',
        maxZoom: 18,
      }
    );
    satLayer.addTo(map);
    tileLayerRef.current = satLayer;

    const overlays = L.layerGroup().addTo(map);
    overlaysRef.current = overlays;
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const url =
      basemap === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const attribution =
      basemap === 'satellite'
        ? 'Imagery © Esri, Maxar, Earthstar Geographics'
        : '© OpenStreetMap contributors';

    tileLayerRef.current = L.tileLayer(url, { attribution, maxZoom: 18 }).addTo(map);
  }, [basemap]);

  useEffect(() => {
    const overlays = overlaysRef.current;
    if (!overlays) return;
    overlays.clearLayers();

    plantations.forEach((plot) => {
      const color = STATUS_LABELS[plot.status]?.color ?? '#16A34A';
      const isSelected = plot.id === selected?.id;

      // Approximate boundary polygon around centroid scaled to acreage
      const offsetDeg = Math.max(0.002, Math.sqrt(plot.areaAcres) * 0.0018);
      const polygon = L.polygon(
        [
          [plot.latitude - offsetDeg, plot.longitude - offsetDeg * 1.1],
          [plot.latitude - offsetDeg * 0.7, plot.longitude + offsetDeg * 1.2],
          [plot.latitude + offsetDeg, plot.longitude + offsetDeg * 0.9],
          [plot.latitude + offsetDeg * 0.85, plot.longitude - offsetDeg],
        ],
        {
          color: isSelected ? '#FFFFFF' : color,
          weight: isSelected ? 2.5 : 1.5,
          fillColor: color,
          fillOpacity: isSelected ? 0.42 : 0.25,
        }
      );

      const marker = L.circleMarker([plot.latitude, plot.longitude], {
        radius: isSelected ? 9 : 7,
        color: '#FFFFFF',
        weight: 2,
        fillColor: color,
        fillOpacity: 1,
      });

      const popupContent = `
        <div style="font-family: Plus Jakarta Sans, sans-serif; min-width: 170px;">
          <div style="font-weight: 600; color: #14532D; font-size: 13px;">${plot.plotName}</div>
          <div style="font-size: 11px; color: #4B5563; margin-top: 2px;">${plot.village}, ${plot.state}</div>
          <div style="font-size: 11px; color: #1F2937; margin-top: 6px;">
            ${plot.species} · ${plot.treeCount} trees · ${plot.areaAcres} acres
          </div>
          <div style="font-size: 10px; color: #6B7280; margin-top: 4px;">
            Status: ${plot.status.replace('_', ' ')} ${plot.isDemo ? '(Demo Plot)' : ''}
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);
      marker.on('click', () => setSelectedId(plot.id));
      polygon.on('click', () => setSelectedId(plot.id));

      polygon.addTo(overlays);
      marker.addTo(overlays);
    });
  }, [plantations, selected?.id]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selected) return;
    map.flyTo([selected.latitude, selected.longitude], 12, { duration: 0.7 });
  }, [selected?.id, selected?.latitude, selected?.longitude]);

  const comparePoint =
    TREE_GROWTH_TIMELINE.find((pt) => pt.period === compareDate) ??
    TREE_GROWTH_TIMELINE[TREE_GROWTH_TIMELINE.length - 1];

  return (
    <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-[#1F2937]">
            {language === 'hi' ? 'सैटेलाइट व जीआईएस वृक्षारोपण निगरानी' : 'Satellite & GIS Plantation Monitor'}
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            {language === 'hi'
              ? 'Esri World Imagery सैटेलाइट बेसलेयर पर वास्तविक निर्देशांक · NDVI मान केवल डेमो उदाहरण हैं'
              : 'Interactive Esri World Imagery basemap · NDVI & historical growth curves are illustrative demo data'}
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg">
          <button
            type="button"
            onClick={() => setBasemap('satellite')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              basemap === 'satellite' ? 'bg-white text-[#14532D] shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Satellite
          </button>
          <button
            type="button"
            onClick={() => setBasemap('street')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              basemap === 'street' ? 'bg-white text-[#14532D] shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Street Map
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Map Canvas */}
        <div className="lg:col-span-8 relative">
          <div ref={mapContainerRef} className="w-full h-[420px] lg:h-[500px] bg-neutral-100" />
          <div className="px-4 py-2 bg-[#F8FAFC] border-t border-neutral-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-600">
            <div className="flex items-center gap-4">
              {Object.entries(STATUS_LABELS).slice(0, 3).map(([key, meta]) => (
                <span key={key} className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: meta.color }} />
                  {language === 'hi' ? meta.hi : meta.en}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => mapRef.current?.setView([21.5, 80.5], 5)}
              className="text-[#14532D] font-medium hover:underline cursor-pointer"
            >
              {language === 'hi' ? 'पूरा भारत देखें' : 'Reset India View'}
            </button>
          </div>
        </div>

        {/* Plot Sidebar */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-neutral-200 flex flex-col max-h-[540px]">
          <div className="p-4 border-b border-neutral-200">
            <p className="text-xs font-medium text-neutral-500 mb-2">
              {language === 'hi' ? 'निगरानी प्लॉट चुनें' : 'Select Plantation Plot'}
            </p>
            <div className="space-y-1.5 max-h-[155px] overflow-y-auto pr-1">
              {plantations.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => setSelectedId(pl.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                    pl.id === selected?.id
                      ? 'bg-[#F0FDF4] border-[#16A34A] text-[#14532D]'
                      : 'bg-white border-neutral-200 text-[#1F2937] hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold truncate">{pl.plotName}</span>
                    <span className="text-[11px] font-mono tabular-nums shrink-0">{pl.areaAcres} ac</span>
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-0.5 truncate">
                    {pl.village}, {pl.state} · {pl.species}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selected && (
            <div className="p-4 flex-1 overflow-y-auto space-y-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-neutral-500 mb-1">
                  <MapPin className="w-3.5 h-3.5 text-[#16A34A]" />
                  <span className="font-mono tabular-nums">
                    {selected.latitude.toFixed(4)}°N, {selected.longitude.toFixed(4)}°E
                  </span>
                </div>
                <h4 className="text-base font-semibold text-[#1F2937]">{selected.plotName}</h4>
                <p className="text-xs text-neutral-500">
                  {selected.farmerName} · {selected.treeCount} {selected.species} ·{' '}
                  {language === 'hi'
                    ? STATUS_LABELS[selected.status]?.hi
                    : STATUS_LABELS[selected.status]?.en}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-neutral-600">
                    {language === 'hi' ? 'तुलना तिथि (डेमो)' : 'Compare Snapshot (Demo)'}
                  </span>
                  <div className="flex gap-1">
                    {(['2024 H1', '2025 H1', '2026 H2'] as const).map((dt) => (
                      <button
                        key={dt}
                        type="button"
                        onClick={() => setCompareDate(dt)}
                        className={`text-[10px] px-2 py-0.5 rounded border cursor-pointer ${
                          compareDate === dt
                            ? 'bg-[#14532D] text-white border-[#14532D]'
                            : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                        }`}
                      >
                        {dt}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center bg-[#F8FAFC] border border-neutral-200 rounded-lg p-2.5">
                  <div>
                    <p className="text-[10px] text-neutral-500">NDVI (Demo)</p>
                    <p className="text-sm font-semibold font-mono text-[#14532D] tabular-nums">
                      {comparePoint.ndvi.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-neutral-500">Survival</p>
                    <p className="text-sm font-semibold font-mono text-[#1F2937] tabular-nums">
                      {comparePoint.survival}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-neutral-500">Avg Height</p>
                    <p className="text-sm font-semibold font-mono text-[#1F2937] tabular-nums">
                      {comparePoint.avgHeightCm} cm
                    </p>
                  </div>
                </div>
              </div>

              <div className="h-[120px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={TREE_GROWTH_TIMELINE} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                    <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0.2, 0.9]} tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '6px' }} />
                    <Line type="monotone" dataKey="ndvi" stroke="#16A34A" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-start gap-2 text-[11px] text-neutral-500 leading-relaxed pt-2 border-t border-neutral-100">
                <Info className="w-3.5 h-3.5 text-[#14532D] shrink-0 mt-0.5" />
                <span>
                  {language === 'hi'
                    ? 'मानचित्र छवि Esri World Imagery से लाइव है। NDVI और ऐतिहासिक वृद्धि ग्राफ़ केवल प्रदर्शन डेटा हैं जब तक Sentinel-2 API कनेक्ट न हो।'
                    : 'Basemap tiles load live from Esri World Imagery & OpenStreetMap. Plot polygons, NDVI readings, and multi-date comparisons are illustrative demonstration indicators until Sentinel-2 or commercial satellite APIs are connected.'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
