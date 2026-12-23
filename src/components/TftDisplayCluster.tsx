import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  Bluetooth,
  BluetoothOff,
  CornerUpLeft,
  Flag,
  Fuel,
  Maximize2,
  Minimize2,
  Music,
  Pause,
  Phone,
  PhoneOff,
  Play,
  RotateCw,
  ShieldAlert,
  Sun,
  Video,
  Volume2,
  VolumeX,
  MessageSquare,
} from 'lucide-react';
import {
  BikeProfile,
  BikeTelemetry,
  IncomingAlert,
  Language,
  MusicTrack,
  NavStep,
  TftLayoutMode,
  TftTheme,
  TripMeterMode,
  TurnManeuver,
  VideoAdjustments,
  VideoItem,
} from '../types';
import { Translations } from '../i18n';
import { DemoVideoCanvas } from './DemoVideoCanvas';
import { audioEngine } from '../utils/audioEngine';

interface TftDisplayClusterProps {
  lang: Language;
  t: Translations;
  layout: TftLayoutMode;
  theme: TftTheme;
  brightness: number;
  telemetry: BikeTelemetry;
  tripMode: TripMeterMode;
  btStatus: 'disconnected' | 'virtual' | 'connected';
  btDeviceName: string;
  activeVideo: VideoItem;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  videoPlaying: boolean;
  videoMuted: boolean;
  videoAdjustments: VideoAdjustments;
  onToggleVideoPlay: () => void;
  onToggleVideoMute: () => void;
  activeTrack: MusicTrack;
  musicPlaying: boolean;
  musicCurrentTime: number;
  onToggleMusicPlay: () => void;
  activeNavStep: NavStep | null;
  routeName: string;
  routeActive: boolean;
  incomingAlert: IncomingAlert | null;
  onAcceptAlert: () => void;
  onRejectAlert: () => void;
  bikeProfile: BikeProfile;
  isFullscreenOverlay: boolean;
  onToggleFullscreenOverlay: () => void;
  onCycleTrip: () => void;
}

export function ManeuverIcon({ maneuver, className }: { maneuver: TurnManeuver; className?: string }) {
  switch (maneuver) {
    case 'left':
      return <ArrowLeft className={className} />;
    case 'right':
      return <ArrowRight className={className} />;
    case 'slight-left':
      return <ArrowUpLeft className={className} />;
    case 'slight-right':
      return <ArrowUpRight className={className} />;
    case 'u-turn':
      return <CornerUpLeft className={className} />;
    case 'roundabout':
      return <RotateCw className={className} />;
    case 'arrive':
      return <Flag className={className} />;
    default:
      return <ArrowUp className={className} />;
  }
}

