import React, { useState } from 'react';
import { Compass, MapPin, Sparkles, X } from 'lucide-react';
import { SUNLESS_ROOMS } from '../lib/sunlessRooms';
import type { SunlessGameState } from '../types/sunless';

interface AutomapModalProps {
  isOpen: boolean;
  state: SunlessGameState;
  onClose: () => void;
}

export function AutomapModal({ isOpen, state, onClose }: AutomapModalProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(state.currentRoomId);

  if (!isOpen) return null;

  const allRooms = Object.values(SUNLESS_ROOMS);
  const selectedRoom = selectedRoomId ? SUNLESS_ROOMS[selectedRoomId] : null;

  // Level colors
  const levelColors: Record<number, { stroke: string; fill: string; text: string; bg: string }> = {
    0: { stroke: '#f59e0b', fill: '#78350f', text: 'text-amber-400', bg: 'bg-amber-500/20' }, // Surface
    1: { stroke: '#10b981', fill: '#064e3b', text: 'text-emerald-400', bg: 'bg-emerald-500/20' }, // Upper Caves
    2: { stroke: '#06b6d4', fill: '#164e63', text: 'text-cyan-400', bg: 'bg-cyan-500/20' }, // Crystal Chasm
    3: { stroke: '#a855f7', fill: '#581c87', text: 'text-purple-400', bg: 'bg-purple-500/20' }, // Deep Vaults
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-white/15 bg-zinc-950 p-6 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-400">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-zinc-100">
                Subterranean Automap of the Sunless Hollows
              </h2>
              <p className="text-xs text-zinc-400">
                Explored {state.visitedRooms.length} of {allRooms.length} known subterranean chambers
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

        {/* Legend */}
        <div className="my-3 flex flex-wrap items-center gap-4 text-[11px] text-zinc-400 border-b border-white/5 pb-2">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Surface (Outpost)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Upper Caves
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> Crystal Chasm
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-purple-400" /> Deep Vaults
          </span>
          <span className="flex items-center gap-1.5 text-yellow-300 font-semibold ml-auto">
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400 animate-ping" /> Current Position
          </span>
        </div>

        {/* SVG Automap Viewport */}
        <div className="relative flex-1 overflow-auto rounded-xl border border-white/10 bg-zinc-900/50 p-2 min-h-[360px]">
          <svg viewBox="0 0 380 440" className="w-full h-full min-h-[380px] select-none">
            {/* Draw connections */}
            {allRooms.map((room) =>
              room.exits.map((exit) => {
                const target = SUNLESS_ROOMS[exit.targetRoomId];
                if (!target) return null;

                const isPathDiscovered =
                  state.visitedRooms.includes(room.id) && state.visitedRooms.includes(target.id);

                return (
                  <line
                    key={`${room.id}-${exit.direction}-${target.id}`}
                    x1={room.coordinates.x}
                    y1={room.coordinates.y}
                    x2={target.coordinates.x}
                    y2={target.coordinates.y}
                    stroke={isPathDiscovered ? '#52525b' : '#27272a'}
                    strokeWidth={isPathDiscovered ? 2 : 1}
                    strokeDasharray={isPathDiscovered ? undefined : '3,3'}
                    opacity={isPathDiscovered ? 0.8 : 0.3}
                  />
                );
              })
            )}

            {/* Draw nodes */}
            {allRooms.map((room) => {
              const isVisited = state.visitedRooms.includes(room.id);
              const isCurrent = state.currentRoomId === room.id;
              const isSelected = selectedRoomId === room.id;
              const col = levelColors[room.coordinates.level] || levelColors[0];

              return (
                <g
                  key={room.id}
                  onClick={() => isVisited && setSelectedRoomId(room.id)}
                  className={isVisited ? 'cursor-pointer' : 'cursor-default'}
                >
                  {/* Current player beacon halo */}
                  {isCurrent && (
                    <circle
                      cx={room.coordinates.x}
                      cy={room.coordinates.y}
                      r={18}
                      fill="none"
                      stroke="#eab308"
                      strokeWidth={2}
                      className="animate-ping"
                      opacity={0.7}
                    />
                  )}

                  {/* Node circle */}
                  <circle
                    cx={room.coordinates.x}
                    cy={room.coordinates.y}
                    r={isSelected ? 12 : isCurrent ? 11 : 9}
                    fill={isVisited ? col.fill : '#18181b'}
                    stroke={
                      isCurrent
                        ? '#eab308'
                        : isSelected
                        ? '#ffffff'
                        : isVisited
                        ? col.stroke
                        : '#3f3f46'
                    }
                    strokeWidth={isSelected || isCurrent ? 2.5 : 1.5}
                  />

                  {/* Room Label */}
                  {isVisited && (
                    <text
                      x={room.coordinates.x}
                      y={room.coordinates.y + 18}
                      textAnchor="middle"
                      className="text-[9px] font-mono fill-zinc-300 font-semibold"
                    >
                      {room.name.length > 18 ? room.name.slice(0, 16) + '...' : room.name}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Room Details footer */}
        {selectedRoom && state.visitedRooms.includes(selectedRoom.id) && (
          <div className="mt-3 rounded-xl border border-white/10 bg-zinc-900/70 p-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-zinc-100">
              <MapPin className="h-4 w-4 text-amber-400" />
              <span>{selectedRoom.name}</span>
              {state.currentRoomId === selectedRoom.id && (
                <span className="rounded bg-yellow-400/20 px-1.5 py-0.5 text-[10px] font-bold text-yellow-300">
                  YOU ARE HERE
                </span>
              )}
            </div>
            <p className="mt-1 text-zinc-400 text-[11px] leading-relaxed">
              {selectedRoom.shortDesc || selectedRoom.description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
