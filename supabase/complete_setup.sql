-- ====================================================================
-- LEARNQUEST AI — COMPLETE SUPABASE DATABASE SETUP & SCHEMA
-- Safe, Non-Destructive, and Idempotent (Safe to run multiple times)
-- Run this in your Supabase Project: SQL Editor -> New Query -> Run
-- ====================================================================

-- 0. Enable cryptographic extensions for UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ====================================================================
-- 1. TABLES CREATION
-- ====================================================================

-- 1.1 PROFILES TABLE (Linked directly to Supabase Auth UUID)
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  email TEXT,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'parent', 'admin')),
  age INTEGER,
  grade TEXT DEFAULT 'Class 6',
  school_name TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'te')),
  avatar_color TEXT DEFAULT '#43B7F5',
  avatar_config JSONB,
  student_code TEXT UNIQUE,
  subject_taught TEXT,
  classes_taught TEXT[],
  relationship TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 1.2 PARENT-STUDENT LINKS TABLE
CREATE TABLE IF NOT EXISTS public.parent_student_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT unique_parent_student UNIQUE (parent_id, student_id)
);

-- 1.3 MISSIONS TABLE
CREATE TABLE IF NOT EXISTS public.missions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  short_title TEXT NOT NULL,
  description TEXT NOT NULL,
  learning_objective TEXT NOT NULL,
  sequence_number INTEGER NOT NULL UNIQUE,
  mastery_threshold NUMERIC(3, 2) NOT NULL DEFAULT 0.80 CHECK (mastery_threshold >= 0 AND mastery_threshold <= 1),
  min_questions INTEGER NOT NULL DEFAULT 5,
  icon TEXT DEFAULT 'Compass',
  color TEXT DEFAULT 'teal',
  badge_name TEXT DEFAULT 'Explorer Badge',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 1.4 QUESTIONS TABLE
CREATE TABLE IF NOT EXISTS public.questions (
  id TEXT PRIMARY KEY,
  mission_id TEXT NOT NULL,
  concept TEXT NOT NULL,
  concept_display_name TEXT NOT NULL,
  question_text TEXT NOT NULL,
  visual JSONB,
  options JSONB NOT NULL,
  correct_option TEXT NOT NULL,
  explanation TEXT NOT NULL,
  misconceptions JSONB,
  hint TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  question_type TEXT NOT NULL DEFAULT 'multiple_choice',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 1.5 ATTEMPTS TABLE (Stores learner quiz submissions)
CREATE TABLE IF NOT EXISTS public.attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  learner_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  mission_id TEXT,
  concept TEXT NOT NULL,
  selected_option TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  hint_used BOOLEAN NOT NULL DEFAULT false,
  assessment_type TEXT NOT NULL CHECK (assessment_type IN ('diagnostic', 'mission', 'practice', 'pre_test', 'post_test', 'quiz_set')),
  misconception_identified TEXT,
  difficulty TEXT DEFAULT 'medium',
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 1.6 STUDENT_PROGRESS TABLE (Tracks mission mastery)
CREATE TABLE IF NOT EXISTS public.student_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  learner_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mission_id TEXT NOT NULL REFERENCES public.missions(id) ON DELETE CASCADE,
  questions_attempted INTEGER NOT NULL DEFAULT 0 CHECK (questions_attempted >= 0),
  questions_correct INTEGER NOT NULL DEFAULT 0 CHECK (questions_correct >= 0),
  accuracy NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CHECK (accuracy >= 0 AND accuracy <= 100),
  mastery_status TEXT NOT NULL DEFAULT 'locked' CHECK (mastery_status IN (
    'locked', 'available', 'in_progress', 'mastered', 'needs_practice'
  )),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT unique_learner_mission UNIQUE (learner_id, mission_id)
);

-- ====================================================================
-- 2. PERFORMANCE INDEXES
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_student_code ON public.profiles(student_code);
CREATE INDEX IF NOT EXISTS idx_parent_student_links_parent ON public.parent_student_links(parent_id);
CREATE INDEX IF NOT EXISTS idx_parent_student_links_student ON public.parent_student_links(student_id);
CREATE INDEX IF NOT EXISTS idx_attempts_learner ON public.attempts(learner_id);
CREATE INDEX IF NOT EXISTS idx_attempts_concept ON public.attempts(concept);
CREATE INDEX IF NOT EXISTS idx_student_progress_learner ON public.student_progress(learner_id);

