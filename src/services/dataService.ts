import { Attempt, LearnerProfile, PrePostTestComparison, StudentProgress } from '../types';
import { calculateConceptMastery, evaluateMissionMastery, MASTERY_THRESHOLD } from './adaptiveEngine';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const STORAGE_KEYS = {
  ACTIVE_PROFILE: 'lq_active_profile',
  ATTEMPTS: 'lq_attempts',
  PROGRESS: 'lq_student_progress',
  PROFILES: 'lq_profiles',
  PARENT_LINKS: 'lq_parent_student_links',
};

// Clean up legacy mock seeds from previous prototype sessions if present
export function purgeLegacyMockData() {
  const activeRaw = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE);
  if (activeRaw) {
    try {
      const parsed = JSON.parse(activeRaw);
      if (parsed.id && (parsed.id.startsWith('demo-') || parsed.display_name === 'Aarav Patel')) {
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROFILE);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROFILE);
    }
  }

  // Purge fake mock attempts if they only belong to demo-1
  const attemptsRaw = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
  if (attemptsRaw) {
    try {
      const parsed: Attempt[] = JSON.parse(attemptsRaw);
      const cleaned = parsed.filter(a => !a.learner_id.startsWith('demo-'));
      localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(cleaned));
    } catch {
      // fallback
    }
  }
}

/**
 * Reset local attempts and progress records for testing
 */
export function resetLocalData(learnerId?: string) {
  if (learnerId) {
    const rawAttempts = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
    if (rawAttempts) {
      try {
        const attempts: Attempt[] = JSON.parse(rawAttempts);
        localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(attempts.filter(a => a.learner_id !== learnerId)));
      } catch {
        // fallback
      }
    }
  } else {
    localStorage.removeItem(STORAGE_KEYS.ATTEMPTS);
    localStorage.removeItem(STORAGE_KEYS.PROGRESS);
  }
}

// Active profile management
export function getActiveProfile(): LearnerProfile | null {
  purgeLegacyMockData();
  const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE);
  if (raw) {
    try {
      const profile: LearnerProfile = JSON.parse(raw);
      if (profile && profile.id && !profile.id.startsWith('demo-')) {
        return profile;
      }
    } catch {
      // invalid JSON
    }
  }
  return null;
}

export function setActiveProfile(profile: LearnerProfile) {
  localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE, JSON.stringify(profile));
  
  // Also sync into local profiles list
  const allProfiles = getAllProfiles();
  const idx = allProfiles.findIndex(p => p.id === profile.id);
  if (idx >= 0) {
    allProfiles[idx] = profile;
  } else {
    allProfiles.push(profile);
  }
  localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(allProfiles));
}

export function clearActiveProfile() {
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROFILE);
}

export async function updateLearnerProfile(profile: LearnerProfile): Promise<void> {
  setActiveProfile(profile);

  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('profiles').upsert({
        id: profile.id,
        email: profile.email,
        display_name: profile.display_name,
        role: profile.role,
        age: profile.age,
        grade: profile.grade,
        school_name: profile.school_name,
        preferred_language: profile.preferred_language,
        avatar_color: profile.avatar_color,
        avatar_config: profile.avatar,
        student_code: profile.student_code,
        subject_taught: profile.subject_taught,
        classes_taught: profile.classes_taught,
        relationship: profile.relationship,
        updated_at: new Date().toISOString(),
      });
      if (error) {
        console.warn('Profile sync warning:', error.message);
      }
    } catch (err) {
      console.warn('Profile sync warning:', err);
    }
  }
}

export function getAllProfiles(): LearnerProfile[] {
  const raw = localStorage.getItem(STORAGE_KEYS.PROFILES);
  if (raw) {
    try {
      const list: LearnerProfile[] = JSON.parse(raw);
      return list.filter(p => !p.id.startsWith('demo-'));
    } catch {
      return [];
    }
  }
  return [];
}

// ==========================================
// REAL ATTEMPTS MANAGEMENT
// ==========================================

