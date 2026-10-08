import React, { useState } from 'react';
import { Header } from './components/Header';
import { InteractiveMap } from './components/InteractiveMap';
import { DetailModal } from './components/DetailModal';
import { GalleryView } from './components/GalleryView';
import { MixMatchStudio } from './components/MixMatchStudio';
import { VirtualArTryOn } from './components/VirtualArTryOn';
import { EventRecommendations } from './components/EventRecommendations';
import { CommunityForum } from './components/CommunityForum';
import { AudioPlayer } from './components/AudioPlayer';
import { vietphucData, regions, dynastyCategories } from './data/vietphucData';
import { ProvinceCostume, RegionKey, DynastyKey, Language, EventPreset } from './types';
import { MapPin, Search, Compass, Sparkles, Filter, ShieldCheck, Heart } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'map' | 'gallery' | 'remix' | 'ar' | 'events' | 'forum'>('map');
  const [lang, setLang] = useState<Language>('vi');

  // Selected Province for Detail Modal
  const [selectedProvince, setSelectedProvince] = useState<ProvinceCostume | null>(null);

  // Map and Gallery filter state
  const [regionFilter, setRegionFilter] = useState<RegionKey | 'all'>('all');
  const [dynastyFilter, setDynastyFilter] = useState<DynastyKey | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Audio track state
  const [activeAudioTrack, setActiveAudioTrack] = useState<string>('nha-nhac');

  // Selected outer garment ID to pass into Remix studio
  const [presetOuterId, setPresetOuterId] = useState<string | undefined>(undefined);

  const handleSelectProvince = (province: ProvinceCostume) => {
    setSelectedProvince(province);
  };

  const handleTryRemix = (costume: ProvinceCostume) => {
    // Map province costume to outer garment
    let outerId = 'outer_nguthan_jade';
    if (costume.id === 'hue') outerId = 'outer_nhatbinh_red';
    else if (costume.id === 'hanoi') outerId = 'outer_giaolinh_crimson';
    else if (costume.id === 'bacninh' || costume.id === 'phutho') outerId = 'outer_tutan_brown';
    else if (costume.id === 'dongthap' || costume.id === 'camau') outerId = 'outer_baba_lotus';
    else if (costume.id === 'khanhhoa' || costume.id === 'angiang') outerId = 'outer_cham_white';
    else if (costume.id === 'hcm') outerId = 'outer_aodai_modern_silk';

    setPresetOuterId(outerId);
    setActiveTab('remix');
  };

  const handleSelectEvent = (eventPreset: EventPreset) => {
    setPresetOuterId(eventPreset.outfitIds.outer);
    setActiveTab('remix');
  };

  const handlePlayAudio = (trackId: string) => {
    setActiveAudioTrack(trackId);
  };

  return (
    <div className="min-h-screen bg-[#f7f4ee] text-[#1c1917] flex flex-col font-sans selection:bg-amber-200 selection:text-stone-900">
      {/* Top Bar Header */}
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        lang={lang}
        onLangChange={setLang}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 md:py-8">
        {/* TAB 1: INTERACTIVE MAP VIEW */}
        {activeTab === 'map' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Context Hero Header Banner */}
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-700 font-semibold mb-1">
                  <Compass className="w-4 h-4 text-amber-600" />
                  <span>Bản đồ Hành chính & Di sản Cổ phục</span>
                </div>
                <h1 className="text-2xl lg:text-3xl font-serif font-bold text-stone-900">
                  Bản Đồ Tương Tác Việt Nam & 2 Quần Đảo Hoàng Sa - Trường Sa
                </h1>
                <p className="text-xs md:text-sm text-stone-600 mt-1 max-w-2xl font-sans">
                  Khám phá trang phục truyền thống tiêu biểu của 34 tỉnh thành theo NQ 202/2025/QH15. Phóng to thu nhỏ bản đồ, di chuột hoặc chạm vào địa phương để tra cứu chi tiết và quy thức mặc đúng.
                </p>
              </div>

              {/* Quick Jump Dropdown */}
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={selectedProvince?.id || ''}
                  onChange={(e) => {
                    const found = vietphucData.find((d) => d.id === e.target.value);
                    if (found) setSelectedProvince(found);
                  }}
                  className="px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-stone-50 hover:bg-white text-stone-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                >
                  <option value="">— Chọn nhanh tỉnh / thành —</option>
                  {[...vietphucData]
                    .sort((a, b) => a.provinceName.localeCompare(b.provinceName, 'vi'))
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.provinceName} — {p.costumeName}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* Map Filters Strip */}
            <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <div className="flex items-center gap-1.5 text-stone-500 font-medium">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Lọc vùng miền:</span>
                </div>
                <select
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value as RegionKey | 'all')}
                  className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 font-medium text-stone-800 cursor-pointer"
                >
                  <option value="all">Tất cả 7 Vùng miền</option>
                  {Object.entries(regions).map(([k, r]) => (
                    <option key={k} value={k}>
                      {r.name}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1.5 text-stone-500 font-medium ml-2">
                  <span>Triều đại:</span>
                </div>
                <select
                  value={dynastyFilter}
                  onChange={(e) => setDynastyFilter(e.target.value as DynastyKey | 'all')}
                  className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 font-medium text-stone-800 cursor-pointer"
                >
                  <option value="all">Tất cả thời kỳ</option>
                  {dynastyCategories.map((cat) => (
                    <option key={cat.key} value={cat.key}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search box on map */}
              <div className="relative w-full md:w-64">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm tỉnh thành, trang phục..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-500 text-stone-900"
                />
              </div>
            </div>

            {/* Interactive SVG Map Component */}
            <InteractiveMap
              onSelectProvince={handleSelectProvince}
              selectedProvinceId={selectedProvince?.id || null}
              regionFilter={regionFilter}
              dynastyFilter={dynastyFilter}
              searchQuery={searchQuery}
              lang={lang}
            />
          </div>
        )}

        {/* TAB 2: GALLERY CATALOG */}
        {activeTab === 'gallery' && (
          <GalleryView
            onSelectCostume={handleSelectProvince}
            onTryRemix={handleTryRemix}
            lang={lang}
          />
        )}

        {/* TAB 3: MIX & MATCH STUDIO */}
        {activeTab === 'remix' && (
          <MixMatchStudio initialOuterId={presetOuterId} lang={lang} />
        )}

        {/* TAB 4: VIRTUAL AR TRY-ON */}
        {activeTab === 'ar' && <VirtualArTryOn lang={lang} />}

        {/* TAB 5: EVENT RECOMMENDATIONS */}
        {activeTab === 'events' && (
          <EventRecommendations onSelectEvent={handleSelectEvent} lang={lang} />
        )}

        {/* TAB 6: COMMUNITY FORUM */}
        {activeTab === 'forum' && <CommunityForum lang={lang} />}
      </main>

      {/* Detail Modal Component */}
      <DetailModal
        province={selectedProvince}
        onClose={() => setSelectedProvince(null)}
        onPlayAudio={handlePlayAudio}
        onTryRemix={handleTryRemix}
        lang={lang}
      />

      {/* Global Heritage Audio Player */}
      <AudioPlayer currentTrackId={activeAudioTrack} onTrackChange={setActiveAudioTrack} />

      {/* Footer */}
      <footer className="mt-auto border-t border-stone-200 bg-white/70 py-8 px-4 sm:px-6 text-xs text-stone-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <span className="font-serif font-bold text-stone-800 text-sm">Việt Phục Remix</span>
            <p className="mt-0.5 text-stone-500">
              Dự án giáo dục di sản & tương tác văn hóa cổ phục Việt Nam. Tôn vinh chủ quyền Hoàng Sa & Trường Sa.
            </p>
          </div>
          <div className="flex items-center gap-4 text-stone-500">
            <span>Bảo tàng Lịch sử Quốc gia</span>
            <span aria-hidden="true">·</span>
            <span>Di tích Cố đô Huế</span>
            <span aria-hidden="true">·</span>
            <span>Hội Cổ phục Việt Nam</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
