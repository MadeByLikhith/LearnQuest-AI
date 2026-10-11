import { Mission } from '../types';

export const MISSIONS: Mission[] = [
  {
    id: 'm1',
    sequence_number: 1,
    title: 'Mission 1: Fraction Explorer',
    short_title: 'Fraction Explorer',
    description: 'Master the foundation: numerators, denominators, and visual fraction representations.',
    learning_objective: 'Identify numerator as parts taken, denominator as total equal parts, and interpret shaded visuals.',
    mastery_threshold: 0.8, // 80% accuracy
    min_questions: 5,
    icon: 'Compass',
    color: 'teal',
    badge_name: 'Explorer Crest',
  },
  {
    id: 'm2',
    sequence_number: 2,
    title: 'Mission 2: Fraction Challenge',
    short_title: 'Fraction Challenge',
    description: 'Level up: compare fractions with common/different denominators and discover equivalent fractions.',
    learning_objective: 'Determine equivalent fractions by scaling and accurately compare fraction magnitudes.',
    mastery_threshold: 0.8, // 80% accuracy
    min_questions: 5,
    icon: 'Target',
    color: 'blue',
    badge_name: 'Equivalence Master',
  },
  {
    id: 'm3',
    sequence_number: 3,
    title: 'Mission 3: Real-Life Fraction Quest',
    short_title: 'Real-Life Quest',
    description: 'Apply fractions to everyday adventures: sharing food, cooking recipes, and measuring quantities.',
    learning_objective: 'Solve real-world division and fractional sharing problems using mathematical reasoning.',
    mastery_threshold: 0.8, // 80% accuracy
    min_questions: 5,
    icon: 'Sparkles',
    color: 'amber',
    badge_name: 'Mastery Champion',
  },
];
