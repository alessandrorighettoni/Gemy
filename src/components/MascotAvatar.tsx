'use client';

import { MASCOT_GALLERY } from '@/lib/gemy/agents';
import type { GemyMood, MascotId } from '@/lib/gemy/types';

interface MascotAvatarProps {
  mascot: MascotId;
  mood?: GemyMood;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: { outer: 'h-11 w-11', svg: 'h-6 w-6' },
  md: { outer: 'h-16 w-16', svg: 'h-9 w-9' },
  lg: { outer: 'h-24 w-24', svg: 'h-14 w-14' },
};

export function MascotAvatar({
  mascot,
  mood = 'idle',
  size = 'md',
}: MascotAvatarProps) {
  const meta =
    MASCOT_GALLERY.find((m) => m.id === mascot) ?? MASCOT_GALLERY[0];
  const dims = SIZE_CLASSES[size];
  const isPaused = mood === 'paused';

  const auraClass = isPaused
    ? 'opacity-15 grayscale'
    : mood === 'thinking' || mood === 'speaking'
      ? 'opacity-90 animate-pulse scale-110'
      : 'opacity-65';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center ${dims.outer} ${
        !isPaused && size === 'lg' ? 'animate-[floatSlow_4s_ease-in-out_infinite]' : ''
      }`}
    >
      {/* Glowing aura */}
      <div
        className={`absolute inset-0 rounded-full bg-gradient-to-tr ${meta.gradient} blur-md transition-all duration-500 ${auraClass}`}
      />

      {/* Ring & dark core */}
      <div
        className={`relative flex h-full w-full items-center justify-center rounded-full bg-gradient-to-tr ${
          isPaused ? 'from-slate-600 to-slate-700' : meta.gradient
        } p-[2.5px] shadow-xl transition-all duration-500`}
      >
        <div className="flex h-full w-full items-center justify-center rounded-full bg-slate-950/90">
          <svg
            viewBox="0 0 48 48"
            className={`${dims.svg} ${isPaused ? 'text-slate-500' : 'text-white'}`}
            aria-hidden="true"
          >
            {/* Mascot Ears / Silhouette accents */}
            {mascot === 'fox' && (
              <>
                <polygon
                  points="10,18 15,7 21,15"
                  fill="currentColor"
                  opacity="0.85"
                />
                <polygon
                  points="38,18 33,7 27,15"
                  fill="currentColor"
                  opacity="0.85"
                />
              </>
            )}
            {mascot === 'owl' && (
              <>
                <path
                  d="M11 15 L15 9 L20 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M37 15 L33 9 L28 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle
                  cx="17"
                  cy="21"
                  r="6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  opacity="0.5"
                />
                <circle
                  cx="31"
                  cy="21"
                  r="6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  opacity="0.5"
                />
              </>
            )}
            {mascot === 'bot' && (
              <>
                <line
                  x1="24"
                  y1="6"
                  x2="24"
                  y2="13"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="24" cy="5.5" r="2.2" fill="currentColor" />
                <rect
                  x="10"
                  y="13"
                  width="28"
                  height="22"
                  rx="7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  opacity="0.45"
                />
              </>
            )}
            {mascot === 'spark' && (
              <path
                d="M24 5 L27 11 L33 12 L28 15 L29 20 L24 17 L19 20 L20 15 L15 12 L21 11 Z"
                fill="currentColor"
                opacity="0.35"
              />
            )}

            {/* Eyes */}
            {isPaused ? (
              <>
                <path
                  d="M13 21 Q17 24 21 21"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M27 21 Q31 24 35 21"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </>
            ) : mood === 'happy' ? (
              <>
                <path
                  d="M13 22 Q17 16 21 22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <path
                  d="M27 22 Q31 16 35 22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <circle
                  cx="17"
                  cy="21"
                  r={mood === 'thinking' ? '2.4' : '3'}
                  fill="currentColor"
                  className={mood === 'thinking' ? 'animate-bounce' : ''}
                />
                <circle
                  cx="31"
                  cy="21"
                  r={mood === 'thinking' ? '2.4' : '3'}
                  fill="currentColor"
                  className={mood === 'thinking' ? 'animate-bounce' : ''}
                />
              </>
            )}

            {/* Mouth / Beak */}
            {isPaused ? (
              <line
                x1="20"
                y1="31"
                x2="28"
                y2="31"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            ) : mascot === 'owl' ? (
              <polygon points="24,25 21,30 27,30" fill="currentColor" />
            ) : mood === 'alert' ? (
              <circle cx="24" cy="31" r="3" fill="currentColor" />
            ) : mood === 'speaking' ? (
              <ellipse cx="24" cy="30.5" rx="4.5" ry="3" fill="currentColor" />
            ) : (
              <path
                d="M17 29 Q24 35 31 29"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
