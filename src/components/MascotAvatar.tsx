'use client';

import type { GemyMood, MascotId } from '@/lib/gemy/types';

interface MascotAvatarProps {
  mascot: MascotId | string;
  mood?: GemyMood;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: { outer: 'h-11 w-11', svg: 'h-8 w-8' },
  md: { outer: 'h-16 w-16', svg: 'h-12 w-12' },
  lg: { outer: 'h-24 w-24', svg: 'h-18 w-18' },
};

const BG_TINTS: Record<MascotId, string> = {
  dog: 'bg-[#4f323d]',
  mouse: 'bg-[#d98a1c]/25',
  owl: 'bg-[#8e2822]/40',
  cat: 'bg-[#007c75]/35',
  chameleon: 'bg-[#362c22]',
  bear: 'bg-[#4c3045]',
  parrot: 'bg-[#332722]',
  raccoon: 'bg-[#942b29]/35',
  shark: 'bg-[#d98a1c]/25',
};

function normalizeMascot(id: string): MascotId {
  const valid: MascotId[] = [
    'dog',
    'mouse',
    'owl',
    'cat',
    'chameleon',
    'bear',
    'parrot',
    'raccoon',
    'shark',
  ];
  if (valid.includes(id as MascotId)) return id as MascotId;
  if (id === 'fox') return 'cat';
  if (id === 'bot') return 'bear';
  if (id === 'spark') return 'parrot';
  return 'dog';
}