export async function getAttemptsForLearner(learnerId: string): Promise<Attempt[]> {
  if (!learnerId) return [];

  // 1. Supabase Cloud fetch
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('attempts')
        .select('*')
        .eq('learner_id', learnerId)
        .order('attempted_at', { ascending: true });

      if (!error && data) {
        return data.map((a: any) => ({ ...a, isCorrect: a.is_correct })) as Attempt[];
      }
    } catch (err) {
      console.warn('Supabase attempts fetch notice:', err);
    }
  }

  // 2. Local storage fetch
  const raw = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
  if (raw) {
    try {
      const allAttempts: Attempt[] = JSON.parse(raw);
      return allAttempts
        .filter(a => a.learner_id === learnerId)
        .map(a => ({ ...a, isCorrect: a.is_correct ?? a.isCorrect }));
    } catch {
      return [];
    }
  }
  return [];
}

export async function getAllAttempts(): Promise<Attempt[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('attempts')
        .select('*')
        .order('attempted_at', { ascending: true });

      if (!error && data) {
        return data.map((a: any) => ({ ...a, isCorrect: a.is_correct })) as Attempt[];
      }
    } catch (err) {
      console.warn('Supabase all-attempts notice:', err);
    }
  }

  const raw = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
  if (raw) {
    try {
      const all: Attempt[] = JSON.parse(raw);
      return all
        .filter(a => !a.learner_id.startsWith('demo-'))
        .map(a => ({ ...a, isCorrect: a.is_correct ?? a.isCorrect }));
    } catch {
      return [];
    }
  }
  return [];
}

export async function saveAttempt(attemptData: Omit<Attempt, 'id'>): Promise<Attempt> {
  const newAttempt: Attempt = {
    ...attemptData,
    id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    isCorrect: attemptData.is_correct,
  };

  // 1. Save to Supabase
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('attempts').insert({
        learner_id: newAttempt.learner_id,
        question_id: newAttempt.question_id,
        mission_id: newAttempt.mission_id,
        concept: newAttempt.concept,
        selected_option: newAttempt.selected_option,
        is_correct: newAttempt.is_correct,
        hint_used: newAttempt.hint_used,
        assessment_type: newAttempt.assessment_type === 'quiz_set' ? 'practice' : newAttempt.assessment_type,
        misconception_identified: newAttempt.misconception_identified,
        difficulty: newAttempt.difficulty,
        attempted_at: newAttempt.attempted_at,
      });
      if (error) {
        console.warn('Supabase attempt save notice:', error.message);
      }
    } catch (err) {
      console.warn('Supabase attempt save notice:', err);
    }
  }

  // 2. Save to Local Storage
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
    const allAttempts: Attempt[] = raw ? JSON.parse(raw) : [];
    allAttempts.push(newAttempt);
    localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(allAttempts));
  } catch (err) {
    console.warn('Local storage attempt save error:', err);
  }

  // If this attempt is part of a mission, update mission progress
  if (newAttempt.mission_id && newAttempt.assessment_type === 'mission') {
    await updateMissionProgressFromAttempts(newAttempt.learner_id, newAttempt.mission_id);
  }

  return newAttempt;
}

// ==========================================
// REAL STUDENT PROGRESS MANAGEMENT
// ==========================================

export async function getStudentProgress(learnerId: string): Promise<Record<string, StudentProgress>> {
  if (!learnerId) return {};

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('student_progress')
        .select('*')
        .eq('learner_id', learnerId);

      if (!error && data && data.length > 0) {
        const map: Record<string, StudentProgress> = {};
        data.forEach((p: any) => {
          map[p.mission_id] = p;
        });
        return map;
      }
    } catch (err) {
      console.warn('Supabase progress fetch notice:', err);
    }
  }

  const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
  if (raw) {
    try {
      const allProgress: Record<string, Record<string, StudentProgress>> = JSON.parse(raw);
      return allProgress[learnerId] || {};
    } catch {
      return {};
    }
  }
  return {};
}

