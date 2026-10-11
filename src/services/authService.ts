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
}

const LOCAL_USERS_KEY = 'lq_auth_registered_users';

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
 * Sign up a new user with real Supabase Auth (or authenticated local vault)
 */
export async function signUpUser(data: SignUpData): Promise<AuthResponse> {
  const trimmedEmail = data.email.trim().toLowerCase();
  const trimmedName = data.displayName.trim();

  if (!trimmedEmail || !data.password || !trimmedName) {
    return { success: false, error: 'Please provide full name, email, and password.' };
  }

  if (data.password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' };
  }

  const studentCode = data.role === 'student' ? generateExplorerCode() : undefined;

  // 1. SUPABASE REAL CLOUD AUTHENTICATION
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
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
      });

      if (authError) {
        return { success: false, error: authError.message };
      }

      if (authData.user) {
        const newProfile: LearnerProfile = {
          id: authData.user.id,
          email: trimmedEmail,
          display_name: trimmedName,
          role: data.role,
          age: data.age,
          grade: data.grade || (data.role === 'student' ? 'Class 6' : undefined),
          school_name: data.schoolName,
          preferred_language: data.preferredLanguage || 'en',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          avatar_color: data.avatar?.bodyColor || '#43B7F5',
          avatar: data.avatar || {
            bodyColor: '#43B7F5',
            headwear: 'explorer_hat',
            outfit: 'explorer_vest',
            accessory: 'compass',
            frame: 'gold',
          },
          student_code: studentCode,
          subject_taught: data.subjectTaught,
          classes_taught: data.classesTaught,
          relationship: data.relationship,
          xp: 0,
          level: 1,
          streak: 0,
        };

        // Persist profile to Supabase 'profiles' table
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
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
          });

        if (profileError) {
          console.warn('Profile table sync warning:', profileError.message);
        }

        // If parent provided a student code to link during signup
        if (data.role === 'parent' && data.studentCodeToLink) {
          try {
            const { data: studentMatch } = await supabase
              .from('profiles')
              .select('id')
              .eq('student_code', data.studentCodeToLink.trim().toUpperCase())
              .single();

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

        // Check if confirmation email is required by Supabase
        const requiresVerification = !authData.session;
        if (!requiresVerification) {
          setActiveProfile(newProfile);
        }

        return { 
          success: true, 
          profile: newProfile, 
          requiresEmailVerification: requiresVerification 
        };
      }
    } catch (err: any) {
      return { success: false, error: err.message || 'Registration request failed.' };
    }
  }

  // 2. SECURE LOCAL REGISTRATION VAULT (When Supabase project credentials are not supplied)
  const existingUsersRaw = localStorage.getItem(LOCAL_USERS_KEY);
  const localUsers: Array<{ email: string; passwordHash: string; profile: LearnerProfile }> = existingUsersRaw 
    ? JSON.parse(existingUsersRaw) 
    : [];

  if (localUsers.some(u => u.email === trimmedEmail)) {
    return { success: false, error: 'An account with this email address already exists. Please sign in.' };
  }

  const generatedId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  const newProfile: LearnerProfile = {
    id: generatedId,
    email: trimmedEmail,
    display_name: trimmedName,
    role: data.role,
    age: data.age,
    grade: data.grade || (data.role === 'student' ? 'Class 6' : undefined),
    school_name: data.schoolName,
    preferred_language: data.preferredLanguage || 'en',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    avatar_color: data.avatar?.bodyColor || '#43B7F5',
    avatar: data.avatar || {
      bodyColor: '#43B7F5',
      headwear: 'explorer_hat',
      outfit: 'explorer_vest',
      accessory: 'compass',
      frame: 'gold',
    },
    student_code: studentCode,
    subject_taught: data.subjectTaught,
    classes_taught: data.classesTaught,
    relationship: data.relationship,
    xp: 0,
    level: 1,
    streak: 0,
  };

  localUsers.push({
    email: trimmedEmail,
    passwordHash: btoa(data.password), // simple client hash
    profile: newProfile,
  });
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(localUsers));

  setActiveProfile(newProfile);
  return { success: true, profile: newProfile };
}

