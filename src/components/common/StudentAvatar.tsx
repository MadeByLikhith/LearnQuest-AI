import React from 'react';
import { AvatarConfig, AvatarArchetype } from '../../types';

export const DEFAULT_AVATAR: AvatarConfig = {
  category: 'superhero',
  archetype: 'web_slinger',
  bodyColor: '#EF4444', // Hero Red
  secondaryColor: '#2563EB', // Blue Accent
  headwear: 'superhero_mask',
  outfit: 'superhero_suit',
  accessory: 'web_shooter',
  backpack: 'cape',
  background: 'circuit',
  frame: 'gold',
};

export interface SuperheroArchetypePreset {
  id: AvatarArchetype;
  name: string;
  category: 'superhero' | 'space' | 'fantasy' | 'scientist' | 'robot' | 'animal';
  description: string;
  badge: string;
  config: AvatarConfig;
}

export const ARCHETYPE_PRESETS: SuperheroArchetypePreset[] = [
  {
    id: 'web_slinger',
    name: 'Spider-Web Slinger',
    category: 'superhero',
    description: 'Agile rooftop hero with web shooters, precision agility, and spider-sense.',
    badge: '🕷️ Web Hero',
    config: {
      category: 'superhero',
      archetype: 'web_slinger',
      bodyColor: '#EF4444',
      secondaryColor: '#2563EB',
      headwear: 'superhero_mask',
      outfit: 'superhero_suit',
      accessory: 'web_shooter',
      backpack: 'cape',
      background: 'circuit',
      frame: 'neon',
    },
  },
  {
    id: 'cape_flyer',
    name: 'Solar Caped Champion',
    category: 'superhero',
    description: 'Mighty flying guardian powered by solar energy, wearing a golden S-crest.',
    badge: '⚡ Flying Hero',
    config: {
      category: 'superhero',
      archetype: 'cape_flyer',
      bodyColor: '#1D4ED8',
      secondaryColor: '#EF4444',
      headwear: 'none',
      outfit: 'superhero_suit',
      accessory: 'star_badge',
      backpack: 'cape',
      background: 'sunrise',
      frame: 'gold',
    },
  },
  {
    id: 'armored_hero',
    name: 'High-Tech Iron Knight',
    category: 'superhero',
    description: 'Armored genius inventor equipped with an arc core reactor and flight repulsors.',
    badge: '🛡️ Tech Knight',
    config: {
      category: 'superhero',
      archetype: 'armored_hero',
      bodyColor: '#DC2626',
      secondaryColor: '#F59E0B',
      headwear: 'none',
      outfit: 'cyber_armor',
      accessory: 'laser_tool',
      backpack: 'jetpack',
      background: 'circuit',
      frame: 'gold',
    },
  },
  {
    id: 'lightning_hero',
    name: 'Thunderbolt Speedster',
    category: 'superhero',
    description: 'Super-speed math champion who moves like lightning to solve puzzles.',
    badge: '⚡ Speedster',
    config: {
      category: 'superhero',
      archetype: 'lightning_hero',
      bodyColor: '#EAB308',
      secondaryColor: '#DC2626',
      headwear: 'superhero_mask',
      outfit: 'superhero_suit',
      accessory: 'star_badge',
      backpack: 'none',
      background: 'sunrise',
      frame: 'neon',
    },
  },
  {
    id: 'shield_hero',
    name: 'Star Shield Defender',
    category: 'superhero',
    description: 'Tactical team leader carrying an unbreakable vibranium star shield.',
    badge: '⭐ Defender',
    config: {
      category: 'superhero',
      archetype: 'shield_hero',
      bodyColor: '#2563EB',
      secondaryColor: '#DC2626',
      headwear: 'cap',
      outfit: 'superhero_suit',
      accessory: 'shield',
      backpack: 'cape',
      background: 'gradient_blue',
      frame: 'gold',
    },
  },
  {
    id: 'shadow_ninja',
    name: 'Shadow Infiltration Ninja',
    category: 'superhero',
    description: 'Silent stealth martial artist using smoke tools and agile problem solving.',
    badge: '🥷 Ninja',
    config: {
      category: 'superhero',
      archetype: 'shadow_ninja',
      bodyColor: '#0F172A',
      secondaryColor: '#6366F1',
      headwear: 'ninja_hood',
      outfit: 'cloak',
      accessory: 'compass',
      backpack: 'quiver',
      background: 'galaxy',
      frame: 'diamond',
    },
  },
  {
    id: 'cosmic_explorer',
    name: 'Cosmic Star Voyager',
    category: 'space',
    description: 'Astronaut charting distant galaxies, nebulas, and planetary gravity wells.',
    badge: '🚀 Star Voyager',
    config: {
      category: 'space',
      archetype: 'cosmic_explorer',
      bodyColor: '#0284C7',
      secondaryColor: '#38BDF8',
      headwear: 'space_helmet',
      outfit: 'cyber_armor',
      accessory: 'laser_tool',
      backpack: 'jetpack',
      background: 'galaxy',
      frame: 'diamond',
    },
  },
  {
    id: 'lab_scientist',
    name: 'Quantum Lab Chemist',
    category: 'scientist',
    description: 'Inquisitive researcher mixing chemical solutions and inspecting atoms.',
    badge: '🔬 Scientist',
    config: {
      category: 'scientist',
      archetype: 'lab_scientist',
      bodyColor: '#059669',
      secondaryColor: '#10B981',
      headwear: 'academic',
      outfit: 'lab_coat',
      accessory: 'magnifier',
      backpack: 'none',
      background: 'forest',
      frame: 'gold',
    },
  },
  {
    id: 'bot_buddy',
    name: 'Cyber AI Android',
    category: 'robot',
    description: 'Friendly robotic pair-programmer with holographic sensors and data antennas.',
    badge: '🤖 Cyber Bot',
    config: {
      category: 'robot',
      archetype: 'bot_buddy',
      bodyColor: '#7C3AED',
      secondaryColor: '#06B6D4',
      headwear: 'none',
      outfit: 'cyber_armor',
      accessory: 'laser_tool',
      backpack: 'jetpack',
      background: 'circuit',
      frame: 'neon',
    },
  },
  {
    id: 'penguin_pal',
    name: 'Pip the Explorer Penguin',
    category: 'animal',
    description: 'The brave Arctic navigator guiding school adventurers across fraction oceans.',
    badge: '🐧 Mascot Hero',
    config: {
      category: 'animal',
      archetype: 'penguin_pal',
      bodyColor: '#0284C7',
      secondaryColor: '#F59E0B',
      headwear: 'explorer_hat',
      outfit: 'explorer_vest',
      accessory: 'compass',
      backpack: 'explorer_bag',
      background: 'gradient_blue',
      frame: 'gold',
    },
  },
];