export async function updateMissionProgressFromAttempts(
  learnerId: string,
  missionId: string
): Promise<StudentProgress> {
  const attempts = await getAttemptsForLearner(learnerId);
  const missionAttempts = attempts.filter(
    a => a.mission_id === missionId && a.assessment_type === 'mission'
  );

  const totalAttempted = missionAttempts.length;
  const totalCorrect = missionAttempts.filter(a => a.isCorrect || a.is_correct).length;
  const accuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  const isMastered = accuracy >= MASTERY_THRESHOLD * 100 && totalAttempted >= 5;
  const status: StudentProgress['mastery_status'] = isMastered
    ? 'mastered'
    : totalAttempted >= 5
    ? 'needs_practice'
    : totalAttempted > 0
    ? 'in_progress'
    : 'available';

  const progressRecord: StudentProgress = {
    learner_id: learnerId,
    mission_id: missionId,
    questions_attempted: totalAttempted,
    questions_correct: totalCorrect,
    accuracy,
    mastery_status: status,
    updated_at: new Date().toISOString(),
  };

  // 1. Supabase sync
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('student_progress').upsert({
        learner_id: learnerId,
        mission_id: missionId,
        questions_attempted: totalAttempted,
        questions_correct: totalCorrect,
        accuracy,
        mastery_status: status,
        updated_at: new Date().toISOString(),
      });
      if (error) {
        console.warn('Supabase progress upsert notice:', error.message);
      }
    } catch (err) {
      console.warn('Supabase progress upsert notice:', err);
    }
  }

  // 2. Local Storage sync
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    const allProgress: Record<string, Record<string, StudentProgress>> = raw ? JSON.parse(raw) : {};
    if (!allProgress[learnerId]) {
      allProgress[learnerId] = {};
    }
    allProgress[learnerId][missionId] = progressRecord;
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(allProgress));
  } catch (err) {
    console.warn('Local progress update error:', err);
  }

  return progressRecord;
}

// ==========================================
// REAL GAMIFICATION METRICS (XP, LEVEL, STREAK)
// ==========================================

/**
 * Calculates XP strictly from verified learner actions:
 * - +15 XP for every correct answer
 * - +20 XP bonus for every resolved misconception verified
 * - +50 XP bonus for every mastered mission
 */
export function calculateRealXP(attempts: Attempt[], progressMap: Record<string, StudentProgress> = {}): number {
  if (!attempts || attempts.length === 0) return 0;

  const correctAttempts = attempts.filter(a => a.isCorrect || a.is_correct).length;
  const baseXP = correctAttempts * 15;

  // Remediations verified (attempts that had misconception_identified AND isCorrect)
  const resolvedCount = attempts.filter(a => (a.isCorrect || a.is_correct) && a.misconception_identified).length;
  const remediationXP = resolvedCount * 20;

  // Mastered missions bonus
  const masteredCount = Object.values(progressMap).filter(p => p.mastery_status === 'mastered').length;
  const missionXP = masteredCount * 50;

  return baseXP + remediationXP + missionXP;
}

/**
 * Calculates level and progress threshold from real XP:
 * Level 1: 0 - 99 XP
 * Level 2: 100 - 249 XP (150 XP span)
 * Level 3: 250 - 499 XP (250 XP span)
 * Level 4: 500 - 999 XP (500 XP span)
 * Level 5: 1000+ XP
 */
export function calculateRealLevel(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  if (xp < 100) {
    return {
      level: 1,
      currentLevelXp: xp,
      nextLevelXp: 100,
      progressPercent: Math.round((xp / 100) * 100),
    };
  } else if (xp < 250) {
    const span = 150;
    const progress = xp - 100;
    return {
      level: 2,
      currentLevelXp: progress,
      nextLevelXp: span,
      progressPercent: Math.round((progress / span) * 100),
    };
  } else if (xp < 500) {
    const span = 250;
    const progress = xp - 250;
    return {
      level: 3,
      currentLevelXp: progress,
      nextLevelXp: span,
      progressPercent: Math.round((progress / span) * 100),
    };
  } else if (xp < 1000) {
    const span = 500;
    const progress = xp - 500;
    return {
      level: 4,
      currentLevelXp: progress,
      nextLevelXp: span,
      progressPercent: Math.round((progress / span) * 100),
    };
  } else {
    return {
      level: 5,
      currentLevelXp: xp - 1000,
      nextLevelXp: 1000,
      progressPercent: 100,
    };
  }
}

/**
 * Calculates consecutive daily practice streak from real attempted_at dates
 */
