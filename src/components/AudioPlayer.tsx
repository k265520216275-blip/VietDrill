import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Play, Pause, SkipForward, SkipBack, Music2, ListMusic, ChevronDown, ChevronUp } from 'lucide-react';
import { playlist } from '../data/vietphucData';
import { PlaylistItem } from '../types';

interface AudioPlayerProps {
  currentTrackId?: string;
  onTrackChange?: (trackId: string) => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ currentTrackId, onTrackChange }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [showList, setShowList] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  const activeTrack: PlaylistItem = playlist[currentIndex] || playlist[0];

  useEffect(() => {
    if (currentTrackId) {
      const idx = playlist.findIndex((t) => t.id === currentTrackId);
      if (idx !== -1 && idx !== currentIndex) {
        setCurrentIndex(idx);
        playTrackAt(idx);
      }
    }
  }, [currentTrackId]);

  // WebAudio pentatonic synth engine
  const stopSynth = () => {
    if (synthTimerRef.current) {
      clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    setIsSynthesizing(false);
  };

  const startSynth = (track: PlaylistItem) => {
    stopSynth();
    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtxClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      if (!masterGainRef.current) {
        const gain = ctx.createGain();
        gain.connect(ctx.destination);
        masterGainRef.current = gain;
      }
      masterGainRef.current.gain.setValueAtTime(isMuted ? 0 : volume * 0.25, ctx.currentTime);

      setIsSynthesizing(true);
      const baseFreq = 196; // G3
      const beat = 60 / (track.tempo || 80);
      let nextTime = ctx.currentTime + 0.05;
      let step = 0;
      let deg = 2;
      const sc = track.scale && track.scale.length ? track.scale : [0, 2, 5, 7, 9];

      const playPluck = (semi: number, time: number, duration: number, type: OscillatorType = 'triangle', amp = 0.4) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.value = baseFreq * Math.pow(2, semi / 12);
        g.gain.setValueAtTime(0.0001, time);
        g.gain.exponentialRampToValueAtTime(amp, time + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        osc.connect(g);
        if (masterGainRef.current) {
          g.connect(masterGainRef.current);
        }
        osc.start(time);
        osc.stop(time + duration + 0.05);
      };

      synthTimerRef.current = window.setInterval(() => {
        while (nextTime < ctx.currentTime + 0.3) {
          if (step % 16 !== 15 && Math.random() > 0.12) {
            deg = Math.max(0, Math.min(9, deg + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
            const semi = sc[deg % 5] + 12 * Math.floor(deg / 5);
            playPluck(semi, nextTime, beat * 2.2);
            if (Math.random() > 0.65) {
              playPluck(semi + 12, nextTime + beat / 2, beat * 1.2, 'sine', 0.15);
            }
          }
          if (step % 8 === 0) {
            playPluck(sc[0] - 12, nextTime, beat * 6, 'sine', 0.2);
          }
          nextTime += beat * (step % 4 === 3 ? 1.5 : 0.75);
          step++;
        }
      }, 80);
    } catch {
      // AudioContext not permitted yet
    }
  };

  const playTrackAt = (idx: number) => {
    setCurrentIndex(idx);
    const track = playlist[idx];
    onTrackChange?.(track.id);
    stopSynth();

    const audio = audioRef.current;
    if (audio) {
      audio.src = track.src;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          // Fallback to WebAudio pentatonic synthesizer simulation
          startSynth(track);
          setIsPlaying(true);
        });
    } else {
      startSynth(track);
      setIsPlaying(true);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current?.pause();
      stopSynth();
      setIsPlaying(false);
    } else {
      playTrackAt(currentIndex);
    }
  };

  const handleNext = () => {
    const nextIdx = (currentIndex + 1) % playlist.length;
    playTrackAt(nextIdx);
  };

  const handlePrev = () => {
    const prevIdx = (currentIndex - 1 + playlist.length) % playlist.length;
    playTrackAt(prevIdx);
  };

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    if (audioRef.current) {
      audioRef.current.muted = newMuted;
    }
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setValueAtTime(newMuted ? 0 : volume * 0.25, audioCtxRef.current.currentTime);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    setIsMuted(v === 0);
    if (audioRef.current) {
      audioRef.current.volume = v;
      audioRef.current.muted = v === 0;
    }
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setValueAtTime(v * 0.25, audioCtxRef.current.currentTime);
    }
  };

  return (
    <div className={`fixed bottom-4 right-4 z-40 transition-all duration-300 ${isCollapsed ? 'w-14' : 'w-80 md:w-96'}`}>
      <audio
        ref={audioRef}
        onEnded={handleNext}
        onError={() => {
          if (isPlaying) {
            startSynth(activeTrack);
          }
        }}
      />

      <div className="bg-[#14213d]/95 backdrop-blur-md border border-[#e0a83a]/30 rounded-2xl shadow-2xl text-[#f6efe2] overflow-hidden p-3">
        {isCollapsed ? (
          <button
            onClick={() => setIsCollapsed(false)}
            className="w-8 h-8 mx-auto flex items-center justify-center text-[#e0a83a] hover:text-white"
            title="Mở rộng trình phát nhạc"
          >
            <Music2 className="w-5 h-5 animate-pulse" />
          </button>
        ) : (
          <div>
            {/* Top row */}
            <div className="flex items-center justify-between gap-2 mb-2">
              <button
                onClick={togglePlay}
                className="w-10 h-10 rounded-full bg-[#e0a83a] hover:bg-[#f3d48e] text-[#14213d] flex items-center justify-center shadow transition-transform active:scale-95 shrink-0"
                aria-label={isPlaying ? 'Tạm dừng' : 'Phát nhạc'}
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
              </button>

              <div className="flex-1 min-w-0 pr-1">
                <div className="flex items-center gap-1.5">
                  {isPlaying && (
                    <span className="flex items-end gap-0.5 h-3">
                      <span className="w-0.5 bg-[#e0a83a] h-full animate-bounce" />
                      <span className="w-0.5 bg-[#e0a83a] h-2/3 animate-bounce delay-75" />
                      <span className="w-0.5 bg-[#e0a83a] h-4/5 animate-bounce delay-150" />
                    </span>
                  )}
                  <p className="text-xs font-semibold text-white truncate font-serif">{activeTrack.title}</p>
                </div>
                <p className="text-[11px] text-[#b9c0d0] truncate">
                  {isSynthesizing ? '♪ Điệu ngũ cung mô phỏng' : activeTrack.note}
                </p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowList(!showList)}
                  className={`p-1.5 rounded-lg hover:bg-white/10 transition-colors ${showList ? 'text-[#e0a83a]' : 'text-slate-300'}`}
                  title="Danh sách bài hát"
                >
                  <ListMusic className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsCollapsed(true)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300"
                  title="Thu gọn"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 pt-1 border-t border-white/10 text-xs">
              <button onClick={handlePrev} className="p-1 hover:text-[#e0a83a] transition-colors" title="Bài trước">
                <SkipBack className="w-3.5 h-3.5" />
              </button>
              <button onClick={handleNext} className="p-1 hover:text-[#e0a83a] transition-colors" title="Bài kế tiếp">
                <SkipForward className="w-3.5 h-3.5" />
              </button>

              <button onClick={toggleMute} className="p-1 hover:text-[#e0a83a] transition-colors ml-1">
                {isMuted || volume === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#e0a83a]"
              />
              <span className="text-[10px] text-slate-400 ml-auto whitespace-nowrap">UNESCO Heritage</span>
            </div>

            {/* Playlist list */}
            {showList && (
              <div className="mt-2 max-h-52 overflow-y-auto border-t border-white/10 pt-2 space-y-1 pr-1 text-xs">
                {playlist.map((item, idx) => (
                  <button
                    key={item.id}
                    onClick={() => playTrackAt(idx)}
                    className={`w-full text-left px-2 py-1.5 rounded-md flex items-center justify-between transition-colors ${
                      idx === currentIndex ? 'bg-[#e0a83a]/20 text-[#f3d48e] font-medium' : 'hover:bg-white/5 text-slate-200'
                    }`}
                  >
                    <span className="truncate">{item.title}</span>
                    <span className="text-[10px] text-slate-400 ml-2 shrink-0">{item.note.split('·')[0]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
