import React from 'react';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 'md',
  className = '',
  onClick,
}) => {
  const iconSizes = {
    sm: 'w-8 h-8 text-lg',
    md: 'w-10 h-10 text-xl',
    lg: 'w-12 h-12 text-2xl',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  return (
    <div 
      className={`flex items-center space-x-2.5 cursor-pointer group select-none ${className}`}
      onClick={onClick}
      title="LearnQuest AI"
    >
      {/* Penguin Explorer Vector Icon */}
      <div className={`${iconSizes[size]} rounded-2xl bg-[#18294F] border-b-4 border-[#0F1D38] p-1 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform`}>
        <svg viewBox="0 0 40 40" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* White mask */}
          <path d="M 12 24 C 12 16, 16 12, 20 12 C 24 12, 28 16, 28 24 C 28 32, 25 36, 20 36 C 15 36, 12 32, 12 24 Z" fill="#FFFDF8"/>
          {/* Cap */}
          <path d="M 14 13 C 14 7, 17 5, 20 5 C 23 5, 26 7, 26 13 Z" fill="#43B7F5"/>
          <ellipse cx="20" cy="13" rx="9" ry="2.5" fill="#2AA2E3"/>
          {/* Star badge */}
          <circle cx="20" cy="8.5" r="2" fill="#FFD45A"/>
          {/* Eyes */}
          <circle cx="17" cy="20" r="2" fill="#18294F"/>
          <circle cx="23" cy="20" r="2" fill="#18294F"/>
          <circle cx="16.5" cy="19.5" r="0.7" fill="#FFFFFF"/>
          <circle cx="22.5" cy="19.5" r="0.7" fill="#FFFFFF"/>
          {/* Cheeks */}
          <ellipse cx="14.5" cy="23" rx="1.5" ry="1" fill="#FF8066" opacity="0.7"/>
          <ellipse cx="25.5" cy="23" rx="1.5" ry="1" fill="#FF8066" opacity="0.7"/>
          {/* Beak */}
          <polygon points="18,22 22,22 20,25" fill="#FF9600"/>
        </svg>
      </div>

      <div className="flex items-baseline space-x-1">
        <span className={`font-black ${textSizes[size]} tracking-tight text-[#18294F]`}>
          LearnQuest <span className="text-[#43B7F5]">AI</span>
        </span>
      </div>
    </div>
  );
};