export function calculateRealStreak(attempts: Attempt[]): number {
  if (!attempts || attempts.length === 0) return 0;

  // Extract distinct calendar dates (YYYY-MM-DD) in local time
  const dates = Array.from(
    new Set(
      attempts.map(a => {
        try {
          return new Date(a.attempted_at).toISOString().split('T')[0];
        } catch {
          return '';
        }
      }).filter(Boolean)
    )
  ).sort().reverse();

  if (dates.length === 0) return 0;

  const today = new Date().toISOString().split('T')[0];
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = yesterdayDate.toISOString().split('T')[0];

  // Must have activity today or yesterday to have an active streak
  if (dates[0] !== today && dates[0] !== yesterday) {
    return 0;
  }

  let streak = 1;
  for (let i = 0; i < dates.length - 1; i++) {
    const current = new Date(dates[i]);
    const previous = new Date(dates[i + 1]);
    const diffDays = Math.round((current.getTime() - previous.getTime()) / (1000 * 3600 * 24));

    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

// ==========================================
// PARENT-STUDENT LINKING
// ==========================================

export async function linkStudentToParent(
  parentId: string,
  studentCode: string
): Promise<{ success: boolean; studentProfile?: LearnerProfile; error?: string }> {
  const cleanCode = studentCode.trim().toUpperCase();

  if (!cleanCode) {
    return { success: false, error: 'Please enter a valid student Explorer Code.' };
  }

  // 1. Supabase link
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: studentMatch, error: sErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('student_code', cleanCode)
        .single();

      if (sErr || !studentMatch) {
        return { success: false, error: 'No student found with this Explorer Code. Please check the code.' };
      }

      await supabase.from('parent_student_links').upsert({
        parent_id: parentId,
        student_id: studentMatch.id,
        status: 'approved',
      });

      return { success: true, studentProfile: studentMatch };
    } catch (err: any) {
      return { success: false, error: err.message || 'Linking request failed.' };
    }
  }

  // 2. Local linking
  const all = getAllProfiles();
  const match = all.find(p => p.student_code === cleanCode);
  if (!match) {
    return { success: false, error: 'No student found with this Explorer Code in the current database.' };
  }

  const rawLinks = localStorage.getItem(STORAGE_KEYS.PARENT_LINKS);
  const links: Array<{ parent_id: string; student_id: string }> = rawLinks ? JSON.parse(rawLinks) : [];
  if (!links.some(l => l.parent_id === parentId && l.student_id === match.id)) {
    links.push({ parent_id: parentId, student_id: match.id });
    localStorage.setItem(STORAGE_KEYS.PARENT_LINKS, JSON.stringify(links));
  }

  return { success: true, studentProfile: match };
}

export async function getLinkedStudentsForParent(parentId: string): Promise<Array<{
  profile: LearnerProfile;
  attempts: Attempt[];
  progress: Record<string, StudentProgress>;
  accuracy: number;
}>> {
  if (!parentId) return [];

  let linkedIds: string[] = [];

  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase
        .from('parent_student_links')
        .select('student_id')
        .eq('parent_id', parentId)
        .eq('status', 'approved');

      if (data) {
        linkedIds = data.map((d: any) => d.student_id);
      }
    } catch (err) {
      console.warn('Parent links fetch error:', err);
    }
  } else {
    const rawLinks = localStorage.getItem(STORAGE_KEYS.PARENT_LINKS);
    if (rawLinks) {
      const links: Array<{ parent_id: string; student_id: string }> = JSON.parse(rawLinks);
      linkedIds = links.filter(l => l.parent_id === parentId).map(l => l.student_id);
    }
  }

  const results = await Promise.all(
    linkedIds.map(async id => {
      let profile: LearnerProfile | null = null;
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.from('profiles').select('*').eq('id', id).single();
        if (data) profile = data;
      }
      if (!profile) {
        profile = getAllProfiles().find(p => p.id === id) || null;
      }

      if (!profile) return null;

      const attempts = await getAttemptsForLearner(id);
      const progress = await getStudentProgress(id);
      const total = attempts.length;
      const correct = attempts.filter(a => a.isCorrect || a.is_correct).length;
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

      return {
        profile,
        attempts,
        progress,
        accuracy,
      };
    })
  );

  return results.filter(Boolean) as any;
}

// ==========================================
// PRE / POST TEST COMPARISON
// ==========================================

