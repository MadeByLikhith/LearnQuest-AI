import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { LearnerProfile, UserRole, AvatarConfig } from '../types';
import { setActiveProfile, clearActiveProfile, getActiveProfile } from './dataService';

export interface SignUpData {
  email: string;
  password: string;
  displayName: string;
  role: UserRole;
  age?: number;
  grade?: string;
  schoolName?: string;
  preferredLanguage?: 'en' | 'te';
  avatar?: AvatarConfig;
  subjectTaught?: string;
  classesTaught?: string[];
  relationship?: string;
  studentCodeToLink?: string; // For parents linking to an existing child
}

export interface AuthResponse {
  success: boolean;
  profile?: LearnerProfile;
  error?: string;
  requiresEmailVerification?: boolean;
  usedLocalFallback?: boolean;
}

interface LocalAuthRecord {
  email: string;
  passwordHash: string;
  profile: LearnerProfile;
}

const LOCAL_USERS_KEY = 'lq_auth_registered_users';
const SUPABASE_REQUEST_TIMEOUT_MS = 6000;

// Tracks whether the configured Supabase backend was reachable on the last attempt
let supabaseUnreachable = false;

export function isSupabaseCurrentlyReachable(): boolean {
  return isSupabaseConfigured && !supabaseUnreachable;
}

/**
 * Detect network, DNS, CORS, abort, or timeout failures from fetch / Supabase Auth
 */
export function isNetworkOrFetchError(err: unknown): boolean {
  if (!err) return false;
  const obj = err as { name?: string; message?: string; status?: number; code?: string };
  const name = String(obj.name || '').toLowerCase();
  const message = String(obj.message || err).toLowerCase();
  const status = typeof obj.status === 'number' ? obj.status : undefined;

  if (status === 0 || (status !== undefined && status >= 502 && status <= 504)) {
    return true;
  }

  return (
    name === 'authretryablefetcherror' ||
    name === 'aborterror' ||
    message.includes('failed to fetch') ||
    message.includes('networkerror') ||
    message.includes('network request failed') ||
    message.includes('load failed') ||
    message.includes('fetch failed') ||
    message.includes('err_name_not_resolved') ||
    message.includes('dns') ||
    message.includes('timed out') ||
    message.includes('timeout') ||
    message.includes('connection refused') ||
    message.includes('eof')
  );
}

/**
 * Wrap any promise with a timeout so dead/paused backends never hang the UI
 */
