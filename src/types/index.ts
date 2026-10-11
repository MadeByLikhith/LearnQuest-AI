export type SubjectId = 'mathematics' | 'science' | 'computers';

export type Concept = string;

export type Difficulty = 'easy' | 'medium' | 'hard';

export type AssessmentType = 'diagnostic' | 'mission' | 'practice' | 'pre_test' | 'post_test' | 'quiz_set';

export interface QuestionOption {
  id: string;
  text: string;
  fractionNumerator?: number;
  fractionDenominator?: number;
}

export type VisualDiagramType = 
  | 'fraction_bar'
  | 'pizza_circle'
  | 'pizza_slice_breakdown'
  | 'grid'
  | 'number_line'
  | 'context_item'
  | 'algebra_balance'
  | 'geometry_angles'
  | 'geometry_perimeter_area'
  | 'water_cycle'
  | 'electric_circuit'
  | 'magnet_poles'
  | 'plant_structure'
  | 'light_shadow'
  | 'computer_io'
  | 'cpu_dataflow'
  | 'algorithm_flowchart'
  | 'geometry_angle'
  | 'matter_particles'
  | 'chemical_reactions';

export interface QuestionVisual {
  type: VisualDiagramType;
  numerator?: number;
  denominator?: number;
  secondaryNumerator?: number;
  secondaryDenominator?: number;
  title?: string;
  labels?: string[];
  unit?: string;
  // Pizza details
  eatenSlices?: number;
  totalSlices?: number;
  // Algebra & Geometry details
  balanceLeft?: string;
  balanceRight?: string;
  angleDegrees?: number;
  angleType?: 'acute' | 'right' | 'obtuse';
  width?: number;
  height?: number;
  // Science & Computer metadata
  diagramState?: 'open_switch' | 'closed_switch' | 'attract' | 'repel' | 'opaque_shadow' | 'input_highlight' | 'output_highlight';
  customCaption?: string;
  steps?: string[];
}

export interface Question {
  id: string;
  mission_id?: string;
  subject_id?: SubjectId;
  topic_id?: string;
  set_id?: string;
  concept: Concept;
  concept_display_name: string;
  question_text: string;
  visual?: QuestionVisual;
  options: QuestionOption[];
  correct_option: string;
  explanation: string;
  misconceptions?: Record<string, string>; // Maps option id to specific misconception explanation
  hint: string;
  difficulty: Difficulty;
  question_type: 'multiple_choice';
  // 5-step visual remediation
  remediation?: {
    whatWentWrong: string;
    visualExplanation: string;
    stepByStep: string[];
    realWorldConnection: string;
    retryQuestion: {
      question_text: string;
      options: QuestionOption[];
      correct_option: string;
      explanation: string;
    };
  };
}

export interface CurriculumTopic {
  id: string;
  subject_id: SubjectId;
  class_grade: string; // 'Class 6'
  chapter_number: number;
  name: string;
  short_name: string;
  description: string;
  curriculum_source: 'NCERT' | 'Supplementary';
  curriculum_reference?: string;
  learning_objectives: string[];
  icon: string;
  color: string;
  bg_gradient: string;
  accent_color: string;
  question_sets: string[]; // ids of available sets
  prerequisites?: string[];
}

export interface QuestionSet {
  id: string;
  topic_id: string;
  subject_id: SubjectId;
  class_grade: string;
  difficulty: Difficulty;
  set_label: string; // 'Set A' | 'Set B' | 'Set C'
  title: string;
  description: string;
  question_count: number;
  estimated_minutes: number;
  xp_reward: number;
  is_unlocked: boolean;
}

export interface Mission {
  id: string;
  sequence_number: number;
  title: string;
  short_title: string;
  description: string;
  learning_objective: string;
  mastery_threshold: number; // e.g. 0.80 for 80%
  min_questions: number;
  icon: string;
  color: string;
  badge_name: string;
  subject_id?: SubjectId;
  topic_id?: string;
}