-- ====================================================================
-- 3. ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  -- Profiles: Select Policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Read profiles policy'
  ) THEN
    CREATE POLICY "Read profiles policy" ON public.profiles
      FOR SELECT USING (
        auth.uid()::text = id 
        OR EXISTS (
          SELECT 1 FROM public.profiles 
          WHERE id = auth.uid()::text AND role IN ('teacher', 'admin')
        )
        OR EXISTS (
          SELECT 1 FROM public.parent_student_links
          WHERE parent_id = auth.uid()::text AND student_id = public.profiles.id AND status = 'approved'
        )
      );
  END IF;

  -- Profiles: Insert Policy (User inserts their own profile)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Users can insert own profile'
  ) THEN
    CREATE POLICY "Users can insert own profile" ON public.profiles
      FOR INSERT WITH CHECK (auth.uid()::text = id);
  END IF;

  -- Profiles: Update Policy (User updates their own profile)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Users can update own profile'
  ) THEN
    CREATE POLICY "Users can update own profile" ON public.profiles
      FOR UPDATE USING (auth.uid()::text = id);
  END IF;

  -- Parent-Student Links Policy
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'parent_student_links' AND policyname = 'Parents view and create links'
  ) THEN
    CREATE POLICY "Parents view and create links" ON public.parent_student_links
      FOR ALL USING (auth.uid()::text = parent_id OR auth.uid()::text = student_id);
  END IF;

  -- Missions Policy (Public Read)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'missions' AND policyname = 'Public read missions'
  ) THEN
    CREATE POLICY "Public read missions" ON public.missions
      FOR SELECT USING (true);
  END IF;

  -- Questions Policy (Public Read)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'questions' AND policyname = 'Public read questions'
  ) THEN
    CREATE POLICY "Public read questions" ON public.questions
      FOR SELECT USING (true);
  END IF;

  -- Attempts: Insert Policy (Learners insert only their own attempts)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'attempts' AND policyname = 'Learners insert own attempts'
  ) THEN
    CREATE POLICY "Learners insert own attempts" ON public.attempts
      FOR INSERT WITH CHECK (auth.uid()::text = learner_id);
  END IF;

  -- Attempts: Read Policy (Owner, Teachers, Linked Parents)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'attempts' AND policyname = 'Read attempts policy'
  ) THEN
    CREATE POLICY "Read attempts policy" ON public.attempts
      FOR SELECT USING (
        auth.uid()::text = learner_id 
        OR EXISTS (
          SELECT 1 FROM public.profiles 
          WHERE id = auth.uid()::text AND role IN ('teacher', 'admin')
        )
        OR EXISTS (
          SELECT 1 FROM public.parent_student_links
          WHERE parent_id = auth.uid()::text AND student_id = public.attempts.learner_id AND status = 'approved'
        )
      );
  END IF;

  -- Student Progress Policy (Manage own progress)
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'student_progress' AND policyname = 'Manage own student progress'
  ) THEN
    CREATE POLICY "Manage own student progress" ON public.student_progress
      FOR ALL USING (
        auth.uid()::text = learner_id 
        OR EXISTS (
          SELECT 1 FROM public.profiles 
          WHERE id = auth.uid()::text AND role IN ('teacher', 'admin')
        )
        OR EXISTS (
          SELECT 1 FROM public.parent_student_links
          WHERE parent_id = auth.uid()::text AND student_id = public.student_progress.learner_id AND status = 'approved'
        )
      );
  END IF;
END $$;

-- ====================================================================
-- 4. AUTOMATIC PROFILE CREATION TRIGGER ON AUTH SIGNUP
-- ====================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (
    id, email, display_name, role, age, grade, school_name, preferred_language, student_code, avatar_color, avatar_config
  )
  VALUES (
    new.id::text,
    new.email,
    COALESCE(new.raw_user_meta_data->>'display_name', 'Adventurer'),
    COALESCE(new.raw_user_meta_data->>'role', 'student'),
    CASE WHEN new.raw_user_meta_data->>'age' IS NOT NULL THEN (new.raw_user_meta_data->>'age')::integer ELSE NULL END,
    COALESCE(new.raw_user_meta_data->>'grade', 'Class 6'),
    new.raw_user_meta_data->>'school_name',
    COALESCE(new.raw_user_meta_data->>'preferred_language', 'en'),
    new.raw_user_meta_data->>'student_code',
    COALESCE(new.raw_user_meta_data->'avatar'->>'bodyColor', '#43B7F5'),
    new.raw_user_meta_data->'avatar'
  )
  ON CONFLICT (id) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    role = EXCLUDED.role,
    grade = EXCLUDED.grade,
    avatar_config = COALESCE(EXCLUDED.avatar_config, public.profiles.avatar_config);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created'
  ) THEN
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
  END IF;
END $$;

-- ====================================================================
-- 5. INITIAL MISSIONS SEED DATA (Non-Destructive)
-- ====================================================================
INSERT INTO public.missions (id, title, short_title, description, learning_objective, sequence_number, mastery_threshold, min_questions, icon, color, badge_name)
VALUES
  (
    'm1',
    'Mission 1: Fraction Explorer',
    'Fraction Explorer',
    'Master the foundation: numerators, denominators, and visual fraction representations.',
    'Identify numerator as parts taken, denominator as total equal parts, and interpret shaded visuals.',
    1,
    0.80,
    5,
    'Compass',
    'teal',
    'Explorer Crest'
  ),
  (
    'm2',
    'Mission 2: Fraction Challenge',
    'Fraction Challenge',
    'Level up: compare fractions with common/different denominators and discover equivalent fractions.',
    'Determine equivalent fractions by scaling and accurately compare fraction magnitudes.',
    2,
    0.80,
    5,
    'Target',
    'blue',
    'Equivalence Master'
  ),
  (
    'm3',
    'Mission 3: Real-Life Fraction Quest',
    'Real-Life Quest',
    'Apply fractions to everyday adventures: sharing food, cooking recipes, and measuring quantities.',
    'Solve real-world division and fractional sharing problems using mathematical reasoning.',
    3,
    0.80,
    5,
    'Sparkles',
    'amber',
    'Mastery Champion'
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description;
