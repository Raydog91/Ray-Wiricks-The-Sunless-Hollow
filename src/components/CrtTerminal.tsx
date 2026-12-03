import React, { useEffect, useRef } from 'react';
import type { TerminalLogEntry, TerminalTheme } from '../types/sunless';

interface CrtTerminalProps {
  log: TerminalLogEntry[];
  theme: TerminalTheme;
  scanlines: boolean;
}

export function CrtTerminal({ log, theme, scanlines }: CrtTerminalProps) {
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [log]);

  // Color mappings per theme
  const themeClasses: Record<TerminalTheme, { container: string; text: string; border: string; glow: string }> = {
    amber: {
      container: 'bg-[#120a02] text-[#f59e0b]',
      text: 'text-[#f59e0b]',
      border: 'border-[#f59e0b]/30',
      glow: 'shadow-[0_0_20px_rgba(245,158,11,0.15)]',
    },
    green: {
      container: 'bg-[#031307] text-[#4ade80]',
      text: 'text-[#4ade80]',
      border: 'border-[#4ade80]/30',
      glow: 'shadow-[0_0_20px_rgba(74,222,128,0.15)]',
    },
    cyan: {
      container: 'bg-[#031118] text-[#38bdf8]',
      text: 'text-[#38bdf8]',
      border: 'border-[#38bdf8]/30',
      glow: 'shadow-[0_0_20px_rgba(56,189,248,0.15)]',
    },
    parchment: {
      container: 'bg-[#1c1917] text-[#fed7aa]',
      text: 'text-[#fed7aa]',
      border: 'border-[#fed7aa]/30',
      glow: 'shadow-[0_0_20px_rgba(254,215,170,0.15)]',
    },
  };

  const currentTheme = themeClasses[theme];

  return (
    <div
      className={`relative flex flex-1 flex-col overflow-hidden rounded-2xl border ${currentTheme.border} ${currentTheme.container} ${currentTheme.glow} p-4 sm:p-6 transition-colors font-mono`}
    >
      {/* Scanline overlay */}
      {scanlines && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.35)_50%)] bg-[length:100%_4px] opacity-70"
        />
      )}

      {/* Terminal Content Stream */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-2 select-text roamly-scroll">
        {log.map((entry) => {
          if (entry.type === 'banner') {
            return (
              <div
                key={entry.id}
                className="my-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-center text-xs sm:text-sm font-bold tracking-wider text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.2)] whitespace-pre-line"
              >
                {entry.text}
              </div>
            );
          }

          if (entry.type === 'room') {
            return (
              <div
                key={entry.id}
                className="mt-5 pt-3 border-t border-white/10 text-sm sm:text-base font-bold tracking-wide flex items-center gap-2"
              >
                <span className="inline-block h-2 w-2 rounded-full bg-current animate-pulse" />
                <span>{entry.text}</span>
              </div>
            );
          }

          if (entry.type === 'prompt') {
            return (
              <div key={entry.id} className="text-xs sm:text-sm opacity-85 font-semibold text-white/90">
                {entry.text}
              </div>
            );
          }

          if (entry.type === 'items') {
            return (
              <div
                key={entry.id}
                className="rounded-lg border border-amber-400/25 bg-amber-500/5 p-3 text-xs sm:text-sm whitespace-pre-line leading-relaxed text-amber-200"
              >
                {entry.text}
              </div>
            );
          }

          if (entry.type === 'relic') {
            return (
              <div
                key={entry.id}
                className="rounded-lg border border-yellow-400/50 bg-yellow-400/15 p-3 text-xs sm:text-sm font-semibold text-yellow-200 shadow-[0_0_15px_rgba(234,179,8,0.25)] whitespace-pre-line"
              >
                {entry.text}
              </div>
            );
          }

          if (entry.type === 'magic') {
            return (
              <div
                key={entry.id}
                className="rounded-lg border border-cyan-400/40 bg-cyan-400/10 p-3 text-xs sm:text-sm font-semibold text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.25)]"
              >
                {entry.text}
              </div>
            );
          }

          if (entry.type === 'warning') {
            return (
              <div key={entry.id} className="text-xs sm:text-sm text-amber-300/90 font-medium leading-relaxed">
                {entry.text}
              </div>
            );
          }

          if (entry.type === 'error') {
            return (
              <div key={entry.id} className="text-xs sm:text-sm text-rose-400 font-semibold">
                {entry.text}
              </div>
            );
          }

          if (entry.type === 'success') {
            return (
              <div key={entry.id} className="text-xs sm:text-sm text-emerald-300 font-medium leading-relaxed">
                {entry.text}
              </div>
            );
          }

          return (
            <div key={entry.id} className="text-xs sm:text-sm leading-relaxed opacity-90 whitespace-pre-line">
              {entry.text}
            </div>
          );
        })}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