interface StudentAvatarProps {
  avatar?: Partial<AvatarConfig>;
  size?: number;
  className?: string;
  pose?: 'idle' | 'thinking' | 'celebrate' | 'support';
  placardText?: string;
  showPlacard?: boolean;
}

export const StudentAvatar: React.FC<StudentAvatarProps> = ({
  avatar,
  size = 80,
  className = '',
  pose = 'idle',
  placardText,
  showPlacard,
}) => {
  const config: AvatarConfig = {
    ...DEFAULT_AVATAR,
    ...avatar,
  };

  const bodyColor = config.bodyColor || '#EF4444';
  const secondaryColor = config.secondaryColor || '#2563EB';
  const isCorrectPlacard = placardText?.toLowerCase().includes('great job') || pose === 'celebrate';
  const displayText = placardText || (showPlacard ? (pose === 'celebrate' ? 'Great job!' : 'Retry, you can do it!') : null);

  return (
    <div 
      className={`relative inline-flex items-center justify-center select-none ${
        pose === 'celebrate' ? 'animate-bounce' : pose === 'thinking' ? 'animate-pulse' : ''
      } ${className}`}
      style={{ width: size, height: size }}
      aria-label="Student Custom Superhero Avatar"
    >
      {/* Placard Banner held by Avatar */}
      {displayText && (
        <div 
          className="absolute -top-7 -right-6 z-20 flex flex-col items-center pointer-events-none select-none transition-all duration-300"
          style={{ transform: `scale(${Math.max(0.75, Math.min(1.2, size / 80))})` }}
        >
          <div className={`px-2.5 py-1 rounded-xl shadow-md border-2 font-black text-[11px] whitespace-nowrap flex items-center space-x-1 ${
            isCorrectPlacard
              ? 'bg-[#DDF8E8] text-[#15803D] border-[#58CC02]'
              : 'bg-[#FFE4E6] text-[#BE123C] border-[#FB7185]'
          }`}>
            <span>{isCorrectPlacard ? '⭐' : '💪'}</span>
            <span>{displayText}</span>
          </div>
          <div className="w-1 h-3.5 bg-[#92400E] rounded-full -mt-0.5 shadow-xs" />
        </div>
      )}

      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-md"
      >
        <defs>
          <linearGradient id="avatarSkinGrad" x1="20" y1="20" x2="80" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE0BD" />
            <stop offset="100%" stopColor="#F5C696" />
          </linearGradient>
          <linearGradient id="goldFrameGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE07A" />
            <stop offset="50%" stopColor="#FFD45A" />
            <stop offset="100%" stopColor="#E5A500" />
          </linearGradient>
          <linearGradient id="neonFrameGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <linearGradient id="diamondFrameGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="50%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
          <radialGradient id="galaxyBgGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#312E81" />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>
        </defs>

        {/* 1. FRAME & BACKGROUND */}
        {config.frame === 'gold' && (
          <circle cx="50" cy="50" r="47" stroke="url(#goldFrameGrad)" strokeWidth="6" fill="#FFFDF8" />
        )}
        {config.frame === 'neon' && (
          <circle cx="50" cy="50" r="47" stroke="url(#neonFrameGrad)" strokeWidth="6" fill="#F0F9FF" />
        )}
        {config.frame === 'diamond' && (
          <circle cx="50" cy="50" r="47" stroke="url(#diamondFrameGrad)" strokeWidth="6" fill="#FAF5FF" />
        )}
        {config.frame === 'wood' && (
          <circle cx="50" cy="50" r="47" stroke="#78350F" strokeWidth="6" fill="#FFFBEB" />
        )}
        {config.frame === 'stars' && (
          <>
            <circle cx="50" cy="50" r="47" stroke="#B7A4FF" strokeWidth="6" fill="#F8F5FF" />
            <circle cx="15" cy="20" r="3" fill="#FFD45A" />
            <circle cx="85" cy="20" r="3" fill="#FFD45A" />
            <circle cx="50" cy="7" r="3" fill="#FFD45A" />
          </>
        )}
        {config.frame === 'none' && (
          <circle cx="50" cy="50" r="47" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="3" />
        )}

        {/* Background Theme Fill */}
        {config.background === 'galaxy' && (
          <circle cx="50" cy="50" r="44" fill="url(#galaxyBgGrad)" />
        )}
        {config.background === 'circuit' && (
          <>
            <circle cx="50" cy="50" r="44" fill="#0F172A" />
            <path d="M 20 50 H 35 V 35 H 65 V 50 H 80" stroke="#06B6D4" strokeWidth="1" opacity="0.4" />
          </>
        )}
        {config.background === 'sunrise' && (
          <circle cx="50" cy="50" r="44" fill="#FFF7ED" />
        )}
        {config.background === 'forest' && (
          <circle cx="50" cy="50" r="44" fill="#ECFDF5" />
        )}
        {(!config.background || config.background === 'none' || config.background === 'gradient_blue') && (
          <circle cx="50" cy="50" r="44" fill={bodyColor} opacity="0.12" />
        )}

        {/* Cape Backpack (Back Layer) */}
        {config.backpack === 'cape' && (
          <path
            d="M 22 72 Q 10 92 18 96 Q 50 90 82 96 Q 90 92 78 72 Z"
            fill={secondaryColor}
            opacity="0.9"
          />
        )}
        {config.backpack === 'jetpack' && (
          <g>
            <rect x="22" y="66" width="10" height="20" rx="3" fill="#64748B" />
            <rect x="68" y="66" width="10" height="20" rx="3" fill="#64748B" />
            <polygon points="27,86 24,94 30,94" fill="#F59E0B" />
            <polygon points="73,86 70,94 76,94" fill="#F59E0B" />
          </g>
        )}

        {/* 2. BODY & SUIT */}
        <path
          d="M 22 88 C 22 70, 32 66, 50 66 C 68 66, 78 70, 78 88 Z"
          fill={bodyColor}
        />

        {/* Suit Specific Patterns */}
        {config.outfit === 'superhero_suit' && (
          <>
            {/* Superhero Chest Emblem */}
            <path d="M 40 66 L 50 78 L 60 66" fill={secondaryColor} />
            <circle cx="50" cy="74" r="5" fill="#FACC15" />
            <path d="M 50 71 L 51 74 L 50 77 L 49 74 Z" fill="#DC2626" />
          </>
        )}
        {config.outfit === 'cyber_armor' && (
          <>
            {/* Arc Reactor Glow */}
            <circle cx="50" cy="74" r="6" fill="#38BDF8" className="animate-pulse" />
            <circle cx="50" cy="74" r="3" fill="#FFFFFF" />
            <line x1="32" y1="74" x2="42" y2="74" stroke="#94A3B8" strokeWidth="2" />
            <line x1="58" y1="74" x2="68" y2="74" stroke="#94A3B8" strokeWidth="2" />
          </>
        )}
        {config.outfit === 'lab_coat' && (
          <>
            <polygon points="34,68 50,78 66,68 64,88 36,88" fill="#F8FAFC" />
            <line x1="50" y1="78" x2="50" y2="88" stroke="#CBD5E1" strokeWidth="2" />
            <rect x="38" y="76" width="6" height="7" rx="1" fill="#E2E8F0" />
            <line x1="40" y1="74" x2="40" y2="78" stroke="#3B82F6" strokeWidth="1.5" />
          </>
        )}
        {config.outfit === 'explorer_vest' && (
          <>
            <path d="M 42 66 L 50 80 L 58 66" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
            <rect x="28" y="74" width="8" height="9" rx="2" fill="#EA580C" />
            <rect x="64" y="74" width="8" height="9" rx="2" fill="#EA580C" />
          </>
        )}

        {/* 3. HEAD & FACE */}
        <rect x="44" y="56" width="12" height="12" rx="3" fill="url(#avatarSkinGrad)" />
        <circle cx="50" cy="45" r="21" fill="url(#avatarSkinGrad)" />

        {/* Hair Back */}
        <path d="M 29 42 C 29 25, 71 25, 71 42 C 71 47, 67 50, 67 50 C 67 38, 33 38, 33 50 Z" fill="#1E293B" />

        {/* Rosy Cheeks */}
        <ellipse cx="38" cy="51" rx="3.5" ry="2" fill="#FB7185" opacity="0.6" />
        <ellipse cx="62" cy="51" rx="3.5" ry="2" fill="#FB7185" opacity="0.6" />

        {/* Eyes (or Mask) */}
        {config.headwear === 'superhero_mask' ? (
          <>
            {/* Superhero Eye Mask */}
            <path d="M 32 44 Q 41 38 50 44 Q 59 38 68 44 Q 65 52 50 48 Q 35 52 32 44 Z" fill={bodyColor} />
            {/* White Hero Eye Slits */}
            <polygon points="37,44 45,41 43,46" fill="#FFFFFF" />
            <polygon points="63,44 55,41 57,46" fill="#FFFFFF" />
          </>
        ) : config.headwear === 'ninja_hood' ? (
          <>
            {/* Ninja Mask covering lower face */}
            <path d="M 34 45 Q 50 56 66 45 L 64 62 Q 50 66 36 62 Z" fill="#0F172A" />
            <circle cx="42" cy="43" r="2.5" fill="#18294F" />
            <circle cx="58" cy="43" r="2.5" fill="#18294F" />
          </>
        ) : (
          <>
            <circle cx="41" cy="45" r="3.2" fill="#18294F" />
            <circle cx="59" cy="45" r="3.2" fill="#18294F" />
            <circle cx="42" cy="44" r="1.2" fill="#FFFFFF" />
            <circle cx="60" cy="44" r="1.2" fill="#FFFFFF" />
          </>
        )}

        {/* Mouth Expression based on Pose */}
        {pose === 'celebrate' ? (
          <path d="M 43 51 Q 50 60 57 51 Z" fill="#DC2626" />
        ) : pose === 'thinking' ? (
          <circle cx="52" cy="53" r="2.5" fill="#18294F" />
        ) : (
          <path d="M 44 52 Q 50 57 56 52" stroke="#18294F" strokeWidth="2" strokeLinecap="round" fill="none" />
        )}

        {/* 4. HEADWEAR */}
        {config.headwear === 'space_helmet' && (
          <ellipse cx="50" cy="45" rx="24" ry="24" fill="none" stroke="#38BDF8" strokeWidth="3" opacity="0.75" />
        )}
        {config.headwear === 'explorer_hat' && (
          <>
            <path d="M 34 29 C 34 16, 66 16, 66 29 Z" fill="#0284C7" />
            <ellipse cx="50" cy="29" rx="25" ry="6" fill="#0369A1" />
            <circle cx="50" cy="22" r="3.5" fill="#FACC15" />
          </>
        )}
        {config.headwear === 'cap' && (
          <>
            <path d="M 33 30 C 33 17, 67 17, 67 30 Z" fill={secondaryColor} />
            <ellipse cx="50" cy="30" rx="22" ry="4" fill={bodyColor} />
            <path d="M 45 30 Q 68 27 75 33" stroke={bodyColor} strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        )}
        {config.headwear === 'academic' && (
          <>
            <polygon points="50,14 74,23 50,30 26,23" fill="#1E293B" />
            <rect x="42" y="27" width="16" height="5" rx="2" fill="#0F172A" />
            <line x1="50" y1="22" x2="33" y2="28" stroke="#FACC15" strokeWidth="2" strokeLinecap="round" />
            <circle cx="33" cy="29" r="2" fill="#FACC15" />
          </>
        )}

        {/* 5. ACCESSORY */}
        {config.accessory === 'shield' && (
          <g transform="translate(68, 62)">
            <circle cx="10" cy="10" r="11" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="10" cy="10" r="7" fill="#2563EB" />
            <polygon points="10,5 11.5,8.5 15,9 12,11.5 13,15 10,13 7,15 8,11.5 5,9 8.5,8.5" fill="#FFFFFF" />
          </g>
        )}
        {config.accessory === 'web_shooter' && (
          <g transform="translate(68, 68)">
            <rect x="2" y="4" width="14" height="10" rx="3" fill="#DC2626" />
            <circle cx="9" cy="9" r="3" fill="#F8FAFC" />
            <line x1="9" y1="2" x2="9" y2="0" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        )}
        {config.accessory === 'star_badge' && (
          <g transform="translate(68, 66)">
            <circle cx="9" cy="9" r="8" fill="#FACC15" />
            <polygon points="9,4 10.5,7.5 14,8 11,10.5 12,14 9,12 6,14 7,10.5 4,8 7.5,7.5" fill="#B45309" />
          </g>
        )}
        {config.accessory === 'compass' && (
          <g transform="translate(68, 66)">
            <circle cx="9" cy="9" r="8" fill="#FACC15" stroke="#E5B833" strokeWidth="1.5" />
            <polygon points="9,4 11,9 9,14 7,9" fill="#DC2626" />
          </g>
        )}
        {config.accessory === 'magnifier' && (
          <g transform="translate(66, 64)">
            <circle cx="8" cy="8" r="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
            <line x1="12" y1="12" x2="18" y2="18" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  );
};
