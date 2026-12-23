import React, { useState } from 'react';
import {
  ChevronRight,
  MessageSquare,
  Navigation,
  Phone,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { Language, RoutePreset, TurnManeuver } from '../types';
import { Translations } from '../i18n';
import { ManeuverIcon } from './TftDisplayCluster';

interface NavigationPanelProps {
  lang: Language;
  t: Translations;
  routes: RoutePreset[];
  activeRouteId: string;
  activeStepIndex: number;
  routeActive: boolean;
  onSelectRoute: (id: string) => void;
  onToggleRouteActive: () => void;
  onNextStep: () => void;
  onResetRoute: () => void;
  onAddCustomWaypoint: (road: string, dist: number, maneuver: TurnManeuver) => void;
  onTriggerCallAlert: () => void;
  onTriggerMsgAlert: () => void;
}

export function NavigationPanel({
  lang,
  t,
  routes,
  activeRouteId,
  activeStepIndex,
  routeActive,
  onSelectRoute,
  onToggleRouteActive,
  onNextStep,
  onResetRoute,
  onAddCustomWaypoint,
  onTriggerCallAlert,
  onTriggerMsgAlert,
}: NavigationPanelProps) {
  const [road, setRoad] = useState('');
  const [dist, setDist] = useState('500');
  const [maneuver, setManeuver] = useState<TurnManeuver>('right');

  const route = routes.find((r) => r.id === activeRouteId) || routes[0];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!road.trim()) return;
    onAddCustomWaypoint(road.trim(), Math.max(50, Number(dist) || 500), maneuver);
    setRoad('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {t.navTitle}
          </h2>
          <p className="text-sm text-slate-400 mt-1">{t.navDesc}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onTriggerCallAlert}
            className="px-3.5 py-2 rounded-lg bg-[#161E2B] hover:bg-[#1F2A3C] border border-[#263246] text-xs font-medium text-white flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t.testCallAlert}</span>
          </button>
          <button
            type="button"
            onClick={onTriggerMsgAlert}
            className="px-3.5 py-2 rounded-lg bg-[#161E2B] hover:bg-[#1F2A3C] border border-[#263246] text-xs font-medium text-white flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-3.5 h-3.5 text-sky-400" />
            <span>{t.testMsgAlert}</span>
          </button>
        </div>
      </div>

      {/* Route presets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {routes.map((r) => {
          const isSelected = r.id === activeRouteId;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectRoute(r.id)}
              className={`rounded-2xl p-4 text-left border transition-colors ${
                isSelected
                  ? 'bg-sky-500/10 border-sky-500/40 text-white'
                  : 'bg-[#0F141D] border-[#1E293B] text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-2 text-xs text-sky-400 font-mono-num">
                <Navigation className="w-3.5 h-3.5" />
                <span>{r.totalKm} km · {r.etaMinutes} min</span>
              </div>
              <div className="text-sm font-semibold mt-1.5">{lang === 'ta' ? r.nameTa : r.nameEn}</div>
              <div className="text-xs text-slate-400 mt-1">{r.steps.length} turn steps</div>
            </button>
          );
        })}
      </div>

      {/* Active route controls & timeline */}
      <div className="rounded-2xl bg-[#0F141D] border border-[#1E293B] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-white">{lang === 'ta' ? route.nameTa : route.nameEn}</div>
            <div className="text-xs font-mono-num text-slate-400 mt-0.5">
              Step {activeStepIndex + 1} / {route.steps.length} · {route.totalKm} km
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetRoute}
              className="px-3 py-2 rounded-lg bg-[#161E2B] hover:bg-[#1F2A3C] text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.resetRoute}</span>
            </button>
            <button
              type="button"
              onClick={onNextStep}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white flex items-center gap-1 transition-colors"
            >
              <span>{t.nextTurn}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleRouteActive}
              className={`px-4 py-2 rounded-lg text-xs font-semibold text-white transition-colors ${
                routeActive ? 'bg-rose-600 hover:bg-rose-500' : 'bg-sky-600 hover:bg-sky-500'
              }`}
            >
              {routeActive ? t.stopRoute : t.startRoute}
            </button>
          </div>
        </div>

        <div className="divide-y divide-[#1A2332]">
          {route.steps.map((step, idx) => {
            const isCurrent = idx === activeStepIndex;
            const isDone = idx < activeStepIndex;
            return (
              <div
                key={step.id}
                className={`px-5 py-3 flex items-center justify-between gap-4 ${
                  isCurrent ? 'bg-sky-500/10' : isDone ? 'opacity-50' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${isCurrent ? 'bg-sky-500 text-white' : 'bg-[#161E2B] text-slate-400'}`}>
                    <ManeuverIcon maneuver={step.maneuver} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white truncate">
                      {lang === 'ta' ? step.instructionTa : step.instructionEn}
                    </div>
                    <div className="text-xs text-slate-400 truncate">{step.roadName}</div>
                  </div>
                </div>
                <span className="font-mono-num text-xs text-slate-300 shrink-0">
                  {step.distanceMeters > 0 ? `${step.distanceMeters} m` : 'END'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add custom waypoint */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-[#0F141D] border border-[#1E293B] p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
      >
        <div className="sm:col-span-5">
          <label className="block text-xs text-slate-400 mb-1.5">
            {lang === 'ta' ? 'புதிய வழிப்பாதை பெயர்' : 'Custom Road / Waypoint'}
          </label>
          <input
            type="text"
            value={road}
            onChange={(e) => setRoad(e.target.value)}
            placeholder={lang === 'ta' ? 'எ.கா. உடுமலை சாலை' : 'e.g. Udumalai Main Road'}
            className="w-full rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-slate-400 mb-1.5">
            {lang === 'ta' ? 'தூரம் (m)' : 'Dist (m)'}
          </label>
          <input
            type="number"
            min={50}
            value={dist}
            onChange={(e) => setDist(e.target.value)}
            className="w-full rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm font-mono-num text-white focus:outline-none focus:border-sky-500"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-xs text-slate-400 mb-1.5">
            {lang === 'ta' ? 'திருப்பம்' : 'Maneuver'}
          </label>
          <select
            value={maneuver}
            onChange={(e) => setManeuver(e.target.value as TurnManeuver)}
            className="w-full rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
          >
            <option value="straight">Straight</option>
            <option value="left">Turn Left</option>
            <option value="right">Turn Right</option>
            <option value="slight-left">Slight Left</option>
            <option value="slight-right">Slight Right</option>
            <option value="roundabout">Roundabout</option>
            <option value="u-turn">U-Turn</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-sm font-medium text-white flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'ta' ? 'சேர்' : 'Add'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