export async function getPrePostTestComparison(learnerId: string): Promise<PrePostTestComparison> {
  const attempts = await getAttemptsForLearner(learnerId);
  const preAttempts = attempts.filter(a => a.assessment_type === 'pre_test');
  const postAttempts = attempts.filter(a => a.assessment_type === 'post_test');

  const preTotal = preAttempts.length;
  const preCorrect = preAttempts.filter(a => a.isCorrect || a.is_correct).length;
  const preAccuracy = preTotal > 0 ? Math.round((preCorrect / preTotal) * 100) : 0;

  const postTotal = postAttempts.length;
  const postCorrect = postAttempts.filter(a => a.isCorrect || a.is_correct).length;
  const postAccuracy = postTotal > 0 ? Math.round((postCorrect / postTotal) * 100) : 0;

  const gain = postTotal > 0 && preTotal > 0 ? postAccuracy - preAccuracy : 0;

  const conceptsImproved: string[] = [];
  const conceptsNeedingPractice: string[] = [];

  const preConcepts = calculateConceptMastery(preAttempts);
  const postConcepts = calculateConceptMastery(postAttempts);

  (Object.keys(postConcepts) as Array<keyof typeof postConcepts>).forEach(c => {
    const preScore = preConcepts[c]?.accuracy || 0;
    const postScore = postConcepts[c]?.accuracy || 0;

    if (postScore > preScore) {
      conceptsImproved.push(postConcepts[c].concept_name);
    } else if (postScore < 80 && postConcepts[c].questions_attempted > 0) {
      conceptsNeedingPractice.push(postConcepts[c].concept_name);
    }
  });

  return {
    preTestAccuracy: preAccuracy,
    postTestAccuracy: postAccuracy,
    percentagePointGain: gain,
    preQuestionsAttempted: preTotal,
    postQuestionsAttempted: postTotal,
    conceptsImproved,
    conceptsNeedingPractice,
    completed: preTotal >= 5 && postTotal >= 5,
  };
}

// ==========================================
// REAL TEACHER CLASS ANALYTICS
// ==========================================

export async function getTeacherClassAnalytics() {
  let studentProfiles: LearnerProfile[] = [];

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'student');

      if (!error && data) {
        studentProfiles = data;
      }
    } catch (err) {
      console.warn('Teacher profiles query notice:', err);
    }
  }

  if (studentProfiles.length === 0) {
    studentProfiles = getAllProfiles().filter(p => p.role === 'student');
  }

  const allAttempts = await getAllAttempts();

  // If no students exist, return clean empty report
  if (studentProfiles.length === 0 && allAttempts.length === 0) {
    return {
      studentCount: 0,
      totalAttempts: 0,
      classAccuracy: 0,
      conceptBreakdown: calculateConceptMastery([]),
      studentSummaries: [],
      commonMisconceptions: [],
      conceptsToReteach: [],
    };
  }

  const totalAttempts = allAttempts.length;
  const totalCorrect = allAttempts.filter(a => a.isCorrect || a.is_correct).length;
  const classAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  const conceptBreakdown = calculateConceptMastery(allAttempts);

  const studentSummaries = await Promise.all(
    studentProfiles.map(async profile => {
      const studentAttempts = allAttempts.filter(a => a.learner_id === profile.id);
      const studentConceptMap = calculateConceptMastery(studentAttempts);
      const studentProgressMap = await getStudentProgress(profile.id);

      const masteredMissionsCount = Object.values(studentProgressMap).filter(
        p => p.mastery_status === 'mastered'
      ).length;

      const studentTotal = studentAttempts.length;
      const studentCorrect = studentAttempts.filter(a => a.isCorrect || a.is_correct).length;
      const studentAccuracy = studentTotal > 0 ? Math.round((studentCorrect / studentTotal) * 100) : 0;
      const needsSupport = studentTotal >= 3 && studentAccuracy < 65;

      return {
        profile,
        totalAttempts: studentTotal,
        accuracy: studentAccuracy,
        masteredMissionsCount,
        needsSupport,
        conceptBreakdown: studentConceptMap,
        progressMap: studentProgressMap,
        attempts: studentAttempts,
      };
    })
  );

  const misconceptionCounts: Record<string, { count: number; concept: string }> = {};
  allAttempts.forEach(a => {
    if (a.misconception_identified) {
      const key = a.misconception_identified;
      if (!misconceptionCounts[key]) {
        misconceptionCounts[key] = { count: 0, concept: a.concept };
      }
      misconceptionCounts[key].count++;
    }
  });

  const commonMisconceptions = Object.entries(misconceptionCounts)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5)
    .map(([misconception, data]) => ({
      misconception,
      count: data.count,
      concept: data.concept,
    }));

  const conceptsToReteach = Object.values(conceptBreakdown)
    .filter(c => c.questions_attempted >= 2 && c.accuracy < 65)
    .sort((a, b) => a.accuracy - b.accuracy);

  return {
    studentCount: studentProfiles.length,
    totalAttempts,
    classAccuracy,
    conceptBreakdown,
    studentSummaries,
    commonMisconceptions,
    conceptsToReteach,
  };
}
