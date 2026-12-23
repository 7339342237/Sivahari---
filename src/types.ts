export type Language = 'ta' | 'en';

export type NavSection = 'display' | 'video' | 'music' | 'navigation' | 'garage';

export type TftLayoutMode = 'cluster' | 'video' | 'split' | 'nav' | 'music';

export type TftTheme = 'night' | 'day';

export type TripMeterMode = 'ODO' | 'TRIP A' | 'TRIP B' | 'AVG';

export type TurnManeuver =
  | 'straight'
  | 'left'
  | 'right'
  | 'slight-left'
  | 'slight-right'
  | 'u-turn'
  | 'roundabout'
  | 'arrive';

export interface NavStep {
  id: string;
  maneuver: TurnManeuver;
  distanceMeters: number;
  roadName: string;
  instructionTa: string;
  instructionEn: string;
}

export interface RoutePreset {
  id: string;
  nameTa: string;
  nameEn: string;
  totalKm: number;
  etaMinutes: number;
  steps: NavStep[];
}

export type VideoSourceKind = 'file' | 'url' | 'demo';

export interface VideoItem {
  id: string;
  title: string;
  kind: VideoSourceKind;
  src?: string;
  demoScene?: 'highway' | 'test-card' | 'tach-promo';
  durationLabel?: string;
  resolution?: string;
  sizeBytes?: number;
  addedAt: number;
}

export type AudioSourceKind = 'file' | 'synth';

export type EqPreset = 'flat' | 'bass' | 'vocal' | 'highway';

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  kind: AudioSourceKind;
  src?: string;
  synthMood?: 'night-cruise' | 'morning-ghats' | 'city-beat';
  durationSec: number;
}

export interface BikeTelemetry {
  speedKmh: number;
  rpm: number;
  gear: number; // 0 = N, 1..5
  fuelBars: number; // 0..6
  rangeKm: number;
  avgMileage: number; // km/l
  odoKm: number;
  tripAKm: number;
  tripBKm: number;
  batteryVolts: number;
  engineTempC: number;
  leftBlinker: boolean;
  rightBlinker: boolean;
  hazard: boolean;
  highBeam: boolean;
  sideStandDown: boolean;
  absActive: boolean;
  ecoActive: boolean;
}

export interface IncomingAlert {
  id: string;
  type: 'call' | 'sms' | 'whatsapp';
  sender: string;
  detail: string;
  active: boolean;
}

export interface BlePacketLog {
  id: string;
  time: string;
  direction: 'TX' | 'RX';
  opcode: string;
  payload: string;
  bytes: number;
}

export interface BikeProfile {
  nickname: string;
  registration: string;
  modelYear: string;
  color: string;
  variant: string;
  nextServiceKm: number;
  lastOilChangeKm: number;
  frontPsi: number;
  rearPsi: number;
  insuranceExpiry: string;
  speedAlertKmh: number;
  bootGreeting: string;
}

export interface VideoAdjustments {
  fit: 'contain' | 'cover' | 'fill';
  brightness: number; // 50..150
  contrast: number; // 50..150
  saturate: number; // 50..150
  playbackRate: number; // 0.5..2
  loop: boolean;
  showHudOverlay: boolean;
}

export interface MaintenanceEntry {
  id: string;
  date: string;
  odoKm: number;
  title: string;
  costInr: number;
  notes: string;
}
