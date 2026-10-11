import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Award, 
  Sparkles, 
  Zap, 
  ChevronRight, 
  CheckCircle,
  Star,
  Crown
} from 'lucide-react';
import { PenguinExplorer } from './PenguinExplorer';

export type CelebrationType = 'mission_complete' | 'level_up' | 'badge_unlocked' | 'streak_milestone';

interface CelebrationModalProps {
  isOpen: boolean;
  type: CelebrationType;
  title: string;
  subtitle: string;
  xpEarned?: number;
  starsEarned?: number; // 1 to 3
  badgeName?: string;
  levelReached?: number;
  onContinue: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  isOpen,
  type,
  title,
  subtitle,
  xpEarned = 50,
  starsEarned = 3,
  badgeName,
  levelReached,
  onContinue,
}) => {
  const [xpDisplay, setXpDisplay] = useState(0);

  useEffect(() => {
    if (isOpen) {
      // Fire confetti burst
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#43B7F5', '#FF8066', '#FFD45A', '#8CE5C0', '#58CC02'],
        });
      } catch (err) {
        // graceful fallback
      }

      // Animate XP counter
      let count = 0;
      const step = Math.max(1, Math.floor(xpEarned / 20));
      const interval = setInterval(() => {
        count += step;
        if (count >= xpEarned) {
          setXpDisplay(xpEarned);
          clearInterval(interval);
        } else {
          setXpDisplay(count);
        }
      }, 30);

      return () => clearInterval(interval);
    } else {
      setXpDisplay(0);
    }
  }, [isOpen, xpEarned]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#FFF9EF] w-full max-w-md rounded-3xl border-4 border-[#18294F] shadow-duo-navy overflow-hidden text-center p-6 sm:p-8 animate-gentle-bounce">
        
        {/* Cheering Penguin Explorer */}
        <div className="mb-4 flex justify-center">
          <PenguinExplorer 
            mood={type === 'level_up' ? 'levelup' : 'celebrate'} 
            size={140} 
          />
        </div>

        {/* Category Pill */}
        <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-[#E5F6FD] border border-[#43B7F5] text-[#2AA2E3] text-xs font-black uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5 text-[#FFD45A]" />
          <span>
            {type === 'level_up' 
              ? 'Level Up!' 
              : type === 'badge_unlocked' 
              ? 'New Badge Unlocked!' 
              : 'Quest Complete!'}
          </span>
        </div>

        {/* Title */}
        <h2 className="text-2xl sm:text-3xl font-black text-[#18294F] tracking-tight">
          {title}
        </h2>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm text-[#777777] font-semibold mt-1.5 max-w-sm mx-auto leading-relaxed">
          {subtitle}
        </p>

        {/* Stars or Badge Highlight */}
        {starsEarned > 0 && (
          <div className="flex items-center justify-center space-x-2 my-5">
            {[1, 2, 3].map((starIdx) => (
              <div 
                key={starIdx}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 transition-transform duration-300 ${
                  starIdx <= starsEarned
                    ? 'bg-[#FFD45A] text-[#18294F] border-[#E5B833] shadow-duo-sunny scale-110'
                    : 'bg-slate-100 text-[#CBD5E1] border-[#E2E8F0]'
                }`}
              >
                <Star className="w-7 h-7 fill-current stroke-[2.5]" />
              </div>
            ))}
          </div>
        )}

        {badgeName && (
          <div className="bg-white rounded-2xl border-2 border-[#18294F] p-3 my-4 inline-flex items-center space-x-3 shadow-duo-navy">
            <div className="w-10 h-10 rounded-xl bg-[#FFE8E3] border border-[#FF8066] flex items-center justify-center text-[#FF8066]">
              <Crown className="w-6 h-6 fill-current" />
            </div>
            <div className="text-left">
              <span className="text-[10px] font-black uppercase text-[#777777]">Achievement</span>
              <p className="text-sm font-black text-[#18294F]">{badgeName}</p>
            </div>
          </div>
        )}

        {/* XP Counter Box */}
        <div className="bg-white rounded-2xl border-2 border-[#E5E7EB] p-3.5 my-4 flex items-center justify-center space-x-3 shadow-xs">
          <div className="w-9 h-9 rounded-xl bg-[#FFF8DC] border border-[#FFD45A] flex items-center justify-center text-[#E5A500]">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div className="text-left">
            <span className="text-[10px] font-black uppercase text-[#777777]">Adventure Rewards</span>
            <p className="text-lg font-black text-[#18294F]">+{xpDisplay} XP Gained</p>
          </div>
        </div>

        {/* Continue Action */}
        <div className="pt-2">
          <button
            onClick={onContinue}
            className="btn-3d-green w-full py-4 text-sm font-black flex items-center justify-center space-x-2 shadow-duo-green cursor-pointer"
          >
            <span>Continue Adventure</span>
            <ChevronRight className="w-5 h-5 stroke-[3]" />
          </button>
        </div>

      </div>
    </div>
  );
};