export interface Attempt {
  id: string;
  learner_id: string;
  question_id: string;
  mission_id?: string;
  subject_id?: SubjectId;
  topic_id?: string;
  concept: Concept;
  selected_option: string;
  is_correct: boolean;
  isCorrect: boolean;
  hint_used: boolean;
  assessment_type: AssessmentType;
  attempted_at: string;
  misconception_identified?: string;
  difficulty?: Difficulty;
}

export interface StudentProgress {
  id?: string;
  learner_id: string;
  mission_id: string;
  questions_attempted: number;
  questions_correct: number;
  accuracy: number;
  mastery_status: 'locked' | 'available' | 'in_progress' | 'mastered' | 'needs_practice';
  updated_at: string;
}

export type AvatarCategory = 
  | 'superhero'
  | 'space'
  | 'fantasy'
  | 'scientist'
  | 'robot'
  | 'animal';

export type AvatarArchetype = 
  | 'web_slinger'
  | 'cape_flyer'
  | 'armored_hero'
  | 'lightning_hero'
  | 'cosmic_explorer'
  | 'shield_hero'
  | 'shadow_ninja'
  | 'elemental_hero'
  | 'cyber_hero'
  | 'star_pilot'
  | 'space_cadet'
  | 'magic_wizard'
  | 'valiant_knight'
  | 'lab_scientist'
  | 'bot_buddy'
  | 'penguin_pal'
  | 'brave_lion'
  | 'wise_owl';

export interface AvatarConfig {
  category?: AvatarCategory;
  archetype?: AvatarArchetype;
  bodyColor: string; // '#18294F', '#43B7F5', '#FF8066', '#FFD45A', '#8CE5C0', '#B7A4FF'
  secondaryColor?: string;
  headwear: string; // 'none' | 'explorer_hat' | 'cap' | 'crown' | 'beanie' | 'academic' | 'superhero_mask' | 'ninja_hood' | 'space_helmet'
  outfit: string; // 'explorer_vest' | 'hoodie' | 'cloak' | 'uniform' | 'superhero_suit' | 'cyber_armor' | 'lab_coat'
  accessory: string; // 'none' | 'compass' | 'wand' | 'magnifier' | 'star_badge' | 'web_shooter' | 'laser_tool' | 'shield'
  backpack?: string; // 'none' | 'explorer_bag' | 'jetpack' | 'cape' | 'quiver'
  background?: string; // 'none' | 'gradient_blue' | 'galaxy' | 'forest' | 'circuit' | 'sunrise'
  frame: string; // 'none' | 'wood' | 'gold' | 'neon' | 'stars' | 'diamond'
}

export type UserRole = 'student' | 'teacher' | 'parent';

export interface LearnerProfile {
  id: string;
  email?: string;
  display_name: string;
  role: UserRole;
  age?: number;
  grade?: string; // e.g. 'Class 6'
  school_name?: string;
  preferred_language: 'en' | 'te';
  created_at: string;
  updated_at?: string;
  avatar_color?: string;
  avatar?: AvatarConfig;
  student_code?: string; // Unique code for linking parent accounts e.g. 'EXP-7491'
  // Teacher-specific fields
  subject_taught?: string;
  classes_taught?: string[];
  // Parent-specific fields
  relationship?: string;
  linked_student_ids?: string[];
  // Gamification metrics
  xp?: number;
  level?: number;
  streak?: number;
  unlocked_badges?: string[];
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'quiz' | 'mastery' | 'streak' | 'exploration' | 'subject';
  color: string;
  requirement: string;
}

export interface ConceptMasterySummary {
  concept: Concept;
  concept_name: string;
  questions_attempted: number;
  questions_correct: number;
  accuracy: number;
  status: 'Mastered' | 'Practicing' | 'Needs Support';
  common_misconception?: string;
  recommended_action?: string;
}

export interface AdaptiveRecommendation {
  type: 'hint' | 'easier_question' | 'harder_question' | 'reteach' | 'continue';
  concept: Concept;
  reason: string;
  suggestedDifficulty?: Difficulty;
}

export interface PrePostTestComparison {
  preTestAccuracy: number;
  postTestAccuracy: number;
  percentagePointGain: number;
  preQuestionsAttempted: number;
  postQuestionsAttempted: number;
  conceptsImproved: string[];
  conceptsNeedingPractice: string[];
  completed: boolean;
}
