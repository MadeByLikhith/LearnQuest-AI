import { Attempt, Concept, ConceptMasterySummary, Difficulty, Question, AdaptiveRecommendation } from '../types';

export const MASTERY_THRESHOLD = 0.8; // 80% accuracy
export const MIN_MISSION_QUESTIONS = 5;

export const CONCEPT_NAMES: Record<Concept, string> = {
  numerator_denominator: 'Numerator & Denominator',
  visual_representation: 'Visual Fractions & Area Models',
  equivalent_fractions: 'Equivalent Fractions',
  comparing_fractions: 'Comparing Fractions',
  real_world_application: 'Real-World Word Problems',
};

/**
 * Analyzes a student's answer and extracts misconception and adaptive recommendation
 */
export function analyzeAnswerAttempt(
  question: Question,
  selectedOptionId: string,
  hintUsed: boolean,
  history: Attempt[]
): {
  isCorrect: boolean;
  misconceptionExplanation?: string;
  adaptiveRecommendation: AdaptiveRecommendation;
} {
  const isCorrect = selectedOptionId === question.correct_option;
  let misconceptionExplanation: string | undefined = undefined;

  if (!isCorrect && question.misconceptions && question.misconceptions[selectedOptionId]) {
    misconceptionExplanation = question.misconceptions[selectedOptionId];
  }

  // Count past errors for this specific concept
  const conceptHistory = history.filter(a => a.concept === question.concept);
  const recentConceptErrors = conceptHistory.slice(-3).filter(a => !a.isCorrect).length;

  let adaptiveRecommendation: AdaptiveRecommendation;

  if (isCorrect) {
    const recentCorrectStreak = conceptHistory.slice(-2).filter(a => a.isCorrect).length + 1;
    if (recentCorrectStreak >= 2) {
      adaptiveRecommendation = {
        type: 'harder_question',
        concept: question.concept,
        reason: `Consistent accuracy on ${CONCEPT_NAMES[question.concept]}. Serving an advanced question to stretch understanding!`,
        suggestedDifficulty: 'hard',
      };
    } else {
      adaptiveRecommendation = {
        type: 'continue',
        concept: question.concept,
        reason: 'Great job! Moving forward along your learning quest.',
        suggestedDifficulty: 'medium',
      };
    }
  } else {
    // Incorrect answer
    if (recentConceptErrors >= 1 || hintUsed) {
      adaptiveRecommendation = {
        type: 'easier_question',
        concept: question.concept,
        reason: `Repeated difficulty detected on ${CONCEPT_NAMES[question.concept]}. Adjusting question difficulty and providing visual scaffolding.`,
        suggestedDifficulty: 'easy',
      };
    } else {
      adaptiveRecommendation = {
        type: 'hint',
        concept: question.concept,
        reason: `Misconception detected. Providing targeted conceptual guidance to resolve this error.`,
        suggestedDifficulty: 'medium',
      };
    }
  }

  return {
    isCorrect,
    misconceptionExplanation,
    adaptiveRecommendation,
  };
}

/**
 * Calculates concept-level mastery and identifies concepts that need reteaching
 */
export function calculateConceptMastery(attempts: Attempt[]): Record<Concept, ConceptMasterySummary> {
  const concepts: Concept[] = [
    'numerator_denominator',
    'visual_representation',
    'equivalent_fractions',
    'comparing_fractions',
    'real_world_application',
  ];

  const result: Record<Concept, ConceptMasterySummary> = {} as any;

  concepts.forEach(concept => {
    const conceptAttempts = attempts.filter(a => a.concept === concept);
    const total = conceptAttempts.length;
    const correct = conceptAttempts.filter(a => a.isCorrect).length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    let status: 'Mastered' | 'Practicing' | 'Needs Support' = 'Practicing';
    if (total >= 3 && accuracy >= 80) {
      status = 'Mastered';
    } else if (total >= 2 && accuracy < 60) {
      status = 'Needs Support';
    } else if (total === 0) {
      status = 'Practicing';
    }

    // Extract most frequent misconception for this concept
    const misconceptions = conceptAttempts
      .filter(a => a.misconception_identified)
      .map(a => a.misconception_identified as string);

    let common_misconception: string | undefined = undefined;
    if (misconceptions.length > 0) {
      // Find mode
      const freq: Record<string, number> = {};
      misconceptions.forEach(m => { freq[m] = (freq[m] || 0) + 1; });
      common_misconception = Object.keys(freq).reduce((a, b) => freq[a] > freq[b] ? a : b);
    }

    let recommended_action = 'Continue regular missions';
    if (status === 'Needs Support') {
      recommended_action = `Teacher review suggested: Reteach ${CONCEPT_NAMES[concept]} using physical manipulatives or visual fraction strips.`;
    } else if (status === 'Mastered') {
      recommended_action = 'Mastery demonstrated. Ready for multi-step fraction reasoning.';
    }

    result[concept] = {
      concept,
      concept_name: CONCEPT_NAMES[concept],
      questions_attempted: total,
      questions_correct: correct,
      accuracy,
      status,
      common_misconception,
      recommended_action,
    };
  });

  return result;
}

