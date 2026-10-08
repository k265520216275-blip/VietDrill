import React from 'react';
import { X, Music, Sparkles, Check, AlertTriangle, Layers, Calendar, Compass, Share2 } from 'lucide-react';
import { ProvinceCostume, Language } from '../types';
import { regions } from '../data/vietphucData';

interface DetailModalProps {
  province: ProvinceCostume | null;
  onClose: () => void;
  onPlayAudio?: (trackId: string) => void;
  onTryRemix?: (province: ProvinceCostume) => void;
  lang: Language;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  province,
  onClose,
  onPlayAudio,
  onTryRemix,
  lang,
}) => {
  if (!province) return null;

  const reg = regions[province.region];
  const s = province.structure;

  const islandAdmin =
    province.id === 'danang'
      ? 'Quản lý hành chính đặc khu Quần đảo Hoàng Sa.'
      : province.id === 'khanhhoa'
      ? 'Quản lý hành chính đặc khu Quần đảo Trường Sa.'
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-3xl max-h-[90vh] bg-[#fbf9f5] text-[#1c1917] rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Header Ribbon */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-white/70">
          <div className="flex items-center gap-2">
            <span
              className="text-xs uppercase tracking-widest px-2.5 py-0.5 rounded font-sans text-white font-semibold"
              style={{ backgroundColor: reg?.color || '#b23a2e' }}
            >
              {reg?.name}
            </span>
            <span className="text-stone-400 font-sans text-xs">·</span>
            <span className="text-xs text-stone-500 font-serif italic">{province.era.split(';')[0]}</span>
          </div>

          <div className="flex items-center gap-2">
            {onTryRemix && (
              <button
                onClick={() => {
                  onTryRemix(province);
                  onClose();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Thử phối đồ này</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
              aria-label="Đóng"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-6">
          {/* Title Area */}
          <div>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight">
              {province.provinceName}
            </h2>
            <h3 className="text-lg md:text-xl font-serif text-[#b23a2e] font-semibold mt-1">
              ✦ {province.costumeName}
            </h3>

            {province.mergedFrom && province.mergedFrom.length > 0 && (
              <p className="text-xs text-stone-500 mt-1">
                Hợp nhất đơn vị hành chính theo NQ 202/2025/QH15 từ: {province.mergedFrom.join(', ')}.
              </p>
            )}

            {islandAdmin && (
              <div className="mt-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-amber-700 shrink-0" />
                <span>{islandAdmin} Khẳng định chủ quyền biển đảo thiêng liêng.</span>
              </div>
            )}
          </div>

          {/* Hero Costume Visual Asset with Fallback */}
          <div className="relative aspect-[16/10] md:aspect-[16/9] w-full rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shadow-inner group">
            <img
              src={province.imagePlaceholder}
              alt={`${province.costumeName} - ${province.provinceName}`}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
              onError={(e) => {
                // If image fails, replace with styled fallback
                (e.currentTarget as HTMLElement).style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
              <span className="text-xs font-serif text-amber-300 tracking-wider uppercase">Tư liệu di sản</span>
              <p className="text-sm font-medium">{province.costumeName}</p>
            </div>
          </div>

          {/* Description & Historical Context */}
          <div className="space-y-3 text-sm text-stone-700 leading-relaxed font-sans">
            <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
              <h4 className="text-xs uppercase tracking-widest font-semibold text-stone-500 mb-2 font-sans flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-stone-400" />
                <span>Bối cảnh Lịch sử & Niên đại</span>
              </h4>
              <p className="italic text-stone-800">{province.era}</p>
              <p className="mt-2 text-stone-600">{province.description}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
              <h4 className="text-xs uppercase tracking-widest font-semibold text-stone-500 mb-2 font-sans">
                Ý nghĩa Văn hóa & Biểu tượng
              </h4>
              <p className="text-stone-600">{province.meaning}</p>
            </div>
          </div>

          {/* Garment Anatomy */}
          <div>
            <h4 className="text-xs uppercase tracking-widest font-semibold text-stone-500 mb-3 font-sans flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-stone-400" />
              <span>Cấu trúc Quy thức Y phục</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-white p-3 rounded-lg border border-stone-200">
                <span className="font-semibold text-stone-900 block mb-1">Thân áo</span>
                <span className="text-stone-600">{s.body}</span>
              </div>
              <div className="bg-white p-3 rounded-lg border border-stone-200">
                <span className="font-semibold text-stone-900 block mb-1">Tay áo</span>
                <span className="text-stone-600">{s.sleeves}</span>
              </div>
              <div className="bg-white p-3 rounded-lg border border-stone-200">
                <span className="font-semibold text-stone-900 block mb-1">Cổ áo</span>
                <span className="text-stone-600">{s.collar}</span>
              </div>
              <div className="bg-white p-3 rounded-lg border border-stone-200">
                <span className="font-semibold text-stone-900 block mb-1">Phụ kiện & Trang sức</span>
                <span className="text-stone-600">{s.accessories}</span>
              </div>
            </div>
          </div>

          {/* Dos & Don'ts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4">
              <h4 className="text-xs uppercase tracking-widest font-bold text-emerald-800 mb-2 flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Nên mặc (Chuẩn mực)</span>
              </h4>
              <ul className="space-y-1.5 text-xs text-emerald-900/90 list-disc list-inside">
                {province.dosAndDonts.dos.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-rose-50/70 border border-rose-200/80 rounded-xl p-4">
              <h4 className="text-xs uppercase tracking-widest font-bold text-rose-800 mb-2 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Không nên (Cảnh báo sai lệch)</span>
              </h4>
              <ul className="space-y-1.5 text-xs text-rose-900/90 list-disc list-inside">
                {province.dosAndDonts.donts.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Audio Link Footer Action */}
          {province.audioSample && onPlayAudio && (
            <div className="flex items-center justify-between p-3.5 bg-stone-900 text-stone-100 rounded-xl border border-amber-500/30">
              <div className="flex items-center gap-2.5">
                <Music className="w-4 h-4 text-amber-400" />
                <div>
                  <div className="text-xs font-semibold text-amber-200">Di sản Âm nhạc Địa phương</div>
                  <div className="text-[11px] text-stone-400">Nghe làn điệu dân ca đặc trưng gắn liền với trang phục</div>
                </div>
              </div>
              <button
                onClick={() => onPlayAudio(province.audioSample)}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs transition-colors shrink-0"
              >
                Phát nhạc ngay
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
