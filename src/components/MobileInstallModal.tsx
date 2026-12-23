import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Share2,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface MobileInstallModalProps {
  open: boolean;
  onClose: () => void;
}

export function MobileInstallModal({ open, onClose }: MobileInstallModalProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy unavailable inside restricted contexts
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'SP125 TFT Link',
          text: 'Open and install SP125 TFT Link on your phone:',
          url: appUrl,
        });
      } catch {
        // User cancelled share dialog
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#0F141D] border border-[#242F42] text-slate-100 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E293B]">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-rose-500" />
            <h2 className="text-base font-semibold">Install on Mobile & Share Access</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Direct 1-tap install if browser fires beforeinstallprompt */}
          {isInstalled ? (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-sm text-emerald-300 flex items-center gap-2.5">
              <Check className="w-4 h-4 shrink-0" />
              <span>SP125 TFT Link is already installed on this device.</span>
            </div>
          ) : isInstallable ? (
            <button
              type="button"
              onClick={install}
              className="w-full py-3 px-4 rounded-xl bg-[#E11D48] hover:bg-[#F43F5E] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Install App on This Device</span>
            </button>
          ) : null}

          {/* Share / Copy URL for opening on another phone */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-400">
              Send this link to another phone to open and install
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={appUrl}
                className="flex-1 rounded-lg bg-[#090C11] border border-[#242F42] px-3 py-2 text-xs font-mono-num text-slate-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleNativeShare}
                className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-medium text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>

          {/* Step-by-step instructions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[#141B27] border border-[#222D40] p-4 space-y-1.5">
              <div className="font-semibold text-white">Android (Chrome / Edge)</div>
              <ol className="text-slate-300 space-y-1 list-decimal list-inside leading-relaxed">
                <li>Open the link in Chrome on your phone.</li>
                <li>Tap the 3-dot menu (top right).</li>
                <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
              </ol>
            </div>

            <div className={`rounded-xl border p-4 space-y-1.5 ${isIOS ? 'bg-sky-500/10 border-sky-500/40' : 'bg-[#141B27] border-[#222D40]'}`}>
              <div className="font-semibold text-white">iPhone / iPad (Safari)</div>
              <ol className="text-slate-300 space-y-1 list-decimal list-inside leading-relaxed">
                <li>Open the link in Safari.</li>
                <li>Tap the <strong>Share</strong> icon at the bottom.</li>
                <li>Scroll and tap <strong>Add to Home Screen</strong>.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OfflineToast() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-16 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-black shadow-lg">
      <WifiOff className="w-3.5 h-3.5" />
      <span>Offline Mode — Cached app is active</span>
    </div>
  );
}
