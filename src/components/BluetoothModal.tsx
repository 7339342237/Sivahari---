import React, { useState } from 'react';
import {
  Bluetooth,
  BluetoothConnected,
  Cpu,
  Info,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { BlePacketLog } from '../types';
import { Translations } from '../i18n';
import { isWebBluetoothSupported } from '../utils/bluetooth';

interface BluetoothModalProps {
  open: boolean;
  onClose: () => void;
  t: Translations;
  status: 'disconnected' | 'virtual' | 'connected';
  deviceName: string;
  servicesFound: string[];
  errorMsg: string;
  logs: BlePacketLog[];
  onScanReal: () => void;
  onConnectVirtual: () => void;
  onDisconnect: () => void;
  onSendCustom: (cmd: string) => void;
  onClearLogs: () => void;
}

export function BluetoothModal({
  open,
  onClose,
  t,
  status,
  deviceName,
  servicesFound,
  errorMsg,
  logs,
  onScanReal,
  onConnectVirtual,
  onDisconnect,
  onSendCustom,
  onClearLogs,
}: BluetoothModalProps) {
  const [customCmd, setCustomCmd] = useState('TFT:MODE=VIDEO');
  if (!open) return null;

  const supported = isWebBluetoothSupported();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCmd.trim()) return;
    onSendCustom(customCmd.trim());
    setCustomCmd('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-[#0F141D] border border-[#242F42] text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E293B]">
          <div className="flex items-center gap-2.5">
            {status === 'connected' ? (
              <BluetoothConnected className="w-5 h-5 text-sky-400" />
            ) : (
              <Bluetooth className="w-5 h-5 text-rose-500" />
            )}
            <h2 className="text-base font-semibold">{t.btModalTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Connection state summary */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1E293B]">
            <div>
              <div className="text-xs text-slate-400">Active Link</div>
              <div className="text-lg font-semibold mt-0.5 flex items-center gap-2">
                <span>
                  {status === 'connected'
                    ? deviceName
                    : status === 'virtual'
                      ? 'SP125-TFT-SIM (Virtual BLE)'
                      : 'Not connected'}
                </span>
                {status !== 'disconnected' && (
                  <span className="text-xs font-mono-num text-emerald-400">
                    · {status === 'connected' ? t.btConnected : t.btVirtual}
                  </span>
                )}
              </div>
              {servicesFound.length > 0 && (
                <div className="text-[11px] font-mono-num text-slate-400 mt-1">
                  GATT Services: {servicesFound.length} discovered
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {status !== 'disconnected' ? (
                <button
                  type="button"
                  onClick={onDisconnect}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium text-white transition-colors whitespace-nowrap"
                >
                  {t.btDisconnect}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onScanReal}
                    className="px-4 py-2 rounded-lg bg-[#E11D48] hover:bg-[#F43F5E] text-sm font-medium text-white transition-colors whitespace-nowrap"
                  >
                    {t.btScanReal}
                  </button>
                  <button
                    type="button"
                    onClick={onConnectVirtual}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium text-slate-100 transition-colors whitespace-nowrap flex items-center gap-2"
                  >
                    <Cpu className="w-4 h-4 text-sky-400" />
                    <span>{t.btUseVirtual}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {!supported && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3.5 text-xs text-amber-200 leading-relaxed flex gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>{t.btNotSupported}</span>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 p-3.5 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          {/* Honest hardware explanation */}
          <div className="rounded-xl bg-[#141B27] border border-[#222D40] p-4 space-y-1.5">
            <div className="text-xs font-semibold text-sky-400 flex items-center gap-2">
              <Info className="w-4 h-4" />
              <span>{t.bleBandwidthNoteTitle}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t.bleBandwidthNoteBody}
            </p>
          </div>

          {/* Custom GATT Command sender */}
          <form onSubmit={handleSend} className="space-y-2">
            <label className="block text-xs font-medium text-slate-400">{t.btCustomCmd}</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customCmd}
                onChange={(e) => setCustomCmd(e.target.value)}
                placeholder="TFT:BRIGHT=85"
                className="flex-1 rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-sm font-mono-num text-white focus:outline-none focus:border-rose-500"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                <span>{t.sendCmd}</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono-num">
              {['TFT:MODE=CLUSTER', 'TFT:MODE=VIDEO', 'TFT:MODE=NAV', 'MEDIA:PLAY_PAUSE', 'TFT:BRIGHT=100'].map(
                (preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onSendCustom(preset)}
                    className="px-2.5 py-1 rounded-md bg-[#161E2B] hover:bg-[#1F2A3C] text-slate-300 border border-[#243045] transition-colors"
                  >
                    {preset}
                  </button>
                )
              )}
            </div>
          </form>

          {/* Packet Log */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{t.btPacketLog}</span>
              <button
                type="button"
                onClick={onClearLogs}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.clearLog}</span>
              </button>
            </div>
            <div className="h-40 overflow-y-auto rounded-xl bg-[#070A0F] border border-[#1E293B] p-3 font-mono-num text-xs space-y-1.5">
              {logs.length === 0 ? (
                <div className="text-slate-500 text-center py-12">No BLE packets logged yet.</div>
              ) : (
                logs.map((entry) => (
                  <div key={entry.id} className="flex items-center gap-2 text-[11px]">
                    <span className="text-slate-500 shrink-0">{entry.time}</span>
                    <span className={entry.direction === 'TX' ? 'text-sky-400 shrink-0' : 'text-emerald-400 shrink-0'}>
                      {entry.direction}
                    </span>
                    <span className="text-amber-400 shrink-0">{entry.opcode}</span>
                    <span className="text-slate-300 truncate flex-1">{entry.payload}</span>
                    <span className="text-slate-500 shrink-0">{entry.bytes}B</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
