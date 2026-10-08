import React, { useState, useMemo, useRef } from 'react';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Info,
  Download,
  Share2,
  RotateCcw,
  Palette,
  Bookmark,
  Layers,
  ShieldAlert,
  Flame,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { garmentPieces, historicalEventPresets, IMAGES } from '../data/vietphucData';
import { GarmentPiece, RuleWarning, Language } from '../types';

interface MixMatchStudioProps {
  initialOuterId?: string;
  lang: Language;
}

export const MixMatchStudio: React.FC<MixMatchStudioProps> = ({ initialOuterId, lang }) => {
  // Current composition state
  const [selectedOuter, setSelectedOuter] = useState<GarmentPiece | null>(() => {
    return garmentPieces.find((g) => g.id === initialOuterId) || garmentPieces[0];
  });
  const [selectedInner, setSelectedInner] = useState<GarmentPiece | null>(
    garmentPieces.find((g) => g.id === 'inner_white_robe') || null
  );
  const [selectedBottom, setSelectedBottom] = useState<GarmentPiece | null>(
    garmentPieces.find((g) => g.id === 'bottom_silk_pants_white') || null
  );
  const [selectedHead, setSelectedHead] = useState<GarmentPiece | null>(
    garmentPieces.find((g) => g.id === 'head_vanh_day') || null
  );
  const [selectedAccessory, setSelectedAccessory] = useState<GarmentPiece | null>(
    garmentPieces.find((g) => g.id === 'acc_kieng_bac') || null
  );
  const [selectedFootwear, setSelectedFootwear] = useState<GarmentPiece | null>(
    garmentPieces.find((g) => g.id === 'foot_hai_theu_phung') || null
  );

  const [avatarGender, setAvatarGender] = useState<'female' | 'male'>('female');
  const [activeCategory, setActiveCategory] = useState<'outer' | 'inner' | 'bottom' | 'head' | 'accessory' | 'footwear'>('outer');
  const [lookbookSaved, setLookbookSaved] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const hiddenCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Filter pieces by active category
  const availablePieces = useMemo(() => {
    return garmentPieces.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  // Cultural Rule Engine: Analyzes selected combination for violations & harmony
  const validationResult = useMemo(() => {
    const warnings: RuleWarning[] = [];

    // 1. RULE: Tả nhậm (Left-over-right lap)
    if (selectedOuter?.lapSide === 'left_over_right') {
      warnings.push({
        severity: 'error',
        ruleCode: 'RULE_TA_NHAM',
        title: 'CẢNH BÁO: Mặc sai vạt áo Tả Nhậm',
        message: 'Cổ nhân quy ước người sống mặc "hữu nhậm" (vạt trái đè lên vạt phải). Lối mặc tả nhậm (vạt phải đè vạt trái) chỉ dùng cho người đã khuất trong nghi lễ khâm liệm!',
      });
    }

    // 2. RULE: Royal outfit dissonance with casual denim or croptops
    if (selectedOuter?.isRoyalOnly) {
      if (selectedBottom?.id === 'bottom_short_jeans') {
        warnings.push({
          severity: 'error',
          ruleCode: 'RULE_ROYAL_JEANS',
          title: 'CẢNH BÁO: Phối sai lệch thể thức Hoàng Gia',
          message: 'Áo Nhật Bình hoặc y phục hoàng gia triều đình Huế không được phối cùng quần jeans rách; điều này phá vỡ tính tôn nghiêm và niêm luật y quan cung đình.',
        });
      }
      if (selectedInner?.id === 'inner_crop_top') {
        warnings.push({
          severity: 'error',
          ruleCode: 'RULE_ROYAL_CROPTOP',
          title: 'CẢNH BÁO: Áo lót phá vỡ quy thức y phục',
          message: 'Trang phục cung đình bắt buộc có lớp áo lót bạch đơn hoặc áo ngũ thân kín đáo bên trong, không dùng áo hở eo croptop.',
        });
      }
    }

    // 3. RULE: Dragon brocade misuse
    if (selectedAccessory?.id === 'acc_dragon_brocade') {
      if (selectedOuter?.formType === 'tu_than' || selectedOuter?.formType === 'ba_ba') {
        warnings.push({
          severity: 'error',
          ruleCode: 'RULE_DRAGON_COMMONER',
          title: 'CẢNH BÁO: Đưa long văn hoàng đế vào y phục thường dân',
          message: 'Hoa văn Rồng 5 móng là biểu tượng độc quyền của Thiên tử; gắn vào áo tứ thân hoặc áo bà ba dân gian là sự chắp vá sai lịch sử.',
        });
      }
    }

    // 4. RULE: Naked Yếm (wearing yếm without outer layer)
    if (!selectedOuter && (selectedInner?.id === 'inner_yem_red' || selectedInner?.id === 'inner_yem_white')) {
      warnings.push({
        severity: 'warning',
        ruleCode: 'RULE_YEM_STANDALONE',
        title: 'LƯU Ý: Yếm là y phục lót bên trong',
        message: 'Theo văn hóa truyền thống, yếm luôn đi kèm áo cánh nâu hoặc áo tứ thân khoác ngoài. Mặc yếm đơn lẻ ra đường là xu hướng lai căng, không đúng bản sắc.',
      });
    }

    // 5. RULE: Period mismatch check (e.g. Le dynasty robe with modern jeans)
    if (selectedOuter?.dynasty === 'le_trung_hung' && selectedBottom?.id === 'bottom_short_jeans') {
      warnings.push({
        severity: 'warning',
        ruleCode: 'RULE_LE_ERA_MISMATCH',
        title: 'Lưu ý: Lệch phong cách thời Lê',
        message: 'Áo giao lĩnh thời Lê đẹp nhất khi phối cùng xiêm váy xếp ly hoặc quần lụa ống rộng thay vì quần jeans bó.',
      });
    }

    // Positive check: If no errors
    const isAuthentic = warnings.length === 0;

    return {
      warnings,
      isAuthentic,
      score: Math.max(100 - warnings.length * 25, 25),
    };
  }, [selectedOuter, selectedInner, selectedBottom, selectedHead, selectedAccessory, selectedFootwear]);

  // Color Five-Element (Ngũ hành) Harmony check
  const fiveElementHarmony = useMemo(() => {
    const elements = [
      selectedOuter?.fiveElement,
      selectedInner?.fiveElement,
      selectedBottom?.fiveElement,
      selectedHead?.fiveElement,
    ].filter(Boolean);

    // If matches mutual generation (Tương sinh)
    // Kim -> Thủy -> Mộc -> Hỏa -> Thổ -> Kim
    return {
      hasWaterWood: elements.includes('thuy') && elements.includes('moc'),
      hasWoodFire: elements.includes('moc') && elements.includes('hoa'),
      hasFireEarth: elements.includes('hoa') && elements.includes('tho'),
      hasEarthMetal: elements.includes('tho') && elements.includes('kim'),
      hasMetalWater: elements.includes('kim') && elements.includes('thuy'),
    };
  }, [selectedOuter, selectedInner, selectedBottom, selectedHead]);

  // Apply a historical event preset
  const handleApplyPreset = (presetId: string) => {
    const preset = historicalEventPresets.find((p) => p.id === presetId);
    if (!preset) return;

    setSelectedOuter(garmentPieces.find((g) => g.id === preset.outfitIds.outer) || null);
    setSelectedInner(garmentPieces.find((g) => g.id === preset.outfitIds.inner) || null);
    setSelectedBottom(garmentPieces.find((g) => g.id === preset.outfitIds.bottom) || null);
    setSelectedHead(garmentPieces.find((g) => g.id === preset.outfitIds.head) || null);
    setSelectedAccessory(garmentPieces.find((g) => g.id === preset.outfitIds.accessory) || null);
    setSelectedFootwear(garmentPieces.find((g) => g.id === preset.outfitIds.footwear) || null);

    confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
  };

  // Reset to default authentic outfit
  const handleReset = () => {
    setSelectedOuter(garmentPieces.find((g) => g.id === 'outer_nguthan_jade') || null);
    setSelectedInner(garmentPieces.find((g) => g.id === 'inner_white_robe') || null);
    setSelectedBottom(garmentPieces.find((g) => g.id === 'bottom_silk_pants_white') || null);
    setSelectedHead(garmentPieces.find((g) => g.id === 'head_khan_van_velvet') || null);
    setSelectedAccessory(garmentPieces.find((g) => g.id === 'acc_quat_tram') || null);
    setSelectedFootwear(garmentPieces.find((g) => g.id === 'foot_giay_giadinh') || null);
  };

  // Save to Lookbook
  const handleSaveLookbook = () => {
    setLookbookSaved(true);
    confetti({ particleCount: 60, spread: 80, origin: { y: 0.6 } });
    setTimeout(() => setLookbookSaved(false), 3000);
  };

  // High-Resolution 2K Wallpaper Canvas Export
  const handleExportWallpaper = () => {
    setIsExporting(true);
    setExportNotice('Đang kết xuất hình nền 2K chất lượng cao với ấn triện hoàng gia...');

    const canvas = hiddenCanvasRef.current;
    if (!canvas) {
      setIsExporting(false);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsExporting(false);
      return;
    }

    // 2K Canvas dimensions: 2048 x 1536 (4:3 editorial wallpaper)
    canvas.width = 2048;
    canvas.height = 1536;

    // 1. Background Parchment & Imperial Silk Texture
    const bgGrad = ctx.createRadialGradient(1024, 768, 100, 1024, 768, 1200);
    bgGrad.addColorStop(0, '#f9f6ef');
    bgGrad.addColorStop(0.7, '#f0e8d6');
    bgGrad.addColorStop(1, '#dfd3bc');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 2048, 1536);

    // Decorative Royal Borders
    ctx.strokeStyle = '#8a5d3f';
    ctx.lineWidth = 6;
    ctx.strokeRect(40, 40, 1968, 1456);

    ctx.strokeStyle = '#c99a4c';
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 52, 1944, 1432);

    // Lotus corner ornaments
    const drawCorner = (cx: number, cy: number, rot: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.fillStyle = '#8a5d3f';
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawCorner(52, 52, 0);
    drawCorner(1996, 52, 90);
    drawCorner(1996, 1484, 180);
    drawCorner(52, 1484, 270);

    // 2. Load and draw costume hero illustration
    const heroImg = new Image();
    heroImg.crossOrigin = 'anonymous';

    // Pick visual based on selected outer form
    let imgSrc = IMAGES.aoNguThan;
    if (selectedOuter?.formType === 'nhat_binh') imgSrc = IMAGES.heroNhatBinh;
    else if (selectedOuter?.formType === 'giao_linh') imgSrc = IMAGES.aoGiaoLinh;
    else if (selectedOuter?.formType === 'tu_than') imgSrc = IMAGES.aoTuThanQuanHo;
    else if (selectedOuter?.formType === 'ao_dai' || selectedOuter?.formType === 'ba_ba') imgSrc = IMAGES.lookbookRemix;

    heroImg.src = imgSrc;
    heroImg.onload = () => {
      // Draw image inside elegant framed window
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(100, 100, 960, 1336, 16);
      ctx.clip();
      ctx.drawImage(heroImg, 100, 100, 960, 1336);
      ctx.restore();

      // Border for image
      ctx.strokeStyle = '#c99a4c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(100, 100, 960, 1336, 16);
      ctx.stroke();

      // 3. Right Typography Column
      ctx.fillStyle = '#8a5d3f';
      ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('DI SẢN Y PHỤC ĐẠI VIỆT · VIỆT PHỤC REMIX', 1140, 190);

      // Main Title
      ctx.fillStyle = '#1c1917';
      ctx.font = 'bold 56px "Noto Serif", serif';
      ctx.fillText(selectedOuter?.name || 'Cổ Phục Việt Nam', 1140, 270);

      // Era Subtitle
      ctx.fillStyle = '#b23a2e';
      ctx.font = 'italic 32px "Noto Serif", serif';
      ctx.fillText(
        selectedOuter?.dynasty === 'nguyen'
          ? 'Niên đại Triều Nguyễn (1802 - 1945)'
          : selectedOuter?.dynasty === 'le_trung_hung'
          ? 'Thời Lê Trung Hưng (Thế kỷ XVII - XVIII)'
          : 'Di sản Trang phục Dân tộc Việt Nam',
        1140,
        330
      );

      // Hairline divider
      ctx.strokeStyle = '#d6cebe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(1140, 360);
      ctx.lineTo(1940, 360);
      ctx.stroke();

      // Garment details table
      ctx.fillStyle = '#44403c';
      ctx.font = '24px "Plus Jakarta Sans", sans-serif';
      const items = [
        `Áo ngoài: ${selectedOuter?.name || 'Không chọn'}`,
        `Áo lót trong: ${selectedInner?.name || 'Bạch đơn'}`,
        `Y phục dưới: ${selectedBottom?.name || 'Quần lụa trắng'}`,
        `Khăn đội đầu: ${selectedHead?.name || 'Khăn vấn'}`,
        `Phụ kiện: ${selectedAccessory?.name || 'Kiềng bạc'}`,
        `Hài / Giày: ${selectedFootwear?.name || 'Guốc mộc'}`,
      ];

      items.forEach((txt, idx) => {
        ctx.fillText(`❖  ${txt}`, 1140, 430 + idx * 60);
      });

      // Cultural Seal Stamp (Ấn triện son)
      ctx.save();
      ctx.translate(1700, 950);
      ctx.fillStyle = '#b22222';
      ctx.fillRect(-70, -70, 140, 140);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.strokeRect(-62, -62, 124, 124);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px "Noto Serif", serif';
      ctx.textAlign = 'center';
      ctx.fillText('VIỆT CỔ', 0, -15);
      ctx.fillText('HƯƠNG', 0, 15);
      ctx.fillText('TRANG', 0, 45);
      ctx.restore();

      // Poem / Heritage Quote
      ctx.fillStyle = '#57534e';
      ctx.font = 'italic 26px "Noto Serif", serif';
      ctx.fillText('“Áo gấm may duyên đất mẹ hiền,', 1140, 1240);
      ctx.fillText('Nếp xưa còn giữ rạng non sông.”', 1140, 1285);

      // Footer
      ctx.fillStyle = '#a8a29e';
      ctx.font = '20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Khảo cứu tư liệu Bảo tàng Lịch sử & Hội cổ phục Việt Nam', 1140, 1370);

      // Download trigger
      const link = document.createElement('a');
      link.download = `vietphuc_remix_wallpaper_${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      setIsExporting(false);
      setExportNotice('Đã xuất hình nền thành công!');
      setTimeout(() => setExportNotice(null), 3000);
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
    };

    heroImg.onerror = () => {
      setIsExporting(false);
      setExportNotice('Không thể tải ảnh minh họa để xuất hình nền.');
      setTimeout(() => setExportNotice(null), 3000);
    };
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Hidden canvas for wallpaper rendering */}
      <canvas ref={hiddenCanvasRef} className="hidden" />

      {/* Studio Header */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-700 font-semibold mb-1">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Việt Phục Remix · Phòng phối đồ tương tác</span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-serif font-bold text-stone-900">
            Tự do Phối Cổ phục & Cảnh báo Sai lệch Văn hóa
          </h2>
          <p className="text-xs md:text-sm text-stone-600 mt-1 max-w-2xl">
            Lựa chọn từng lớp áo, váy/quần và trang sức. Hệ thống kiểm định di sản sẽ lập tức phát hiện các lỗi kết hợp sai quy thức (như mặc tả nhậm, lạm dụng rồng, hoặc phối sai thời kỳ).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleReset}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50 transition-colors flex items-center gap-1.5"
            title="Làm mới bộ đồ"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Đặt lại</span>
          </button>
          <button
            onClick={handleExportWallpaper}
            disabled={isExporting}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
            title="Xuất ảnh chất lượng cao 2K làm hình nền"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Đang xuất...' : 'Xuất hình nền 2K'}</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="p-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl text-xs font-medium flex items-center justify-between animate-in fade-in">
          <span>{exportNotice}</span>
        </div>
      )}

      {/* Main Studio Grid: Left Mannequin/Preview, Right Wardrobe Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Composed Outfit Mannequin & Validation Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#fbf9f5] border border-stone-200 rounded-2xl p-6 shadow-md relative overflow-hidden flex flex-col justify-between min-h-[540px]">
            {/* Top Bar on Card */}
            <div className="flex items-center justify-between pb-3 border-b border-stone-200/80">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold block">
                  Lookbook phối đồ
                </span>
                <span className="font-serif font-bold text-stone-900 text-lg">
                  {selectedOuter?.name || 'Trang phục Tự phối'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setAvatarGender(avatarGender === 'female' ? 'male' : 'female')}
                  className="px-2.5 py-1 text-xs rounded-md bg-white border border-stone-200 text-stone-700 hover:bg-stone-100 font-medium"
                >
                  {avatarGender === 'female' ? 'Nữ nhân' : 'Nam nhân'}
                </button>
              </div>
            </div>

            {/* Visual Composition Canvas Mockup */}
            <div className="my-6 relative flex flex-col items-center justify-center">
              {/* Dynamic Composite Visual Container */}
              <div className="relative w-64 h-80 rounded-2xl bg-gradient-to-b from-stone-200 to-stone-100 border border-stone-300 shadow-inner overflow-hidden flex flex-col items-center justify-center p-4">
                {/* Visual Image Preview */}
                <img
                  src={
                    selectedOuter?.formType === 'nhat_binh'
                      ? IMAGES.heroNhatBinh
                      : selectedOuter?.formType === 'giao_linh'
                      ? IMAGES.aoGiaoLinh
                      : selectedOuter?.formType === 'tu_than'
                      ? IMAGES.aoTuThanQuanHo
                      : selectedOuter?.formType === 'ao_dai' || selectedOuter?.formType === 'ba_ba'
                      ? IMAGES.lookbookRemix
                      : IMAGES.aoNguThan
                  }
                  alt="Mannequin preview"
                  className="w-full h-full object-cover rounded-xl"
                  referrerPolicy="no-referrer"
                />

                {/* Overlaid Badges for Active Layers */}
                <div className="absolute bottom-2 left-2 right-2 bg-stone-950/85 backdrop-blur-md rounded-lg p-2 text-white text-[11px] space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-amber-300 font-medium">Lớp ngoài:</span>
                    <span className="truncate max-w-[130px]">{selectedOuter?.name || 'Không có'}</span>
                  </div>
                  <div className="flex items-center justify-between text-stone-300">
                    <span>Màu sắc:</span>
                    <span className="flex items-center gap-1">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white"
                        style={{ backgroundColor: selectedOuter?.colorHex || '#991b1b' }}
                      />
                      <span>{selectedOuter?.colorName}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Summary definition list */}
            <div className="bg-white rounded-xl p-3.5 border border-stone-200 text-xs space-y-1.5 font-sans">
              <div className="flex justify-between text-stone-600">
                <span className="text-stone-400">Y phục dưới:</span>
                <span className="font-medium text-stone-900">{selectedBottom?.name || 'Quần lụa trắng'}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span className="text-stone-400">Mũ / Khăn đội:</span>
                <span className="font-medium text-stone-900">{selectedHead?.name || 'Khăn vấn'}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span className="text-stone-400">Phụ kiện đính kèm:</span>
                <span className="font-medium text-stone-900">{selectedAccessory?.name || 'Kiềng bạc'}</span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-between gap-2">
              <button
                onClick={handleSaveLookbook}
                className="flex-1 py-2 px-3 text-xs font-semibold rounded-lg bg-stone-900 hover:bg-stone-800 text-white transition-colors flex items-center justify-center gap-1.5"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{lookbookSaved ? 'Đã lưu vào Lookbook!' : 'Lưu Lookbook'}</span>
              </button>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText?.(window.location.href);
                  setExportNotice('Đã sao chép liên kết phối đồ vào bộ nhớ đệm!');
                  setTimeout(() => setExportNotice(null), 3000);
                }}
                className="py-2 px-3 text-xs font-semibold rounded-lg border border-stone-200 hover:bg-white text-stone-700 transition-colors flex items-center gap-1.5"
                title="Chia sẻ lên mạng xã hội"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Chia sẻ</span>
              </button>
            </div>
          </div>

          {/* Cultural Rule Engine Status Card */}
          <div
            className={`p-5 rounded-2xl border transition-all ${
              validationResult.warnings.length === 0
                ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                : 'bg-rose-50/90 border-rose-300 text-rose-950'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {validationResult.warnings.length === 0 ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-rose-600" />
                )}
                <h3 className="font-serif font-bold text-base">
                  {validationResult.warnings.length === 0
                    ? 'Chuẩn mực Di sản: Hoàn hảo'
                    : `Phát hiện ${validationResult.warnings.length} Cảnh báo Văn hóa`}
                </h3>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/80 border border-current">
                Điểm chuẩn mực: {validationResult.score}/100
              </span>
            </div>

            {validationResult.warnings.length === 0 ? (
              <p className="text-xs text-emerald-800 leading-relaxed font-sans">
                Bộ trang phục này tuân thủ trọn vẹn quy thức y quan truyền thống, hài hòa về tầng lớp áo lót - áo ngoài và không mắc các lỗi tả nhậm hay chắp vá ngoại lai.
              </p>
            ) : (
              <div className="space-y-2.5">
                {validationResult.warnings.map((w, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white/90 rounded-xl border border-rose-200 text-xs space-y-1 shadow-sm"
                  >
                    <div className="font-bold text-rose-800 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span>{w.title}</span>
                    </div>
                    <p className="text-rose-900/90 leading-relaxed">{w.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Wardrobe Browser & Presets */}
        <div className="lg:col-span-7 space-y-6">
          {/* Quick Presets for Historical Events */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-600" />
                <h3 className="font-serif font-bold text-stone-900 text-base">
                  Gợi ý Phối đồ theo Sự kiện Lịch sử
                </h3>
              </div>
              <span className="text-xs text-stone-400">1 nhấp để thử nhanh</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {historicalEventPresets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset.id)}
                  className="p-3 rounded-xl border border-stone-200 hover:border-amber-400 hover:bg-amber-50/50 text-left transition-all group"
                >
                  <span className="text-[10px] text-amber-700 font-semibold block">{preset.era}</span>
                  <span className="font-serif font-bold text-xs text-stone-900 group-hover:text-amber-800 block mt-0.5">
                    {preset.title}
                  </span>
                  <span className="text-[11px] text-stone-500 line-clamp-1 mt-1 block">
                    {preset.recommendedCostume}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Layer Category Selector Tabs */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-serif font-bold text-stone-900 text-base flex items-center gap-2">
                <Layers className="w-4 h-4 text-stone-600" />
                <span>Kho Tủ Cổ Phục (Chọn từng lớp)</span>
              </h3>
              <span className="text-xs text-stone-500">
                Đang xem: {availablePieces.length} mẫu {activeCategory}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 p-1 bg-stone-100 rounded-xl">
              {(
                [
                  { key: 'outer', label: '1. Áo khoác ngoài' },
                  { key: 'inner', label: '2. Áo lót / Yếm' },
                  { key: 'bottom', label: '3. Xiêm / Quần' },
                  { key: 'head', label: '4. Mũ / Khăn vấn' },
                  { key: 'accessory', label: '5. Phụ kiện' },
                  { key: 'footwear', label: '6. Giày / Guốc' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveCategory(tab.key)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    activeCategory === tab.key
                      ? 'bg-white text-stone-950 shadow-sm'
                      : 'text-stone-600 hover:text-stone-950'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Garment Piece Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1">
              {availablePieces.map((piece) => {
                const isSelected =
                  (activeCategory === 'outer' && selectedOuter?.id === piece.id) ||
                  (activeCategory === 'inner' && selectedInner?.id === piece.id) ||
                  (activeCategory === 'bottom' && selectedBottom?.id === piece.id) ||
                  (activeCategory === 'head' && selectedHead?.id === piece.id) ||
                  (activeCategory === 'accessory' && selectedAccessory?.id === piece.id) ||
                  (activeCategory === 'footwear' && selectedFootwear?.id === piece.id);

                return (
                  <div
                    key={piece.id}
                    onClick={() => {
                      if (activeCategory === 'outer') setSelectedOuter(piece);
                      else if (activeCategory === 'inner') setSelectedInner(piece);
                      else if (activeCategory === 'bottom') setSelectedBottom(piece);
                      else if (activeCategory === 'head') setSelectedHead(piece);
                      else if (activeCategory === 'accessory') setSelectedAccessory(piece);
                      else if (activeCategory === 'footwear') setSelectedFootwear(piece);
                    }}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-amber-600 bg-amber-50/70 ring-2 ring-amber-500/20 shadow-sm'
                        : 'border-stone-200 bg-stone-50/50 hover:bg-stone-50 hover:border-stone-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-3 h-3 rounded-full border border-stone-300 shrink-0"
                            style={{ backgroundColor: piece.colorHex }}
                          />
                          <span className="text-[11px] text-stone-500 font-sans">{piece.colorName}</span>
                        </div>
                        {piece.isRoyalOnly && (
                          <span className="text-[10px] text-amber-800 bg-amber-100 font-semibold px-1.5 py-0.5 rounded">
                            Hoàng gia
                          </span>
                        )}
                        {piece.lapSide === 'left_over_right' && (
                          <span className="text-[10px] text-rose-800 bg-rose-100 font-bold px-1.5 py-0.5 rounded">
                            Tả nhậm
                          </span>
                        )}
                      </div>

                      <h4 className="font-serif font-bold text-stone-900 text-sm">{piece.name}</h4>
                      <p className="text-xs text-stone-600 mt-1 line-clamp-2 leading-relaxed">
                        {piece.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-stone-200/60 flex items-center justify-between text-[11px]">
                      <span className="text-stone-400">Ngũ hành: {piece.fiveElement.toUpperCase()}</span>
                      <span className={`font-semibold ${isSelected ? 'text-amber-700' : 'text-stone-500'}`}>
                        {isSelected ? '✓ Đang mặc' : 'Chọn lớp này'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
