import React, { useRef, useState } from 'react';
import {
  Check,
  Film,
  Info,
  Link as LinkIcon,
  Maximize2,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language, VideoAdjustments, VideoItem } from '../types';
import { Translations } from '../i18n';
import { formatBytes } from '../utils/bluetooth';

interface VideoCastPanelProps {
  lang: Language;
  t: Translations;
  videos: VideoItem[];
  activeVideoId: string;
  playing: boolean;
  muted: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  adjustments: VideoAdjustments;
  btStatus: 'disconnected' | 'virtual' | 'connected';
  onSelectVideo: (id: string) => void;
  onAddFiles: (files: FileList) => void;
  onAddUrl: (title: string, url: string) => void;
  onRemoveVideo: (id: string) => void;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onSeek: (time: number) => void;
  onSkip: (delta: number) => void;
  onVolumeChange: (vol: number) => void;
  onAdjustmentsChange: (next: Partial<VideoAdjustments>) => void;
  onOpenPip: () => void;
  onOpenFullscreenCast: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function VideoCastPanel({
  lang,
  t,
  videos,
  activeVideoId,
  playing,
  muted,
  currentTime,
  duration,
  volume,
  adjustments,
  btStatus,
  onSelectVideo,
  onAddFiles,
  onAddUrl,
  onRemoveVideo,
  onTogglePlay,
  onToggleMute,
  onSeek,
  onSkip,
  onVolumeChange,
  onAdjustmentsChange,
  onOpenPip,
  onOpenFullscreenCast,
}: VideoCastPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [dragging, setDragging] = useState(false);

  const activeVideo = videos.find((v) => v.id === activeVideoId) || videos[0];

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = urlInput.trim();
    if (!cleaned) return;
    onAddUrl(titleInput.trim() || 'Stream Video', cleaned);
    setUrlInput('');
    setTitleInput('');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAddFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {t.videoCastTitle}
          </h2>
          <p className="text-sm text-slate-400 mt-1">{t.videoCastDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenPip}
            className="px-3.5 py-2 rounded-lg bg-[#161E2B] hover:bg-[#1F2A3C] border border-[#263246] text-xs font-medium text-slate-100 flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <PictureInPicture2 className="w-4 h-4 text-sky-400" />
            <span>{t.openPip}</span>
          </button>
          <button
            type="button"
            onClick={onOpenFullscreenCast}
            className="px-4 py-2 rounded-lg bg-[#E11D48] hover:bg-[#F43F5E] text-xs font-semibold text-white flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Maximize2 className="w-4 h-4" />
            <span>{t.fullscreenCast}</span>
          </button>
        </div>
      </div>

      {/* Upload & URL deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Drop zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`lg:col-span-6 rounded-2xl border border-dashed p-6 flex flex-col items-center justify-center text-center transition-colors ${
            dragging
              ? 'border-rose-500 bg-rose-500/10'
              : 'border-[#2B374C] bg-[#0F141D] hover:border-slate-500'
          }`}
        >
          <Upload className="w-7 h-7 text-rose-500 mb-2.5" />
          <div className="text-sm font-semibold text-white">{t.uploadVideo}</div>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            {lang === 'ta'
              ? 'MP4, WebM, MOV, M4V கோப்புகளை இங்கே இழுத்துப் போடுங்கள் அல்லது தேர்ந்தெடுக்கவும்.'
              : 'Drop MP4, WebM, MOV, or M4V files here or browse from your phone or computer.'}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onAddFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition-colors"
          >
            {lang === 'ta' ? 'கோப்பு தேர்ந்தெடு' : 'Browse Video File'}
          </button>
        </div>

        {/* Direct stream URL */}
        <form
          onSubmit={handleUrlSubmit}
          className="lg:col-span-6 rounded-2xl bg-[#0F141D] border border-[#1E293B] p-6 flex flex-col justify-between space-y-4"
        >
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <LinkIcon className="w-4 h-4 text-sky-400" />
              <span>{t.loadUrl}</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {lang === 'ta'
                ? 'நேரடி வீடியோ இணைப்பு (.mp4 / .webm) வழியாக TFT திரையில் இயக்கவும்.'
                : 'Load a direct MP4 or WebM video URL to play straight inside the TFT frame.'}
            </p>
          </div>

          <div className="space-y-2.5">
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder={lang === 'ta' ? 'வீடியோ பெயர் (விருப்பம்)' : 'Video title (optional)'}
              className="w-full rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
            />
            <div className="flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder={t.urlPlaceholder}
                className="flex-1 rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-sm font-medium text-white transition-colors whitespace-nowrap"
              >
                {t.addUrl}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Playback & Display Calibration */}
      <div className="rounded-2xl bg-[#0F141D] border border-[#1E293B] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs text-slate-400">
              {t.castingNow} · {btStatus === 'disconnected' ? 'Local Display' : 'BT Sync Active'}
            </div>
            <div className="text-base font-semibold text-white truncate">{activeVideo?.title}</div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSkip(-10)}
              className="h-9 px-3 rounded-lg bg-[#161E2B] hover:bg-[#1F2A3C] text-xs font-mono-num text-slate-200 flex items-center gap-1 transition-colors"
              aria-label="Back 10 seconds"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>10s</span>
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              className="h-10 w-10 rounded-lg bg-[#E11D48] hover:bg-[#F43F5E] text-white flex items-center justify-center transition-colors"
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={() => onSkip(10)}
              className="h-9 px-3 rounded-lg bg-[#161E2B] hover:bg-[#1F2A3C] text-xs font-mono-num text-slate-200 flex items-center gap-1 transition-colors"
              aria-label="Forward 10 seconds"
            >
              <span>10s</span>
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Timeline scrubber */}
        <div className="space-y-1">
          <input
            type="range"
            min={0}
            max={Math.max(1, duration || 100)}
            step={0.1}
            value={activeVideo?.kind === 'demo' ? 0 : Math.min(currentTime, duration || 100)}
            disabled={activeVideo?.kind === 'demo'}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="w-full h-1.5 rounded-lg bg-slate-800 cursor-pointer disabled:opacity-40"
          />
          <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-400">
            <span>{activeVideo?.kind === 'demo' ? 'LIVE' : formatTime(currentTime)}</span>
            <span>{activeVideo?.kind === 'demo' ? 'DEMO LOOP' : formatTime(duration)}</span>
          </div>
        </div>

        {/* Tuning row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-3 border-t border-[#1E293B]">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span>{lang === 'ta' ? 'ஒலி' : 'Volume'}</span>
              <span className="font-mono-num">{muted ? 'Mute' : `${Math.round(volume * 100)}%`}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleMute}
                className="text-slate-300 hover:text-white"
                aria-label="Toggle Mute"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span>{t.aspectFit}</span>
              <span className="font-mono-num">{adjustments.fit}</span>
            </div>
            <div className="flex gap-1 bg-[#090C11] p-1 rounded-lg">
              {(['contain', 'cover', 'fill'] as const).map((fit) => (
                <button
                  key={fit}
                  type="button"
                  onClick={() => onAdjustmentsChange({ fit })}
                  className={`flex-1 py-1 text-[11px] font-medium rounded-md transition-colors ${
                    adjustments.fit === fit ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {fit}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span>{lang === 'ta' ? 'வேகம்' : 'Speed'}</span>
              <span className="font-mono-num">{adjustments.playbackRate}x</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.25}
              value={adjustments.playbackRate}
              onChange={(e) => onAdjustmentsChange({ playbackRate: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span>{lang === 'ta' ? 'மாறுபாடு' : 'Contrast'}</span>
              <span className="font-mono-num">{adjustments.contrast}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={140}
              step={5}
              value={adjustments.contrast}
              onChange={(e) => onAdjustmentsChange({ contrast: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="flex flex-col justify-between gap-1.5">
            <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
              <span>{t.showHudOverlay}</span>
              <input
                type="checkbox"
                checked={adjustments.showHudOverlay}
                onChange={(e) => onAdjustmentsChange({ showHudOverlay: e.target.checked })}
                className="h-4 w-4 accent-rose-600"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
              <span>{lang === 'ta' ? 'மீண்டும் இயக்கு' : 'Loop Video'}</span>
              <input
                type="checkbox"
                checked={adjustments.loop}
                onChange={(e) => onAdjustmentsChange({ loop: e.target.checked })}
                className="h-4 w-4 accent-rose-600"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Queue list */}
      <div className="rounded-2xl bg-[#0F141D] border border-[#1E293B] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#1E293B] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">{t.yourVideos}</h3>
          <span className="text-xs font-mono-num text-slate-400">{videos.length} items</span>
        </div>
        <div className="divide-y divide-[#1A2332]">
          {videos.map((item) => {
            const isActive = item.id === activeVideoId;
            return (
              <div
                key={item.id}
                className={`px-5 py-3 flex items-center justify-between gap-4 transition-colors ${
                  isActive ? 'bg-rose-500/8' : 'hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${isActive ? 'bg-rose-500/20 text-rose-400' : 'bg-[#161E2B] text-slate-400'}`}>
                    <Film className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white truncate">{item.title}</div>
                    <div className="text-[11px] font-mono-num text-slate-400">
                      {item.kind === 'demo' ? 'Built-in Demo' : item.kind === 'file' ? `Local · ${formatBytes(item.sizeBytes)}` : 'Stream URL'}
                      {item.durationLabel ? ` · ${item.durationLabel}` : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectVideo(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-slate-800 hover:bg-slate-700 text-white'
                    }`}
                  >
                    {isActive && <Check className="w-3.5 h-3.5" />}
                    <span>{isActive ? t.castingNow : t.castToTft}</span>
                  </button>
                  {item.kind !== 'demo' && (
                    <button
                      type="button"
                      onClick={() => onRemoveVideo(item.id)}
                      className="h-8 w-8 rounded-lg hover:bg-rose-500/15 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors"
                      aria-label="Remove video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Honest SP 125 TFT hardware compatibility banner */}
      <div className="rounded-2xl bg-[#111723] border border-[#243147] p-4 flex gap-3">
        <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="text-xs font-semibold text-sky-300">{t.bleBandwidthNoteTitle}</div>
          <p className="text-xs text-slate-300 leading-relaxed">{t.bleBandwidthNoteBody}</p>
        </div>
      </div>
    </div>
  );
}