/**
 * Evaluates whether a student has mastered a mission
 */
export function evaluateMissionMastery(
  missionId: string,
  attempts: Attempt[],
  masteryThreshold = MASTERY_THRESHOLD,
  minQuestions = MIN_MISSION_QUESTIONS
): {
  isMastered: boolean;
  questionsAttempted: number;
  questionsCorrect: number;
  accuracy: number;
  percentageScore: number;
  reason: string;
} {
  const missionAttempts = attempts.filter(a => a.mission_id === missionId);
  
  // Use unique questions attempted for unique coverage
  const uniqueQuestionIds = new Set(missionAttempts.map(a => a.question_id));
  const questionsAttempted = uniqueQuestionIds.size;
  
  // Count how many questions were answered correctly on latest attempt
  let questionsCorrect = 0;
  uniqueQuestionIds.forEach(qId => {
    const qAttempts = missionAttempts.filter(a => a.question_id === qId);
    const lastAttempt = qAttempts[qAttempts.length - 1];
    if (lastAttempt && lastAttempt.isCorrect) {
      questionsCorrect++;
    }
  });

  const accuracy = questionsAttempted > 0 ? questionsCorrect / questionsAttempted : 0;
  const percentageScore = Math.round(accuracy * 100);

  const hasMetQuestions = questionsAttempted >= minQuestions;
  const hasMetThreshold = accuracy >= masteryThreshold;
  const isMastered = hasMetQuestions && hasMetThreshold;

  let reason = '';
  if (isMastered) {
    reason = `Congratulations! You scored ${percentageScore}% across ${questionsAttempted} questions (threshold: ${Math.round(masteryThreshold * 100)}%). Next mission is unlocked!`;
  } else if (!hasMetQuestions) {
    reason = `You need to complete at least ${minQuestions} questions in this mission (currently completed: ${questionsAttempted}).`;
  } else {
    reason = `Mastery score is ${percentageScore}%, which is below the required ${Math.round(masteryThreshold * 100)}% threshold. Retry recommended to build confidence.`;
  }

  return {
    isMastered,
    questionsAttempted,
    questionsCorrect,
    accuracy,
    percentageScore,
    reason,
  };
}

/**
 * Recommends the next adaptive question based on student performance
 */
export function selectAdaptiveQuestion(
  availableQuestions: Question[],
  completedQuestionIds: Set<string>,
  lastAttempt?: Attempt
): Question | null {
  const uncompleted = availableQuestions.filter(q => !completedQuestionIds.has(q.id));
  if (uncompleted.length === 0) return null;

  if (!lastAttempt) {
    // Start with easy or medium
    return uncompleted.find(q => q.difficulty === 'easy') || uncompleted[0];
  }

  // If previous attempt had an error on a concept, prefer easier or same-concept question
  if (!lastAttempt.isCorrect) {
    const sameConceptEasy = uncompleted.find(
      q => q.concept === lastAttempt.concept && q.difficulty === 'easy'
    );
    if (sameConceptEasy) return sameConceptEasy;

    const anyEasy = uncompleted.find(q => q.difficulty === 'easy');
    if (anyEasy) return anyEasy;
  } else {
    // If last attempt was correct, try harder question
    const harderQuestion = uncompleted.find(
      q => q.difficulty === 'hard' || q.difficulty === 'medium'
    );
    if (harderQuestion) return harderQuestion;
  }

  return uncompleted[0];
}
