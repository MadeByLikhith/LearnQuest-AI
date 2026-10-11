import { TopicLessonProgress } from '../types/lesson';

const LESSON_STORAGE_PREFIX = 'learnquest_topic_lesson_';

export function getTopicLessonProgress(learnerId: string, topicId: string): TopicLessonProgress {
  if (!learnerId || !topicId) {
    return {
      learnerId: learnerId || 'guest',
      topicId: topicId || '',
      lastVisitedStep: 1,
      completedSteps: [],
      interactiveCompleted: false,
      practiceAttempted: false,
      practiceCorrect: false,
      isLessonCompleted: false,
      updatedAt: new Date().toISOString(),
    };
  }

  try {
    const key = `${LESSON_STORAGE_PREFIX}${learnerId}_${topicId}`;
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as TopicLessonProgress;
      return parsed;
    }
  } catch (err) {
    console.warn('Failed to read topic lesson progress from localStorage:', err);
  }

  return {
    learnerId,
    topicId,
    lastVisitedStep: 1,
    completedSteps: [],
    interactiveCompleted: false,
    practiceAttempted: false,
    practiceCorrect: false,
    isLessonCompleted: false,
    updatedAt: new Date().toISOString(),
  };
}

export function saveTopicLessonProgress(progress: TopicLessonProgress): void {
  try {
    const key = `${LESSON_STORAGE_PREFIX}${progress.learnerId}_${progress.topicId}`;
    const payload = JSON.stringify({
      ...progress,
      updatedAt: new Date().toISOString(),
    });
    localStorage.setItem(key, payload);
  } catch (err) {
    console.warn('Failed to save topic lesson progress to localStorage:', err);
  }
}

export function recordStepVisited(learnerId: string, topicId: string, stepNumber: number): TopicLessonProgress {
  const current = getTopicLessonProgress(learnerId, topicId);
  const updatedSteps = Array.from(new Set([...current.completedSteps, stepNumber]));
  const updated: TopicLessonProgress = {
    ...current,
    lastVisitedStep: stepNumber,
    completedSteps: updatedSteps,
    updatedAt: new Date().toISOString(),
  };
  saveTopicLessonProgress(updated);
  return updated;
}

export function recordInteractiveExplored(learnerId: string, topicId: string): TopicLessonProgress {
  const current = getTopicLessonProgress(learnerId, topicId);
  const updated: TopicLessonProgress = {
    ...current,
    interactiveCompleted: true,
    completedSteps: Array.from(new Set([...current.completedSteps, 2])),
    updatedAt: new Date().toISOString(),
  };
  saveTopicLessonProgress(updated);
  return updated;
}

export function recordPracticeAttempt(learnerId: string, topicId: string, isCorrect: boolean): TopicLessonProgress {
  const current = getTopicLessonProgress(learnerId, topicId);
  const updated: TopicLessonProgress = {
    ...current,
    practiceAttempted: true,
    practiceCorrect: isCorrect,
    completedSteps: Array.from(new Set([...current.completedSteps, 5])),
    updatedAt: new Date().toISOString(),
  };
  saveTopicLessonProgress(updated);
  return updated;
}

export function recordLessonCompleted(learnerId: string, topicId: string): TopicLessonProgress {
  const current = getTopicLessonProgress(learnerId, topicId);
  const updated: TopicLessonProgress = {
    ...current,
    isLessonCompleted: true,
    completedSteps: [1, 2, 3, 4, 5, 6],
    updatedAt: new Date().toISOString(),
  };
  saveTopicLessonProgress(updated);
  return updated;
}