function withTimeout<T>(promise: Promise<T>, timeoutMs = SUPABASE_REQUEST_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    promise.then(
      (result) => {
        clearTimeout(timer);
        resolve(result);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

/**
 * UTF-8 safe password hashing (uses Web Crypto SHA-256 when available, with pure-JS fallback).
 * Never crashes on Unicode/emoji characters unlike raw btoa().
 */
async function hashPassword(password: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const data = new TextEncoder().encode(`lq_v2:${password}`);
      const digest = await crypto.subtle.digest('SHA-256', data);
      const bytes = Array.from(new Uint8Array(digest));
      return 'sha256:' + bytes.map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fall through to deterministic JS hash
  }

  // Deterministic UTF-8 safe fallback hash (FNV-1a 32-bit x2)
  const input = `lq_v2:${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + ((i + 1) * 31);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `fnv:${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * Verify password against current hash format AND legacy btoa() format
 */
async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const newHash = await hashPassword(password);
  if (storedHash === newHash) return true;

  // Backwards compatibility for previously created local accounts using btoa()
  try {
    if (storedHash === btoa(password)) return true;
  } catch {
    // Non-Latin1 password cannot match a legacy btoa hash
  }
  return false;
}

function readLocalUsers(): LocalAuthRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users: LocalAuthRecord[]): void {
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch (err) {
    console.warn('Could not persist local user registry:', err);
  }
}

async function upsertLocalUser(email: string, password: string, profile: LearnerProfile): Promise<void> {
  const users = readLocalUsers();
  const passwordHash = await hashPassword(password);
  const idx = users.findIndex(u => u.email === email);
  const record: LocalAuthRecord = { email, passwordHash, profile };
  if (idx >= 0) {
    users[idx] = record;
  } else {
    users.push(record);
  }
  writeLocalUsers(users);
}

function clearSupabaseStorageTokens(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('sb-') && key.endsWith('-auth-token')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }
}

function getDefaultAvatar(avatar?: AvatarConfig): AvatarConfig {
  return (
    avatar || {
      bodyColor: '#43B7F5',
      headwear: 'explorer_hat',
      outfit: 'explorer_vest',
      accessory: 'compass',
      frame: 'gold',
    }
  );
}

function buildNewProfile(id: string, email: string, name: string, data: SignUpData, studentCode?: string): LearnerProfile {
  const avatar = getDefaultAvatar(data.avatar);
  return {
    id,
    email,
    display_name: name,
    role: data.role,
    age: data.age,
    grade: data.grade || (data.role === 'student' ? 'Class 6' : undefined),
    school_name: data.schoolName,
    preferred_language: data.preferredLanguage || 'en',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    avatar_color: avatar.bodyColor || '#43B7F5',
    avatar,
    student_code: studentCode,
    subject_taught: data.subjectTaught,
    classes_taught: data.classesTaught,
    relationship: data.relationship,
    xp: 0,
    level: 1,
    streak: 0,
  };
}

/**
 * Generate a unique Explorer Code for student accounts (e.g. EXP-8421)
 */
export function generateExplorerCode(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let result = 'EXP-';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Register a user in the local account vault (used when Supabase is unconfigured or unreachable)
 */
async function registerInLocalVault(
  trimmedEmail: string,
  trimmedName: string,
  data: SignUpData,
  studentCode?: string
): Promise<AuthResponse> {
  const localUsers = readLocalUsers();
  if (localUsers.some(u => u.email === trimmedEmail)) {
    return {
      success: false,
      error: 'An account with this email address already exists on this device. Please sign in instead.',
    };
  }

  const generatedId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  const newProfile = buildNewProfile(generatedId, trimmedEmail, trimmedName, data, studentCode);

  await upsertLocalUser(trimmedEmail, data.password, newProfile);
  setActiveProfile(newProfile);

  return {
    success: true,
    profile: newProfile,
    usedLocalFallback: true,
  };
}

/**
 * Sign up a new user with real Supabase Auth, automatically falling back to the
 * local account vault if Supabase is unreachable/paused/deleted (prevents "Failed to fetch").
 */
export async function signUpUser(data: SignUpData): Promise<AuthResponse> {
  const trimmedEmail = data.email.trim().toLowerCase();
  const trimmedName = data.displayName.trim();

  if (!trimmedEmail || !data.password || !trimmedName) {
    return { success: false, error: 'Please provide full name, email, and password.' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  if (data.password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' };
  }

  const studentCode = data.role === 'student' ? generateExplorerCode() : undefined;

  // 1. Try real Supabase Cloud Authentication when configured
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: authData, error: authError } = await withTimeout(
        supabase.auth.signUp({
          email: trimmedEmail,
          password: data.password,
          options: {
            data: {
              display_name: trimmedName,
              role: data.role,
              age: data.age,
              grade: data.grade,
              school_name: data.schoolName,
              preferred_language: data.preferredLanguage || 'en',
              student_code: studentCode,
            },
          },
        })
      );

      if (authError) {
        if (isNetworkOrFetchError(authError)) {
          console.warn('Supabase unreachable during signup, using local account vault:', authError.message);
          supabaseUnreachable = true;
          return registerInLocalVault(trimmedEmail, trimmedName, data, studentCode);
        }
        return { success: false, error: authError.message };
      }

      supabaseUnreachable = false;

      if (authData.user) {
        const newProfile = buildNewProfile(authData.user.id, trimmedEmail, trimmedName, data, studentCode);

        // Cache locally so the user can still sign in if the cloud temporarily goes offline
        await upsertLocalUser(trimmedEmail, data.password, newProfile);

        // Persist profile to Supabase 'profiles' table (non-blocking warning on schema/RLS mismatch)
        try {
          const { error: profileError } = await withTimeout(
            Promise.resolve(
              supabase.from('profiles').upsert({
                id: newProfile.id,
                email: newProfile.email,
                display_name: newProfile.display_name,
                role: newProfile.role,
                age: newProfile.age,
                grade: newProfile.grade,
                school_name: newProfile.school_name,
                preferred_language: newProfile.preferred_language,
                avatar_color: newProfile.avatar_color,
                avatar_config: newProfile.avatar,
                student_code: newProfile.student_code,
                subject_taught: newProfile.subject_taught,
                classes_taught: newProfile.classes_taught,
                relationship: newProfile.relationship,
              })
            )
          );

          if (profileError) {
            console.warn('Profile table sync warning:', profileError.message);
          }
        } catch (profileErr) {
          console.warn('Profile sync skipped:', profileErr);
        }

        // If parent provided a student code to link during signup
        if (data.role === 'parent' && data.studentCodeToLink) {
          try {
            const { data: studentMatch } = await withTimeout(
              Promise.resolve(
                supabase
                  .from('profiles')
                  .select('id')
                  .eq('student_code', data.studentCodeToLink.trim().toUpperCase())
                  .single()
              )
            );

            if (studentMatch) {
              await supabase.from('parent_student_links').insert({
                parent_id: newProfile.id,
                student_id: studentMatch.id,
                status: 'approved',
              });
              newProfile.linked_student_ids = [studentMatch.id];
            }
          } catch (linkErr) {
            console.warn('Initial student link warning:', linkErr);
          }
        }

        const requiresVerification = !authData.session;
        if (!requiresVerification) {
          setActiveProfile(newProfile);
        }

        return {
          success: true,
          profile: newProfile,
          requiresEmailVerification: requiresVerification,
        };
      }
    } catch (err: unknown) {
      if (isNetworkOrFetchError(err)) {
        console.warn('Supabase fetch failed during signup, falling back to local account vault:', err);
        supabaseUnreachable = true;
        return registerInLocalVault(trimmedEmail, trimmedName, data, studentCode);
      }
      const message = err instanceof Error ? err.message : 'Registration request failed.';
      return { success: false, error: message };
    }
  }

  // 2. Local Account Vault (when Supabase credentials are not supplied)
  return registerInLocalVault(trimmedEmail, trimmedName, data, studentCode);
}

/**
 * Sign in an existing user with Supabase Auth or the local account vault
 */
export async function signInUser(email: string, password: string): Promise<AuthResponse> {
  const trimmedEmail = email.trim().toLowerCase();

  if (!trimmedEmail || !password) {
    return { success: false, error: 'Please enter both your email and password.' };
  }

  let cloudUnreachable = false;

  // 1. Try Supabase Real Authentication when configured
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await withTimeout(
        supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        })
      );

      if (error) {
        if (isNetworkOrFetchError(error)) {
          console.warn('Supabase unreachable during sign-in, checking local account vault:', error.message);
          supabaseUnreachable = true;
          cloudUnreachable = true;
        } else {
          supabaseUnreachable = false;
          // If the user registered locally while cloud was offline, allow signing in locally
          const localMatch = await findAndVerifyLocalUser(trimmedEmail, password);
          if (localMatch.profile) {
            setActiveProfile(localMatch.profile);
            return { success: true, profile: localMatch.profile, usedLocalFallback: true };
          }
          return { success: false, error: error.message };
        }
      } else if (data.user) {
        supabaseUnreachable = false;
        let profileRow: Record<string, any> | null = null;

        try {
          const { data: fetched } = await withTimeout(
            Promise.resolve(
              supabase
                .from('profiles')
                .select('*')
                .eq('id', data.user.id)
                .single()
            )
          );
          profileRow = fetched;
        } catch (profileErr) {
          console.warn('Profile fetch skipped during sign-in:', profileErr);
        }

        const profile: LearnerProfile = {
          id: data.user.id,
          email: data.user.email,
          display_name: profileRow?.display_name || data.user.user_metadata?.display_name || 'Adventurer',
          role: profileRow?.role || data.user.user_metadata?.role || 'student',
          age: profileRow?.age ?? data.user.user_metadata?.age,
          grade: profileRow?.grade ?? data.user.user_metadata?.grade,
          school_name: profileRow?.school_name ?? data.user.user_metadata?.school_name,
          preferred_language: profileRow?.preferred_language || data.user.user_metadata?.preferred_language || 'en',
          created_at: data.user.created_at,
          avatar_color: profileRow?.avatar_color || '#43B7F5',
          avatar: profileRow?.avatar_config || getDefaultAvatar(),
          student_code: profileRow?.student_code ?? data.user.user_metadata?.student_code,
          subject_taught: profileRow?.subject_taught,
          classes_taught: profileRow?.classes_taught,
          relationship: profileRow?.relationship,
        };

        await upsertLocalUser(trimmedEmail, password, profile);
        setActiveProfile(profile);
        return { success: true, profile };
      }
    } catch (err: unknown) {
      if (isNetworkOrFetchError(err)) {
        console.warn('Supabase fetch failed during sign-in, checking local account vault:', err);
        supabaseUnreachable = true;
        cloudUnreachable = true;
      } else {
        const message = err instanceof Error ? err.message : 'Authentication failed.';
        return { success: false, error: message };
      }
    }
  }

  // 2. Local Account Vault Verification
  const localMatch = await findAndVerifyLocalUser(trimmedEmail, password);
  if (localMatch.profile) {
    setActiveProfile(localMatch.profile);
    return {
      success: true,
      profile: localMatch.profile,
      usedLocalFallback: cloudUnreachable || !isSupabaseConfigured,
    };
  }

  if (localMatch.wrongPassword) {
    return {
      success: false,
      error: 'Incorrect password. Please double-check your password and try again.',
    };
  }

  if (cloudUnreachable) {
    return {
      success: false,
      error: 'Cloud authentication server is currently unreachable, and no account for this email was found on this device. Please create an account to get started.',
    };
  }

  return {
    success: false,
    error: 'No account found with this email. Please check your spelling or create a new account.',
  };
}

