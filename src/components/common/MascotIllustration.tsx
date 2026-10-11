import React from 'react';
import { PenguinExplorer, PenguinMood } from './PenguinExplorer';

export type MascotMood = PenguinMood;

interface MascotIllustrationProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
  speechBubble?: string;
}

/**
 * MascotIllustration — Aliased to Pip the Penguin Explorer
 * Replaces the previous green mascot across all existing components.
 */
export const MascotIllustration: React.FC<MascotIllustrationProps> = ({
  mood = 'wave',
  size = 120,
  className = '',
  speechBubble,
}) => {
  return (
    <PenguinExplorer
      mood={mood}
      size={size}
      className={className}
      speechBubble={speechBubble}
    />
  );
};

export default MascotIllustration;