export function MascotAvatar({
  mascot,
  mood = 'idle',
  size = 'md',
}: MascotAvatarProps) {
  const animal = normalizeMascot(mascot);
  const dims = SIZE_CLASSES[size];
  const isPaused = mood === 'paused';

  const statusRing =
    mood === 'thinking'
      ? 'ring-2 ring-[#a8c7fa] animate-pulse'
      : mood === 'speaking'
        ? 'ring-2 ring-[#8cf4c8] animate-pulse'
        : mood === 'happy'
          ? 'ring-2 ring-[#c4eed0]'
          : mood === 'alert'
            ? 'ring-2 ring-[#ffb4ab] animate-pulse'
            : 'ring-1 ring-white/10';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-[26px] ${
        isPaused ? 'bg-[#1f2128] grayscale opacity-60' : BG_TINTS[animal]
      } ${statusRing} ${dims.outer} shadow-md transition-all duration-300 ${
        !isPaused && size === 'lg'
          ? 'animate-[floatSlow_4.5s_ease-in-out_infinite]'
          : ''
      }`}
    >
      {/* Sleeping Zzz */}
      {isPaused && size !== 'sm' && (
        <span className="absolute -top-1.5 -right-1.5 z-10 rounded-full bg-[#2b2f3a] px-1.5 py-0.5 text-[10px] font-bold text-[#c4c6d0] shadow animate-[zzzFloat_2.5s_ease-in-out_infinite]">
          Zzz
        </span>
      )}

      {/* Happy Sparkle */}
      {mood === 'happy' && size !== 'sm' && (
        <span className="absolute -top-1.5 -right-1.5 z-10 text-sm text-[#c4eed0] animate-bounce">
          ✦
        </span>
      )}

      <svg
        viewBox="0 0 64 64"
        className={`${dims.svg} ${!isPaused ? 'animate-[breathe_3.8s_ease-in-out_infinite]' : ''}`}
        aria-hidden="true"
      >
        {/* 1. DOG (Red/Orange geometric dog with wagging tail) */}
        {animal === 'dog' && (
          <g>
            <g
              style={{ transformOrigin: '48px 36px' }}
              className={!isPaused ? 'animate-[wagTail_1.1s_ease-in-out_infinite]' : ''}
            >
              <path d="M46 36 Q56 32 54 20 L48 22 Q50 30 44 32 Z" fill="#ff9f43" />
            </g>
            <rect x="24" y="32" width="24" height="12" rx="4" fill="#ee5253" />
            <rect x="24" y="42" width="6" height="9" rx="2" fill="#ff6b6b" />
            <rect x="42" y="42" width="6" height="9" rx="2" fill="#ff9f43" />
            {/* Snout & head */}
            <path d="M10 25 H26 V36 C18 36 10 33 10 25 Z" fill="#ff6b6b" />
            <circle cx="11" cy="25" r="2.6" fill="#1e272e" />
            {/* Ear */}
            <rect x="22" y="16" width="7" height="12" rx="3.5" fill="#ff9f43" />
            <rect x="26" y="15" width="6" height="11" rx="3" fill="#ee5253" />
            {/* Eye */}
            <circle cx="24" cy="26" r="2.2" fill="#ffffff" />
            <circle
              cx="24"
              cy="26"
              r="1.1"
              fill="#1e272e"
              className={!isPaused ? 'animate-[blink_4s_infinite]' : ''}
            />
          </g>
        )}

        {/* 2. MOUSE (Purple geometric mouse with big round ears) */}
        {animal === 'mouse' && (
          <g>
            <g
              style={{ transformOrigin: '16px 42px' }}
              className={!isPaused ? 'animate-[wagTail_1.6s_ease-in-out_infinite]' : ''}
            >
              <path d="M16 42 Q8 42 7 35" fill="none" stroke="#5f4b8b" strokeWidth="3.5" strokeLinecap="round" />
            </g>
            <path d="M14 44 C14 31 28 24 40 32 C44 35 44 44 40 44 Z" fill="#5f4b8b" />
            <circle cx="32" cy="25" r="9" fill="#8c6bb1" />
            <circle cx="42" cy="27" r="7" fill="#6b519c" />
            {/* Head */}
            <path d="M35 30 L56 36 C54 43 44 45 36 42 Z" fill="#a280d2" />
            <circle cx="56" cy="36" r="2.4" fill="#1e272e" />
            <circle cx="45" cy="35" r="2" fill="#ffffff" />
            <circle cx="45" cy="35" r="1" fill="#1e272e" />
          </g>
        )}

        {/* 3. OWL (Brown geometric owl with big blue eyes) */}
        {animal === 'owl' && (
          <g>
            <polygon points="18,16 25,22 18,26" fill="#2d3436" />
            <polygon points="46,16 39,22 46,26" fill="#2d3436" />
            <polygon points="12,34 20,28 20,40" fill="#dfe6e9" />
            <polygon points="52,34 44,28 44,40" fill="#dfe6e9" />
            <rect x="20" y="18" width="24" height="28" rx="4" fill="#8d6e63" />
            <rect x="32" y="18" width="12" height="28" rx="2" fill="#795548" />
            {/* Big Blue Eyes */}
            <circle cx="26" cy="28" r="6.5" fill="#4fc3f7" />
            <circle cx="38" cy="28" r="6.5" fill="#29b6f6" />
            <g className={!isPaused ? 'animate-[blink_4.5s_infinite]' : ''} style={{ transformOrigin: '32px 28px' }}>
              <circle cx="26" cy="28" r="2.6" fill="#1e272e" />
              <circle cx="38" cy="28" r="2.6" fill="#1e272e" />
              <circle cx="27" cy="27" r="0.9" fill="#ffffff" />
              <circle cx="39" cy="27" r="0.9" fill="#ffffff" />
            </g>
            <polygon points="32,32 28.5,37 35.5,37" fill="#1e272e" />
            {/* Feet */}
            <circle cx="26" cy="48" r="2.2" fill="#2d3436" />
            <circle cx="38" cy="48" r="2.2" fill="#2d3436" />
          </g>
        )}

        {/* 4. CAT (Orange striped curled cat) */}
        {animal === 'cat' && (
          <g>
            <path d="M24 24 C42 20 52 30 50 44 C48 48 34 48 22 48 Z" fill="#e65100" />
            {/* Stripes */}
            <rect x="31" y="24" width="3.5" height="9" rx="1.5" fill="#8e2c00" />
            <rect x="37" y="24" width="3.5" height="10" rx="1.5" fill="#8e2c00" />
            <rect x="44" y="34" width="3.5" height="10" rx="1.5" fill="#8e2c00" />
            {/* Paws */}
            <rect x="13" y="42" width="12" height="6" rx="3" fill="#ff9800" />
            {/* Head */}
            <polygon points="15,24 18,32 23,28" fill="#bf360c" />
            <polygon points="31,24 28,32 23,28" fill="#bf360c" />
            <circle cx="23" cy="34" r="9" fill="#f57c00" />
            <circle cx="20" cy="33" r="2" fill="#ffffff" />
            <circle cx="26" cy="33" r="2" fill="#ffffff" />
            <circle cx="20" cy="33" r="1" fill="#1e272e" />
            <circle cx="26" cy="33" r="1" fill="#1e272e" />
            <polygon points="23,36 21,38.5 25,38.5" fill="#8e2c00" />
          </g>
        )}

        {/* 5. CHAMELEON (Green geometric chameleon with curled tail) */}
        {animal === 'chameleon' && (
          <g>
            <path
              d="M24 20 C42 18 52 30 46 44 C42 50 32 50 32 42 C32 37 38 37 38 41"
              fill="none"
              stroke="#689f38"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path d="M12 31 C14 21 24 17 31 23 L29 33 Z" fill="#8bc34a" />
            <circle cx="22" cy="25" r="4" fill="#ffffff" />
            <circle cx="22" cy="25" r="1.8" fill="#1e272e" />
            {/* Legs */}
            <path d="M22 33 V40 H17" fill="none" stroke="#558b2f" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M34 35 V41 H29" fill="none" stroke="#558b2f" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}

        {/* 6. BEAR (Front-facing geometric beige/brown bear) */}
        {animal === 'bear' && (
          <g>
            {/* Ears */}
            <rect x="16" y="16" width="9" height="9" rx="3" fill="#ffe0b2" />
            <rect x="39" y="16" width="9" height="9" rx="3" fill="#6d4c41" />
            {/* Body/Head */}
            <circle cx="32" cy="34" r="16" fill="#bcaaa4" />
            <path d="M32 18 A16 16 0 0 1 48 34 H32 Z" fill="#8d6e63" />
            <path d="M16 34 A16 16 0 0 0 32 50 V34 Z" fill="#5d4037" />
            {/* Muzzle */}
            <circle cx="32" cy="34" r="8" fill="#ffe0b2" />
            <polygon points="32,35 28,31 36,31" fill="#3e2723" />
            {/* Eyes */}
            <circle cx="24" cy="26" r="1.8" fill="#1e272e" />
            <circle cx="40" cy="26" r="1.8" fill="#1e272e" />
            {/* Paws */}
            <rect x="18" y="47" width="11" height="5" rx="2.5" fill="#ffe0b2" />
            <rect x="35" y="47" width="11" height="5" rx="2.5" fill="#d7ccc8" />
          </g>
        )}

        {/* 7. PARROT (Yellow/Teal geometric parrot) */}
        {animal === 'parrot' && (
          <g>
            <polygon points="24,10 31,18 22,19" fill="#00bfa5" />
            <path d="M22 20 C22 14 34 14 34 24 V44 C26 44 20 38 22 20 Z" fill="#ffd54f" />
            {/* Beak */}
            <path d="M34 18 C43 18 44 28 36 30 Z" fill="#ffb300" />
            {/* Wing */}
            <g
              style={{ transformOrigin: '24px 32px' }}
              className={!isPaused ? 'animate-[wagTail_2.4s_ease-in-out_infinite]' : ''}
            >
              <polygon points="26,28 36,36 22,42 18,34" fill="#26a69a" />
              <polygon points="14,44 26,38 22,50 12,48" fill="#00897b" />
            </g>
            <circle cx="30" cy="20" r="2.2" fill="#ffffff" />
            <circle cx="30" cy="20" r="1.1" fill="#1e272e" />
            <rect x="24" y="47" width="16" height="4" rx="2" fill="#5d4037" />
          </g>
        )}

        {/* 8. RACCOON (Grey/Black masked raccoon with striped tail) */}
        {animal === 'raccoon' && (
          <g>
            {/* Striped tail */}
            <g
              style={{ transformOrigin: '38px 44px' }}
              className={!isPaused ? 'animate-[wagTail_1.5s_ease-in-out_infinite]' : ''}
            >
              <rect x="36" y="40" width="18" height="8" rx="4" fill="#cfd8dc" />
              <rect x="42" y="40" width="3.5" height="8" fill="#263238" />
              <rect x="48" y="40" width="3.5" height="8" fill="#263238" />
            </g>
            <path d="M16 48 C16 38 44 38 44 48 Z" fill="#90a4ae" />
            {/* Ears */}
            <polygon points="18,16 25,22 18,26" fill="#263238" />
            <polygon points="42,16 35,22 42,26" fill="#263238" />
            {/* Face */}
            <rect x="17" y="20" width="26" height="19" rx="7" fill="#b0bec5" />
            {/* Mask */}
            <ellipse cx="24" cy="27" rx="5" ry="4" fill="#263238" />
            <ellipse cx="36" cy="27" rx="5" ry="4" fill="#263238" />
            <circle cx="24" cy="27" r="1.6" fill="#ffffff" />
            <circle cx="36" cy="27" r="1.6" fill="#ffffff" />
            <ellipse cx="30" cy="31" rx="3.5" ry="2" fill="#1e272e" />
          </g>
        )}

        {/* 9. SHARK (Blue geometric swimming shark) */}
        {animal === 'shark' && (
          <g className={!isPaused ? 'animate-[swimGlide_2.2s_ease-in-out_infinite]' : ''}>
            {/* Dorsal fin */}
            <path d="M28 29 L33 17 L41 29 Z" fill="#29b6f6" />
            {/* Tail */}
            <polygon points="10,29 19,33 19,37 10,41" fill="#4fc3f7" />
            {/* Body */}
            <path d="M18 31 H54 C52 40 42 43 26 41 L18 37 Z" fill="#3f51b5" />
            <path d="M26 35 H46 L42 42 H28 Z" fill="#4fc3f7" />
            {/* Eye */}
            <circle cx="46" cy="34" r="1.8" fill="#1e272e" />
          </g>
        )}
      </svg>
    </div>
  );
}
