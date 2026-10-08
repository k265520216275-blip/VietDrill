import React from 'react';
import { Globe, Sparkles } from 'lucide-react';
import { Language } from '../types';

interface HeaderProps {
  activeTab: 'map' | 'gallery' | 'remix' | 'ar' | 'events' | 'forum';
  onTabChange: (tab: 'map' | 'gallery' | 'remix' | 'ar' | 'events' | 'forum') => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  lang,
  onLangChange,
}) => {
  const navItems = [
    { key: 'map', label: 'Bản đồ' },
    { key: 'gallery', label: 'Thư viện' },
    { key: 'remix', label: 'Phối đồ' },
    { key: 'ar', label: 'Thực tế AR' },
    { key: 'events', label: 'Sự kiện' },
    { key: 'forum', label: 'Diễn đàn' },
  ] as const;

  return (
    <header className="sticky top-0 z-40 bg-[#fbf9f5]/95 backdrop-blur-md border-b border-stone-200/90 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark (Single text element in display serif) */}
        <button
          onClick={() => onTabChange('map')}
          className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight whitespace-nowrap hover:text-amber-700 transition-colors"
        >
          Việt Phục Remix
        </button>

        {/* Zone 2: 4-6 Clean Text Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onTabChange(item.key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'text-stone-600 hover:text-stone-950 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1-2 Primary Actions (Language switcher + Remix CTA) */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-lg border border-stone-200">
            <Globe className="w-3.5 h-3.5 text-stone-500 ml-1.5 hidden sm:block" />
            <select
              value={lang}
              onChange={(e) => onLangChange(e.target.value as Language)}
              className="bg-transparent text-xs font-semibold text-stone-700 focus:outline-none cursor-pointer pr-1"
              aria-label="Chọn ngôn ngữ"
            >
              <option value="vi">VI (Tiếng Việt)</option>
              <option value="en">EN (English)</option>
              <option value="fr">FR (Français)</option>
              <option value="ja">JA (日本語)</option>
            </select>
          </div>

          <button
            onClick={() => onTabChange('remix')}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition-colors shadow-sm whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Phối Đồ Ngay</span>
          </button>
        </div>
      </div>

      {/* Mobile Horizontal Navigation Rail */}
      <div className="md:hidden flex overflow-x-auto px-4 py-2 border-t border-stone-200 gap-1.5 scrollbar-none bg-[#fbf9f5]">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => onTabChange(item.key)}
            className={`px-3 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
              activeTab === item.key ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
};
