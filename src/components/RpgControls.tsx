import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  Bell,
  Compass,
  CornerDownRight,
  Eye,
  Flame,
  KeyRound,
  LogOut,
  Music,
  Send,
  Sparkles,
  Vault,
} from 'lucide-react';
import { SUNLESS_ITEMS } from '../lib/sunlessItems';
import type { Direction, SunlessGameState, SunlessRoom } from '../types/sunless';

interface RpgControlsProps {
  room: SunlessRoom;
  state: SunlessGameState;
  onMove: (dir: Direction) => void;
  onTake: (itemId: string) => void;
  onExamine: () => void;
  onToggleLantern: () => void;
  onStrikeChime: () => void;
  onPlayFlute: () => void;
  onUnlockHatch: () => void;
  onUnlockVaultGate: () => void;
  onDepositRelics: () => void;
  onSayMagicWord: (word: string) => void;
  onSubmitCommand: (command: string) => void;
}

export function RpgControls({
  room,
  state,
  onMove,
  onTake,
  onExamine,
  onToggleLantern,
  onStrikeChime,
  onPlayFlute,
  onUnlockHatch,
  onUnlockVaultGate,
  onDepositRelics,
  onSayMagicWord,
  onSubmitCommand,
}: RpgControlsProps) {
  const [inputText, setInputText] = useState('');

  // Check which directions are available from this room
  const availableDirections = new Set(room.exits.map((e) => e.direction));

  // Items lying in this room
  const itemsInRoom = Object.entries(state.itemLocations)
    .filter(([, loc]) => loc === room.id)
    .map(([itemId]) => SUNLESS_ITEMS[itemId])
    .filter(Boolean);

  const relicsCarried = state.inventory.filter((id) => SUNLESS_ITEMS[id]?.isRelic);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSubmitCommand(inputText);
    setInputText('');
  };

  const isDarkRoomWithoutLight = room.isDark && !state.lanternIsLit;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-zinc-950/80 p-4 shadow-xl backdrop-blur-md">
      {/* Top Controls Row: Directional Navigation & Context Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Directional Compass Grid (5 cols on md) */}
        <div className="md:col-span-5 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/10 pb-3 md:pb-0 md:pr-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 mb-2">
            <Compass className="h-3.5 w-3.5 text-amber-400" />
            <span>DIRECTION COMPASS</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 w-full max-w-[200px]">
            {/* Row 1: NW, N, NE */}
            <button
              type="button"
              onClick={() => onMove('NW')}
              disabled={!availableDirections.has('NW')}
              className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                availableDirections.has('NW')
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-300 hover:bg-amber-500/30'
                  : 'border-white/5 bg-zinc-900/40 text-zinc-650 opacity-40 cursor-not-allowed'
              }`}
              title="Northwest"
            >
              <ArrowUpLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onMove('N')}
              disabled={!availableDirections.has('N')}
              className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                availableDirections.has('N')
                  ? 'border-amber-400/80 bg-amber-500/20 text-amber-300 hover:bg-amber-500/35 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                  : 'border-white/5 bg-zinc-900/40 text-zinc-650 opacity-40 cursor-not-allowed'
              }`}
              title="North"
            >
              <ArrowUp className="h-4 w-4" />
              <span className="text-[10px] ml-0.5">N</span>
            </button>

            <button
              type="button"
              onClick={() => onMove('NE')}
              disabled={!availableDirections.has('NE')}
              className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                availableDirections.has('NE')
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-300 hover:bg-amber-500/30'
                  : 'border-white/5 bg-zinc-900/40 text-zinc-650 opacity-40 cursor-not-allowed'
              }`}
              title="Northeast"
            >
              <ArrowUpRight className="h-4 w-4" />
            </button>

            {/* Row 2: W, IN/OUT, E */}
            <button
              type="button"
              onClick={() => onMove('W')}
              disabled={!availableDirections.has('W')}
              className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                availableDirections.has('W')
                  ? 'border-amber-400/80 bg-amber-500/20 text-amber-300 hover:bg-amber-500/35 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                  : 'border-white/5 bg-zinc-900/40 text-zinc-650 opacity-40 cursor-not-allowed'
              }`}
              title="West"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="text-[10px] ml-0.5">W</span>
            </button>

            {/* Center: In / Out button */}
            <button
              type="button"
              onClick={() => {
                if (availableDirections.has('IN')) onMove('IN');
                else if (availableDirections.has('OUT')) onMove('OUT');
                else onExamine();
              }}
              className="flex h-9 items-center justify-center rounded-lg border border-amber-400/40 bg-zinc-900 text-[11px] font-bold text-amber-200 hover:bg-zinc-800 transition-colors"
              title="In / Out / Look"
            >
              {availableDirections.has('IN') ? (
                'IN'
              ) : availableDirections.has('OUT') ? (
                'OUT'
              ) : (
                <Eye className="h-4 w-4 text-amber-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onMove('E')}
              disabled={!availableDirections.has('E')}
              className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                availableDirections.has('E')
                  ? 'border-amber-400/80 bg-amber-500/20 text-amber-300 hover:bg-amber-500/35 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                  : 'border-white/5 bg-zinc-900/40 text-zinc-650 opacity-40 cursor-not-allowed'
              }`}
              title="East"
            >
              <span className="text-[10px] mr-0.5">E</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            {/* Row 3: SW, S, SE */}
            <button
              type="button"
              onClick={() => onMove('SW')}
              disabled={!availableDirections.has('SW')}
              className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                availableDirections.has('SW')
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-300 hover:bg-amber-500/30'
                  : 'border-white/5 bg-zinc-900/40 text-zinc-650 opacity-40 cursor-not-allowed'
              }`}
              title="Southwest"
            >
              <ArrowDownLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onMove('S')}
              disabled={!availableDirections.has('S')}
              className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                availableDirections.has('S')
                  ? 'border-amber-400/80 bg-amber-500/20 text-amber-300 hover:bg-amber-500/35 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                  : 'border-white/5 bg-zinc-900/40 text-zinc-650 opacity-40 cursor-not-allowed'
              }`}
              title="South"
            >
              <ArrowDown className="h-4 w-4" />
              <span className="text-[10px] ml-0.5">S</span>
            </button>

            <button
              type="button"
              onClick={() => onMove('SE')}
              disabled={!availableDirections.has('SE')}
              className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                availableDirections.has('SE')
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-300 hover:bg-amber-500/30'
                  : 'border-white/5 bg-zinc-900/40 text-zinc-650 opacity-40 cursor-not-allowed'
              }`}
              title="Southeast"
            >
              <ArrowDownRight className="h-4 w-4" />
            </button>
          </div>

          {/* Up / Down Secondary Bar */}
          <div className="flex items-center gap-2 mt-2 w-full max-w-[200px]">
            <button
              type="button"
              onClick={() => onMove('U')}
              disabled={!availableDirections.has('U')}
              className={`flex-1 flex h-8 items-center justify-center gap-1 rounded-lg border text-xs font-semibold transition-all ${
                availableDirections.has('U')
                  ? 'border-sky-400/70 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25'
                  : 'border-white/5 bg-zinc-900/40 text-zinc-650 opacity-40 cursor-not-allowed'
              }`}
            >
              <span>ASCEND (UP)</span>
            </button>
            <button
              type="button"
              onClick={() => onMove('D')}
              disabled={!availableDirections.has('D')}
              className={`flex-1 flex h-8 items-center justify-center gap-1 rounded-lg border text-xs font-semibold transition-all ${
                availableDirections.has('D')
                  ? 'border-sky-400/70 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25'
                  : 'border-white/5 bg-zinc-900/40 text-zinc-650 opacity-40 cursor-not-allowed'
              }`}
            >
              <span>DESCEND (DOWN)</span>
            </button>
          </div>
        </div>

        {/* Context-Sensitive RPG Action Buttons (7 cols on md) */}
        <div className="md:col-span-7 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400">CONTEXT RPG ACTIONS</span>
            <span className="text-[11px] text-zinc-500">{room.name}</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {/* Look around */}
            <button
              type="button"
              onClick={onExamine}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-zinc-900 px-3 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 transition-colors"
            >
              <Eye className="h-3.5 w-3.5 text-amber-400" />
              <span>Examine Room</span>
            </button>

            {/* Lantern toggle */}
            {state.inventory.includes('lantern') && (
              <button
                type="button"
                onClick={onToggleLantern}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-all ${
                  state.lanternIsLit
                    ? 'border-amber-400 bg-amber-500/20 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                    : 'border-white/15 bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                <span>{state.lanternIsLit ? 'Extinguish Lantern' : 'Light Lantern'}</span>
              </button>
            )}

            {/* Deposit Relics in Outpost Vault */}
            {room.id === 'OUTPOST' && relicsCarried.length > 0 && (
              <button
                type="button"
                onClick={onDepositRelics}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-yellow-400/70 bg-yellow-500/25 px-3 text-xs font-bold text-yellow-200 hover:bg-yellow-500/35 shadow-[0_0_15px_rgba(234,179,8,0.3)] animate-pulse"
              >
                <Vault className="h-4 w-4 text-yellow-300" />
                <span>Deposit {relicsCarried.length} Relic(s) in Vault!</span>
              </button>
            )}

            {/* Unlock Outpost Hatch */}
            {room.id === 'OUTPOST' && !state.hatchUnlocked && state.inventory.includes('iron_key') && (
              <button
                type="button"
                onClick={onUnlockHatch}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-400/60 bg-emerald-500/20 px-3 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30 shadow-[0_0_12px_rgba(52,211,153,0.3)]"
              >
                <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
                <span>Unlock Floor Hatch with Key</span>
              </button>
            )}

            {/* Strike Chime */}
            {state.inventory.includes('runic_chime') && (
              <button
                type="button"
                onClick={onStrikeChime}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-sky-400/60 bg-sky-500/15 px-3 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
              >
                <Bell className="h-3.5 w-3.5 text-sky-400" />
                <span>Strike Runic Chime</span>
              </button>
            )}

            {/* Play Silver Flute */}
            {state.inventory.includes('silver_flute') && (
              <button
                type="button"
                onClick={onPlayFlute}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-teal-400/60 bg-teal-500/15 px-3 text-xs font-semibold text-teal-200 hover:bg-teal-500/25"
              >
                <Music className="h-3.5 w-3.5 text-teal-400" />
                <span>Play Silver Flute</span>
              </button>
            )}

            {/* Unlock Vault Monolith Gate */}
            {room.id === 'VAULT_ANTECHAMBER' && !state.ancientGateUnlocked && state.inventory.includes('serpent_key') && (
              <button
                type="button"
                onClick={onUnlockVaultGate}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-yellow-400/70 bg-yellow-500/20 px-3 text-xs font-bold text-yellow-300 hover:bg-yellow-500/35"
              >
                <KeyRound className="h-3.5 w-3.5 text-yellow-400" />
                <span>Unlock Orichalcum Gate</span>
              </button>
            )}

            {/* Magic Teleport Word VALRAX */}
            {(room.id === 'OUTPOST' || room.id === 'LUMINOUS_GROTTO') && (
              <button
                type="button"
                onClick={() => onSayMagicWord('VALRAX')}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 text-xs font-bold text-cyan-200 hover:bg-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.3)]"
              >
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                <span>Invoke "VALRAX"</span>
              </button>
            )}

            {/* Pick up items in room */}
            {!isDarkRoomWithoutLight &&
              itemsInRoom.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTake(item.id)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-all ${
                    item.isRelic
                      ? 'border-yellow-400/80 bg-yellow-400/20 text-yellow-200 hover:bg-yellow-400/30 shadow-[0_0_12px_rgba(234,179,8,0.25)]'
                      : 'border-white/20 bg-zinc-900 text-zinc-100 hover:bg-zinc-800'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  <span>Pick Up {item.name}</span>
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* Bottom Command Prompt Bar */}
      <form onSubmit={handleFormSubmit} className="flex items-center gap-2 border-t border-white/10 pt-3">
        <span className="font-mono text-amber-400 text-sm font-bold">&gt;</span>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder='Click the RPG buttons above or type commands (e.g., "take all", "light lamp", "valrax", "help")...'
          className="flex-1 bg-transparent font-mono text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 outline-none"
        />
        <button
          type="submit"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-500/60 bg-amber-500 px-4 text-xs font-bold text-zinc-950 hover:bg-amber-400 transition-colors shadow-[0_0_12px_rgba(245,158,11,0.3)]"
        >
          <span>Send</span>
          <Send className="h-3 w-3" />
        </button>
      </form>
    </div>
  );
}