async function findAndVerifyLocalUser(
  email: string,
  password: string
): Promise<{ profile?: LearnerProfile; wrongPassword?: boolean }> {
  const localUsers = readLocalUsers();
  const user = localUsers.find(u => u.email === email);
  if (!user) return {};

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return { wrongPassword: true };

  // Upgrade legacy hash transparently on successful login
  if (!user.passwordHash.startsWith('sha256:') && !user.passwordHash.startsWith('fnv:')) {
    await upsertLocalUser(email, password, user.profile);
  }
  return { profile: user.profile };
}

/**
 * Send password reset email via Supabase
 */
export async function resetPasswordForUser(email: string): Promise<{ success: boolean; message: string }> {
  const trimmedEmail = email.trim().toLowerCase();
  if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return { success: false, message: 'Please enter a valid email address.' };
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await withTimeout(supabase.auth.resetPasswordForEmail(trimmedEmail));
      if (error) {
        if (isNetworkOrFetchError(error)) {
          supabaseUnreachable = true;
          return {
            success: false,
            message: 'Cloud email server is currently unreachable. Please try again later or create a new local account.',
          };
        }
        return { success: false, message: error.message };
      }
      supabaseUnreachable = false;
      return { success: true, message: 'Password reset link sent! Please check your email inbox.' };
    } catch (err: unknown) {
      if (isNetworkOrFetchError(err)) {
        supabaseUnreachable = true;
        return {
          success: false,
          message: 'Cloud email server is currently unreachable. Please try again later or create a new local account.',
        };
      }
      const message = err instanceof Error ? err.message : 'Could not send reset link.';
      return { success: false, message };
    }
  }

  return {
    success: true,
    message: 'Password reset is unavailable in local-only mode. Please create a new account or contact your administrator.',
  };
}

