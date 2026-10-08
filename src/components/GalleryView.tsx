import React, { useState } from 'react';
import { Search, Sparkles, Filter, ChevronRight, Eye } from 'lucide-react';
import { vietphucData, regions, dynastyCategories, IMAGES } from '../data/vietphucData';
import { ProvinceCostume, DynastyKey, RegionKey, Language } from '../types';

interface GalleryViewProps {
  onSelectCostume: (costume: ProvinceCostume) => void;
  onTryRemix: (costume: ProvinceCostume) => void;
  lang: Language;
}

export const GalleryView: React.FC<GalleryViewProps> = ({ onSelectCostume, onTryRemix, lang }) => {
  const [selectedRegion, setSelectedRegion] = useState<RegionKey | 'all'>('all');
  const [selectedDynasty, setSelectedDynasty] = useState<DynastyKey | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = vietphucData.filter((item) => {
    const matchRegion = selectedRegion === 'all' || item.region === selectedRegion;
    const matchDynasty = selectedDynasty === 'all' || item.dynastyGroup === selectedDynasty;
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      item.costumeName.toLowerCase().includes(q) ||
      item.provinceName.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.era.toLowerCase().includes(q);

    return matchRegion && matchDynasty && matchSearch;
  });

  // Featured highlights for top visual showcase
  const featuredCostumes = [
    {
      title: 'Áo Nhật Bình Hoàng Gia',
      era: 'Triều Nguyễn (1802 - 1945)',
      image: IMAGES.heroNhatBinh,
      quote: 'Lễ phục uy nghi của bậc Hoàng hậu, Phi tần với cổ vạt đối khâm và ngũ hành viền tay.',
      id: 'hue',
    },
    {
      title: 'Áo Giao Lĩnh & Xiêm Váy',
      era: 'Thời Lê Trung Hưng (Thế kỷ XVII - XVIII)',
      image: IMAGES.aoGiaoLinh,
      quote: 'Lối mặc hữu nhậm đoan trang, vạt chéo buông rủ cùng xiêm váy dập ly Thăng Long.',
      id: 'hanoi',
    },
    {
      title: 'Áo Ngũ Thân Tay Chẽn',
      era: 'Thời Nguyễn đến Đổi mới',
      image: IMAGES.aoNguThan,
      quote: 'Năm thân năm khuy tượng trưng ngũ thường (Nhân, Lễ, Nghĩa, Trí, Tín) của văn nhân Đại Việt.',
      id: 'haiphong',
    },
    {
      title: 'Áo Tứ Thân Mớ Ba Mớ Bảy',
      era: 'Quan họ Kinh Bắc (UNESCO 2009)',
      image: IMAGES.aoTuThanQuanHo,
      quote: 'Nhiều lớp áo the ngũ sắc xếp lồng, yếm hoa lý và nón quai thao thanh lịch dịu dàng.',
      id: 'bacninh',
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Editorial Hero Feature Banner */}
      <div className="relative rounded-2xl overflow-hidden bg-stone-900 border border-stone-800 text-white shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[420px]">
          <div className="lg:col-span-5 p-8 lg:p-12 flex flex-col justify-between z-10 bg-gradient-to-r from-stone-950 via-stone-950/95 to-transparent">
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-400 font-sans font-semibold mb-3">
                <span>Di sản Bách Việt</span>
                <span aria-hidden="true">·</span>
                <span>Thư viện Cổ phục Việt Nam</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#fbf9f5] leading-tight">
                Hồn cốt ngàn năm trong từng nếp áo
              </h2>
              <p className="mt-4 text-sm text-stone-300 leading-relaxed font-sans max-w-md">
                Khám phá kho tàng phục trang trải dài qua các triều đại Lý, Trần, Lê, Nguyễn cùng bản sắc dệt thổ cẩm phong phú của cộng đồng 54 dân tộc anh em.
              </p>
            </div>

            <div className="pt-6 border-t border-stone-800 flex items-center gap-4 text-xs text-stone-400">
              <div>
                <span className="block text-lg font-serif font-bold text-amber-300 tabular-nums">34</span>
                <span>Tỉnh / Thành di sản</span>
              </div>
              <span className="h-6 w-px bg-stone-700" />
              <div>
                <span className="block text-lg font-serif font-bold text-amber-300 tabular-nums">7</span>
                <span>Thời kỳ / Triều đại</span>
              </div>
              <span className="h-6 w-px bg-stone-700" />
              <div>
                <span className="block text-lg font-serif font-bold text-amber-300 tabular-nums">100%</span>
                <span>Khảo cứu tư liệu</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[300px] lg:min-h-full">
            <img
              src={IMAGES.heroNhatBinh}
              alt="Áo Nhật Bình Huế Hoàng Gia"
              className="absolute inset-0 w-full h-full object-cover object-center"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent lg:hidden" />
          </div>
        </div>
      </div>

      {/* Filter and Search Controls Bar */}
      <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm space-y-4">
        {/* Search Row */}
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên trang phục, tỉnh thành, thời kỳ..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-stone-900"
            />
          </div>

          <div className="text-xs text-stone-500 font-sans">
            Hiển thị <span className="font-semibold text-stone-900 tabular-nums">{filteredItems.length}</span> bộ trang phục truyền thống
          </div>
        </div>

        {/* Dynasty Segmented Controls */}
        <div className="border-t border-stone-100 pt-3">
          <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-2 font-medium">
            <Filter className="w-3.5 h-3.5" />
            <span>Lọc theo Triều đại & Thời kỳ:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedDynasty('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                selectedDynasty === 'all'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              Tất cả thời kỳ
            </button>
            {dynastyCategories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setSelectedDynasty(cat.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  selectedDynasty === cat.key
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Region Filter Buttons */}
        <div className="border-t border-stone-100 pt-3">
          <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-2 font-medium">
            <span>Lọc theo 7 Vùng miền địa lý:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedRegion('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedRegion === 'all'
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              Toàn quốc (34 tỉnh thành)
            </button>
            {Object.entries(regions).map(([key, reg]) => (
              <button
                key={key}
                onClick={() => setSelectedRegion(key as RegionKey)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  selectedRegion === key
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: reg.color }} />
                <span>{reg.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Highlighted Historical Garment Spotlights */}
      {selectedDynasty === 'all' && selectedRegion === 'all' && !searchQuery && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-serif font-bold text-stone-900">Kiệt tác Cổ phục Tiêu biểu</h3>
              <p className="text-xs text-stone-500 mt-0.5">Những bộ trang phục mang tính biểu tượng văn hóa được phục dựng chuẩn xác</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredCostumes.map((feat) => {
              const matchedProv = vietphucData.find((d) => d.id === feat.id);
              return (
                <div
                  key={feat.title}
                  onClick={() => matchedProv && onSelectCostume(matchedProv)}
                  className="group cursor-pointer bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                    <img
                      src={feat.image}
                      alt={feat.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                      <span className="text-xs text-white flex items-center gap-1 font-medium">
                        <Eye className="w-3.5 h-3.5" /> Xem chi tiết
                      </span>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] text-amber-700 font-medium">{feat.era}</span>
                      <h4 className="font-serif font-bold text-stone-900 text-base mt-0.5 group-hover:text-amber-700 transition-colors">
                        {feat.title}
                      </h4>
                      <p className="text-xs text-stone-600 mt-1 line-clamp-2 leading-relaxed">{feat.quote}</p>
                    </div>
                    {matchedProv && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onTryRemix(matchedProv);
                        }}
                        className="mt-3 w-full py-1.5 px-3 text-xs font-semibold rounded-lg bg-stone-100 hover:bg-amber-50 hover:text-amber-800 text-stone-700 transition-colors flex items-center justify-center gap-1"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>Phối đồ ngay</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Grid Catalog */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-serif font-bold text-stone-900">
            Danh mục Trang phục 34 Tỉnh thành
          </h3>
          <span className="text-xs text-stone-500 font-sans">
            {filteredItems.length} kết quả
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-stone-200">
            <p className="font-serif text-lg text-stone-700">Không tìm thấy trang phục phù hợp với bộ lọc</p>
            <p className="text-xs text-stone-400 mt-1">Hãy thử xóa từ khóa tìm kiếm hoặc chọn tất cả triều đại.</p>
            <button
              onClick={() => {
                setSelectedRegion('all');
                setSelectedDynasty('all');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-stone-900 text-white"
            >
              Đặt lại tất cả bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => {
              const reg = regions[item.region];
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectCostume(item)}
                  className="group cursor-pointer bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                    <img
                      src={item.imagePlaceholder}
                      alt={item.costumeName}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute top-3 left-3">
                      <span
                        className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded text-white shadow-sm"
                        style={{ backgroundColor: reg?.color || '#b23a2e' }}
                      >
                        {reg?.name.split('&')[0]}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-stone-500">
                        <span>{item.provinceName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{item.era.split(';')[0]}</span>
                      </div>

                      <h4 className="font-serif font-bold text-stone-900 text-lg mt-1 group-hover:text-amber-700 transition-colors line-clamp-1">
                        {item.costumeName}
                      </h4>

                      <p className="text-xs text-stone-600 mt-2 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                      <span className="text-amber-700 font-medium group-hover:underline flex items-center gap-0.5">
                        Xem chi tiết y phục <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onTryRemix(item);
                        }}
                        className="p-1.5 rounded-lg hover:bg-amber-50 text-stone-500 hover:text-amber-700 transition-colors"
                        title="Thử phối đồ này trong Remix Studio"
                      >
                        <Sparkles className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
