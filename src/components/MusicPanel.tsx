import { useRef } from 'react';
import {
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Upload,
  Volume2,
} from 'lucide-react';
import { EqPreset, Language, MusicTrack } from '../types';
import { Translations } from '../i18n';

interface MusicPanelProps {
  lang: Language;
  t: Translations;
  tracks: MusicTrack[];
  activeTrackId: string;
  playing: boolean;
  currentTime: number;
  volume: number;
  eqPreset: EqPreset;
  onSelectTrack: (id: string) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (sec: number) => void;
  onVolumeChange: (vol: number) => void;
  onEqChange: (preset: EqPreset) => void;
  onAddAudioFiles: (files: FileList) => void;
}

function fmt(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function MusicPanel({
  lang,
  t,
  tracks,
  activeTrackId,
  playing,
  currentTime,
  volume,
  eqPreset,
  onSelectTrack,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onEqChange,
  onAddAudioFiles,
}: MusicPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const active = tracks.find((tr) => tr.id === activeTrackId) || tracks[0];

  const eqOptions: { id: EqPreset; label: string }[] = [
    { id: 'flat', label: 'Flat' },
    { id: 'bass', label: 'Bass Boost' },
    { id: 'vocal', label: 'Vocal' },
    { id: 'highway', label: 'Highway' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {t.musicTitle}
          </h2>
          <p className="text-sm text-slate-400 mt-1">{t.musicDesc}</p>
        </div>

        <div>
          <input
            ref={inputRef}
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onAddAudioFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="px-4 py-2 rounded-lg bg-[#E11D48] hover:bg-[#F43F5E] text-xs font-semibold text-white flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>{t.uploadAudio}</span>
          </button>
        </div>
      </div>

      {/* Now Playing deck */}
      <div className="rounded-2xl bg-[#0F141D] border border-[#1E293B] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="h-20 w-20 rounded-2xl bg-[#161E2B] border border-[#263246] flex items-center justify-center shrink-0">
            <Music className={`w-9 h-9 ${playing ? 'text-rose-500' : 'text-slate-400'}`} />
          </div>
          <div className="flex-1 min-w-0 text-center sm:text-left">
            <div className="text-xs text-slate-400">{t.nowPlaying}</div>
            <div className="font-display text-3xl font-bold text-white truncate mt-0.5">{active.title}</div>
            <div className="text-sm text-slate-400 truncate">
              {active.artist} · {active.album}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onPrev}
              className="h-10 w-10 rounded-lg bg-[#161E2B] hover:bg-[#1F2A3C] text-white flex items-center justify-center transition-colors"
              aria-label="Previous track"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              className="h-12 w-12 rounded-xl bg-[#E11D48] hover:bg-[#F43F5E] text-white flex items-center justify-center transition-colors"
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={onNext}
              className="h-10 w-10 rounded-lg bg-[#161E2B] hover:bg-[#1F2A3C] text-white flex items-center justify-center transition-colors"
              aria-label="Next track"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <input
            type="range"
            min={0}
            max={Math.max(1, active.durationSec)}
            step={1}
            value={Math.min(currentTime, active.durationSec)}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex items-center justify-between text-xs font-mono-num text-slate-400">
            <span>{fmt(currentTime)}</span>
            <span>{fmt(active.durationSec)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[#1E293B]">
          <div>
            <div className="text-xs text-slate-400 mb-2">{t.equalizer}</div>
            <div className="flex flex-wrap gap-1.5">
              {eqOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onEqChange(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    eqPreset === opt.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-[#161E2B] text-slate-300 hover:text-white border border-[#243045]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5" />
                {lang === 'ta' ? 'ஒலி அளவு' : 'Volume'}
              </span>
              <span className="font-mono-num">{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Playlist */}
      <div className="rounded-2xl bg-[#0F141D] border border-[#1E293B] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#1E293B] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">{t.playlist}</h3>
          <span className="text-xs font-mono-num text-slate-400">{tracks.length} tracks</span>
        </div>
        <div className="divide-y divide-[#1A2332]">
          {tracks.map((tr) => {
            const isActive = tr.id === activeTrackId;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => onSelectTrack(tr.id)}
                className={`w-full px-5 py-3 flex items-center justify-between gap-4 text-left transition-colors ${
                  isActive ? 'bg-rose-500/8' : 'hover:bg-white/[0.02]'
                }`}
              >
                <div className="min-w-0">
                  <div className={`text-sm font-medium truncate ${isActive ? 'text-rose-400' : 'text-white'}`}>
                    {tr.title}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {tr.artist} · {tr.kind === 'synth' ? 'Built-in Audio' : 'Local File'}
                  </div>
                </div>
                <span className="text-xs font-mono-num text-slate-400 shrink-0">{fmt(tr.durationSec)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
