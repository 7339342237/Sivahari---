import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bluetooth,
  Download,
  Gauge,
  Moon,
  Music,
  Navigation,
  Play,
  Square,
  Sun,
  Video,
  Wrench,
} from 'lucide-react';
import {
  BikeProfile,
  BikeTelemetry,
  BlePacketLog,
  EqPreset,
  IncomingAlert,
  Language,
  MaintenanceEntry,
  MusicTrack,
  NavSection,
  RoutePreset,
  TftLayoutMode,
  TftTheme,
  TripMeterMode,
  TurnManeuver,
  VideoAdjustments,
  VideoItem,
} from './types';
import { TRANSLATIONS } from './i18n';
import {
  BUILTIN_TRACKS,
  DEFAULT_BIKE_PROFILE,
  DEFAULT_MAINTENANCE_LOG,
  DEMO_VIDEOS,
  ROUTE_PRESETS,
} from './data/presets';
import {
  formatPacketTime,
  requestAndConnectBleDevice,
  writeBleUtf8,
} from './utils/bluetooth';
import { audioEngine } from './utils/audioEngine';
import { TftDisplayCluster } from './components/TftDisplayCluster';
import { HandlebarRemote } from './components/HandlebarRemote';
import { BluetoothModal } from './components/BluetoothModal';
import { VideoCastPanel } from './components/VideoCastPanel';
import { MusicPanel } from './components/MusicPanel';
import { NavigationPanel } from './components/NavigationPanel';
import { GaragePanel } from './components/GaragePanel';
import { MobileInstallModal, OfflineToast } from './components/MobileInstallModal';

const STORAGE_KEYS = {
  lang: 'sp125_lang',
  profile: 'sp125_profile',
  maintenance: 'sp125_maintenance',
  tftTheme: 'sp125_tft_theme',
  brightness: 'sp125_tft_brightness',
  urlVideos: 'sp125_url_videos',
};

const LAYOUT_ORDER: TftLayoutMode[] = ['cluster', 'video', 'split', 'nav', 'music'];
const TRIP_ORDER: TripMeterMode[] = ['ODO', 'TRIP A', 'TRIP B', 'AVG'];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function calcRpmAndGear(speed: number): { rpm: number; gear: number } {
  if (speed <= 1) return { rpm: 1350, gear: 0 };
  if (speed <= 16) return { gear: 1, rpm: Math.round(1600 + speed * 290) };
  if (speed <= 32) return { gear: 2, rpm: Math.round(2200 + (speed - 16) * 240) };
  if (speed <= 52) return { gear: 3, rpm: Math.round(2600 + (speed - 32) * 190) };
  if (speed <= 72) return { gear: 4, rpm: Math.round(3100 + (speed - 52) * 165) };
  return { gear: 5, rpm: Math.min(9800, Math.round(3600 + (speed - 72) * 145)) };
}

