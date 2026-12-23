import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CornerUpLeft,
  Mic,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { BikeTelemetry } from '../types';
import { Translations } from '../i18n';

interface HandlebarRemoteProps {
  t: Translations;
  telemetry: BikeTelemetry;
  onUp: () => void;
  onDown: () => void;
  onLeft: () => void;
  onRight: () => void;
  onSelect: () => void;
  onBack: () => void;
  onVoice: () => void;
  onToggleLeftBlinker: () => void;
  onToggleRightBlinker: () => void;
  onToggleHazard: () => void;
  onToggleHighBeam: () => void;
  onToggleSideStand: () => void;
}

export function HandlebarRemote({
  t,
  telemetry,
  onUp,
  onDown,
  onLeft,
  onRight,
  onSelect,
  onBack,
  onVoice,
  onToggleLeftBlinker,
  onToggleRightBlinker,
  onToggleHazard,
  onToggleHighBeam,
  onToggleSideStand,
}: HandlebarRemoteProps) {
  return (
    <div className="rounded-2xl bg-[#0F141D] border border-[#1E293B] p-5 flex flex-col justify-between h-full">
      <div>
        <h3 className="text-sm font-semibold text-white">{t.handlebarRemote}</h3>
        <p className="text-xs text-slate-400 mt-1">{t.handlebarHint}</p>
      </div>

      {/* 5-Way Honda Left Switchgear D-Pad */}
      <div className="my-5 flex items-center justify-center">
        <div className="grid grid-cols-3 gap-2 w-48">
          <div />
          <button
            type="button"
            onClick={onUp}
            className="h-12 rounded-xl bg-[#18202E] hover:bg-[#243045] active:scale-95 border border-[#2A364B] text-slate-100 flex items-center justify-center transition-all"
            aria-label="Switch Up"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <div />

          <button
            type="button"
            onClick={onLeft}
            className="h-12 rounded-xl bg-[#18202E] hover:bg-[#243045] active:scale-95 border border-[#2A364B] text-slate-100 flex items-center justify-center transition-all"
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onSelect}
            className="h-12 rounded-xl bg-[#E11D48] hover:bg-[#F43F5E] active:scale-95 text-white font-mono-num text-xs font-bold flex items-center justify-center transition-all"
            aria-label="Select / Play / Pause"
          >
            OK
          </button>
          <button
            type="button"
            onClick={onRight}
            className="h-12 rounded-xl bg-[#18202E] hover:bg-[#243045] active:scale-95 border border-[#2A364B] text-slate-100 flex items-center justify-center transition-all"
            aria-label="Next"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onBack}
            className="h-12 rounded-xl bg-[#18202E] hover:bg-[#243045] active:scale-95 border border-[#2A364B] text-slate-300 flex items-center justify-center transition-all"
            aria-label="Back / Cycle Trip"
          >
            <CornerUpLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onDown}
            className="h-12 rounded-xl bg-[#18202E] hover:bg-[#243045] active:scale-95 border border-[#2A364B] text-slate-100 flex items-center justify-center transition-all"
            aria-label="Switch Down"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onVoice}
            className="h-12 rounded-xl bg-[#18202E] hover:bg-[#243045] active:scale-95 border border-[#2A364B] text-sky-400 flex items-center justify-center transition-all"
            aria-label="Voice Command"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Indicator & lighting controls */}
      <div className="grid grid-cols-5 gap-1.5 pt-3 border-t border-[#1E293B]">
        <button
          type="button"
          onClick={onToggleLeftBlinker}
          className={`h-10 rounded-lg text-xs font-mono-num font-bold transition-colors whitespace-nowrap ${
            telemetry.leftBlinker
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              : 'bg-[#161D29] text-slate-400 hover:text-white border border-[#242F42]'
          }`}
          title="Left Indicator"
        >
          ◀ L
        </button>
        <button
          type="button"
          onClick={onToggleHazard}
          className={`h-10 rounded-lg flex items-center justify-center transition-colors ${
            telemetry.hazard
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
              : 'bg-[#161D29] text-slate-400 hover:text-white border border-[#242F42]'
          }`}
          title="Hazard"
          aria-label="Hazard Lights"
        >
          <AlertTriangle className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onToggleHighBeam}
          className={`h-10 rounded-lg flex items-center justify-center transition-colors ${
            telemetry.highBeam
              ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40'
              : 'bg-[#161D29] text-slate-400 hover:text-white border border-[#242F42]'
          }`}
          title="High Beam"
          aria-label="High Beam"
        >
          <Lightbulb className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onToggleSideStand}
          className={`h-10 rounded-lg text-[10px] font-mono-num font-semibold transition-colors whitespace-nowrap ${
            telemetry.sideStandDown
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
              : 'bg-[#161D29] text-slate-400 hover:text-white border border-[#242F42]'
          }`}
          title="Side Stand"
        >
          STD
        </button>
        <button
          type="button"
          onClick={onToggleRightBlinker}
          className={`h-10 rounded-lg text-xs font-mono-num font-bold transition-colors whitespace-nowrap ${
            telemetry.rightBlinker
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              : 'bg-[#161D29] text-slate-400 hover:text-white border border-[#242F42]'
          }`}
          title="Right Indicator"
        >
          R ▶
        </button>
      </div>
    </div>
  );
}
