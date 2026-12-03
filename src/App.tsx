import React, { useState } from 'react';
import {
  Backpack,
  BookOpen,
  Compass,
  LogIn,
  LogOut,
  RotateCcw,
  Shield,
  Tv,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AutomapModal } from './components/AutomapModal';
import { CrtTerminal } from './components/CrtTerminal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GuidebookModal } from './components/GuidebookModal';
import { InventoryModal } from './components/InventoryModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { RpgControls } from './components/RpgControls';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { useSunlessAdventure } from './hooks/useSunlessAdventure';
import { retroAudio } from './lib/retroAudio';
import type { TerminalTheme } from './types/sunless';

function SunlessHollowsGame() {
  const { user, isSigningIn, signInWithGoogle, signOutUser } = useAuth();
  const adventure = useSunlessAdventure();

  const [theme, setTheme] = useState<TerminalTheme>('amber');
  const [scanlines, setScanlines] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [guidebookOpen, setGuidebookOpen] = useState(false);

  const toggleSound = () => {
    const nextMuted = retroAudio.toggleMute();
    setIsMuted(nextMuted);
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-[#08080a] text-zinc-100 font-mono select-none overflow-hidden">
      {/* Top Header Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-zinc-950/90 px-4 py-2.5 sm:px-6 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.25)]">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-sm sm:text-base font-bold tracking-tight text-zinc-100">
              Ray Wirick's The Sunless Hollows
            </h1>
            <p className="text-[11px] text-amber-400/90 font-medium">
              Created & Designed by Ray Wirick
            </p>
          </div>
        </div>

        {/* Action Controls & Navigation */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Inventory Drawer Trigger */}
          <button
            type="button"
            onClick={() => setInventoryOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/12 bg-zinc-900/80 px-2.5 text-xs font-medium text-zinc-200 hover:border-amber-400/50 hover:bg-zinc-800 transition-colors"
            title="Open Inventory"
          >
            <Backpack className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">Pack</span>
            <span className="rounded bg-white/10 px-1 py-0.2 text-[10px] font-bold">
              {adventure.state.inventory.length}/8
            </span>
          </button>

          {/* Automap Modal Trigger */}
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/12 bg-zinc-900/80 px-2.5 text-xs font-medium text-zinc-200 hover:border-cyan-400/50 hover:bg-zinc-800 transition-colors"
            title="Subterranean Automap"
          >
            <Compass className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Automap</span>
          </button>

          {/* Field Guide Trigger */}
          <button
            type="button"
            onClick={() => setGuidebookOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/12 bg-zinc-900/80 px-2.5 text-xs font-medium text-zinc-200 hover:border-amber-400/50 hover:bg-zinc-800 transition-colors"
            title="Explorer's Field Guide"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">Guide</span>
          </button>

          {/* Theme Selector */}
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as TerminalTheme)}
            className="h-8 rounded-lg border border-white/12 bg-zinc-900 px-2 text-[11px] font-medium text-zinc-300 outline-none hover:bg-zinc-850"
            title="Select Phosphor Color"
          >
            <option value="amber">Amber CRT</option>
            <option value="green">Green VT100</option>
            <option value="cyan">Crystal Blue</option>
            <option value="parchment">Parchment</option>
          </select>

          {/* Scanline Toggle */}
          <button
            type="button"
            onClick={() => setScanlines((prev) => !prev)}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
              scanlines
                ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                : 'border-white/12 bg-zinc-900 text-zinc-400'
            }`}
            title="Toggle CRT Scanlines"
          >
            <Tv className="h-3.5 w-3.5" />
          </button>

          {/* Audio Mute Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
              isMuted
                ? 'border-rose-400/40 bg-rose-500/10 text-rose-300'
                : 'border-white/12 bg-zinc-900 text-zinc-300'
            }`}
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>

          {/* Restart Button */}
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Restart expedition from Wirick’s Outpost?')) {
                adventure.restartGame();
              }
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-zinc-900 text-zinc-400 hover:text-amber-300 transition-colors"
            title="Restart Expedition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          {/* Install PWA Button */}
          <PWAInstallButton />

          {/* Google Auth for Cloud Saves */}
          {user ? (
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 text-[11px] font-medium text-emerald-300"
              title="Cloud Sync Active"
            >
              <Shield className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden md:inline max-w-[80px] truncate">{user.displayName || 'Explorer'}</span>
              <LogOut className="h-3 w-3 text-zinc-400" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={isSigningIn}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20"
              title="Sign in for Cloud Saves"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Save Cloud</span>
            </button>
          )}
        </div>
      </header>

      {/* Explorer Telemetry HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 bg-zinc-950/60 px-4 py-1.5 text-xs text-zinc-400 shrink-0">
        <div className="flex items-center gap-2 font-medium">
          <span className="text-zinc-500">Location:</span>
          <span className="text-zinc-100 font-semibold">{adventure.currentRoom?.name}</span>
        </div>

        <div className="flex items-center gap-4 text-[11px] font-mono">
          <span>
            Score: <strong className="text-yellow-400">{adventure.state.score}</strong> / {adventure.state.maxScore}
          </span>
          <span aria-hidden="true" className="text-zinc-700">|</span>
          <span>
            Turns: <strong className="text-zinc-200">{adventure.state.turnsCount}</strong>
          </span>
          <span aria-hidden="true" className="text-zinc-700">|</span>
          <span>
            Lantern Fuel:{' '}
            <strong className={adventure.state.lanternTurnsLeft < 40 ? 'text-rose-400' : 'text-amber-300'}>
              {adventure.state.lanternTurnsLeft}T
            </strong>
          </span>
          <span aria-hidden="true" className="text-zinc-700">|</span>
          <span>
            Relics Vaulted:{' '}
            <strong className="text-yellow-300">{adventure.state.relicsDeposited.length}/9</strong>
          </span>
        </div>
      </div>

      {/* Main Gameplay Screen */}
      <main className="flex-1 flex flex-col overflow-hidden p-3 sm:p-4 gap-3">
        {/* Vintage CRT Terminal Output */}
        <CrtTerminal log={adventure.log} theme={theme} scanlines={scanlines} />

        {/* RPG Controls: Directional Compass, Context Action Buttons, Command Bar */}
        <RpgControls
          room={adventure.currentRoom}
          state={adventure.state}
          onMove={adventure.moveDirection}
          onTake={adventure.takeItem}
          onExamine={adventure.describeRoom}
          onToggleLantern={adventure.toggleLantern}
          onStrikeChime={adventure.strikeRunicChime}
          onPlayFlute={adventure.playSilverFlute}
          onUnlockHatch={adventure.unlockHatch}
          onUnlockVaultGate={adventure.unlockVaultGate}
          onDepositRelics={adventure.depositRelics}
          onSayMagicWord={adventure.sayMagicWord}
          onSubmitCommand={adventure.parseCommand}
        />
      </main>

      {/* Modals */}
      <InventoryModal
        isOpen={inventoryOpen}
        state={adventure.state}
        onClose={() => setInventoryOpen(false)}
        onDropItem={adventure.dropItem}
      />

      <AutomapModal
        isOpen={mapOpen}
        state={adventure.state}
        onClose={() => setMapOpen(false)}
      />

      <GuidebookModal
        isOpen={guidebookOpen}
        onClose={() => setGuidebookOpen(false)}
      />

      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SunlessHollowsGame />
      </AuthProvider>
    </ErrorBoundary>
  );
}
