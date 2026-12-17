'use client';

import type { GemyMood } from '@/lib/gemy/types';

const MOOD_LABELS: Record<GemyMood, string> = {
  idle: 'Pronto ad aiutarti',
  thinking: 'Sto ragionando...',
  speaking: 'Ti rispondo',
  happy: 'Obiettivo centrato!',
  alert: 'Richiede conferma Sentinel',
  paused: 'In pausa temporanea',
};

const MOOD_COLORS: Record<GemyMood, string> = {
  idle: 'from-indigo-500 via-violet-500 to-cyan-400',
  thinking: 'from-amber-400 via-orange-500 to-pink-500',
  speaking: 'from-cyan-400 via-sky-500 to-indigo-500',
  happy: 'from-emerald-400 via-teal-500 to-cyan-400',
  alert: 'from-rose-500 via-amber-500 to-orange-500',
  paused: 'from-slate-600 via-slate-700 to-slate-800',
};

export function GemyMascot({ mood }: { mood: GemyMood }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
        <div
          className={`absolute inset-0 rounded-full bg-gradient-to-tr ${MOOD_COLORS[mood]} opacity-75 blur-md transition-all duration-500 ${
            mood === 'thinking' || mood === 'speaking' ? 'animate-pulse scale-110' : ''
          }`}
        />
        <div
          className={`relative flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr ${MOOD_COLORS[mood]} p-[2px] shadow-lg transition-all duration-500`}
        >
          <div className="flex h-full w-full items-center justify-center rounded-full bg-slate-950/90">
            <svg
              viewBox="0 0 40 40"
              className="h-7 w-7 text-white"
              aria-hidden="true"
            >
              {/* Eyes */}
              {mood === 'happy' ? (
                <>
                  <path
                    d="M11 17 Q14 13 17 17"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M23 17 Q26 13 29 17"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <>
                  <circle
                    cx="14"
                    cy="16"
                    r={mood === 'thinking' ? '2.2' : '2.6'}
                    fill="currentColor"
                    className={mood === 'thinking' ? 'animate-bounce' : ''}
                  />
                  <circle
                    cx="26"
                    cy="16"
                    r={mood === 'thinking' ? '2.2' : '2.6'}
                    fill="currentColor"
                    className={mood === 'thinking' ? 'animate-bounce' : ''}
                  />
                </>
              )}
              {/* Mouth */}
              {mood === 'alert' ? (
                <circle cx="20" cy="26" r="2.5" fill="currentColor" />
              ) : mood === 'speaking' ? (
                <ellipse cx="20" cy="25" rx="4" ry="2.8" fill="currentColor" />
              ) : (
                <path
                  d="M14 24 Q20 29 26 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </div>
        </div>
      </div>

      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-base font-bold tracking-tight text-white">
            GEMY
          </span>
          <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-medium text-indigo-300 border border-indigo-400/20">
            Gemini 3.5
          </span>
        </div>
        <p className="truncate text-xs text-slate-400">{MOOD_LABELS[mood]}</p>
      </div>
    </div>
  );
}
