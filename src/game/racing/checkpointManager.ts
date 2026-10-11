import { Question, SubjectId, Difficulty, CurriculumTopic } from '../../types';
import { CheckpointData } from '../../types/racing';
import { QUESTION_BANK } from '../../data/questionBank';
import * as THREE from 'three';
import { TOTAL_CHECKPOINTS, getCheckpointSplineProgress } from './trackGenerator';

// Fallback academic questions generator to ensure 15 distinct questions per race
function generateTopicAlignedQuestion(
  topic: CurriculumTopic,
  index: number,
  difficulty: Difficulty
): Question {
  const subject = topic.subject_id;
  const grade = topic.class_grade || 'Class 6';

  if (subject === 'mathematics') {
    // Math questions tailored to topic
    if (topic.id.includes('fraction') || topic.name.toLowerCase().includes('fraction')) {
      const num = 1 + (index % 5);
      const den = num + 1 + (index % 4);
      return {
        id: `gen-math-${topic.id}-${index}`,
        mission_id: 'race',
        subject_id: 'mathematics',
        topic_id: topic.id,
        concept: 'fractions_mastery',
        concept_display_name: `${topic.name} Barrier ${index + 1}`,
        question_text: `What is an equivalent fraction to ${num}/${den} when both numerator and denominator are scaled by 2?`,
        visual: {
          type: 'fraction_bar',
          numerator: num * 2,
          denominator: den * 2,
          title: 'Equivalent Fraction Model',
        },
        options: [
          { id: 'opt-a', text: `${num * 2}/${den * 2}` },
          { id: 'opt-b', text: `${num + 2}/${den + 2}` },
          { id: 'opt-c', text: `${num * 2}/${den}` },
          { id: 'opt-d', text: `${num}/${den * 2}` },
        ],
        correct_option: 'opt-a',
        explanation: `Multiplying both the numerator (${num}) and denominator (${den}) by 2 gives ${num * 2}/${den * 2}. Equivalent fractions maintain the same proportional value!`,
        misconceptions: {
          'opt-b': 'Misconception: Adding 2 to both parts changes the ratio. Equivalent fractions require multiplication, not addition.',
          'opt-c': 'Misconception: You scaled only the top number (numerator). You must multiply both top and bottom by the same factor.',
          'opt-d': 'Misconception: You scaled only the denominator. Both numerator and denominator must be multiplied together.',
        },
        hint: 'Multiply the top number by 2, and multiply the bottom number by 2.',
        difficulty,
        question_type: 'multiple_choice',
      };
    }

    // General math (integers, geometry, algebra, data)
    const a = 12 + index * 4;
    const b = 6 + (index % 3) * 2;
    return {
      id: `gen-math-${topic.id}-${index}`,
      mission_id: 'race',
      subject_id: 'mathematics',
      topic_id: topic.id,
      concept: 'math_reasoning',
      concept_display_name: `${topic.name} Barrier ${index + 1}`,
      question_text: `In ${topic.name} (${grade}), if a rectangle has a perimeter of ${2 * (a + b)} units and length ${a} units, what is its breadth?`,
      options: [
        { id: 'opt-a', text: `${b} units` },
        { id: 'opt-b', text: `${b * 2} units` },
        { id: 'opt-c', text: `${Math.max(1, a - b)} units` },
        { id: 'opt-d', text: `${a} units` },
      ],
      correct_option: 'opt-a',
      explanation: `Perimeter = 2 × (Length + Breadth). ${2 * (a + b)} = 2 × (${a} + Breadth), so (${a} + Breadth) = ${a + b}, which means Breadth = ${b} units.`,
      misconceptions: {
        'opt-b': 'Misconception: You forgot to divide by 2 when resolving both widths.',
        'opt-c': 'Misconception: Subtracting length from breadth does not yield the required perimeter factor.',
      },
      hint: 'Remember the formula: Perimeter = 2 × (Length + Breadth).',
      difficulty,
      question_type: 'multiple_choice',
    };
  }

  if (subject === 'science') {
    return {
      id: `gen-sci-${topic.id}-${index}`,
      mission_id: 'race',
      subject_id: 'science',
      topic_id: topic.id,
      concept: 'scientific_inquiry',
      concept_display_name: `${topic.name} Barrier ${index + 1}`,
      question_text: `Regarding ${topic.name} (${grade}): Which of the following statements represents the fundamental scientific principle?`,
      options: [
        { id: 'opt-a', text: `Energy and matter are conserved throughout closed physical systems.` },
        { id: 'opt-b', text: `Natural forces act without any corresponding reaction.` },
        { id: 'opt-c', text: `Matter dissolves completely into nonexistence during chemical change.` },
        { id: 'opt-d', text: `Electric current flows spontaneously without a closed loop path.` },
      ],
      correct_option: 'opt-a',
      explanation: `Correct! In science, conservation laws establish that energy and matter cannot be created or destroyed, only transformed.`,
      misconceptions: {
        'opt-b': 'Misconception: Every action has an equal and opposite reaction (Newton\'s 3rd Law).',
        'opt-c': 'Misconception: Atoms rearrange during chemical reactions; mass is always conserved.',
        'opt-d': 'Misconception: An electric circuit requires a continuous, closed conducting path for charge to flow.',
      },
      hint: 'Think about conservation laws in physical systems.',
      difficulty,
      question_type: 'multiple_choice',
    };
  }

  // Computer Science
  return {
    id: `gen-comp-${topic.id}-${index}`,
    mission_id: 'race',
    subject_id: 'computers',
    topic_id: topic.id,
    concept: 'computational_thinking',
    concept_display_name: `${topic.name} Barrier ${index + 1}`,
    question_text: `In ${topic.name}: What is the primary purpose of an algorithmic decision block (diamond shape) in a flowchart?`,
    options: [
      { id: 'opt-a', text: 'To branch execution based on a true/false condition' },
      { id: 'opt-b', text: 'To display output text directly to the printer' },
      { id: 'opt-c', text: 'To store data permanently on secondary storage' },
      { id: 'opt-d', text: 'To initiate the clock cycle of the CPU' },
    ],
    correct_option: 'opt-a',
    explanation: 'Correct! Diamond symbols in flowcharts evaluate conditional expressions and direct execution along separate Yes/No paths.',
    misconceptions: {
      'opt-b': 'Misconception: Parallelograms represent input/output operations, not diamonds.',
      'opt-c': 'Misconception: Rectangles represent general processing and storage actions.',
    },
    hint: 'A diamond has two or more exit arrows representing decisions.',
    difficulty,
    question_type: 'multiple_choice',
  };
}

