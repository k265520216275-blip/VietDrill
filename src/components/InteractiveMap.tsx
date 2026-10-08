import React, { useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, MapPin, Compass, Search } from 'lucide-react';
import { MAP_GEO, regions, vietphucData } from '../data/vietphucData';
import { ProvinceCostume, RegionKey, DynastyKey, Language } from '../types';

interface InteractiveMapProps {
  onSelectProvince: (province: ProvinceCostume) => void;
  selectedProvinceId: string | null;
  regionFilter: RegionKey | 'all';
  dynastyFilter: DynastyKey | 'all';
  searchQuery: string;
  lang: Language;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  onSelectProvince,
  selectedProvinceId,
  regionFilter,
  dynastyFilter,
  searchQuery,
  lang,
}) => {
  // Zoom & Pan state
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    province?: ProvinceCostume;
    note?: string;
  }>({ visible: false, x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);

  const byId = React.useMemo(() => {
    return Object.fromEntries(vietphucData.map((d) => [d.id, d]));
  }, []);

  // Filter matched set
  const filteredProvinceIds = React.useMemo(() => {
    return new Set(
      vietphucData
        .filter((d) => {
          const matchRegion = regionFilter === 'all' || d.region === regionFilter;
          const matchDynasty = dynastyFilter === 'all' || d.dynastyGroup === dynastyFilter;
          const q = searchQuery.toLowerCase().trim();
          const matchSearch =
            !q ||
            d.provinceName.toLowerCase().includes(q) ||
            d.costumeName.toLowerCase().includes(q) ||
            d.era.toLowerCase().includes(q) ||
            d.mergedFrom.some((m) => m.toLowerCase().includes(q));
          return matchRegion && matchDynasty && matchSearch;
        })
        .map((d) => d.id)
    );
  }, [regionFilter, dynastyFilter, searchQuery]);

  const handleZoom = (delta: number) => {
    setScale((prev) => Math.min(Math.max(prev + delta, 0.8), 4));
  };

  const handleResetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }

    if (tooltip.visible && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setTooltip((prev) => ({
        ...prev,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      }));
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 0.15 : -0.15;
    setScale((prev) => Math.min(Math.max(prev + zoomFactor, 0.8), 4));
  };

  const handleProvinceEnter = (e: React.MouseEvent, id: string, note?: string) => {
    const prov = byId[id];
    setHoveredId(id);
    if (prov && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setTooltip({
        visible: true,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        province: prov,
        note,
      });
    }
  };

  const handleProvinceLeave = () => {
    setHoveredId(null);
    setTooltip((prev) => ({ ...prev, visible: false }));
  };

  const shortName = (name: string) => name.replace(/^(Thủ đô|Thành phố)\s+/, '').replace('Hồ Chí Minh', 'TP.HCM');

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[620px] lg:h-[740px] bg-gradient-to-b from-[#111e38] via-[#162746] to-[#0f1a30] rounded-2xl border border-stone-800 shadow-2xl overflow-hidden select-none cursor-grab active:cursor-grabbing"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        handleMouseUp();
        handleProvinceLeave();
      }}
      onWheel={handleWheel}
    >
      {/* Zoom / Pan utility controls */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-1.5 bg-slate-900/80 backdrop-blur-md p-1.5 rounded-xl border border-amber-500/30 shadow-lg">
        <button
          onClick={() => handleZoom(0.3)}
          className="p-2 hover:bg-white/10 rounded-lg text-amber-300 transition-colors"
          title="Phóng to bản đồ (Zoom In)"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button
          onClick={() => handleZoom(-0.3)}
          className="p-2 hover:bg-white/10 rounded-lg text-amber-300 transition-colors"
          title="Thu nhỏ bản đồ (Zoom Out)"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <button
          onClick={handleResetZoom}
          className="p-2 hover:bg-white/10 rounded-lg text-stone-300 hover:text-white transition-colors"
          title="Khôi phục mặc định (Reset Pan & Zoom)"
        >
          <RotateCcw className="w-4 h-4 mx-auto" />
        </button>
      </div>

      {/* Map Legend Overlay at Bottom-Left */}
      <div className="absolute bottom-4 left-4 z-20 bg-slate-950/85 backdrop-blur-md border border-white/10 rounded-xl p-3 max-w-xs shadow-xl text-xs text-stone-300 pointer-events-auto">
        <div className="flex items-center gap-1.5 font-serif font-semibold text-amber-300 mb-2">
          <Compass className="w-4 h-4 text-amber-400" />
          <span>Chú giải 7 Vùng miền di sản</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          {Object.entries(regions).map(([key, reg]) => (
            <div key={key} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: reg.color }} />
              <span className="truncate" title={reg.name}>
                {reg.name}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-amber-200/90 font-medium">
          <span>★ QĐ. Hoàng Sa (Đà Nẵng)</span>
          <span>★ QĐ. Trường Sa (Khánh Hòa)</span>
        </div>
      </div>

      {/* SVG Canvas with Transform Matrix */}
      <svg
        id="vn-map-svg"
        viewBox="-10 -10 1010 1170"
        className="w-full h-full transition-transform duration-75 ease-out"
        style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        <defs>
          <filter id="island-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Sea layer: Waves and East Sea / Gulf Typography */}
        <g id="sea-layer">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
            const y = 160 + i * 105;
            const x = 560 + (i % 3) * 120;
            return (
              <path
                key={i}
                className="stroke-sky-700/40 fill-none"
                strokeWidth="1"
                d={`M${x},${y} q12,-8 24,0 t24,0 t24,0`}
              />
            );
          })}
          <text
            x={790}
            y={700}
            textAnchor="middle"
            className="fill-sky-400/50 font-serif italic text-[24px] tracking-[10px] select-none pointer-events-none"
          >
            BIỂN ĐÔNG
          </text>
          <text
            x={410}
            y={300}
            textAnchor="middle"
            className="fill-sky-400/35 font-serif italic text-[14px] tracking-[4px] select-none pointer-events-none"
          >
            Vịnh Bắc Bộ
          </text>
          <text
            x={220}
            y={1060}
            textAnchor="middle"
            className="fill-sky-400/35 font-serif italic text-[13px] tracking-[3px] select-none pointer-events-none"
          >
            Vịnh Thái Lan
          </text>
        </g>

        {/* 34 Province Paths Layer */}
        <g id="province-layer">
          {vietphucData.map((d) => {
            const geo = MAP_GEO.p[d.id as keyof typeof MAP_GEO.p];
            if (!geo) return null;

            const isSelected = selectedProvinceId === d.id;
            const isHovered = hoveredId === d.id;
            const isMatchedFilter = filteredProvinceIds.has(d.id);
            const baseColor = regions[d.region]?.color || '#475569';

            return (
              <path
                key={d.id}
                d={geo.d}
                fill={isSelected ? '#e0a83a' : isHovered ? '#f3d48e' : baseColor}
                stroke={isSelected ? '#ffffff' : '#0f172a'}
                strokeWidth={isSelected ? 2 : isHovered ? 1.5 : 0.8}
                opacity={isMatchedFilter ? 1 : 0.22}
                className="cursor-pointer transition-colors duration-150"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectProvince(d);
                }}
                onMouseEnter={(e) => handleProvinceEnter(e, d.id)}
                onMouseLeave={handleProvinceLeave}
              />
            );
          })}
        </g>

        {/* Province Labels Layer */}
        <g id="label-layer" className="pointer-events-none">
          {vietphucData.map((d) => {
            const geo = MAP_GEO.p[d.id as keyof typeof MAP_GEO.p];
            if (!geo) return null;
            const isMatchedFilter = filteredProvinceIds.has(d.id);
            const isSelected = selectedProvinceId === d.id;

            return (
              <text
                key={`label-${d.id}`}
                x={geo.lx}
                y={geo.ly + 3}
                textAnchor="middle"
                className={`font-sans select-none tracking-tight ${
                  isSelected
                    ? 'fill-stone-950 font-bold text-[9.5px]'
                    : isMatchedFilter
                    ? 'fill-slate-900 font-semibold text-[8px]'
                    : 'fill-slate-700/60 text-[7px]'
                }`}
              >
                {shortName(d.provinceName)}
              </text>
            );
          })}
        </g>

        {/* Archipelagos Layer: Hoàng Sa (Đà Nẵng) & Trường Sa (Khánh Hòa) */}
        <g id="island-layer">
          {/* Hoàng Sa (Paracel Islands) */}
          {(() => {
            const hsPts = MAP_GEO.i.hs;
            const xs = hsPts.map((p) => p[0] as number);
            const ys = hsPts.map((p) => p[1] as number);
            const pad = 18;
            const x0 = Math.min(...xs) - pad;
            const x1 = Math.max(...xs) + pad;
            const y0 = Math.min(...ys) - pad;
            const y1 = Math.max(...ys) + pad;
            const isDanangActive = selectedProvinceId === 'danang' || hoveredId === 'danang';
            const danangProv = byId['danang'];

            return (
              <g
                id="arch-hoang-sa"
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  if (danangProv) onSelectProvince(danangProv);
                }}
                onMouseEnter={(e) => handleProvinceEnter(e, 'danang', 'Quần đảo Hoàng Sa (Trực thuộc TP. Đà Nẵng)')}
                onMouseLeave={handleProvinceLeave}
              >
                {/* Border Enclosure Frame */}
                <rect
                  x={x0}
                  y={y0}
                  width={x1 - x0}
                  height={y1 - y0}
                  rx="14"
                  className={`transition-all duration-200 stroke-amber-400 stroke-[1.4] stroke-dasharray-[5_4] ${
                    isDanangActive ? 'fill-amber-400/25' : 'fill-amber-400/10 hover:fill-amber-400/20'
                  }`}
                />
                {/* Island Points */}
                {hsPts.map(([x, y, name], i) => (
                  <circle
                    key={`hs-${i}`}
                    cx={x as number}
                    cy={y as number}
                    r={isDanangActive ? 4.5 : 3.4}
                    className={`transition-transform fill-amber-300 stroke-white stroke-[0.8] ${
                      isDanangActive ? 'fill-amber-200' : ''
                    }`}
                  >
                    <title>{name}</title>
                  </circle>
                ))}
                {/* Typography Labels */}
                <text x={x0 + 6} y={y0 - 12} className="fill-amber-300 font-serif font-bold text-[13px] tracking-wide">
                  QĐ. Hoàng Sa
                </text>
                <text x={x0 + 6} y={y1 + 14} className="fill-stone-300 font-sans text-[10.5px]">
                  (Thuộc TP. Đà Nẵng)
                </text>
              </g>
            );
          })()}

          {/* Trường Sa (Spratly Islands) */}
          {(() => {
            const tsPts = MAP_GEO.i.ts;
            const xs = tsPts.map((p) => p[0] as number);
            const ys = tsPts.map((p) => p[1] as number);
            const pad = 20;
            const x0 = Math.min(...xs) - pad;
            const x1 = Math.max(...xs) + pad;
            const y0 = Math.min(...ys) - pad;
            const y1 = Math.max(...ys) + pad;
            const isKhanhhoaActive = selectedProvinceId === 'khanhhoa' || hoveredId === 'khanhhoa';
            const khanhhoaProv = byId['khanhhoa'];

            return (
              <g
                id="arch-truong-sa"
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  if (khanhhoaProv) onSelectProvince(khanhhoaProv);
                }}
                onMouseEnter={(e) => handleProvinceEnter(e, 'khanhhoa', 'Quần đảo Trường Sa (Trực thuộc Tỉnh Khánh Hòa)')}
                onMouseLeave={handleProvinceLeave}
              >
                {/* Border Enclosure Frame */}
                <rect
                  x={x0}
                  y={y0}
                  width={x1 - x0}
                  height={y1 - y0}
                  rx="14"
                  className={`transition-all duration-200 stroke-amber-400 stroke-[1.4] stroke-dasharray-[5_4] ${
                    isKhanhhoaActive ? 'fill-amber-400/25' : 'fill-amber-400/10 hover:fill-amber-400/20'
                  }`}
                />
                {/* Island Points */}
                {tsPts.map(([x, y, name], i) => (
                  <circle
                    key={`ts-${i}`}
                    cx={x as number}
                    cy={y as number}
                    r={isKhanhhoaActive ? 4.5 : 3.4}
                    className={`transition-transform fill-amber-300 stroke-white stroke-[0.8] ${
                      isKhanhhoaActive ? 'fill-amber-200' : ''
                    }`}
                  >
                    <title>{name}</title>
                  </circle>
                ))}
                {/* Typography Labels */}
                <text x={x0 + 6} y={y0 - 12} className="fill-amber-300 font-serif font-bold text-[13.5px] tracking-wide">
                  QĐ. Trường Sa
                </text>
                <text x={x0 + 6} y={y1 + 15} className="fill-stone-300 font-sans text-[11px]">
                  (Thuộc Tỉnh Khánh Hòa)
                </text>
              </g>
            );
          })()}
        </g>
      </svg>

      {/* Floating Hover Tooltip */}
      {tooltip.visible && tooltip.province && (
        <div
          className="absolute z-30 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-3 px-3 py-2 bg-stone-900/95 backdrop-blur-md text-stone-100 rounded-xl shadow-2xl border border-amber-500/40 text-xs min-w-[210px] animate-in fade-in zoom-in-95 duration-150"
          style={{
            left: `${Math.min(Math.max(tooltip.x, 110), (containerRef.current?.offsetWidth || 600) - 110)}px`,
            top: `${Math.max(tooltip.y - 12, 50)}px`,
          }}
        >
          {tooltip.note && <div className="text-[10px] text-amber-300 font-semibold mb-0.5">{tooltip.note}</div>}
          <div className="font-serif font-bold text-amber-300 text-sm">{tooltip.province.provinceName}</div>
          <div className="text-stone-300 font-medium text-xs mt-0.5">✦ {tooltip.province.costumeName}</div>
          <div className="text-[10px] text-stone-400 mt-1 flex items-center justify-between border-t border-white/10 pt-1">
            <span>{regions[tooltip.province.region]?.name}</span>
            <span className="text-amber-200/90 font-medium">Nhấp xem chi tiết →</span>
          </div>
        </div>
      )}
    </div>
  );
};
