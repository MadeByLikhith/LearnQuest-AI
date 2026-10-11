import { Question, SubjectId, Difficulty } from './index';

export interface BikeModel {
  id: string;
  name: string;
  category: 'sport' | 'street' | 'touring' | 'adventure';
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  specs: {
    topSpeed: number;     // in km/h, e.g. 175
    acceleration: number; // 1-10
    handling: number;     // 1-10
  };
  description: string;
  badge: string;
}

export interface RiderAvatar {
  id: string;
  name: string;
  suitColor: string;
  helmetColor: string;
  visorColor: string;
  accentColor: string;
  description: string;
  tagline: string;
}

export interface CheckpointData {
  id: string;
  sequenceNumber: number; // 1 to 15+
  trackProgress: number;  // 0.0 to 1.0 along the spline
  question: Question;
  position: { x: number; y: number; z: number };
  tangent: { x: number; y: number; z: number };
  status: 'locked' | 'approaching' | 'active_question' | 'completed';
  attemptsCount: number;
  isFirstAttemptCorrect: boolean;
  completedAt?: string;
  userAnswer?: string;
}

export type CheckpointRaceState =
  | 'RACING'
  | 'APPROACHING_CHECKPOINT'
  | 'BRAKING_FOR_CHECKPOINT'
  | 'STOPPED_AT_CHECKPOINT'
  | 'QUIZ_ACTIVE'
  | 'WRONG_ANSWER_EXPLANATION'
  | 'CORRECT_ANSWER'
  | 'BARRIER_OPENING'
  | 'RESUMING_RACE'
  | 'RACE_COMPLETED';

export interface RacingDiagnostics {
  raceState: CheckpointRaceState;
  checkpointId: string;
  checkpointSequence: number;
  totalCheckpoints: number;
  trackProgress: number;
  stopLineProgress: number;
  distanceToStopMeters: number;
  speedKmH: number;
  worldPosition: { x: number; y: number; z: number };
  isMovementLocked: boolean;
  isQuizActive: boolean;
  barrierHeight: number;
  barrierColor: string;
}

export interface RacingCanvasHandle {
  submitAnswerResult: (isCorrect: boolean) => void;
  retryQuestion: () => void;
  startBarrierOpening: () => void;
  resetRace: () => void;
  getAuthoritativeState: () => {
    state: CheckpointRaceState;
    currentCheckpointIndex: number;
    trackProgress: number;
    currentSpeed: number;
    isMovementLocked: boolean;
  };
}

export interface RaceSessionState {
  sessionId: string;
  userId: string;
  classGrade: string;
  subjectId: SubjectId;
  topicId: string;
  topicName: string;
  difficulty: Difficulty;
  selectedBikeId: string;
  selectedRiderId: string;
  currentCheckpointIndex: number;
  completedCheckpointIds: string[];
  checkpoints: CheckpointData[];
  score: number;
  xpEarned: number;
  elapsedTime: number; // in seconds
  totalAttempts: number;
  correctAnswers: number;
  isFinished: boolean;
  savedTrackProgress?: number;
  checkpointRaceState?: CheckpointRaceState;
  savedAt: string;
}

export const AVAILABLE_BIKES: BikeModel[] = [
  {
    id: 'apex-ninja-1000',
    name: 'Apex Ninja 1000',
    category: 'sport',
    primaryColor: '#10B981', // Sport Green (Reference 1)
    secondaryColor: '#18294F',
    accentColor: '#34D399',
    specs: {
      topSpeed: 175,
      acceleration: 9,
      handling: 8,
    },
    description: 'High-revving aerodynamic sport bike with lightning-fast acceleration and precision cornering.',
    badge: 'Track Beast',
  },
  {
    id: 'phantom-blade-750',
    name: 'Phantom Blade 750',
    category: 'street',
    primaryColor: '#F59E0B', // Racing Yellow/Gold (Reference 2)
    secondaryColor: '#1E293B',
    accentColor: '#FBBF24',
    specs: {
      topSpeed: 162,
      acceleration: 8,
      handling: 10,
    },
    description: 'Agile naked street racer tuned for sharp chicane turns and responsive low-end torque.',
    badge: 'Chicane King',
  },
  {
    id: 'blaze-super-900',
    name: 'Blaze Super 900',
    category: 'touring',
    primaryColor: '#EA580C', // Racing Orange (Reference 3)
    secondaryColor: '#FFFFFF',
    accentColor: '#FB923C',
    specs: {
      topSpeed: 168,
      acceleration: 8,
      handling: 9,
    },
    description: 'Dual-exhaust high-speed tourer equipped for long straights and smooth high-speed stability.',
    badge: 'Long-Run Pro',
  },
  {
    id: 'cyber-volt-1200',
    name: 'Cyber Volt 1200',
    category: 'adventure',
    primaryColor: '#0284C7', // Electric Blue
    secondaryColor: '#0F172A',
    accentColor: '#38BDF8',
    specs: {
      topSpeed: 158,
      acceleration: 10,
      handling: 9,
    },
    description: 'All-terrain futuristic hyper-bike with instant electric torque and stability on curbed chicanes.',
    badge: 'All-Terrain',
  },
];

export const AVAILABLE_RIDERS: RiderAvatar[] = [
  {
    id: 'rider-speed-green',
    name: 'Ace Maverick',
    suitColor: '#10B981', // Green suit from Ref 1
    helmetColor: '#18294F',
    visorColor: '#10B981',
    accentColor: '#FFFFFF',
    description: 'Green aeroleather racing suit with speed stripes and reinforced knee sliders.',
    tagline: 'Precision & Speed',
  },
  {
    id: 'rider-volt-yellow',
    name: 'Zara Lightning',
    suitColor: '#EAB308', // Yellow/black suit from Ref 2
    helmetColor: '#1E293B',
    visorColor: '#FDE047',
    accentColor: '#000000',
    description: 'Yellow and carbon fiber track suit tailored for aggressive knee-down cornering.',
    tagline: 'Curve Master',
  },
  {
    id: 'rider-blaze-orange',
    name: 'Rico Flame',
    suitColor: '#EA580C', // Orange suit from Ref 3
    helmetColor: '#FFFFFF',
    visorColor: '#FB923C',
    accentColor: '#1E293B',
    description: 'High-visibility racing orange leathers with dual aerodynamic shoulder fins.',
    tagline: 'High Speed Explorer',
  },
  {
    id: 'rider-cyber-blue',
    name: 'Nova Cyber',
    suitColor: '#0284C7', // Blue suit
    helmetColor: '#0F172A',
    visorColor: '#38BDF8',
    accentColor: '#F8FAFC',
    description: 'Neon-infused futuristic rider suit with active holographic telemetry display.',
    tagline: 'Techno Racer',
  },
  {
    id: 'rider-penguin-special',
    name: 'Captain Pip (Mascot)',
    suitColor: '#43B7F5', // LearnQuest Penguin Explorer Blue
    helmetColor: '#FFC800',
    visorColor: '#FFFFFF',
    accentColor: '#FF9600',
    description: 'Official LearnQuest AI mascot racing gear with penguin crest and golden visor.',
    tagline: 'Mastery Champion',
  },
];
