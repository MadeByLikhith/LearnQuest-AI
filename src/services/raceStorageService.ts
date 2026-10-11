import { RaceSessionState } from '../types/racing';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const STORAGE_PREFIX = 'learnquest_race_session_';
const LAST_ACTIVE_SESSION_KEY = 'learnquest_last_active_race';
const LEADERBOARD_PREFIX = 'learnquest_leaderboard_';

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  avatarConfig?: any;
  topicId: string;
  topicName: string;
  classGrade: string;
  score: number;
  xpEarned: number;
  checkpointsCompleted: number;
  totalCheckpoints: number;
  elapsedTime: number; // in seconds
  isFinished: boolean;
  savedAt: string;
}

/**
 * Persists race session state locally and synchronizes to cloud where possible.
 */
export async function saveRaceSession(state: RaceSessionState, displayName?: string, avatarConfig?: any): Promise<boolean> {
  try {
    const key = `${STORAGE_PREFIX}${state.userId}_${state.topicId}`;
    const payload = JSON.stringify({
      ...state,
      savedAt: new Date().toISOString(),
    });
    localStorage.setItem(key, payload);
    localStorage.setItem(LAST_ACTIVE_SESSION_KEY, key);

    // Update real leaderboard records for this topic
    updateLeaderboardCache(state, displayName, avatarConfig);

    // Attempt Supabase cloud sync if table exists
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('race_sessions').upsert({
          session_id: state.sessionId,
          user_id: state.userId,
          topic_id: state.topicId,
          topic_name: state.topicName,
          class_grade: state.classGrade,
          difficulty: state.difficulty,
          checkpoints_completed: state.completedCheckpointIds.length,
          total_checkpoints: state.checkpoints.length,
          score: state.score,
          xp_earned: state.xpEarned,
          elapsed_time: state.elapsedTime,
          is_finished: state.isFinished,
          saved_track_progress: state.savedTrackProgress || 0,
          saved_at: new Date().toISOString(),
        });
      } catch (cloudErr) {
        // Safe graceful fallback: local persistence is already established
        console.warn('Notice: Supabase race_sessions cloud sync omitted or pending schema migration:', cloudErr);
      }
    }

    return true;
  } catch (err) {
    console.error('Failed to save race session:', err);
    return false;
  }
}

/**
 * Updates local leaderboard records with real student race results (no fabricated entries).
 */
function updateLeaderboardCache(state: RaceSessionState, displayName?: string, avatarConfig?: any) {
  try {
    const lbKey = `${LEADERBOARD_PREFIX}${state.topicId}`;
    const raw = localStorage.getItem(lbKey);
    let entries: LeaderboardEntry[] = raw ? JSON.parse(raw) : [];

    // Find student name from stored profile if not passed
    let name = displayName;
    if (!name) {
      try {
        const activeRaw = localStorage.getItem('lq_active_profile');
        if (activeRaw) {
          const parsed = JSON.parse(activeRaw);
          name = parsed.display_name;
          if (!avatarConfig) avatarConfig = parsed.avatar;
        }
      } catch {}
    }
    name = name || 'Learner Racer';

    const completedCount = state.completedCheckpointIds.length;
    const existingIndex = entries.findIndex(e => e.userId === state.userId);

    const newEntry: LeaderboardEntry = {
      userId: state.userId,
      displayName: name,
      avatarConfig: avatarConfig || null,
      topicId: state.topicId,
      topicName: state.topicName,
      classGrade: state.classGrade,
      score: state.score,
      xpEarned: state.xpEarned,
      checkpointsCompleted: completedCount,
      totalCheckpoints: state.checkpoints.length,
      elapsedTime: state.elapsedTime,
      isFinished: state.isFinished,
      savedAt: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      // Keep best performance (higher score or more checkpoints)
      const existing = entries[existingIndex];
      if (newEntry.score >= existing.score || newEntry.checkpointsCompleted >= existing.checkpointsCompleted) {
        entries[existingIndex] = newEntry;
      }
    } else {
      entries.push(newEntry);
    }

    // Sort by Score descending, then elapsed time ascending
    entries.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.checkpointsCompleted !== a.checkpointsCompleted) return b.checkpointsCompleted - a.checkpointsCompleted;
      return a.elapsedTime - b.elapsedTime;
    });

    localStorage.setItem(lbKey, JSON.stringify(entries));
  } catch (err) {
    console.warn('Leaderboard cache notice:', err);
  }
}

/**
 * Retrieves real leaderboard results for a topic.
 */
export async function getLeaderboardForTopic(topicId: string, currentSession?: RaceSessionState, activeName?: string): Promise<LeaderboardEntry[]> {
  const lbKey = `${LEADERBOARD_PREFIX}${topicId}`;
  let entries: LeaderboardEntry[] = [];

  try {
    const raw = localStorage.getItem(lbKey);
    if (raw) {
      entries = JSON.parse(raw);
    }
  } catch {}

  // If current session exists and is not yet in list, ensure it is included
  if (currentSession && !entries.some(e => e.userId === currentSession.userId)) {
    entries.push({
      userId: currentSession.userId,
      displayName: activeName || 'Current Racer',
      topicId: currentSession.topicId,
      topicName: currentSession.topicName,
      classGrade: currentSession.classGrade,
      score: currentSession.score,
      xpEarned: currentSession.xpEarned,
      checkpointsCompleted: currentSession.completedCheckpointIds.length,
      totalCheckpoints: currentSession.checkpoints.length,
      elapsedTime: currentSession.elapsedTime,
      isFinished: currentSession.isFinished,
      savedAt: currentSession.savedAt || new Date().toISOString(),
    });
  }

  // Sort: finished races first, then by score descending, then time ascending
  entries.sort((a, b) => {
    if (a.isFinished !== b.isFinished) return a.isFinished ? -1 : 1;
    if (b.score !== a.score) return b.score - a.score;
    if (b.checkpointsCompleted !== a.checkpointsCompleted) return b.checkpointsCompleted - a.checkpointsCompleted;
    return a.elapsedTime - b.elapsedTime;
  });

  return entries;
}

export function getSavedRaceSession(userId: string, topicId: string): RaceSessionState | null {
  try {
    const key = `${STORAGE_PREFIX}${userId}_${topicId}`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RaceSessionState;
    return parsed;
  } catch (err) {
    console.warn('Failed to read race session from localStorage:', err);
    return null;
  }
}

export function clearRaceSession(userId: string, topicId: string): void {
  try {
    const key = `${STORAGE_PREFIX}${userId}_${topicId}`;
    localStorage.removeItem(key);
    if (localStorage.getItem(LAST_ACTIVE_SESSION_KEY) === key) {
      localStorage.removeItem(LAST_ACTIVE_SESSION_KEY);
    }
  } catch (err) {
    console.warn('Failed to clear race session from localStorage:', err);
  }
}

export function getLastActiveRaceSession(): RaceSessionState | null {
  try {
    const lastKey = localStorage.getItem(LAST_ACTIVE_SESSION_KEY);
    if (!lastKey) return null;
    const raw = localStorage.getItem(lastKey);
    if (!raw) return null;
    return JSON.parse(raw) as RaceSessionState;
  } catch {
    return null;
  }
}
