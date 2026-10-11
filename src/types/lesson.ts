import { SubjectId, Difficulty, CurriculumTopic } from './index';

export type LessonStepType = 
  | 'discover' 
  | 'explore' 
  | 'worked_example' 
  | 'real_world' 
  | 'practice' 
  | 'start_race';

export interface WorkedExampleStep {
  stepNumber: number;
  explanation: string;
  mathExpression?: string;
  highlightKey?: string;
}

export interface PracticeQuizQuestion {
  id: string;
  questionText: string;
  options: Array<{ id: string; text: string }>;
  correctOptionId: string;
  explanation: string;
  hint: string;
  visualType?: string;
  visualProps?: Record<string, any>;
}

export interface LessonStep {
  id: string;
  stepNumber: number; // 1 to 6
  stepType: LessonStepType;
  title: string;
  subtitle: string;
  conceptSummary: string;
  visualType: string;
  interactiveProps?: Record<string, any>;
  workedExample?: {
    problemStatement: string;
    steps: WorkedExampleStep[];
    finalAnswer: string;
  };
  realWorldConnection?: {
    headline: string;
    scenario: string;
    realWorldExample: string;
    takeaway: string;
    iconEmoji: string;
  };
  practiceQuestion?: PracticeQuizQuestion;
}

export interface TopicLesson {
  topicId: string;
  subjectId: SubjectId;
  classGrade: string;
  title: string;
  subtitle: string;
  curriculumReference: string;
  learningObjectives: string[];
  estimatedMinutes: number;
  difficultyLevel: 'Explorer' | 'Challenger' | 'Mastery';
  steps: LessonStep[];
}

export interface TopicLessonProgress {
  learnerId: string;
  topicId: string;
  lastVisitedStep: number;
  completedSteps: number[];
  interactiveCompleted: boolean;
  practiceAttempted: boolean;
  practiceCorrect: boolean;
  isLessonCompleted: boolean;
  updatedAt: string;
}
