'use client';

import type { GemyMood, MascotId } from '@/lib/gemy/types';

interface MascotAvatarProps {
  mascot: MascotId;
  mood?: GemyMood;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: { outer: 'h-11 w-11', svg: 'h-7 w-7' },
  md: { outer: 'h-16 w-16', svg: 'h-10 w-10' },
  lg: { outer: 'h-24 w-24', svg: 'h-16 w-16' },
};

const MASCOT_PALETTES: Record<
  MascotId,
  { surface: string; ring: string; glow: string; fill: string }
> = {
  orb: {
    surface: 'from-[#282b45] to-[#191c2e]',
    ring: 'from-[#a8c7fa] via-[#d0bcff] to-[#7fcfff]',
    glow: 'bg-[#a8c7fa]/30',
    fill: '#d0bcff',
  },
  fox: {
    surface: 'from-[#3a251d] to-[#231612]',
    ring: 'from-[#ffb787] via-[#ff897d] to-[#ffdcc3]',
    glow: 'bg-[#ffb787]/30',
    fill: '#ffb787',
  },
  owl: {
    surface: 'from-[#1a332b] to-[#11211c]',
    ring: 'from-[#8cf4c8] via-[#a8c7fa] to-[#c4eed0]',
    glow: 'bg-[#8cf4c8]/30',
    fill: '#8cf4c8',
  },
  bot: {
    surface: 'from-[#1d2b3a] to-[#131d28]',
    ring: 'from-[#7fcfff] via-[#a8c7fa] to-[#c2e7ff]',
    glow: 'bg-[#7fcfff]/30',
    fill: '#a8c7fa',
  },
  spark: {
    surface: 'from-[#382135] to-[#221420]',
    ring: 'from-[#f2b8b5] via-[#efb8c8] to-[#ffd8e4]',
    glow: 'bg-[#efb8c8]/30',
    fill: '#efb8c8',
  },
};

