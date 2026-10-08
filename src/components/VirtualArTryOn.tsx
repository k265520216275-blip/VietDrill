import React, { useState, useRef, useEffect } from 'react';
import { Camera, CameraOff, Sparkles, RefreshCw, Download, Sliders, Sun, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { IMAGES } from '../data/vietphucData';
import { Language } from '../types';

interface VirtualArTryOnProps {
  lang: Language;
}

export const VirtualArTryOn: React.FC<VirtualArTryOnProps> = ({ lang }) => {
  const [cameraActive, setCameraActive] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [selectedCostumeOverlay, setSelectedCostumeOverlay] = useState<'nhatbinh' | 'giaolinh' | 'nguthan' | 'tutan'>('nhatbinh');
  const [filterStyle, setFilterStyle] = useState<'none' | 'vintage' | 'royal' | 'silk'>('royal');
  const [scale, setScale] = useState(1);
  const [verticalOffset, setVerticalOffset] = useState(0);
  const [horizontalOffset, setHorizontalOffset] = useState(0);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const snapshotCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Toggle live camera
  const startCamera = async () => {
    setStreamError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStreamError('Trình duyệt trong môi trường này không hỗ trợ truy cập camera. Bạn vẫn có thể trải nghiệm đầy đủ với mô hình người mẫu ảo AR.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setCameraActive(true);
    } catch (err: unknown) {
      console.warn('Camera access denied or unavailable:', err);
      setStreamError('Không thể truy cập camera. Ứng dụng sẽ sử dụng mô hình người mẫu tương tác AR thay thế.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Take Snapshot
  const handleCapture = () => {
    const canvas = snapshotCanvasRef.current;
    if (!canvas) return;

    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw background (video or mock model)
    if (cameraActive && videoRef.current) {
      ctx.drawImage(videoRef.current, 0, 0, 1280, 720);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 1280, 720);
      // Mock silhouette avatar
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(640, 240, 120, 0, Math.PI * 2);
      ctx.fill();
    }

    // Apply color tone filter
    if (filterStyle === 'royal') {
      ctx.fillStyle = 'rgba(234, 179, 8, 0.12)';
      ctx.fillRect(0, 0, 1280, 720);
    } else if (filterStyle === 'vintage') {
      ctx.fillStyle = 'rgba(180, 83, 9, 0.15)';
      ctx.fillRect(0, 0, 1280, 720);
    }

    // Stamp Watermark & Royal Seal
    ctx.fillStyle = '#b22222';
    ctx.fillRect(1100, 580, 110, 110);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(1105, 585, 100, 100);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px "Noto Serif", serif';
    ctx.textAlign = 'center';
    ctx.fillText('VIỆT PHỤC', 1155, 625);
    ctx.fillText('REMIX', 1155, 655);

    ctx.fillStyle = '#ffffff';
    ctx.font = '20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Trải nghiệm Thực tế Tăng cường AR · Di sản Cổ phục Việt', 40, 680);

    const dataUrl = canvas.toDataURL('image/png');
    setSnapshotUrl(dataUrl);
    confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
  };

  const overlayImages = {
    nhatbinh: IMAGES.heroNhatBinh,
    giaolinh: IMAGES.aoGiaoLinh,
    nguthan: IMAGES.aoNguThan,
    tutan: IMAGES.aoTuThanQuanHo,
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <canvas ref={snapshotCanvasRef} className="hidden" />

      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-700 font-semibold mb-1">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Thực tế Tăng cường AR · Phòng ướm thử 3D</span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-serif font-bold text-stone-900">
            Thử Việt Phục Bằng Không Gian Thực Tế Ảo
          </h2>
          <p className="text-xs md:text-sm text-stone-600 mt-1 max-w-2xl">
            Bật camera hoặc sử dụng mô hình tương tác để ướm thử Áo Nhật Bình, Giao Lĩnh, Ngũ Thân với các bộ lọc ánh sáng hoàng cung và tinh chỉnh kích thước.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!cameraActive ? (
            <button
              onClick={startCamera}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Camera className="w-4 h-4" />
              <span>Bật Camera AR</span>
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-colors flex items-center gap-1.5"
            >
              <CameraOff className="w-4 h-4" />
              <span>Tắt Camera</span>
            </button>
          )}

          <button
            onClick={handleCapture}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-stone-900 hover:bg-stone-800 text-white shadow-sm transition-colors flex items-center gap-1.5"
          >
            <Camera className="w-4 h-4 text-amber-400" />
            <span>Chụp ảnh kỷ niệm</span>
          </button>
        </div>
      </div>

      {streamError && (
        <div className="p-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl text-xs flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{streamError}</span>
        </div>
      )}

      {/* Main AR Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* AR Viewport */}
        <div className="lg:col-span-8 bg-stone-950 rounded-2xl border border-stone-800 overflow-hidden relative shadow-2xl min-h-[480px] lg:min-h-[560px] flex items-center justify-center">
          {/* Live Video Feed */}
          <video
            ref={videoRef}
            playsInline
            muted
            className={`absolute inset-0 w-full h-full object-cover transform -scale-x-100 ${
              cameraActive ? 'block' : 'hidden'
            } ${
              filterStyle === 'royal'
                ? 'sepia-[0.25] contrast-105'
                : filterStyle === 'vintage'
                ? 'sepia-[0.5] contrast-110'
                : ''
            }`}
          />

          {/* Interactive Virtual Avatar Fallback when Camera is Off */}
          {!cameraActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-stone-900 via-stone-950 to-stone-900">
              <div className="relative w-48 h-64 rounded-2xl bg-stone-800/80 border border-stone-700/60 flex items-center justify-center shadow-inner overflow-hidden mb-4">
                <img
                  src={overlayImages[selectedCostumeOverlay]}
                  alt="Avatar"
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent flex items-end justify-center p-3">
                  <span className="text-xs text-amber-300 font-serif">Mô hình ướm thử</span>
                </div>
              </div>
              <p className="text-sm font-serif text-stone-300 font-medium">
                Chế độ mô hình ảo đang hoạt động
              </p>
              <p className="text-xs text-stone-500 max-w-sm mt-1">
                Nhấp nút “Bật Camera AR” ở góc trên để trải nghiệm công nghệ ướm thử trực tiếp lên khuôn mặt và thân hình của bạn.
              </p>
            </div>
          )}

          {/* AR Garment Overlay Frame */}
          <div
            className="absolute z-10 pointer-events-none transition-transform duration-100 ease-out flex flex-col items-center justify-center"
            style={{
              transform: `translate(${horizontalOffset}px, ${verticalOffset}px) scale(${scale})`,
            }}
          >
            <div className="relative w-80 h-96 md:w-96 md:h-[440px] rounded-2xl border-2 border-amber-400/40 shadow-2xl overflow-hidden backdrop-blur-[2px] bg-amber-500/5">
              <img
                src={overlayImages[selectedCostumeOverlay]}
                alt="Costume AR Overlay"
                className="w-full h-full object-cover mix-blend-screen opacity-90"
              />
              <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/60 text-[10px] text-amber-300 font-mono tracking-wider">
                AR ANCHOR: TRACKING
              </div>
            </div>
          </div>

          {/* Filter Tone Overlay Indicator */}
          <div className="absolute top-4 left-4 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Bộ lọc: {filterStyle.toUpperCase()}</span>
          </div>
        </div>

        {/* AR Controls Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          {/* Select Costume Overlay */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-3">
            <h3 className="text-sm font-serif font-bold text-stone-900">
              1. Chọn Mẫu Cổ Phục Ướm Thử
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'nhatbinh', label: 'Áo Nhật Bình', sub: 'Cung đình Huế' },
                { key: 'giaolinh', label: 'Áo Giao Lĩnh', sub: 'Thời Lê Sơ' },
                { key: 'nguthan', label: 'Áo Ngũ Thân', sub: 'Văn nhân' },
                { key: 'tutan', label: 'Áo Tứ Thân', sub: 'Kinh Bắc' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => setSelectedCostumeOverlay(opt.key as typeof selectedCostumeOverlay)}
                  className={`p-2.5 rounded-xl border text-left transition-colors ${
                    selectedCostumeOverlay === opt.key
                      ? 'border-amber-600 bg-amber-50/80 text-amber-950 font-semibold'
                      : 'border-stone-200 bg-stone-50/50 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <span className="block text-xs font-serif">{opt.label}</span>
                  <span className="block text-[10px] text-stone-500">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Filter Lighting Tone */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-3">
            <h3 className="text-sm font-serif font-bold text-stone-900 flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-amber-600" />
              <span>2. Bộ Lọc Ánh Sáng & Sắc Màu</span>
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { key: 'royal', label: 'Hoàng Cung (Ấm áp)' },
                { key: 'vintage', label: 'Màu Phim Cổ Điển' },
                { key: 'silk', label: 'Lụa Mịn Tự Nhiên' },
                { key: 'none', label: 'Chân thực Gốc' },
              ].map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilterStyle(f.key as typeof filterStyle)}
                  className={`p-2 rounded-lg border text-center transition-colors ${
                    filterStyle === f.key
                      ? 'border-amber-600 bg-amber-50 text-amber-900 font-semibold'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-600'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Spatial Adjustments */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm space-y-3">
            <h3 className="text-sm font-serif font-bold text-stone-900 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-stone-600" />
              <span>3. Căn Chỉnh Vị Trí & Tỷ Lệ Y Phục</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between text-stone-600 mb-1">
                  <span>Phóng to / Thu nhỏ:</span>
                  <span className="font-mono">{scale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.7"
                  max="1.5"
                  step="0.05"
                  value={scale}
                  onChange={(e) => setScale(parseFloat(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-stone-600 mb-1">
                  <span>Vị trí Dọc (Lên / Xuống):</span>
                  <span className="font-mono">{verticalOffset}px</span>
                </div>
                <input
                  type="range"
                  min="-150"
                  max="150"
                  step="5"
                  value={verticalOffset}
                  onChange={(e) => setVerticalOffset(parseInt(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-stone-600 mb-1">
                  <span>Vị trí Ngang (Trái / Phải):</span>
                  <span className="font-mono">{horizontalOffset}px</span>
                </div>
                <input
                  type="range"
                  min="-150"
                  max="150"
                  step="5"
                  value={horizontalOffset}
                  onChange={(e) => setHorizontalOffset(parseInt(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>

              <button
                onClick={() => {
                  setScale(1);
                  setVerticalOffset(0);
                  setHorizontalOffset(0);
                }}
                className="w-full py-1.5 text-xs text-stone-600 hover:text-stone-900 border border-stone-200 rounded-lg text-center"
              >
                Căn chỉnh về tâm
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Snapshot Preview Modal */}
      {snapshotUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border border-stone-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-serif font-bold text-stone-900">
                Ảnh Kỷ Niệm Thực Tế Ảo AR
              </h3>
              <button
                onClick={() => setSnapshotUrl(null)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700"
              >
                ✕
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-stone-200 shadow-inner">
              <img src={snapshotUrl} alt="AR Snapshot" className="w-full h-auto" />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-stone-500">Đã đóng dấu ấn triện bản quyền di sản Việt Nam</span>
              <div className="flex items-center gap-2">
                <a
                  href={snapshotUrl}
                  download={`vietphuc_ar_snapshot_${Date.now()}.png`}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-1.5 shadow"
                >
                  <Download className="w-4 h-4" />
                  <span>Tải ảnh về máy</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
