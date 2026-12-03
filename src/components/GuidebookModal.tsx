import React, { useState } from 'react';
import { BookOpen, Compass, HelpCircle, KeyRound, Sparkles, Trophy, X } from 'lucide-react';

interface GuidebookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GuidebookModal({ isOpen, onClose }: GuidebookModalProps) {
  const [activeTab, setActiveTab] = useState<'about' | 'guide' | 'hints' | 'ranks'>('about');

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-white/15 bg-zinc-950 p-6 shadow-2xl roamly-scroll overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-zinc-100">
                Explorer's Field Guide & Journal
              </h2>
              <p className="text-xs text-amber-400 font-semibold">
                Ray Wirick's The Sunless Hollows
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

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-white/10 py-3 text-xs">
          {[
            { id: 'about', label: 'About & Creator', icon: Sparkles },
            { id: 'guide', label: 'Survival Guide', icon: Compass },
            { id: 'hints', label: 'Puzzle Hints', icon: KeyRound },
            { id: 'ranks', label: 'Score & Ranks', icon: Trophy },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-amber-500 text-zinc-950 font-bold shadow-sm'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: About & Creator */}
        {activeTab === 'about' && (
          <div className="space-y-4 py-4 text-xs sm:text-sm text-zinc-300 leading-relaxed">
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-center">
              <div className="font-display text-base font-bold text-amber-200">
                Created & Designed by Ray Wirick
              </div>
              <p className="text-xs text-amber-300/80 mt-1">
                A Subterranean Text RPG Exploration Classic
              </p>
            </div>

            <p>
              <strong>The Sunless Hollows</strong> is an original subterranean exploration text RPG created by <strong>Ray Wirick</strong>. Inspired by the golden era of classic interactive fiction and dungeon expeditions, it transports you deep beneath Blackwood Mountain into ancient, unmapped caverns.
            </p>

            <p>
              Your objective is to explore the 18+ interconnected subterranean chambers, solve the ancient mechanical and crystal puzzles of the lost civilization, recover priceless ancient relics, and return them safely to the brass Relic Vault at Wirick's Expedition Outpost.
            </p>
          </div>
        )}

        {/* Tab 2: Survival Guide */}
        {activeTab === 'guide' && (
          <div className="space-y-3 py-4 text-xs sm:text-sm text-zinc-300 leading-relaxed">
            <div className="rounded-lg border border-white/10 bg-zinc-900/50 p-3">
              <div className="font-bold text-amber-300 mb-1">1. Managing Light & Fuel</div>
              <p className="text-zinc-400 text-xs">
                Most subterranean chambers are plunged in pitch darkness. Your Aether Lantern holds approximately 300 turns of light. Extinguish your lantern when on the surface or inside bioluminescent caverns to conserve precious fuel!
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-zinc-900/50 p-3">
              <div className="font-bold text-amber-300 mb-1">2. Expedition Pack Capacity</div>
              <p className="text-zinc-400 text-xs">
                Your backpack can carry up to 8 items simultaneously. When carrying multiple heavy relics, make expeditions back to Wirick's Outpost to store them inside the brass vault.
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-zinc-900/50 p-3">
              <div className="font-bold text-amber-300 mb-1">3. RPG Choice Buttons & Direct Typing</div>
              <p className="text-zinc-400 text-xs">
                You can play seamlessly using the interactive Direction Compass and Context Action Buttons, or type full classic commands like <kbd className="bg-zinc-800 px-1 rounded">TAKE SUNSTONE</kbd>, <kbd className="bg-zinc-800 px-1 rounded">LIGHT LAMP</kbd>, or <kbd className="bg-zinc-800 px-1 rounded">VALRAX</kbd>.
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: Puzzle Hints */}
        {activeTab === 'hints' && (
          <div className="space-y-3 py-4 text-xs sm:text-sm text-zinc-300 leading-relaxed">
            <div className="rounded-lg border border-amber-500/20 bg-zinc-900/50 p-3">
              <span className="font-bold text-amber-300">How to enter the caves?</span>
              <p className="text-zinc-400 text-xs mt-1">
                You begin in Wirick's Outpost with a Heavy Iron Key in your inventory. Click "Unlock Floor Hatch" to unlock the padlock, then climb DOWN into the mountain.
              </p>
            </div>

            <div className="rounded-lg border border-amber-500/20 bg-zinc-900/50 p-3">
              <span className="font-bold text-amber-300">Crossing the Whispering Rift</span>
              <p className="text-zinc-400 text-xs mt-1">
                A bottomless chasm divides the eastern and western cavern wings. Find the Silver Runic Chime in the Echoing Vestibule and strike it at the rift to awaken the crystal light bridge!
              </p>
            </div>

            <div className="rounded-lg border border-amber-500/20 bg-zinc-900/50 p-3">
              <span className="font-bold text-amber-300">The Clockwork Serpent Sentinel</span>
              <p className="text-zinc-400 text-xs mt-1">
                A massive bronze mechanical serpent bars the passage to the Vault of Ancients. Find the Ancient Silver Flute in the Fossil Gallery and play its soothing melody to put the serpent to sleep.
              </p>
            </div>

            <div className="rounded-lg border border-amber-500/20 bg-zinc-900/50 p-3">
              <span className="font-bold text-amber-300">The Magic Word "VALRAX"</span>
              <p className="text-zinc-400 text-xs mt-1">
                Speaking the word <kbd className="bg-zinc-800 px-1 rounded text-cyan-300">VALRAX</kbd> while at the Expedition Outpost or in the Luminous Grotto activates an ancient teleportation conduit between the surface and deep underground!
              </p>
            </div>
          </div>
        )}

        {/* Tab 4: Score & Ranks */}
        {activeTab === 'ranks' && (
          <div className="space-y-3 py-4 text-xs sm:text-sm text-zinc-300 leading-relaxed">
            <p className="text-xs text-zinc-400">
              Your rank is determined by exploration, puzzle solving, and depositing recovered subterranean relics inside the Outpost Vault:
            </p>

            <div className="space-y-2">
              {[
                { pts: '0 - 99 pts', title: 'Amateur Speleologist', desc: 'Starting out beneath the mountain' },
                { pts: '100 - 199 pts', title: 'Cavern Cartographer', desc: 'Mapping the upper limestone passages' },
                { pts: '200 - 299 pts', title: 'Subterranean Scholar', desc: 'Overcoming the rift and deep sentinels' },
                { pts: '300 - 379 pts', title: 'Master of the Hollows', desc: 'Recovering ancient dynasty treasures' },
                { pts: '380 - 400 pts', title: 'Grandmaster Explorer', desc: 'Securing the Primordial Star-Core!' },
              ].map((rank, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg border border-white/10 bg-zinc-900/60 p-2.5"
                >
                  <div>
                    <div className="font-bold text-zinc-100 text-xs">{rank.title}</div>
                    <div className="text-[11px] text-zinc-400">{rank.desc}</div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-amber-400">{rank.pts}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
