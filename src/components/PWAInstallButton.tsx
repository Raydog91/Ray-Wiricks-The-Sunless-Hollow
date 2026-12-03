import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-500 px-2.5 text-xs font-bold text-zinc-950 hover:bg-amber-400 transition-colors shadow-sm whitespace-nowrap shrink-0"
        title="Install Ray Wirick's The Sunless Hollows onto your Chromebook or device"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0"
        title="Install onto Chromebook or mobile device"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Install</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/15 bg-zinc-950 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-sm font-bold text-zinc-100">
                Install Ray Wirick&apos;s The Sunless Hollows
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {isIOS ? (
              <p className="mt-3 text-xs leading-relaxed text-zinc-300">
                1. Tap the <strong>Share</strong> button in the Safari toolbar.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5 text-xs leading-relaxed text-zinc-300">
                <p>
                  <strong>On Chromebook / Chrome:</strong> Open the game in its own browser tab (not inside the AI Studio preview frame), then click the <strong>Install</strong> icon on the right side of Chrome&apos;s address bar, or open Chrome&apos;s <strong>⋮ menu &gt; Save and share &gt; Install</strong>.
                </p>
                <p className="text-zinc-400">
                  Once installed, it launches in its own standalone window directly from your Chromebook app shelf and works offline.
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full rounded-lg bg-amber-500 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400 transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-500 px-3 py-1.5 text-xs font-bold text-zinc-950 shadow-lg">
      <WifiOff className="h-3.5 w-3.5" />
      <span>Offline Mode — Local Save Active</span>
    </div>
  );
};