export function TftDisplayCluster({
  lang,
  t,
  layout,
  theme,
  brightness,
  telemetry,
  tripMode,
  btStatus,
  btDeviceName,
  activeVideo,
  videoRef,
  videoPlaying,
  videoMuted,
  videoAdjustments,
  onToggleVideoPlay,
  onToggleVideoMute,
  activeTrack,
  musicPlaying,
  musicCurrentTime,
  onToggleMusicPlay,
  activeNavStep,
  routeName,
  routeActive,
  incomingAlert,
  onAcceptAlert,
  onRejectAlert,
  bikeProfile,
  isFullscreenOverlay,
  onToggleFullscreenOverlay,
  onCycleTrip,
}: TftDisplayClusterProps) {
  const [clock, setClock] = useState('');
  const [eqBars, setEqBars] = useState<number[]>(Array(16).fill(0.18));

  useEffect(() => {
    const updateClock = () => {
      const d = new Date();
      setClock(
        d.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (musicPlaying && (layout === 'music' || layout === 'cluster')) {
        setEqBars(audioEngine.getSpectrum(16, musicPlaying));
      }
    }, 110);
    return () => clearInterval(id);
  }, [musicPlaying, layout]);

  const isDay = theme === 'day';
  const surfaceBg = isDay ? 'bg-[#F1F5F9] text-[#0F172A]' : 'bg-[#070A0F] text-[#F8FAFC]';
  const subtleText = isDay ? 'text-[#475569]' : 'text-[#94A3B8]';
  const dividerColor = isDay ? 'border-[#CBD5E1]' : 'border-[#1E293B]';
  const isOverSpeed = telemetry.speedKmh >= bikeProfile.speedAlertKmh;

  const tripValue =
    tripMode === 'ODO'
      ? `${telemetry.odoKm.toFixed(0)} km`
      : tripMode === 'TRIP A'
        ? `${telemetry.tripAKm.toFixed(1)} km`
        : tripMode === 'TRIP B'
          ? `${telemetry.tripBKm.toFixed(1)} km`
          : `${telemetry.avgMileage.toFixed(1)} km/l`;

  // 24 RPM segments from 0 to 10000 RPM
  const rpmSegments = 24;
  const filledSegments = Math.round((telemetry.rpm / 10000) * rpmSegments);

  const leftSignalOn = telemetry.leftBlinker || telemetry.hazard;
  const rightSignalOn = telemetry.rightBlinker || telemetry.hazard;

  const renderVideoSurface = (showOverlayControls: boolean) => (
    <div className="relative h-full w-full overflow-hidden bg-black group">
      {activeVideo.kind === 'demo' ? (
        <DemoVideoCanvas
          scene={activeVideo.demoScene || 'highway'}
          playing={videoPlaying}
          speedKmh={telemetry.speedKmh}
          rpm={telemetry.rpm}
          adjustments={videoAdjustments}
        />
      ) : (
        <video
          ref={videoRef}
          src={activeVideo.src}
          className="h-full w-full block"
          playsInline
          loop={videoAdjustments.loop}
          muted={videoMuted}
          style={{
            objectFit: videoAdjustments.fit,
            filter: `brightness(${videoAdjustments.brightness}%) contrast(${videoAdjustments.contrast}%) saturate(${videoAdjustments.saturate}%)`,
          }}
          onClick={onToggleVideoPlay}
        />
      )}

      {/* Optional compact speed HUD overlay while watching movies */}
      {videoAdjustments.showHudOverlay && (
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between">
          <div className="rounded-lg bg-black/65 backdrop-blur-sm px-3 py-1.5 border border-white/10 flex items-baseline gap-2">
            <span className={`font-mono-num text-2xl font-bold leading-none ${isOverSpeed ? 'text-rose-500' : 'text-white'}`}>
              {Math.round(telemetry.speedKmh)}
            </span>
            <span className="text-[11px] font-medium text-slate-300">km/h</span>
            <span className="text-slate-500">·</span>
            <span className="font-mono-num text-sm font-semibold text-amber-400">
              {telemetry.gear === 0 ? 'N' : `G${telemetry.gear}`}
            </span>
          </div>

          <div className="rounded-lg bg-black/65 backdrop-blur-sm px-3 py-1.5 border border-white/10 flex items-center gap-2 text-xs text-slate-200 font-mono-num">
            {telemetry.ecoActive && <span className="text-emerald-400 font-semibold">ECO</span>}
            <span>{clock || '12:00'}</span>
          </div>
        </div>
      )}

      {showOverlayControls && (
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 py-3 flex items-center justify-between transition-opacity duration-200">
          <div className="min-w-0 pr-3">
            <div className="text-xs font-medium text-white truncate">{activeVideo.title}</div>
            <div className="text-[11px] text-slate-300 truncate">
              {activeVideo.kind === 'demo' ? 'Built-in stream' : activeVideo.resolution || 'Local / URL video'}
              {btStatus !== 'disconnected' ? ' · TFT Sync' : ''}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleVideoPlay}
              className="h-9 w-9 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
              aria-label={videoPlaying ? 'Pause video' : 'Play video'}
            >
              {videoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={onToggleVideoMute}
              className="h-9 w-9 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
              aria-label={videoMuted ? 'Unmute' : 'Mute'}
            >
              {videoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const renderTftContent = () => {
    if (layout === 'video') {
      return renderVideoSurface(true);
    }

    if (layout === 'split') {
      return (
        <div className="grid grid-cols-1 md:grid-cols-12 h-full w-full">
          {/* Left miniature cluster */}
          <div className={`md:col-span-4 flex flex-col justify-between p-4 border-b md:border-b-0 md:border-r ${dividerColor}`}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono-num font-semibold text-rose-500">SP125</span>
              <span className={`font-mono-num ${subtleText}`}>{clock}</span>
            </div>

            <div className="my-2">
              <div className="flex items-baseline gap-2">
                <span className={`font-mono-num text-6xl font-bold leading-none tracking-tight ${isOverSpeed ? 'text-rose-500' : ''}`}>
                  {Math.round(telemetry.speedKmh)}
                </span>
                <span className={`text-xs font-medium ${subtleText}`}>km/h</span>
              </div>
              <div className="mt-2 flex items-center gap-3 text-xs font-mono-num">
                <span className="text-amber-400 font-semibold">
                  GEAR {telemetry.gear === 0 ? 'N' : telemetry.gear}
                </span>
                <span className={subtleText}>·</span>
                <span className={telemetry.ecoActive ? 'text-emerald-400 font-semibold' : subtleText}>
                  ECO
                </span>
              </div>
              {/* Compact RPM bar */}
              <div className="mt-3 grid grid-cols-12 gap-0.5 h-2">
                {Array.from({ length: 12 }).map((_, i) => {
                  const active = i < Math.round(filledSegments / 2);
                  const isRed = i >= 10;
                  return (
                    <div
                      key={i}
                      className={`rounded-[2px] ${
                        active
                          ? isRed
                            ? 'bg-rose-500'
                            : i >= 7
                              ? 'bg-amber-400'
                              : 'bg-sky-400'
                          : isDay
                            ? 'bg-slate-300'
                            : 'bg-slate-800'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              {activeNavStep && (
                <div className={`flex items-center gap-2 pt-2 border-t ${dividerColor}`}>
                  <ManeuverIcon maneuver={activeNavStep.maneuver} className="w-5 h-5 text-sky-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-mono-num text-xs font-semibold">
                      {activeNavStep.distanceMeters > 0 ? `${activeNavStep.distanceMeters} m` : 'ARRIVE'}
                    </div>
                    <div className={`text-[11px] truncate ${subtleText}`}>{activeNavStep.roadName}</div>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between text-[11px] font-mono-num">
                <span className="flex items-center gap-1">
                  <Fuel className="w-3.5 h-3.5 text-emerald-400" />
                  {telemetry.fuelBars}/6
                </span>
                <span className={subtleText}>{tripValue}</span>
              </div>
            </div>
          </div>

          {/* Right video cast surface */}
          <div className="md:col-span-8 min-h-[200px] h-full">
            {renderVideoSurface(true)}
          </div>
        </div>
      );
    }

    if (layout === 'nav') {
      return (
        <div className="flex flex-col justify-between h-full p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${subtleText}`}>{routeName}</span>
            <span className="font-mono-num text-xs font-semibold text-sky-400">
              {routeActive ? (lang === 'ta' ? 'நேரடி வழிகாட்டுதல்' : 'ACTIVE ROUTE') : (lang === 'ta' ? 'தயார் நிலை' : 'STANDBY')}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 my-auto py-4">
            <div className="flex items-center gap-5">
              <div className={`h-24 w-24 rounded-2xl flex items-center justify-center border ${isDay ? 'bg-sky-50 border-sky-200' : 'bg-sky-500/10 border-sky-500/30'}`}>
                <ManeuverIcon
                  maneuver={activeNavStep?.maneuver || 'straight'}
                  className="w-12 h-12 text-sky-400"
                />
              </div>
              <div>
                <div className="font-mono-num text-5xl sm:text-6xl font-bold leading-none">
                  {activeNavStep?.distanceMeters ? `${activeNavStep.distanceMeters}` : '0'}
                  <span className={`text-lg font-medium ml-1.5 ${subtleText}`}>m</span>
                </div>
                <div className="mt-2 text-lg font-semibold leading-snug max-w-sm">
                  {activeNavStep
                    ? lang === 'ta'
                      ? activeNavStep.instructionTa
                      : activeNavStep.instructionEn
                    : lang === 'ta'
                      ? 'பயணம் தேர்ந்தெடுக்கப்படவில்லை'
                      : 'No route selected'}
                </div>
                <div className={`mt-1 text-xs ${subtleText}`}>{activeNavStep?.roadName}</div>
              </div>
            </div>

            <div className={`text-right border-t sm:border-t-0 sm:border-l pt-4 sm:pt-0 sm:pl-6 ${dividerColor} shrink-0`}>
              <div className={`text-xs ${subtleText}`}>{lang === 'ta' ? 'வேகம்' : 'Speed'}</div>
              <div className={`font-mono-num text-5xl font-bold leading-none mt-1 ${isOverSpeed ? 'text-rose-500' : ''}`}>
                {Math.round(telemetry.speedKmh)}
              </div>
              <div className={`text-xs mt-1 font-mono-num ${subtleText}`}>
                km/h · {telemetry.gear === 0 ? 'N' : `G${telemetry.gear}`}
              </div>
            </div>
          </div>

          <div className={`flex items-center justify-between pt-3 border-t ${dividerColor} text-xs font-mono-num`}>
            <span className={subtleText}>{tripMode}: {tripValue}</span>
            <span className="flex items-center gap-1.5">
              <Fuel className="w-3.5 h-3.5 text-emerald-400" />
              {telemetry.rangeKm} km
            </span>
            <span className={subtleText}>{clock}</span>
          </div>
        </div>
      );
    }

    if (layout === 'music') {
      const mm = Math.floor(musicCurrentTime / 60);
      const ss = Math.floor(musicCurrentTime % 60).toString().padStart(2, '0');
      const durM = Math.floor(activeTrack.durationSec / 60);
      const durS = Math.floor(activeTrack.durationSec % 60).toString().padStart(2, '0');
      const pct = Math.min(100, (musicCurrentTime / Math.max(1, activeTrack.durationSec)) * 100);

      return (
        <div className="flex flex-col justify-between h-full p-5 sm:p-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono-num text-rose-500 font-semibold">SP125 AUDIO</span>
            <span className="font-mono-num">
              {Math.round(telemetry.speedKmh)} km/h · {telemetry.gear === 0 ? 'N' : `G${telemetry.gear}`}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 my-auto">
            <div className={`h-28 w-28 sm:h-32 sm:w-32 rounded-2xl shrink-0 flex flex-col items-center justify-center border ${isDay ? 'bg-slate-200 border-slate-300' : 'bg-[#121824] border-[#253046]'}`}>
              <Music className="w-10 h-10 text-rose-500 mb-2" />
              <div className="flex items-end gap-0.5 h-6">
                {eqBars.slice(0, 8).map((v, i) => (
                  <div
                    key={i}
                    className="w-1.5 rounded-sm bg-rose-500 transition-all duration-100"
                    style={{ height: `${Math.round(v * 24)}px` }}
                  />
                ))}
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full">
              <div className="font-display text-3xl sm:text-4xl font-bold tracking-tight truncate">
                {activeTrack.title}
              </div>
              <div className={`text-sm mt-0.5 truncate ${subtleText}`}>
                {activeTrack.artist} · {activeTrack.album}
              </div>

              {/* Equalizer bars */}
              <div className="mt-4 flex items-end gap-1 h-10">
                {eqBars.map((v, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-sm transition-all duration-100 ${i % 3 === 0 ? 'bg-rose-500' : isDay ? 'bg-slate-700' : 'bg-sky-400/80'}`}
                    style={{ height: `${Math.max(4, Math.round(v * 40))}px` }}
                  />
                ))}
              </div>

              <div className="mt-3">
                <div className={`h-1.5 w-full rounded-full overflow-hidden ${isDay ? 'bg-slate-300' : 'bg-slate-800'}`}>
                  <div className="h-full bg-rose-500 transition-all duration-200" style={{ width: `${pct}%` }} />
                </div>
                <div className={`mt-1.5 flex items-center justify-between text-xs font-mono-num ${subtleText}`}>
                  <span>{mm}:{ss}</span>
                  <button
                    type="button"
                    onClick={onToggleMusicPlay}
                    className="text-rose-500 font-semibold hover:underline"
                  >
                    {musicPlaying ? (lang === 'ta' ? 'நிறுத்து' : 'PAUSE') : (lang === 'ta' ? 'இயக்கு' : 'PLAY')}
                  </button>
                  <span>{durM}:{durS}</span>
                </div>
              </div>
            </div>
          </div>

          <div className={`flex items-center justify-between pt-3 border-t ${dividerColor} text-xs font-mono-num ${subtleText}`}>
            <span>{tripMode}: {tripValue}</span>
            <span>{telemetry.ecoActive ? 'ECO ACTIVE' : 'SPORT'}</span>
            <span>{clock}</span>
          </div>
        </div>
      );
    }

    // Default: Full SP 125 TFT Instrument Cluster
    return (
      <div className="flex flex-col justify-between h-full p-5 sm:p-6">
        {/* Top indicator telltale strip */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className={`font-mono-num text-xs font-bold ${leftSignalOn ? 'text-emerald-400 indicator-blink' : subtleText}`}>
              ◀
            </span>
            <span className={`text-[11px] font-mono-num font-semibold ${telemetry.highBeam ? 'text-sky-400' : subtleText}`}>
              BEAM
            </span>
            <span className={`text-[11px] font-mono-num font-semibold ${telemetry.sideStandDown ? 'text-amber-400' : subtleText}`}>
              STAND
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono-num">
            {btStatus !== 'disconnected' ? (
              <span className="flex items-center gap-1 text-sky-400">
                <Bluetooth className="w-3.5 h-3.5" />
                <span className="hidden sm:inline truncate max-w-[110px]">{btDeviceName}</span>
              </span>
            ) : (
              <span className={`flex items-center gap-1 ${subtleText}`}>
                <BluetoothOff className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">NO BT</span>
              </span>
            )}
            <span className={subtleText}>·</span>
            <span className="font-semibold">{clock || '12:00'}</span>
          </div>

          <div className="flex items-center gap-3">
            <span className={`text-[11px] font-mono-num font-semibold ${telemetry.absActive ? 'text-amber-400' : subtleText}`}>
              CBS
            </span>
            <span className={`font-mono-num text-xs font-bold ${telemetry.ecoActive ? 'text-emerald-400' : subtleText}`}>
              ECO
            </span>
            <span className={`font-mono-num text-xs font-bold ${rightSignalOn ? 'text-emerald-400 indicator-blink' : subtleText}`}>
              ▶
            </span>
          </div>
        </div>

        {/* Segmented RPM Tachometer Bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-[10px] font-mono-num mb-1 px-0.5">
            <span className={subtleText}>0</span>
            <span className={subtleText}>2</span>
            <span className={subtleText}>4</span>
            <span className={subtleText}>6</span>
            <span className={subtleText}>8</span>
            <span className="text-rose-500 font-semibold">10 ×1000 RPM</span>
          </div>
          <div className="grid grid-cols-24 gap-1 h-4 sm:h-5 items-end">
            {Array.from({ length: rpmSegments }).map((_, i) => {
              const active = i < filledSegments;
              const isRed = i >= 19;
              const isMid = i >= 14 && i < 19;
              const heightPct = 42 + (i / rpmSegments) * 58;
              return (
                <div
                  key={i}
                  className={`rounded-[2px] transition-colors duration-100 ${
                    active
                      ? isRed
                        ? 'bg-rose-500'
                        : isMid
                          ? 'bg-amber-400'
                          : 'bg-sky-400'
                      : isDay
                        ? 'bg-slate-300'
                        : 'bg-[#192231]'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>
        </div>

        {/* Main gauge hero row */}
        <div className="grid grid-cols-12 items-center gap-4 my-auto py-3">
          {/* Fuel & Temp */}
          <div className="col-span-3 space-y-3">
            <div>
              <div className={`flex items-center gap-1 text-[11px] font-medium ${subtleText}`}>
                <Fuel className="w-3.5 h-3.5 text-emerald-400" />
                <span>FUEL</span>
              </div>
              <div className="mt-1.5 flex gap-1">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-4 flex-1 rounded-[2px] ${
                      i < telemetry.fuelBars
                        ? telemetry.fuelBars <= 1
                          ? 'bg-rose-500'
                          : 'bg-emerald-400'
                        : isDay
                          ? 'bg-slate-300'
                          : 'bg-[#1A2332]'
                    }`}
                  />
                ))}
              </div>
              <div className={`mt-1 font-mono-num text-[11px] ${subtleText}`}>
                Range {telemetry.rangeKm} km
              </div>
            </div>

            <div className="text-[11px] font-mono-num">
              <div className={subtleText}>BATT · TEMP</div>
              <div className="font-semibold mt-0.5">
                {telemetry.batteryVolts.toFixed(1)}V · {telemetry.engineTempC}°C
              </div>
            </div>
          </div>

          {/* Center Speedometer */}
          <div className="col-span-6 text-center">
            <div className={`text-xs font-mono-num tracking-widest ${subtleText}`}>
              {bikeProfile.bootGreeting}
            </div>
            <div className={`font-mono-num text-[5.25rem] sm:text-[6.5rem] font-bold leading-none tracking-tight ${isOverSpeed ? 'text-rose-500' : ''}`}>
              {Math.round(telemetry.speedKmh)}
            </div>
            <div className={`text-xs font-medium tracking-wider ${subtleText}`}>
              km/h · {telemetry.rpm} RPM
            </div>
          </div>

          {/* Gear & Trip */}
          <div className="col-span-3 flex flex-col items-end space-y-3">
            <div className={`h-16 w-16 rounded-xl flex flex-col items-center justify-center border ${isDay ? 'bg-white border-slate-300' : 'bg-[#0F1622] border-[#263246]'}`}>
              <span className={`text-[10px] font-mono-num leading-none ${subtleText}`}>GEAR</span>
              <span className={`font-display text-4xl font-bold leading-none mt-0.5 ${telemetry.gear === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {telemetry.gear === 0 ? 'N' : telemetry.gear}
              </span>
            </div>

            <button
              type="button"
              onClick={onCycleTrip}
              className={`text-right hover:opacity-80 transition-opacity`}
              title="Cycle ODO / Trip A / Trip B / AVG"
            >
              <div className={`text-[10px] font-mono-num ${subtleText}`}>{tripMode} ↻</div>
              <div className="font-mono-num text-sm font-semibold">{tripValue}</div>
            </button>
          </div>
        </div>

        {/* Bottom docked RoadSync-style media & nav strip */}
        <div className={`grid grid-cols-2 gap-4 pt-3 border-t ${dividerColor}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <ManeuverIcon maneuver={activeNavStep?.maneuver || 'straight'} className="w-4 h-4 text-sky-400 shrink-0" />
            <div className="min-w-0">
              <div className="font-mono-num text-xs font-semibold truncate">
                {activeNavStep
                  ? `${activeNavStep.distanceMeters}m · ${activeNavStep.roadName}`
                  : 'No active route'}
              </div>
              <div className={`text-[11px] truncate ${subtleText}`}>{routeName}</div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 min-w-0">
            <div className="min-w-0 text-right">
              <div className="text-xs font-semibold truncate">{activeTrack.title}</div>
              <div className={`text-[11px] truncate ${subtleText}`}>
                {musicPlaying ? 'Playing' : 'Paused'} · {activeTrack.artist}
              </div>
            </div>
            <Music className={`w-4 h-4 shrink-0 ${musicPlaying ? 'text-rose-500' : subtleText}`} />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={
        isFullscreenOverlay
          ? 'fixed inset-0 z-50 bg-[#05070B] flex flex-col items-center justify-center p-4 sm:p-8'
          : 'w-full'
      }
    >
      {isFullscreenOverlay && (
        <div className="w-full max-w-6xl flex items-center justify-between mb-3 text-sm text-slate-300">
          <div className="flex items-center gap-2 font-mono-num">
            <Video className="w-4 h-4 text-rose-500" />
            <span>SP125 4.2" TFT Live Cast Mirror</span>
          </div>
          <button
            type="button"
            onClick={onToggleFullscreenOverlay}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium transition-colors"
          >
            <Minimize2 className="w-4 h-4" />
            <span>{t.exitFullscreen}</span>
          </button>
        </div>
      )}

      {/* Anodized motorcycle TFT bezel housing */}
      <div
        className={`relative w-full ${isFullscreenOverlay ? 'max-w-6xl aspect-[16/9]' : 'aspect-[16/9] min-h-[290px] sm:min-h-[370px]'} rounded-3xl p-2.5 sm:p-3.5 bg-[#12161F] border border-[#2A3342] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]`}
      >
        {/* Top bezel markings */}
        <div className="flex items-center justify-between px-3 pb-1.5 text-[10px] font-mono-num text-slate-500">
          <span>HONDA SP125 · TFT 4.2"</span>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Sun className="w-3 h-3" />
              {brightness}%
            </span>
            <button
              type="button"
              onClick={onToggleFullscreenOverlay}
              className="hover:text-white transition-colors flex items-center gap-1"
              aria-label={t.fullscreenCast}
            >
              {isFullscreenOverlay ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
              <span className="hidden sm:inline">{isFullscreenOverlay ? t.exitFullscreen : t.fullscreenCast}</span>
            </button>
          </div>
        </div>

        {/* Active backlit TFT LCD panel */}
        <div
          className={`relative h-[calc(100%-22px)] w-full rounded-2xl overflow-hidden border ${isDay ? 'border-slate-300' : 'border-[#1E293B]'} ${surfaceBg}`}
          style={{ filter: `brightness(${Math.max(45, brightness)}%)` }}
        >
          {renderTftContent()}

          {/* Subtle glass glare layer */}
          <div className="pointer-events-none absolute inset-0 tft-glass-overlay" />

          {/* Side-stand warning ribbon */}
          {telemetry.sideStandDown && layout !== 'video' && (
            <div className="pointer-events-none absolute top-11 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-amber-500 text-black px-3 py-1 rounded-md text-xs font-semibold">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{lang === 'ta' ? 'சைடு ஸ்டாண்ட் கீழே உள்ளது' : 'SIDE STAND DOWN'}</span>
            </div>
          )}

          {/* Incoming Call / SMS alert overlay */}
          {incomingAlert && incomingAlert.active && (
            <div className="absolute inset-x-4 bottom-4 z-20 rounded-xl bg-[#0F172A]/95 border border-sky-500/40 backdrop-blur-md p-3.5 flex items-center justify-between gap-4 shadow-xl text-white">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
                  {incomingAlert.type === 'call' ? <Phone className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{incomingAlert.sender}</div>
                  <div className="text-xs text-slate-300 truncate">{incomingAlert.detail}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onRejectAlert}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-medium flex items-center gap-1.5"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  <span>{t.rejectCall}</span>
                </button>
                <button
                  type="button"
                  onClick={onAcceptAlert}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{t.acceptCall}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