export function buildRaceCheckpoints(
  topic: CurriculumTopic,
  difficulty: Difficulty,
  curve: THREE.CatmullRomCurve3,
  existingSavedCheckpoints?: CheckpointData[]
): CheckpointData[] {
  const TOTAL_CHECKPOINTS = 15;

  // 1. Gather matching questions from static question bank
  const matchingQuestions = QUESTION_BANK.filter(q => {
    const matchTopic = q.topic_id === topic.id || (q.concept && q.concept.toLowerCase().includes(topic.name.toLowerCase()));
    const matchSubject = q.subject_id === topic.subject_id;
    return matchTopic || matchSubject;
  });

  const selectedQuestions: Question[] = [];
  const usedIds = new Set<string>();

  // Add all direct matches
  for (const q of matchingQuestions) {
    if (!usedIds.has(q.id) && selectedQuestions.length < TOTAL_CHECKPOINTS) {
      usedIds.add(q.id);
      selectedQuestions.push(q);
    }
  }

  // If fewer than 15, generate topic-aligned questions to reach exactly 15
  let genIndex = 0;
  while (selectedQuestions.length < TOTAL_CHECKPOINTS) {
    const genQ = generateTopicAlignedQuestion(topic, genIndex++, difficulty);
    selectedQuestions.push(genQ);
  }

  // 2. Build 15 Checkpoint objects with track spline positions
  const checkpoints: CheckpointData[] = [];

  for (let k = 0; k < TOTAL_CHECKPOINTS; k++) {
    const progress = getCheckpointSplineProgress(k, TOTAL_CHECKPOINTS);
    const pos = curve.getPointAt(progress);
    const tan = curve.getTangentAt(progress).normalize();

    // Check if there was saved state for this checkpoint
    const saved = existingSavedCheckpoints?.find(c => c.sequenceNumber === k + 1);

    checkpoints.push({
      id: `chk-${k + 1}`,
      sequenceNumber: k + 1,
      trackProgress: progress,
      question: saved?.question || selectedQuestions[k],
      position: { x: pos.x, y: pos.y, z: pos.z },
      tangent: { x: tan.x, y: tan.y, z: tan.z },
      status: saved?.status || (k === 0 ? 'locked' : 'locked'),
      attemptsCount: saved?.attemptsCount || 0,
      isFirstAttemptCorrect: saved?.isFirstAttemptCorrect || false,
      completedAt: saved?.completedAt,
      userAnswer: saved?.userAnswer,
    });
  }

  return checkpoints;
}