/**
 * Sign out current user reliably even when offline or when Supabase is unreachable
 */
export async function signOutUser(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      await withTimeout(supabase.auth.signOut({ scope: 'local' }), 2500);
    } catch (err) {
      console.warn('Supabase sign out notice:', err);
    }
  }
  clearSupabaseStorageTokens();
  clearActiveProfile();
}

/**
 * Restore current session on reload without hanging when Supabase is unreachable
 */
export async function restoreSession(): Promise<LearnerProfile | null> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: { session }, error: sessionError } = await withTimeout(
        supabase.auth.getSession(),
        4500
      );

      if (sessionError && isNetworkOrFetchError(sessionError)) {
        supabaseUnreachable = true;
        return getActiveProfile();
      }

      if (session?.user) {
        supabaseUnreachable = false;
        let profileRow: Record<string, any> | null = null;
        try {
          const { data } = await withTimeout(
            Promise.resolve(
              supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single()
            ),
            4500
          );
          profileRow = data;
        } catch {
          // Fall back to auth user metadata / local profile below
        }

        const profile: LearnerProfile = {
          id: session.user.id,
          email: session.user.email,
          display_name: profileRow?.display_name || session.user.user_metadata?.display_name || 'Adventurer',
          role: profileRow?.role || session.user.user_metadata?.role || 'student',
          age: profileRow?.age ?? session.user.user_metadata?.age,
          grade: profileRow?.grade ?? session.user.user_metadata?.grade,
          school_name: profileRow?.school_name ?? session.user.user_metadata?.school_name,
          preferred_language: profileRow?.preferred_language || session.user.user_metadata?.preferred_language || 'en',
          created_at: session.user.created_at,
          avatar_color: profileRow?.avatar_color || '#43B7F5',
          avatar: profileRow?.avatar_config || getDefaultAvatar(),
          student_code: profileRow?.student_code ?? session.user.user_metadata?.student_code,
          subject_taught: profileRow?.subject_taught,
          classes_taught: profileRow?.classes_taught,
          relationship: profileRow?.relationship,
        };
        setActiveProfile(profile);
        return profile;
      }
    } catch (err) {
      if (isNetworkOrFetchError(err)) {
        supabaseUnreachable = true;
      }
      console.warn('Session restoration error:', err);
    }
  }

  return getActiveProfile();
}