export function MascotAvatar({
  mascot,
  mood = 'idle',
  size = 'md',
}: MascotAvatarProps) {
  const palette = MASCOT_PALETTES[mascot] ?? MASCOT_PALETTES.orb;
  const dims = SIZE_CLASSES[size];
  const isPaused = mood === 'paused';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center ${dims.outer} ${
        !isPaused && size === 'lg'
          ? 'animate-[floatSlow_4.5s_ease-in-out_infinite]'
          : ''
      }`}
    >
      {/* Material You Soft Ambient Glow */}
      <div
        className={`absolute inset-1 rounded-full blur-lg transition-all duration-500 ${
          isPaused
            ? 'bg-slate-600/10'
            : mood === 'thinking' || mood === 'speaking'
              ? `${palette.glow} scale-125 animate-pulse`
              : mood === 'happy'
                ? 'bg-[#c4eed0]/40 scale-115'
                : mood === 'alert'
                  ? 'bg-[#ffb4ab]/45 scale-115 animate-pulse'
                  : palette.glow
        }`}
      />

      {/* Sleeping Zzz badge when paused */}
      {isPaused && size !== 'sm' && (
        <span className="absolute -top-1 -right-1 z-10 rounded-full bg-[#2b2f3a] px-1.5 py-0.5 text-[10px] font-bold text-[#c4c6d0] shadow animate-[zzzFloat_2.5s_ease-in-out_infinite]">
          Zzz
        </span>
      )}

      {/* Happy sparkles */}
      {mood === 'happy' && size !== 'sm' && (
        <span className="absolute -top-1 -right-1 z-10 text-sm animate-bounce">
          ✦
        </span>
      )}

      {/* Outer Tonal Ring */}
      <div
        className={`relative flex h-full w-full items-center justify-center rounded-full bg-gradient-to-tr ${
          isPaused ? 'from-[#363945] to-[#262933]' : palette.ring
        } p-[2.5px] shadow-lg transition-all duration-500`}
      >
        {/* Inner 3D-lit Surface */}
        <div
          className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-b ${
            isPaused ? 'from-[#1f2128] to-[#16181d]' : palette.surface
          }`}
        >
          {/* Specular top highlight for depth */}
          <div className="pointer-events-none absolute top-1 left-1/2 h-1/3 w-2/3 -translate-x-1/2 rounded-full bg-white/10 blur-[2px]" />

          <svg
            viewBox="0 0 48 48"
            className={`${dims.svg} relative z-10 ${
              isPaused ? 'text-[#74777f]' : 'text-[#f2f2f7]'
            } ${!isPaused ? 'animate-[breathe_3.8s_ease-in-out_infinite]' : ''}`}
            aria-hidden="true"
          >
            {/* Mascot Character Silhouettes */}
            {mascot === 'fox' && (
              <>
                <polygon
                  points="9,19 14,6 22,14"
                  fill={isPaused ? '#5e6168' : palette.fill}
                  opacity="0.9"
                />
                <polygon
                  points="39,19 34,6 26,14"
                  fill={isPaused ? '#5e6168' : palette.fill}
                  opacity="0.9"
                />
              </>
            )}

            {mascot === 'owl' && (
              <>
                <path
                  d="M10 15 L15 8 L20 14"
                  fill="none"
                  stroke={isPaused ? '#5e6168' : palette.fill}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M38 15 L33 8 L28 14"
                  fill="none"
                  stroke={isPaused ? '#5e6168' : palette.fill}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx="17"
                  cy="21"
                  r="6.5"
                  fill="none"
                  stroke={isPaused ? '#5e6168' : palette.fill}
                  strokeWidth="2"
                  opacity="0.65"
                />
                <circle
                  cx="31"
                  cy="21"
                  r="6.5"
                  fill="none"
                  stroke={isPaused ? '#5e6168' : palette.fill}
                  strokeWidth="2"
                  opacity="0.65"
                />
              </>
            )}

            {mascot === 'bot' && (
              <>
                <line
                  x1="24"
                  y1="6"
                  x2="24"
                  y2="12"
                  stroke={isPaused ? '#5e6168' : palette.fill}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle
                  cx="24"
                  cy="5.5"
                  r="2.4"
                  fill={isPaused ? '#5e6168' : palette.fill}
                />
                <rect
                  x="9"
                  y="12"
                  width="30"
                  height="24"
                  rx="9"
                  fill="none"
                  stroke={isPaused ? '#5e6168' : palette.fill}
                  strokeWidth="2.2"
                  opacity="0.6"
                />
              </>
            )}

            {mascot === 'spark' && (
              <path
                d="M24 4 L27.5 10.5 L34 11.5 L29 15.5 L30 21 L24 18 L18 21 L19 15.5 L14 11.5 L20.5 10.5 Z"
                fill={isPaused ? '#5e6168' : palette.fill}
                opacity="0.45"
              />
            )}

            {/* Expressive Eyes with natural blink */}
            <g
              style={{ transformOrigin: '24px 21px' }}
              className={!isPaused && mood === 'idle' ? 'animate-[blink_4.8s_infinite]' : ''}
            >
              {isPaused ? (
                <>
                  <path
                    d="M13 21 Q17 24.5 21 21"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M27 21 Q31 24.5 35 21"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </>
              ) : mood === 'happy' ? (
                <>
                  <path
                    d="M13 22 Q17 15 21 22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M27 22 Q31 15 35 22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <>
                  <ellipse
                    cx="17"
                    cy="21"
                    rx="3"
                    ry={mood === 'thinking' ? '2.4' : '3.4'}
                    fill="currentColor"
                    className={mood === 'thinking' ? 'animate-bounce' : ''}
                  />
                  <ellipse
                    cx="31"
                    cy="21"
                    rx="3"
                    ry={mood === 'thinking' ? '2.4' : '3.4'}
                    fill="currentColor"
                    className={mood === 'thinking' ? 'animate-bounce' : ''}
                  />
                  {/* Eye catchlights */}
                  <circle cx="18" cy="19.6" r="1" fill="#111318" />
                  <circle cx="32" cy="19.6" r="1" fill="#111318" />
                </>
              )}
            </g>

            {/* Expressive Mouth */}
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
              <polygon points="24,25 21,30 27,30" fill={palette.fill} />
            ) : mood === 'alert' ? (
              <circle cx="24" cy="31" r="3" fill="#ffb4ab" />
            ) : mood === 'speaking' ? (
              <g style={{ transformOrigin: '24px 31px' }}>
                <rect
                  x="17"
                  y="29"
                  width="2.5"
                  height="5"
                  rx="1.2"
                  fill="currentColor"
                  className="animate-[speakBar_0.45s_ease-in-out_infinite]"
                />
                <rect
                  x="22.7"
                  y="28"
                  width="2.5"
                  height="7"
                  rx="1.2"
                  fill="currentColor"
                  className="animate-[speakBar_0.35s_ease-in-out_infinite]"
                />
                <rect
                  x="28.5"
                  y="29"
                  width="2.5"
                  height="5"
                  rx="1.2"
                  fill="currentColor"
                  className="animate-[speakBar_0.5s_ease-in-out_infinite]"
                />
              </g>
            ) : (
              <path
                d="M17.5 29.5 Q24 35 30.5 29.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