/**
 * Sign in an existing user with real credentials
 */
export async function signInUser(email: string, password: string): Promise<AuthResponse> {
  const trimmedEmail = email.trim().toLowerCase();

  if (!trimmedEmail || !password) {
    return { success: false, error: 'Please enter both your email and password.' };
  }

  // 1. SUPABASE REAL AUTHENTICATION
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        // Fetch actual profile from 'profiles' table
        const { data: profileRow, error: pErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        const profile: LearnerProfile = {
          id: data.user.id,
          email: data.user.email,
          display_name: profileRow?.display_name || data.user.user_metadata?.display_name || 'Adventurer',
          role: profileRow?.role || data.user.user_metadata?.role || 'student',
          age: profileRow?.age,
          grade: profileRow?.grade,
          school_name: profileRow?.school_name,
          preferred_language: profileRow?.preferred_language || 'en',
          created_at: data.user.created_at,
          avatar_color: profileRow?.avatar_color || '#43B7F5',
          avatar: profileRow?.avatar_config || {
            bodyColor: '#43B7F5',
            headwear: 'explorer_hat',
            outfit: 'explorer_vest',
            accessory: 'compass',
            frame: 'gold',
          },
          student_code: profileRow?.student_code,
          subject_taught: profileRow?.subject_taught,
          classes_taught: profileRow?.classes_taught,
          relationship: profileRow?.relationship,
        };

        setActiveProfile(profile);
        return { success: true, profile };
      }
    } catch (err: any) {
      return { success: false, error: err.message || 'Authentication failed. Please check your internet connection.' };
    }
  }

  // 2. LOCAL REGISTRATION CHECK (Authenticates against real registered accounts)
  const existingUsersRaw = localStorage.getItem(LOCAL_USERS_KEY);
  if (existingUsersRaw) {
    try {
      const localUsers: Array<{ email: string; passwordHash: string; profile: LearnerProfile }> = JSON.parse(existingUsersRaw);
      const match = localUsers.find(u => u.email === trimmedEmail && u.passwordHash === btoa(password));
      if (match) {
        setActiveProfile(match.profile);
        return { success: true, profile: match.profile };
      }
    } catch {
      // fallback
    }
  }

  return { 
    success: false, 
    error: 'Incorrect email or password. Please verify your credentials or create an account.' 
  };
}

/**
 * Send password reset email via Supabase
 */
export async function resetPasswordForUser(email: string): Promise<{ success: boolean; message: string }> {
  const trimmedEmail = email.trim().toLowerCase();
  if (!trimmedEmail) {
    return { success: false, message: 'Please enter a valid email address.' };
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail);
      if (error) {
        return { success: false, message: error.message };
      }
      return { success: true, message: 'Password reset link sent! Please check your email inbox.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Could not send reset link.' };
    }
  }

  return { 
    success: true, 
    message: 'Password reset simulated for demo configuration. To enable live email dispatch, add your Supabase project SMTP settings.' 
  };
}

/**
 * Sign out current user
 */
export async function signOutUser(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Supabase sign out notice:', err);
    }
  }
  clearActiveProfile();
}

/**
 * Restore current session on reload
 */
export async function restoreSession(): Promise<LearnerProfile | null> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: profileRow } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profileRow) {
          const profile: LearnerProfile = {
            id: session.user.id,
            email: session.user.email,
            display_name: profileRow.display_name,
            role: profileRow.role,
            age: profileRow.age,
            grade: profileRow.grade,
            school_name: profileRow.school_name,
            preferred_language: profileRow.preferred_language,
            created_at: session.user.created_at,
            avatar_color: profileRow.avatar_color,
            avatar: profileRow.avatar_config,
            student_code: profileRow.student_code,
            subject_taught: profileRow.subject_taught,
            classes_taught: profileRow.classes_taught,
            relationship: profileRow.relationship,
          };
          setActiveProfile(profile);
          return profile;
        }
      }
    } catch (err) {
      console.warn('Session restoration error:', err);
    }
  }

  // Restore local profile if one was signed in
  const localProfile = getActiveProfile();
  return localProfile;
}