export default function App() {
  const lang: Language = 'en';
  const t = TRANSLATIONS.en;

  const [section, setSection] = useState<NavSection>('display');
  const [layout, setLayout] = useState<TftLayoutMode>('cluster');
  const [tftTheme, setTftTheme] = useState<TftTheme>(() =>
    loadJson<TftTheme>(STORAGE_KEYS.tftTheme, 'night')
  );
  const [brightness, setBrightness] = useState<number>(() =>
    loadJson<number>(STORAGE_KEYS.brightness, 95)
  );
  const [tripMode, setTripMode] = useState<TripMeterMode>('ODO');
  const [isFullscreenOverlay, setIsFullscreenOverlay] = useState(false);

  // Bike profile & maintenance log (persisted in localStorage)
  const [bikeProfile, setBikeProfile] = useState<BikeProfile>(() =>
    loadJson<BikeProfile>(STORAGE_KEYS.profile, DEFAULT_BIKE_PROFILE)
  );
  const [maintenanceLog, setMaintenanceLog] = useState<MaintenanceEntry[]>(() =>
    loadJson<MaintenanceEntry[]>(STORAGE_KEYS.maintenance, DEFAULT_MAINTENANCE_LOG)
  );

  // Telemetry state
  const [telemetry, setTelemetry] = useState<BikeTelemetry>({
    speedKmh: 0,
    rpm: 1350,
    gear: 0,
    fuelBars: 5,
    rangeKm: 412,
    avgMileage: 62.4,
    odoKm: 3428,
    tripAKm: 48.6,
    tripBKm: 124.2,
    batteryVolts: 12.6,
    engineTempC: 76,
    leftBlinker: false,
    rightBlinker: false,
    hazard: false,
    highBeam: false,
    sideStandDown: false,
    absActive: false,
    ecoActive: true,
  });
  const [rideDemoActive, setRideDemoActive] = useState(false);

  // Bluetooth state
  const [btModalOpen, setBtModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [btStatus, setBtStatus] = useState<'disconnected' | 'virtual' | 'connected'>('virtual');
  const [btDeviceName, setBtDeviceName] = useState('SP125-TFT-SIM');
  const [btServices, setBtServices] = useState<string[]>([]);
  const [btError, setBtError] = useState('');
  const [bleLogs, setBleLogs] = useState<BlePacketLog[]>([
    {
      id: 'init-1',
      time: formatPacketTime(),
      direction: 'RX',
      opcode: 'READY',
      payload: 'SP125-TFT-SIM virtual BLE link initialized',
      bytes: 42,
    },
  ]);
  const bleCharRef = useRef<any | null>(null);
  const bleDeviceRef = useRef<any | null>(null);

  // Video state
  const [videos, setVideos] = useState<VideoItem[]>(() => {
    const savedUrls = loadJson<VideoItem[]>(STORAGE_KEYS.urlVideos, []);
    return [...DEMO_VIDEOS, ...savedUrls];
  });
  const [activeVideoId, setActiveVideoId] = useState<string>(DEMO_VIDEOS[0].id);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoVolume, setVideoVolume] = useState(0.8);
  const [videoCurrentTime, setVideoCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [videoAdjustments, setVideoAdjustments] = useState<VideoAdjustments>({
    fit: 'cover',
    brightness: 100,
    contrast: 105,
    saturate: 105,
    playbackRate: 1,
    loop: true,
    showHudOverlay: true,
  });
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Music state
  const [tracks, setTracks] = useState<MusicTrack[]>(BUILTIN_TRACKS);
  const [activeTrackId, setActiveTrackId] = useState<string>(BUILTIN_TRACKS[0].id);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicCurrentTime, setMusicCurrentTime] = useState(0);
  const [musicVolume, setMusicVolume] = useState(0.7);
  const [eqPreset, setEqPreset] = useState<EqPreset>('highway');
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  // Navigation state
  const [routes, setRoutes] = useState<RoutePreset[]>(ROUTE_PRESETS);
  const [activeRouteId, setActiveRouteId] = useState<string>(ROUTE_PRESETS[0].id);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [routeActive, setRouteActive] = useState<boolean>(true);
  const [incomingAlert, setIncomingAlert] = useState<IncomingAlert | null>(null);

  const activeVideo = useMemo(
    () => videos.find((v) => v.id === activeVideoId) || videos[0],
    [videos, activeVideoId]
  );

  const activeTrack = useMemo(
    () => tracks.find((tr) => tr.id === activeTrackId) || tracks[0],
    [tracks, activeTrackId]
  );

  const activeRoute = useMemo(
    () => routes.find((r) => r.id === activeRouteId) || routes[0],
    [routes, activeRouteId]
  );

  const activeNavStep = activeRoute?.steps[activeStepIndex] || null;

  // Persist user preferences
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(bikeProfile));
    } catch {}
  }, [bikeProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.maintenance, JSON.stringify(maintenanceLog));
    } catch {}
  }, [maintenanceLog]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tftTheme, JSON.stringify(tftTheme));
      localStorage.setItem(STORAGE_KEYS.brightness, JSON.stringify(brightness));
    } catch {}
  }, [tftTheme, brightness]);

  const sendBlePacket = useCallback(
    async (opcode: string, payload: string) => {
      const cmd = `${opcode}:${payload}`;
      const bytes = await writeBleUtf8(btStatus === 'connected' ? bleCharRef.current : null, cmd);
      if (btStatus !== 'disconnected') {
        setBleLogs((prev) => [
          {
            id: `${Date.now()}-${Math.random()}`,
            time: formatPacketTime(),
            direction: 'TX',
            opcode,
            payload,
            bytes,
          },
          ...prev.slice(0, 39),
        ]);
      }
    },
    [btStatus]
  );

  // Sync HTMLVideoElement playback, volume, rate, and time updates
  useEffect(() => {
    const el = videoRef.current;
    if (!el || activeVideo.kind === 'demo') return;

    el.volume = videoVolume;
    el.muted = videoMuted;
    el.playbackRate = videoAdjustments.playbackRate;

    if (videoPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }

    const onTime = () => setVideoCurrentTime(el.currentTime);
    const onMeta = () => setVideoDuration(el.duration || 0);
    const onEnded = () => {
      if (!videoAdjustments.loop) setVideoPlaying(false);
    };

    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onMeta);
    el.addEventListener('ended', onEnded);
    return () => {
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('ended', onEnded);
    };
  }, [activeVideo, videoPlaying, videoMuted, videoVolume, videoAdjustments.playbackRate, videoAdjustments.loop]);

  // Sync Music Playback (HTMLAudioElement for local files, Web Audio synth for demo tracks)
  useEffect(() => {
    audioEngine.setVolume(musicVolume);
    audioEngine.setEq(eqPreset);
  }, [musicVolume, eqPreset]);

  useEffect(() => {
    const el = audioElRef.current;
    if (activeTrack.kind === 'synth') {
      if (el) el.pause();
      if (musicPlaying) {
        audioEngine.startSynth(activeTrack.synthMood || 'night-cruise', musicVolume, eqPreset);
      } else {
        audioEngine.stopSynth();
      }
      return () => audioEngine.stopSynth();
    } else {
      audioEngine.stopSynth();
      if (!el) return;
      el.src = activeTrack.src || '';
      el.volume = musicVolume;
      if (musicPlaying) {
        el.play().catch(() => {});
      } else {
        el.pause();
      }
    }
  }, [activeTrack, musicPlaying]);

  // Track music timer progression
  useEffect(() => {
    if (!musicPlaying) return;
    const id = window.setInterval(() => {
      if (activeTrack.kind === 'file' && audioElRef.current) {
        setMusicCurrentTime(audioElRef.current.currentTime);
      } else {
        setMusicCurrentTime((prev) => {
          const next = prev + 1;
          return next >= activeTrack.durationSec ? 0 : next;
        });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [musicPlaying, activeTrack]);

  // Auto Ride Simulation loop
  useEffect(() => {
    if (!rideDemoActive) return;
    let tick = 0;
    const id = window.setInterval(() => {
      tick += 1;
      setTelemetry((prev) => {
        const wave = Math.sin(tick * 0.14) * 0.5 + 0.5;
        const speed = Math.round(28 + wave * 54);
        const { rpm, gear } = calcRpmAndGear(speed);
        const eco = speed >= 30 && speed <= 58;
        return {
          ...prev,
          speedKmh: speed,
          rpm,
          gear,
          ecoActive: eco,
          sideStandDown: false,
          odoKm: +(prev.odoKm + speed / 3600 * 0.4).toFixed(2),
          tripAKm: +(prev.tripAKm + speed / 3600 * 0.4).toFixed(2),
          engineTempC: Math.min(94, 76 + Math.round(wave * 14)),
          batteryVolts: 13.8,
        };
      });
      if (tick % 16 === 0 && routeActive) {
        setActiveStepIndex((idx) => (idx + 1) % activeRoute.steps.length);
      }
    }, 300);
    return () => clearInterval(id);
  }, [rideDemoActive, routeActive, activeRoute.steps.length]);

  const handleSpeedManual = (speed: number) => {
    setRideDemoActive(false);
    const { rpm, gear } = calcRpmAndGear(speed);
    const eco = speed >= 28 && speed <= 58;
    setTelemetry((prev) => ({
      ...prev,
      speedKmh: speed,
      rpm,
      gear,
      ecoActive: eco,
      batteryVolts: speed > 0 ? 13.8 : 12.6,
    }));
  };

  // Real Bluetooth scan & pair handler
  const handleScanRealBt = async () => {
    setBtError('');
    const result = await requestAndConnectBleDevice();
    if (!result.supported || result.error) {
      setBtError(result.error || t.btNotSupported);
      return;
    }
    bleCharRef.current = result.writableChar;
    bleDeviceRef.current = result.device;
    setBtDeviceName(result.deviceName);
    setBtServices(result.servicesFound);
    setBtStatus('connected');

    if (result.device?.addEventListener) {
      result.device.addEventListener('gattserverdisconnected', () => {
        setBtStatus('disconnected');
        setBtDeviceName('');
        bleCharRef.current = null;
      });
    }

    sendBlePacket('PAIR', `${result.deviceName} connected (${result.servicesFound.length} svc)`);
  };

  const handleConnectVirtual = () => {
    setBtError('');
    bleCharRef.current = null;
    setBtDeviceName('SP125-TFT-SIM');
    setBtServices(['6e400001-b5a3-f393-e0a9-e50e24dcca9e', '0000180f-0000-1000-8000-00805f9b34f7']);
    setBtStatus('virtual');
    sendBlePacket('LINK', 'Virtual SP125-TFT GATT channel active');
  };

  const handleDisconnectBt = () => {
    if (bleDeviceRef.current?.gatt?.connected) {
      bleDeviceRef.current.gatt.disconnect();
    }
    bleCharRef.current = null;
    bleDeviceRef.current = null;
    setBtStatus('disconnected');
    setBtDeviceName('');
    setBtServices([]);
  };

  const handleSetLayout = (next: TftLayoutMode) => {
    setLayout(next);
    sendBlePacket('MODE', next.toUpperCase());
  };

  const handleCycleTrip = () => {
    setTripMode((curr) => TRIP_ORDER[(TRIP_ORDER.indexOf(curr) + 1) % TRIP_ORDER.length]);
    sendBlePacket('TRIP', 'CYCLE');
  };

  const handleAddVideoFiles = (files: FileList) => {
    const newItems: VideoItem[] = Array.from(files).map((file) => ({
      id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      kind: 'file',
      src: URL.createObjectURL(file),
      sizeBytes: file.size,
      addedAt: Date.now(),
    }));
    setVideos((prev) => [...newItems, ...prev]);
    if (newItems[0]) {
      setActiveVideoId(newItems[0].id);
      setVideoPlaying(true);
      setLayout('video');
      setSection('display');
      sendBlePacket('VIDEO_LOAD', newItems[0].title);
    }
  };

  const handleAddVideoUrl = (title: string, url: string) => {
    const item: VideoItem = {
      id: `url-${Date.now()}`,
      title,
      kind: 'url',
      src: url,
      addedAt: Date.now(),
    };
    setVideos((prev) => {
      const updated = [item, ...prev];
      try {
        localStorage.setItem(
          STORAGE_KEYS.urlVideos,
          JSON.stringify(updated.filter((v) => v.kind === 'url'))
        );
      } catch {}
      return updated;
    });
    setActiveVideoId(item.id);
    setVideoPlaying(true);
    setLayout('video');
    sendBlePacket('VIDEO_URL', title);
  };

  const handleRemoveVideo = (id: string) => {
    setVideos((prev) => {
      const next = prev.filter((v) => v.id !== id);
      try {
        localStorage.setItem(
          STORAGE_KEYS.urlVideos,
          JSON.stringify(next.filter((v) => v.kind === 'url'))
        );
      } catch {}
      return next;
    });
    if (activeVideoId === id) {
      setActiveVideoId(DEMO_VIDEOS[0].id);
    }
  };

  const handleOpenPip = async () => {
    const el = videoRef.current;
    if (el && document.pictureInPictureEnabled) {
      try {
        if (document.pictureInPictureElement) {
          await document.exitPictureInPicture();
        } else {
          await el.requestPictureInPicture();
        }
        return;
      } catch {
        // Fallback to fullscreen cast overlay below
      }
    }
    setLayout('video');
    setIsFullscreenOverlay(true);
  };

  const handleAddAudioFiles = (files: FileList) => {
    const newTracks: MusicTrack[] = Array.from(files).map((file) => ({
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      artist: 'Local Audio',
      album: 'Phone Library',
      kind: 'file',
      src: URL.createObjectURL(file),
      durationSec: 200,
    }));
    setTracks((prev) => [...newTracks, ...prev]);
    if (newTracks[0]) {
      setActiveTrackId(newTracks[0].id);
      setMusicCurrentTime(0);
      setMusicPlaying(true);
      sendBlePacket('MEDIA_LOAD', newTracks[0].title);
    }
  };

  const handlePrevTrack = () => {
    const idx = tracks.findIndex((tr) => tr.id === activeTrackId);
    const prevIdx = (idx - 1 + tracks.length) % tracks.length;
    setActiveTrackId(tracks[prevIdx].id);
    setMusicCurrentTime(0);
    sendBlePacket('MEDIA', 'PREV');
  };

  const handleNextTrack = () => {
    const idx = tracks.findIndex((tr) => tr.id === activeTrackId);
    const nextIdx = (idx + 1) % tracks.length;
    setActiveTrackId(tracks[nextIdx].id);
    setMusicCurrentTime(0);
    sendBlePacket('MEDIA', 'NEXT');
  };

  // Handlebar 5-way switch bindings
  const handleBarUp = () => {
    const next = LAYOUT_ORDER[(LAYOUT_ORDER.indexOf(layout) - 1 + LAYOUT_ORDER.length) % LAYOUT_ORDER.length];
    handleSetLayout(next);
  };
  const handleBarDown = () => {
    const next = LAYOUT_ORDER[(LAYOUT_ORDER.indexOf(layout) + 1) % LAYOUT_ORDER.length];
    handleSetLayout(next);
  };
  const handleBarLeft = () => {
    if (layout === 'video' || layout === 'split') {
      if (videoRef.current) videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
    } else if (layout === 'nav') {
      setActiveStepIndex((i) => Math.max(0, i - 1));
    } else {
      handlePrevTrack();
    }
  };
  const handleBarRight = () => {
    if (layout === 'video' || layout === 'split') {
      if (videoRef.current) videoRef.current.currentTime += 10;
    } else if (layout === 'nav') {
      setActiveStepIndex((i) => (i + 1) % activeRoute.steps.length);
    } else {
      handleNextTrack();
    }
  };
  const handleBarSelect = () => {
    if (incomingAlert?.active) {
      setIncomingAlert(null);
      sendBlePacket('CALL', 'ACCEPT');
      return;
    }
    if (layout === 'video' || layout === 'split') {
      setVideoPlaying((p) => !p);
      sendBlePacket('VIDEO', videoPlaying ? 'PAUSE' : 'PLAY');
    } else {
      setMusicPlaying((p) => !p);
      sendBlePacket('MEDIA', musicPlaying ? 'PAUSE' : 'PLAY');
    }
  };

  const navItems: { id: NavSection; label: string; icon: React.ReactNode }[] = [
    { id: 'display', label: t.navDisplay, icon: <Gauge className="w-4 h-4" /> },
    { id: 'video', label: t.navVideo, icon: <Video className="w-4 h-4" /> },
    { id: 'music', label: t.navMusic, icon: <Music className="w-4 h-4" /> },
    { id: 'navigation', label: t.navNavigation, icon: <Navigation className="w-4 h-4" /> },
    { id: 'garage', label: t.navGarage, icon: <Wrench className="w-4 h-4" /> },
  ];

  const layoutTabs: { id: TftLayoutMode; label: string }[] = [
    { id: 'cluster', label: t.layoutCluster },
    { id: 'video', label: t.layoutVideo },
    { id: 'split', label: t.layoutSplit },
    { id: 'nav', label: t.layoutNav },
    { id: 'music', label: t.layoutMusic },
  ];

  return (
    <div className="min-h-screen bg-[#090C11] text-[#F1F5F9] flex flex-col">
      {/* Hidden audio element for local MP3/WAV tracks */}
      <audio
        ref={audioElRef}
        onEnded={handleNextTrack}
        onLoadedMetadata={(e) => {
          const dur = (e.currentTarget as HTMLAudioElement).duration;
          if (Number.isFinite(dur) && dur > 0) {
            setTracks((prev) =>
              prev.map((tr) => (tr.id === activeTrackId ? { ...tr, durationSec: Math.round(dur) } : tr))
            );
          }
        }}
      />

      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#090C11]/95 backdrop-blur-md border-b border-[#1A2332]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text brand wordmark */}
          <button
            type="button"
            onClick={() => setSection('display')}
            className="font-display text-2xl font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {t.brand}
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  section === item.id
                    ? 'border-[#E11D48] text-white'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action button */}
          <button
            type="button"
            onClick={() => setBtModalOpen(true)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
              btStatus === 'connected'
                ? 'bg-sky-600 hover:bg-sky-500 text-white'
                : btStatus === 'virtual'
                  ? 'bg-[#182130] hover:bg-[#223045] text-sky-400 border border-sky-500/30'
                  : 'bg-[#E11D48] hover:bg-[#F43F5E] text-white'
            }`}
          >
            <Bluetooth className="w-4 h-4" />
            <span>
              {btStatus === 'connected'
                ? t.btConnected
                : btStatus === 'virtual'
                  ? t.btVirtual
                  : t.connectBt}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12 space-y-6">
        {/* Workspace Toolbar: TFT Layout switchers, brightness, Day/Night, Tamil/English */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1A2332]">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0F141D] border border-[#1E293B] overflow-x-auto max-w-full">
            {layoutTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  handleSetLayout(tab.id);
                  if (section !== 'display' && section !== 'video') {
                    setSection('display');
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  layout === tab.id
                    ? 'bg-[#E11D48] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Brightness quick control */}
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Sun className="w-3.5 h-3.5" />
              <input
                type="range"
                min={45}
                max={100}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-20"
                aria-label={t.tftBrightness}
              />
              <span className="font-mono-num w-8">{brightness}%</span>
            </div>

            {/* Day / Night TFT theme */}
            <button
              type="button"
              onClick={() => setTftTheme((th) => (th === 'night' ? 'day' : 'night'))}
              className="px-3 py-1.5 rounded-lg bg-[#0F141D] border border-[#1E293B] text-xs font-medium text-slate-200 hover:text-white flex items-center gap-1.5 whitespace-nowrap"
            >
              {tftTheme === 'night' ? <Moon className="w-3.5 h-3.5 text-sky-400" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
              <span>{tftTheme === 'night' ? t.tftThemeNight : t.tftThemeDay}</span>
            </button>

            {/* Install on mobile / Share access */}
            <button
              type="button"
              onClick={() => setInstallModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-[#0F141D] border border-[#1E293B] text-xs font-medium text-sky-400 hover:text-sky-300 hover:border-sky-500/40 flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install App</span>
            </button>
          </div>
        </div>

        {/* Always-live TFT Cluster Hero on Display & Video tabs (or fullscreen overlay anytime) */}
        {(section === 'display' || section === 'video' || isFullscreenOverlay) && (
          <div className={section === 'display' ? 'grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch' : 'block'}>
            <div className={section === 'display' ? 'xl:col-span-9 space-y-4' : 'max-w-5xl mx-auto'}>
              <TftDisplayCluster
                lang={lang}
                t={t}
                layout={layout}
                theme={tftTheme}
                brightness={brightness}
                telemetry={telemetry}
                tripMode={tripMode}
                btStatus={btStatus}
                btDeviceName={btDeviceName}
                activeVideo={activeVideo}
                videoRef={videoRef}
                videoPlaying={videoPlaying}
                videoMuted={videoMuted}
                videoAdjustments={videoAdjustments}
                onToggleVideoPlay={() => {
                  setVideoPlaying((p) => !p);
                  sendBlePacket('VIDEO', videoPlaying ? 'PAUSE' : 'PLAY');
                }}
                onToggleVideoMute={() => setVideoMuted((m) => !m)}
                activeTrack={activeTrack}
                musicPlaying={musicPlaying}
                musicCurrentTime={musicCurrentTime}
                onToggleMusicPlay={() => setMusicPlaying((p) => !p)}
                activeNavStep={activeNavStep}
                routeName={activeRoute.nameEn}
                routeActive={routeActive}
                incomingAlert={incomingAlert}
                onAcceptAlert={() => {
                  setIncomingAlert(null);
                  sendBlePacket('CALL', 'ACCEPT');
                }}
                onRejectAlert={() => {
                  setIncomingAlert(null);
                  sendBlePacket('CALL', 'REJECT');
                }}
                bikeProfile={bikeProfile}
                isFullscreenOverlay={isFullscreenOverlay}
                onToggleFullscreenOverlay={() => setIsFullscreenOverlay((v) => !v)}
                onCycleTrip={handleCycleTrip}
              />

              {/* Compact Ride Throttle & Demo strip below the TFT */}
              {section === 'display' && (
                <div className="rounded-2xl bg-[#0F141D] border border-[#1E293B] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex-1 min-w-[210px]">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span>Throttle Speed Simulation</span>
                      <span className="font-mono-num text-white font-semibold">
                        {Math.round(telemetry.speedKmh)} km/h · {telemetry.rpm} RPM
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={105}
                      value={telemetry.speedKmh}
                      onChange={(e) => handleSpeedManual(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setRideDemoActive((a) => !a)}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap ${
                        rideDemoActive
                          ? 'bg-rose-600 hover:bg-rose-500 text-white'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      {rideDemoActive ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{rideDemoActive ? t.stopDemo : t.rideDemo}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLayout('video');
                        setIsFullscreenOverlay(true);
                      }}
                      className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition-colors whitespace-nowrap"
                    >
                      {t.fullscreenCast}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {section === 'display' && (
              <div className="xl:col-span-3">
                <HandlebarRemote
                  t={t}
                  telemetry={telemetry}
                  onUp={handleBarUp}
                  onDown={handleBarDown}
                  onLeft={handleBarLeft}
                  onRight={handleBarRight}
                  onSelect={handleBarSelect}
                  onBack={handleCycleTrip}
                  onVoice={() =>
                    setIncomingAlert({
                      id: `voice-${Date.now()}`,
                      type: 'sms',
                      sender: 'Voice Assistant',
                      detail: 'Next turn right in 300 meters',
                      active: true,
                    })
                  }
                  onToggleLeftBlinker={() =>
                    setTelemetry((p) => ({ ...p, leftBlinker: !p.leftBlinker, rightBlinker: false }))
                  }
                  onToggleRightBlinker={() =>
                    setTelemetry((p) => ({ ...p, rightBlinker: !p.rightBlinker, leftBlinker: false }))
                  }
                  onToggleHazard={() => setTelemetry((p) => ({ ...p, hazard: !p.hazard }))}
                  onToggleHighBeam={() => setTelemetry((p) => ({ ...p, highBeam: !p.highBeam }))}
                  onToggleSideStand={() => setTelemetry((p) => ({ ...p, sideStandDown: !p.sideStandDown }))}
                />
              </div>
            )}
          </div>
        )}

        {/* Section Content */}
        {section === 'display' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => {
                setSection('video');
                setLayout('video');
              }}
              className="rounded-2xl bg-[#0F141D] hover:bg-[#141B27] border border-[#1E293B] p-5 text-left transition-colors"
            >
              <Video className="w-5 h-5 text-rose-500 mb-3" />
              <div className="text-sm font-semibold text-white">{t.navVideo}</div>
              <div className="text-xs text-slate-400 mt-1 truncate">{activeVideo.title}</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection('music');
                setLayout('music');
              }}
              className="rounded-2xl bg-[#0F141D] hover:bg-[#141B27] border border-[#1E293B] p-5 text-left transition-colors"
            >
              <Music className="w-5 h-5 text-sky-400 mb-3" />
              <div className="text-sm font-semibold text-white">{t.navMusic}</div>
              <div className="text-xs text-slate-400 mt-1 truncate">
                {musicPlaying ? 'Playing' : 'Paused'} · {activeTrack.title}
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection('navigation');
                setLayout('nav');
              }}
              className="rounded-2xl bg-[#0F141D] hover:bg-[#141B27] border border-[#1E293B] p-5 text-left transition-colors"
            >
              <Navigation className="w-5 h-5 text-emerald-400 mb-3" />
              <div className="text-sm font-semibold text-white">{t.navNavigation}</div>
              <div className="text-xs text-slate-400 mt-1 truncate">
                {activeRoute.nameEn}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSection('garage')}
              className="rounded-2xl bg-[#0F141D] hover:bg-[#141B27] border border-[#1E293B] p-5 text-left transition-colors"
            >
              <Wrench className="w-5 h-5 text-amber-400 mb-3" />
              <div className="text-sm font-semibold text-white">{t.navGarage}</div>
              <div className="text-xs font-mono-num text-slate-400 mt-1">
                {Math.round(telemetry.odoKm)} km · {bikeProfile.registration}
              </div>
            </button>
          </div>
        )}

        {section === 'video' && (
          <VideoCastPanel
            lang={lang}
            t={t}
            videos={videos}
            activeVideoId={activeVideoId}
            playing={videoPlaying}
            muted={videoMuted}
            currentTime={videoCurrentTime}
            duration={videoDuration}
            volume={videoVolume}
            adjustments={videoAdjustments}
            btStatus={btStatus}
            onSelectVideo={(id) => {
              setActiveVideoId(id);
              setVideoPlaying(true);
              setLayout('video');
              const found = videos.find((v) => v.id === id);
              if (found) sendBlePacket('VIDEO_SEL', found.title);
            }}
            onAddFiles={handleAddVideoFiles}
            onAddUrl={handleAddVideoUrl}
            onRemoveVideo={handleRemoveVideo}
            onTogglePlay={() => setVideoPlaying((p) => !p)}
            onToggleMute={() => setVideoMuted((m) => !m)}
            onSeek={(time) => {
              if (videoRef.current) videoRef.current.currentTime = time;
              setVideoCurrentTime(time);
            }}
            onSkip={(delta) => {
              if (videoRef.current) {
                videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime + delta);
              }
            }}
            onVolumeChange={(v) => {
              setVideoVolume(v);
              setVideoMuted(v === 0);
            }}
            onAdjustmentsChange={(next) => setVideoAdjustments((prev) => ({ ...prev, ...next }))}
            onOpenPip={handleOpenPip}
            onOpenFullscreenCast={() => {
              setLayout('video');
              setIsFullscreenOverlay(true);
            }}
          />
        )}

        {section === 'music' && (
          <MusicPanel
            lang={lang}
            t={t}
            tracks={tracks}
            activeTrackId={activeTrackId}
            playing={musicPlaying}
            currentTime={musicCurrentTime}
            volume={musicVolume}
            eqPreset={eqPreset}
            onSelectTrack={(id) => {
              setActiveTrackId(id);
              setMusicCurrentTime(0);
              setMusicPlaying(true);
              const found = tracks.find((tr) => tr.id === id);
              if (found) sendBlePacket('MEDIA_PLAY', found.title);
            }}
            onTogglePlay={() => setMusicPlaying((p) => !p)}
            onPrev={handlePrevTrack}
            onNext={handleNextTrack}
            onSeek={(sec) => {
              setMusicCurrentTime(sec);
              if (activeTrack.kind === 'file' && audioElRef.current) {
                audioElRef.current.currentTime = sec;
              }
            }}
            onVolumeChange={setMusicVolume}
            onEqChange={(preset) => {
              setEqPreset(preset);
              sendBlePacket('AUDIO_EQ', preset.toUpperCase());
            }}
            onAddAudioFiles={handleAddAudioFiles}
          />
        )}

        {section === 'navigation' && (
          <NavigationPanel
            lang={lang}
            t={t}
            routes={routes}
            activeRouteId={activeRouteId}
            activeStepIndex={activeStepIndex}
            routeActive={routeActive}
            onSelectRoute={(id) => {
              setActiveRouteId(id);
              setActiveStepIndex(0);
              setRouteActive(true);
              sendBlePacket('NAV_ROUTE', id);
            }}
            onToggleRouteActive={() => {
              setRouteActive((a) => !a);
              sendBlePacket('NAV', routeActive ? 'STOP' : 'START');
            }}
            onNextStep={() => {
              setActiveStepIndex((i) => (i + 1) % activeRoute.steps.length);
              sendBlePacket('NAV', 'NEXT_STEP');
            }}
            onResetRoute={() => {
              setActiveStepIndex(0);
              sendBlePacket('NAV', 'RESET');
            }}
            onAddCustomWaypoint={(roadName, distanceMeters, maneuver: TurnManeuver) => {
              const newStep = {
                id: `custom-${Date.now()}`,
                maneuver,
                distanceMeters,
                roadName,
                instructionTa: `${roadName} வழியாக ${distanceMeters}m செல்லவும்`,
                instructionEn: `Follow ${roadName} for ${distanceMeters}m`,
              };
              setRoutes((prev) =>
                prev.map((r) =>
                  r.id === activeRouteId
                    ? { ...r, steps: [...r.steps.slice(0, -1), newStep, r.steps[r.steps.length - 1]] }
                    : r
                )
              );
              sendBlePacket('NAV_ADD', roadName);
            }}
            onTriggerCallAlert={() => {
              setIncomingAlert({
                id: `call-${Date.now()}`,
                type: 'call',
                sender: 'Karthik (Mobile)',
                detail: '+91 98422 · Incoming Call',
                active: true,
              });
              sendBlePacket('CALL_IN', 'Karthik');
            }}
            onTriggerMsgAlert={() => {
              setIncomingAlert({
                id: `msg-${Date.now()}`,
                type: 'whatsapp',
                sender: 'Siva · WhatsApp',
                detail: 'Reaching Pollachi junction in 10 mins.',
                active: true,
              });
              sendBlePacket('SMS_IN', 'Siva');
            }}
          />
        )}

        {section === 'garage' && (
          <GaragePanel
            lang={lang}
            t={t}
            profile={bikeProfile}
            odoKm={telemetry.odoKm}
            maintenanceLog={maintenanceLog}
            onSaveProfile={(next) => {
              setBikeProfile(next);
              sendBlePacket('CFG_SAVE', next.bootGreeting);
            }}
            onAddMaintenance={(entry) => {
              setMaintenanceLog((prev) => [{ id: `m-${Date.now()}`, ...entry }, ...prev]);
            }}
            onDeleteMaintenance={(id) => {
              setMaintenanceLog((prev) => prev.filter((m) => m.id !== id));
            }}
          />
        )}
      </main>

      {/* Mobile compact bottom navigation bar (under 15% viewport height) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0D121B]/95 backdrop-blur-md border-t border-[#1E293B] px-2 py-1.5 grid grid-cols-5 gap-1">
        {navItems.map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium transition-colors ${
                active ? 'text-rose-500 bg-rose-500/10' : 'text-slate-400'
              }`}
            >
              {item.icon}
              <span className="mt-0.5 truncate max-w-full px-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Real Web Bluetooth Modal */}
      <BluetoothModal
        open={btModalOpen}
        onClose={() => setBtModalOpen(false)}
        t={t}
        status={btStatus}
        deviceName={btDeviceName}
        servicesFound={btServices}
        errorMsg={btError}
        logs={bleLogs}
        onScanReal={handleScanRealBt}
        onConnectVirtual={handleConnectVirtual}
        onDisconnect={handleDisconnectBt}
        onSendCustom={(cmd) => sendBlePacket('RAW', cmd)}
        onClearLogs={() => setBleLogs([])}
      />

      {/* Mobile Install & Share Modal */}
      <MobileInstallModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
      />

      <OfflineToast />
    </div>
  );
}
