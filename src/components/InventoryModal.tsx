import React from 'react';
import { Backpack, Flame, Sparkles, Trash2, Vault, X } from 'lucide-react';
import { SUNLESS_ITEMS } from '../lib/sunlessItems';
import type { SunlessGameState } from '../types/sunless';

interface InventoryModalProps {
  isOpen: boolean;
  state: SunlessGameState;
  onClose: () => void;
  onDropItem: (itemId: string) => void;
}

export function InventoryModal({ isOpen, state, onClose, onDropItem }: InventoryModalProps) {
  if (!isOpen) return null;

  const carriedItems = state.inventory.map((id) => SUNLESS_ITEMS[id]).filter(Boolean);
  const depositedRelics = state.relicsDeposited.map((id) => SUNLESS_ITEMS[id]).filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-2xl border border-white/15 bg-zinc-950 p-6 shadow-2xl roamly-scroll overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-400">
              <Backpack className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-zinc-100">
                Explorer's Pack & Relic Vault
              </h2>
              <p className="text-xs text-zinc-400">
                Carrying {state.inventory.length}/8 items · Score: {state.score}/{state.maxScore}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Lantern Status */}
        <div className="my-4 flex items-center justify-between rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3">
          <div className="flex items-center gap-3">
            <Flame className={`h-5 w-5 ${state.lanternIsLit ? 'text-amber-400 animate-pulse' : 'text-zinc-500'}`} />
            <div>
              <div className="text-xs font-bold text-amber-200">
                Aether Lantern: {state.lanternIsLit ? 'LIT (GLOWING)' : 'EXTINGUISHED (DARK)'}
              </div>
              <div className="text-[11px] text-amber-400/80">
                Fuel Remaining: {state.lanternTurnsLeft} turns of light
              </div>
            </div>
          </div>
          <span className="font-mono text-xs font-bold text-amber-300">{state.lanternTurnsLeft}T</span>
        </div>

        {/* Carried Items Section */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            Carried Equipment & Relics ({carriedItems.length}/8)
          </h3>
          {carriedItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-zinc-500">
              Your pack is empty. Discover relics and equipment in the caves!
            </div>
          ) : (
            carriedItems.map((item) => (
              <div
                key={item.id}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                  item.isRelic
                    ? 'border-yellow-500/40 bg-yellow-500/10'
                    : 'border-white/10 bg-zinc-900/60'
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-xs sm:text-sm text-zinc-100">
                    {item.isRelic && <Sparkles className="h-3.5 w-3.5 text-yellow-400" />}
                    <span>{item.name}</span>
                    {item.isRelic && (
                      <span className="rounded bg-yellow-400/20 px-1.5 py-0.5 text-[10px] font-bold text-yellow-300">
                        +{item.relicValue} PTS
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-zinc-400 leading-relaxed">{item.longDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDropItem(item.id)}
                  className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 transition-colors shrink-0"
                  title="Drop Item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Relic Vault Status */}
        <div className="mt-6 border-t border-white/10 pt-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-yellow-400 mb-2">
            <Vault className="h-4 w-4" />
            <span>Outpost Relic Vault ({depositedRelics.length} Recovered)</span>
          </div>
          {depositedRelics.length === 0 ? (
            <p className="text-xs text-zinc-500 leading-relaxed">
              No relics have been locked in the vault yet. Bring relics back to Wirick's Expedition Outpost and deposit them to secure permanent expedition points!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
              {depositedRelics.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-lg border border-yellow-500/30 bg-yellow-500/5 px-3 py-2 text-xs font-medium text-yellow-200"
                >
                  <span className="truncate">{r.name}</span>
                  <span className="text-[11px] font-mono text-yellow-400 shrink-0">+{r.relicValue} pts</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
