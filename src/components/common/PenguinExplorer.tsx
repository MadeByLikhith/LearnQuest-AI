import React from 'react';

export type PenguinMood = 
  | 'idle' 
  | 'wave' 
  | 'greeting'
  | 'celebrate' 
  | 'thinking' 
  | 'encourage' 
  | 'hint' 
  | 'detective' 
  | 'book' 
  | 'levelup';

interface PenguinExplorerProps {
  mood?: PenguinMood;
  size?: number;
  className?: string;
  speechBubble?: string;
  animated?: boolean;
}

/**
  * Pip the Penguin Explorer — Official Mascot of LearnQuest AI
  * 
  * Design:
  * - Deep Navy (#18294F / #0F1D38) body
  * - Creamy white (#FFFDF8) belly & face
  * - Bright orange (#FF9600) beak & webbed feet
  * - Ocean blue (#43B7F5) explorer cap with sunny yellow (#FFD45A) star badge
  * - Coral (#FF8066) explorer backpack straps
  * - Multiple expressive moods for adaptive learning feedback
  */
export const PenguinExplorer: React.FC<PenguinExplorerProps> = ({
  mood = 'wave',
  size = 120,
  className = '',
  speechBubble,
  animated = true,
}) => {
  // Normalize mood aliases
  const activeMood: PenguinMood = mood === 'detective' ? 'hint' : mood === 'greeting' ? 'wave' : mood;

  return (
    <div 
      className={`inline-flex flex-col items-center justify-center select-none ${className}`}
      aria-label={`LearnQuest Mascot: Pip the Penguin Explorer (${activeMood})`}
    >
      {/* Optional Speech Bubble above Pip */}
      {speechBubble && (
        <div className="relative mb-2 px-3 py-1.5 bg-white border-2 border-[#18294F] rounded-2xl shadow-duo-navy text-xs font-black text-[#18294F] animate-fadeIn max-w-[200px] text-center">
          {speechBubble}
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-b-2 border-r-2 border-[#18294F] rotate-45"></div>
        </div>
      )}

      <div 
        style={{ width: size, height: size }}
        className={`relative flex items-center justify-center ${animated ? 'transition-transform duration-300 hover:scale-105' : ''}`}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 160 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm"
        >
          <defs>
            {/* Shading gradients */}
            <linearGradient id="pipBodyGrad" x1="40" y1="35" x2="120" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#253A6B" />
              <stop offset="100%" stopColor="#121F3D" />
            </linearGradient>
            <linearGradient id="pipCapGrad" x1="50" y1="15" x2="110" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#55C5FC" />
              <stop offset="100%" stopColor="#269EDC" />
            </linearGradient>
            <linearGradient id="pipBackpackGrad" x1="25" y1="65" x2="45" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF9580" />
              <stop offset="100%" stopColor="#E8654A" />
            </linearGradient>
            <radialGradient id="pipGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFD45A" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FFD45A" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Levelup / Celebration Golden Aura */}
          {(activeMood === 'levelup' || activeMood === 'celebrate') && (
            <circle cx="80" cy="80" r="70" fill="url(#pipGlow)" className="animate-pulse" />
          )}

          {/* Soft Ground Shadow */}
          <ellipse cx="80" cy="149" rx="44" ry="7.5" fill="#E2E8F0" />

          {/* Backpack (Pouch behind left side) */}
          <rect x="30" y="72" width="16" height="34" rx="7" fill="url(#pipBackpackGrad)" transform="rotate(-6 30 72)" />
          {/* Backpack Pocket Buckle */}
          <rect x="29" y="86" width="6" height="7" rx="2" fill="#FFD45A" transform="rotate(-6 29 86)" />

          {/* Penguin Feet (Bright Orange Webbed Feet) */}
          <ellipse cx="64" cy="144" rx="13" ry="6.5" fill="#FF9600" />
          <ellipse cx="96" cy="144" rx="13" ry="6.5" fill="#FF9600" />
          {/* Toe indent marks */}
          <ellipse cx="58" cy="143" rx="3" ry="4" fill="#E67E00" />
          <ellipse cx="64" cy="142" rx="3" ry="4" fill="#E67E00" />
          <ellipse cx="96" cy="142" rx="3" ry="4" fill="#E67E00" />
          <ellipse cx="102" cy="143" rx="3" ry="4" fill="#E67E00" />

          {/* Main Penguin Body (Plump Pear Silhouette) */}
          <path
            d="M 46 82 C 44 46, 60 30, 80 30 C 100 30, 116 46, 114 82 C 112 120, 106 142, 80 142 C 54 142, 48 120, 46 82 Z"
            fill="url(#pipBodyGrad)"
          />

          {/* White Belly & Face Patch (Signature Penguin Heart/Oval Mask) */}
          <path
            d="M 54 86 C 54 62, 64 45, 80 45 C 96 45, 106 62, 106 86 C 106 116, 96 138, 80 138 C 64 138, 54 116, 54 86 Z"
            fill="#FFFDF7"
          />

          {/* Backpack Straps across front chest */}
          <path d="M 52 74 C 54 88, 56 102, 59 116" stroke="#FF8066" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 100 74 C 98 88, 96 102, 93 116" stroke="#FF8066" strokeWidth="4.5" strokeLinecap="round" />
          {/* Compass Star / Fraction Badge on Chest */}
          <circle cx="80" cy="102" r="10" fill="#43B7F5" />
          <circle cx="80" cy="102" r="8" fill="#18294F" />
          <text 
            x="80" 
            y="106" 
            textAnchor="middle" 
            fill="#FFD45A" 
            fontSize="10" 
            fontWeight="900" 
            fontFamily="Nunito, sans-serif"
          >
            ½
          </text>

          {/* Rosy Cheeks */}
          <ellipse cx="61" cy="74" rx="5" ry="3" fill="#FF8066" opacity="0.55" />
          <ellipse cx="99" cy="74" rx="5" ry="3" fill="#FF8066" opacity="0.55" />

          {/* Eyes based on Mood */}
          {activeMood === 'celebrate' || activeMood === 'levelup' ? (
            <>
              {/* Happy Upward-Curved Eyes */}
              <path d="M 64 66 Q 70 57 76 66" stroke="#18294F" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M 84 66 Q 90 57 96 66" stroke="#18294F" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            </>
          ) : activeMood === 'thinking' ? (
            <>
              {/* Curious Upward-Looking Eyes */}
              <circle cx="70" cy="63" r="7.5" fill="#FFFFFF" stroke="#18294F" strokeWidth="1.5" />
              <circle cx="90" cy="63" r="7.5" fill="#FFFFFF" stroke="#18294F" strokeWidth="1.5" />
              <circle cx="72" cy="61" r="4.5" fill="#18294F" />
              <circle cx="92" cy="61" r="4.5" fill="#18294F" />
              <circle cx="73.5" cy="59.5" r="1.8" fill="#FFFFFF" />
              <circle cx="93.5" cy="59.5" r="1.8" fill="#FFFFFF" />
            </>
          ) : (
            <>
              {/* Big Expressive Cartoon Eyes */}
              <circle cx="70" cy="65" r="8" fill="#FFFFFF" stroke="#18294F" strokeWidth="1.5" />
              <circle cx="90" cy="65" r="8" fill="#FFFFFF" stroke="#18294F" strokeWidth="1.5" />
              <circle cx="71.5" cy="65.5" r="5" fill="#18294F" />
              <circle cx="88.5" cy="65.5" r="5" fill="#18294F" />
              <circle cx="73" cy="63.5" r="2" fill="#FFFFFF" />
              <circle cx="90" cy="63.5" r="2" fill="#FFFFFF" />
            </>
          )}

          {/* Cute Orange Beak */}
          <polygon
            points="73,69 87,69 80,78"
            fill="#FF8A00"
            stroke="#E67300"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Beak highlight */}
          <polygon points="76,70 84,70 80,73" fill="#FFA733" />

          {/* Mouth line underneath when cheering */}
          {(activeMood === 'celebrate' || activeMood === 'encourage' || activeMood === 'wave') && (
            <path d="M 76 77 Q 80 82 84 77" stroke="#18294F" strokeWidth="2" strokeLinecap="round" fill="none" />
          )}

          {/* Explorer Hat / Cap */}
          {/* Hat Dome */}
          <path
            d="M 58 35 C 58 20, 72 14, 80 14 C 88 14, 102 20, 102 35 Z"
            fill="url(#pipCapGrad)"
          />
          {/* Hat Brim */}
          <ellipse cx="80" cy="35" rx="30" ry="7" fill="#43B7F5" />
          <ellipse cx="80" cy="36" rx="27" ry="5" fill="#2AA2E3" />
          {/* Golden Explorer Star Compass Badge */}
          <circle cx="80" cy="24" r="5.5" fill="#FFD45A" />
          <path d="M 80 19 L 81.5 23 L 85 24 L 81.5 25 L 80 29 L 78.5 25 L 75 24 L 78.5 23 Z" fill="#E5A500" />

          {/* Left Wing / Flipper */}
          {activeMood === 'celebrate' || activeMood === 'levelup' ? (
            /* Left arm up in victory */
            <path
              d="M 48 80 C 34 68, 22 52, 28 44 C 34 38, 44 56, 49 70 Z"
              fill="#18294F"
            />
          ) : (
            /* Resting at side */
            <path
              d="M 48 82 C 38 88, 34 102, 40 108 C 45 110, 50 98, 51 90 Z"
              fill="#18294F"
            />
          )}

          {/* Right Wing / Flipper based on Mood */}
          {activeMood === 'wave' && (
            /* Friendly Wave */
            <path
              d="M 112 80 C 124 66, 136 52, 142 60 C 146 66, 134 82, 119 92 Z"
              fill="#18294F"
            />
          )}

          {(activeMood === 'celebrate' || activeMood === 'levelup') && (
            <>
              {/* Both arms up! */}
              <path
                d="M 112 80 C 126 68, 138 52, 132 44 C 126 38, 116 56, 111 70 Z"
                fill="#18294F"
              />
              {/* Sparkles around Pip */}
              <path d="M 142 34 L 144 38 L 148 40 L 144 42 L 142 46 L 140 42 L 136 40 L 140 38 Z" fill="#FFD45A" />
              <path d="M 22 34 L 24 38 L 28 40 L 24 42 L 22 46 L 20 42 L 16 40 L 20 38 Z" fill="#FFD45A" />
              <circle cx="132" cy="72" r="3" fill="#43B7F5" />
              <circle cx="28" cy="72" r="3" fill="#58CC02" />
            </>
          )}

          {activeMood === 'thinking' && (
            <>
              {/* Flipper touching chin */}
              <path
                d="M 112 84 C 118 76, 110 68, 98 74 C 94 77, 102 85, 110 88 Z"
                fill="#18294F"
              />
              {/* Thought Idea Sparkle Bulb */}
              <g transform="translate(124, 22)">
                <circle cx="8" cy="8" r="7" fill="#FFD45A" />
                <rect x="6" y="14" width="4" height="3" rx="1" fill="#E5A500" />
                <path d="M 8 2 L 8 4" stroke="#FF9600" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M 14 8 L 12 8" stroke="#FF9600" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M 2 8 L 4 8" stroke="#FF9600" strokeWidth="1.5" strokeLinecap="round" />
              </g>
            </>
          )}

          {activeMood === 'encourage' && (
            /* Open encouraging wing */
            <path
              d="M 112 84 C 124 78, 134 74, 138 80 C 141 86, 128 94, 116 94 Z"
              fill="#18294F"
            />
          )}

          {activeMood === 'hint' && (
            <>
              {/* Holding Magnifying Glass */}
              <path
                d="M 112 84 C 122 80, 126 84, 122 92 Z"
                fill="#18294F"
              />
              {/* Magnifying Glass */}
              <circle cx="134" cy="74" r="10" stroke="#43B7F5" strokeWidth="3" fill="#E5F6FD" opacity="0.9" />
              <line x1="127" y1="82" x2="119" y2="92" stroke="#FF8066" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="132" cy="72" r="3.5" fill="none" stroke="#2AA2E3" strokeWidth="1.5" />
            </>
          )}

          {activeMood === 'book' && (
            <>
              {/* Holding Math Field Guide */}
              <rect x="110" y="74" width="20" height="24" rx="3" fill="#43B7F5" transform="rotate(-15 110 74)" />
              <rect x="113" y="76" width="14" height="20" rx="2" fill="#FFFFFF" transform="rotate(-15 113 76)" />
              <text x="117" y="90" fontSize="9" fontWeight="900" fill="#18294F" transform="rotate(-15 117 90)">¾</text>
            </>
          )}

          {activeMood === 'idle' && (
            /* Relaxed resting flipper */
            <path
              d="M 112 82 C 122 88, 126 102, 120 108 C 115 110, 110 98, 109 90 Z"
              fill="#18294F"
            />
          )}

          {/* Levelup Trophy or Crown */}
          {activeMood === 'levelup' && (
            <g transform="translate(68, 2)">
              <path d="M 2 8 L 6 0 L 12 5 L 18 0 L 22 8 Z" fill="#FFD45A" stroke="#E5A500" strokeWidth="1" />
              <circle cx="12" cy="10" r="2" fill="#FF8066" />
            </g>
          )}

        </svg>
      </div>
    </div>
  );
};
