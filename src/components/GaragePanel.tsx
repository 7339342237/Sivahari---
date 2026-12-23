import React, { useState } from 'react';
import { CheckCircle2, Plus, Trash2, Wrench, XCircle } from 'lucide-react';
import { BikeProfile, Language, MaintenanceEntry } from '../types';
import { Translations } from '../i18n';

interface GaragePanelProps {
  lang: Language;
  t: Translations;
  profile: BikeProfile;
  odoKm: number;
  maintenanceLog: MaintenanceEntry[];
  onSaveProfile: (next: BikeProfile) => void;
  onAddMaintenance: (entry: Omit<MaintenanceEntry, 'id'>) => void;
  onDeleteMaintenance: (id: string) => void;
}

const SP125_IMG_PATH =
  '/assets/aistudio/Screenshot_2026-12-23-19-30-45-01_a56b88bb7831438362046b1c4deeae83_ad97724d.jpg';

export function GaragePanel({
  lang,
  t,
  profile,
  odoKm,
  maintenanceLog,
  onSaveProfile,
  onAddMaintenance,
  onDeleteMaintenance,
}: GaragePanelProps) {
  const [draft, setDraft] = useState<BikeProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCost, setNewCost] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddMaintenance({
      date: new Date().toISOString().slice(0, 10),
      odoKm: Math.round(odoKm),
      title: newTitle.trim(),
      costInr: Number(newCost) || 0,
      notes: newNotes.trim(),
    });
    setNewTitle('');
    setNewCost('');
    setNewNotes('');
  };

  const kmToService = Math.max(0, profile.nextServiceKm - Math.round(odoKm));

  const compatibilityRows = [
    {
      feature: lang === 'ta' ? 'புளூடூத் அழைப்பு / SMS அறிவிப்பு' : 'Bluetooth Call & SMS Alerts',
      oem: true,
      app: true,
      note: 'RoadSync BLE / HFP',
    },
    {
      feature: lang === 'ta' ? 'Turn-by-Turn வழிசெலுத்தல்' : 'Turn-by-Turn Navigation',
      oem: true,
      app: true,
      note: 'Handlebar Switch',
    },
    {
      feature: lang === 'ta' ? 'பாடல் கட்டுப்பாடு (Play / Skip)' : 'Music Control (Play / Pause / Skip)',
      oem: true,
      app: true,
      note: 'Bluetooth AVRCP',
    },
    {
      feature: lang === 'ta' ? 'வேகம், கியர், ECO, எரிபொருள் அளவு' : 'Speed, Gear, ECO & Fuel Gauge',
      oem: true,
      app: true,
      note: '4.2" TFT Cluster',
    },
    {
      feature: lang === 'ta' ? 'நேரடி மூவி / வீடியோ ஸ்ட்ரீமிங் (OEM TFT)' : 'Direct Video / Movie Playback on OEM SP125 TFT',
      oem: false,
      app: true,
      note: lang === 'ta' ? 'OEM-ல் இல்லை · இந்த ஆப் / ESP32 / Mirror திரையில்' : 'Blocked on stock OEM · Works in this app / mirror TFT',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {t.garageTitle}
        </h2>
        <p className="text-sm text-slate-400 mt-1">{t.garageDesc}</p>
      </div>

      {/* Bike Showcase hero card using user's uploaded SP125 image cleanly cropped */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 rounded-2xl bg-[#E9EDF1] overflow-hidden border border-[#242F42] relative min-h-[260px]">
          <div className="absolute inset-0 overflow-hidden">
            <img
              src={SP125_IMG_PATH}
              alt="Honda SP 125 OBD2B"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[50%_46%] scale-[1.35]"
            />
          </div>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4 flex items-end justify-between text-white">
            <div>
              <div className="font-display text-2xl font-bold leading-none">{profile.nickname}</div>
              <div className="text-xs font-mono-num text-slate-200 mt-1">{profile.registration}</div>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-lg font-bold leading-none">{Math.round(odoKm)} km</div>
              <div className="text-[11px] text-emerald-300 mt-0.5">
                {kmToService} km to service
              </div>
            </div>
          </div>
        </div>

        {/* Editable profile & TFT config */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 rounded-2xl bg-[#0F141D] border border-[#1E293B] p-5 flex flex-col justify-between space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">{t.bikeSpecs}</h3>
            <span className="text-xs font-mono-num text-slate-400">
              123.94 cc · 10.72 bhp · 5-Speed · CBS · 11L
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Bike Name</label>
              <input
                type="text"
                value={draft.nickname}
                onChange={(e) => setDraft({ ...draft, nickname: e.target.value })}
                className="w-full rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Registration</label>
              <input
                type="text"
                value={draft.registration}
                onChange={(e) => setDraft({ ...draft, registration: e.target.value })}
                className="w-full rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm font-mono-num text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">TFT Boot Greeting</label>
              <input
                type="text"
                maxLength={24}
                value={draft.bootGreeting}
                onChange={(e) => setDraft({ ...draft, bootGreeting: e.target.value.toUpperCase() })}
                className="w-full rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm font-mono-num text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Speed Alert (km/h)</label>
              <input
                type="number"
                min={30}
                max={120}
                value={draft.speedAlertKmh}
                onChange={(e) => setDraft({ ...draft, speedAlertKmh: Number(e.target.value) || 80 })}
                className="w-full rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm font-mono-num text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Next Service (km)</label>
              <input
                type="number"
                value={draft.nextServiceKm}
                onChange={(e) => setDraft({ ...draft, nextServiceKm: Number(e.target.value) || 6000 })}
                className="w-full rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm font-mono-num text-white focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Tire Pressure (F / R PSI)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={draft.frontPsi}
                  onChange={(e) => setDraft({ ...draft, frontPsi: Number(e.target.value) || 25 })}
                  className="w-full rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm font-mono-num text-white focus:outline-none focus:border-rose-500"
                />
                <input
                  type="number"
                  value={draft.rearPsi}
                  onChange={(e) => setDraft({ ...draft, rearPsi: Number(e.target.value) || 36 })}
                  className="w-full rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm font-mono-num text-white focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-emerald-400">{savedNotice ? 'Saved locally.' : ''}</span>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#E11D48] hover:bg-[#F43F5E] text-sm font-medium text-white transition-colors"
            >
              {t.saveSettings}
            </button>
          </div>
        </form>
      </div>

      {/* Verified Honda SP 125 TFT Compatibility Matrix */}
      <div className="rounded-2xl bg-[#0F141D] border border-[#1E293B] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#1E293B] flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-white">
            {lang === 'ta'
              ? 'SP 125 TFT மாட்யூல் ஆதரவு சரிபார்ப்பு'
              : 'SP 125 TFT Module Compatibility Verification'}
          </h3>
          <span className="text-xs font-mono-num text-slate-400">OBD2B · RoadSync</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1E293B] text-xs text-slate-400 text-left">
                <th className="px-5 py-2.5 font-medium">{lang === 'ta' ? 'வசதி' : 'Feature'}</th>
                <th className="px-4 py-2.5 font-medium text-center">OEM SP125 TFT</th>
                <th className="px-4 py-2.5 font-medium text-center">SP125 TFT Link</th>
                <th className="px-5 py-2.5 font-medium">{lang === 'ta' ? 'குறிப்பு' : 'Note'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A2332] text-xs">
              {compatibilityRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="px-5 py-3 text-slate-100 font-medium">{row.feature}</td>
                  <td className="px-4 py-3 text-center">
                    {row.oem ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 inline" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 inline" />
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <CheckCircle2 className="w-4 h-4 text-sky-400 inline" />
                  </td>
                  <td className="px-5 py-3 text-slate-400">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Maintenance Log */}
      <div className="rounded-2xl bg-[#0F141D] border border-[#1E293B] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#1E293B] flex items-center gap-2">
          <Wrench className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-white">{t.maintenanceLog}</h3>
        </div>

        <form onSubmit={handleAddEntry} className="p-4 border-b border-[#1E293B] grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={lang === 'ta' ? 'சர்வீஸ் விவரம் (எ.கா. ஆயில் மாற்றம்)' : 'Service title (e.g. Oil change)'}
            className="sm:col-span-5 rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
          />
          <input
            type="number"
            value={newCost}
            onChange={(e) => setNewCost(e.target.value)}
            placeholder="₹ Cost"
            className="sm:col-span-2 rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm font-mono-num text-white focus:outline-none focus:border-rose-500"
          />
          <input
            type="text"
            value={newNotes}
            onChange={(e) => setNewNotes(e.target.value)}
            placeholder="Notes"
            className="sm:col-span-3 rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
          />
          <button
            type="submit"
            className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'ta' ? 'சேர்' : 'Add'}</span>
          </button>
        </form>

        <div className="divide-y divide-[#1A2332]">
          {maintenanceLog.map((m) => (
            <div key={m.id} className="px-5 py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-sm font-medium text-white truncate">{m.title}</div>
                <div className="text-xs text-slate-400">
                  <span className="font-mono-num">{m.date} · {m.odoKm} km</span>
                  {m.notes ? ` · ${m.notes}` : ''}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono-num text-sm font-semibold text-emerald-400">₹{m.costInr}</span>
                <button
                  type="button"
                  onClick={() => onDeleteMaintenance(m.id)}
                  className="h-8 w-8 rounded-lg hover:bg-rose-500/15 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors"
                  aria-label="Delete service record"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
