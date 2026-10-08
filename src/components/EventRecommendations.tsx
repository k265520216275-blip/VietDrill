import React from 'react';
import { Calendar, Sparkles, BookOpen, ChevronRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { historicalEventPresets, IMAGES } from '../data/vietphucData';
import { EventPreset, Language } from '../types';

interface EventRecommendationsProps {
  onSelectEvent: (preset: EventPreset) => void;
  lang: Language;
}

export const EventRecommendations: React.FC<EventRecommendationsProps> = ({ onSelectEvent, lang }) => {
  const eventImages: Record<string, string> = {
    le_te_nam_giao: IMAGES.aoNguThan,
    le_cuoi_cung_dinh: IMAGES.heroNhatBinh,
    canh_hat_hoi_lim: IMAGES.aoTuThanQuanHo,
    don_ca_song_nuoc: IMAGES.lookbookRemix,
    vietphuc_remix_genz: IMAGES.lookbookRemix,
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Editorial Header */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-700 font-semibold mb-1">
          <Calendar className="w-4 h-4 text-amber-600" />
          <span>Nghi lễ & Đời sống</span>
        </div>
        <h2 className="text-2xl lg:text-3xl font-serif font-bold text-stone-900">
          Gợi ý Trang phục theo Sự kiện Lịch sử & Hoàn cảnh
        </h2>
        <p className="text-xs md:text-sm text-stone-600 mt-1 max-w-2xl font-sans">
          Mỗi hoàn cảnh lịch sử và không gian lễ nghi của người Việt đều gắn liền với những quy thức y quan nghiêm cẩn. Chọn sự kiện bên dưới để nhận hướng dẫn chuẩn mực và áp dụng thẳng vào studio phối đồ.
        </p>
      </div>

      {/* Events List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {historicalEventPresets.map((event) => {
          const img = eventImages[event.id] || IMAGES.aoNguThan;

          return (
            <div
              key={event.id}
              className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow group"
            >
              <div>
                {/* Visual Header */}
                <div className="relative aspect-[16/9] overflow-hidden bg-stone-100">
                  <img
                    src={img}
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                    <span className="text-[11px] font-mono text-amber-300 uppercase tracking-wider">
                      {event.era}
                    </span>
                    <h3 className="text-lg font-serif font-bold text-[#fbf9f5] mt-0.5">{event.title}</h3>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 space-y-3">
                  <p className="text-xs text-stone-600 leading-relaxed font-sans">{event.description}</p>

                  <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-xs space-y-1">
                    <span className="font-semibold text-amber-900 block font-serif">
                      ✦ Y phục Khuyến nghị:
                    </span>
                    <span className="text-amber-800 leading-relaxed block">{event.recommendedCostume}</span>
                  </div>

                  <div className="bg-stone-50 border border-stone-200 rounded-xl p-3 text-xs text-stone-700 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block text-stone-900">Quy tắc Ứng xử Văn hóa:</span>
                      <span className="text-stone-600 leading-relaxed">{event.etiquetteTip}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="p-5 pt-0">
                <button
                  onClick={() => onSelectEvent(event)}
                  className="w-full py-2.5 px-4 text-xs font-semibold rounded-xl bg-stone-900 hover:bg-amber-700 text-white transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Áp dụng bộ trang phục này vào Remix Studio</span>
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
