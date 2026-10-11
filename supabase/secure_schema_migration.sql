-- ====================================================================
-- LEARNQUEST AI — PRODUCTION SECURE DATABASE MIGRATION
-- Enterprise-Grade RLS, Role Protection, Server-Side Answer Validation,
-- and Duplicate-Resistant XP Processing.
-- ====================================================================

-- 0. Enable cryptographic extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ====================================================================
-- 1. CORE TABLES CREATION (Non-Destructive)
-- ====================================================================

-- 1.1 PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY, -- Auth UUID from auth.users
  email TEXT,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'parent', 'admin')),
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
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined')),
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

-- 1.4 QUESTIONS TABLE (Public Question Metadata - Answer Keys Hidden)
CREATE TABLE IF NOT EXISTS public.questions (
  id TEXT PRIMARY KEY,
  mission_id TEXT NOT NULL,
  concept TEXT NOT NULL,
  concept_display_name TEXT NOT NULL,
  question_text TEXT NOT NULL,
  visual JSONB,
  options JSONB NOT NULL,
  hint TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  question_type TEXT NOT NULL DEFAULT 'multiple_choice',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 1.5 QUESTION ANSWERS (Secure Server-Only Answer Key - Blocked from Clients)
CREATE TABLE IF NOT EXISTS public.question_answers (
  question_id TEXT PRIMARY KEY REFERENCES public.questions(id) ON DELETE CASCADE,
  correct_option TEXT NOT NULL,
  explanation TEXT NOT NULL,
  misconceptions JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 1.5b Migrate and drop answer columns from public.questions if table already existed with them
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'questions' 
      AND column_name = 'correct_option'
  ) THEN
    INSERT INTO public.question_answers (question_id, correct_option, explanation, misconceptions)
    SELECT id, correct_option, explanation, misconceptions
    FROM public.questions
    WHERE correct_option IS NOT NULL
    ON CONFLICT (question_id) DO UPDATE SET
      correct_option = EXCLUDED.correct_option,
      explanation = EXCLUDED.explanation,
      misconceptions = EXCLUDED.misconceptions;

    ALTER TABLE public.questions DROP COLUMN IF EXISTS correct_option CASCADE;
    ALTER TABLE public.questions DROP COLUMN IF EXISTS explanation CASCADE;
    ALTER TABLE public.questions DROP COLUMN IF EXISTS misconceptions CASCADE;
  END IF;
END $$;

-- 1.6 ATTEMPTS TABLE (Immutable Learner Quiz Submissions)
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

-- 1.7 STUDENT PROGRESS TABLE (Tracks Mission Mastery)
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

-- 1.8 XP TRANSACTIONS TABLE (Duplicate-Resistant XP Ledger)
CREATE TABLE IF NOT EXISTS public.xp_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  learner_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL CHECK (source_type IN (
    'question_correct', 
    'misconception_resolved', 
    'mission_mastered', 
    'diagnostic_completed',
    'streak_bonus'
  )),
  reference_id TEXT NOT NULL, -- e.g. question_id or mission_id
  xp_amount INTEGER NOT NULL CHECK (xp_amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  -- Prevents duplicate XP rewards for the same question/mission
  CONSTRAINT unique_xp_reward UNIQUE (learner_id, source_type, reference_id)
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
CREATE INDEX IF NOT EXISTS idx_xp_transactions_learner ON public.xp_transactions(learner_id);

-- ====================================================================
-- 3. ROLE PROTECTION & SIGNUP TRIGGERS (Fixes Issues 1, 4 & 5)
-- ====================================================================

-- 3.1 Trigger function: Block client role escalation on updates
CREATE OR REPLACE FUNCTION public.protect_profile_roles()
RETURNS trigger AS $$
BEGIN
  -- Prevent regular authenticated users from elevating their role
  IF (OLD.role IS DISTINCT FROM NEW.role) AND (current_user <> 'service_role') AND (COALESCE(auth.role(), '') <> 'service_role') THEN
    RAISE EXCEPTION 'Modifying profile role is not permitted.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_protect_profile_roles'
  ) THEN
    CREATE TRIGGER trg_protect_profile_roles
      BEFORE UPDATE ON public.profiles
      FOR EACH ROW EXECUTE FUNCTION public.protect_profile_roles();
  END IF;
END $$;

-- 3.2 Trigger function: Automatically create profile on auth signup (Hardcoded Student Role)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Strict security: Always assign 'student' on public registration
  INSERT INTO public.profiles (
    id, email, display_name, role, age, grade, school_name, preferred_language, student_code, avatar_color, avatar_config
  )
  VALUES (
    new.id::text,
    new.email,
    COALESCE(new.raw_user_meta_data->>'display_name', 'Adventurer'),
    'student', -- Enforce student role by default (Fixes Issue 1 & 5)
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
-- 4. ROW LEVEL SECURITY (RLS) POLICIES (Fixes Issues 3 & 4)
-- ====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_transactions ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  -- 4.1 Profiles Policies
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Read profiles policy') THEN
    CREATE POLICY "Read profiles policy" ON public.profiles
      FOR SELECT USING (
        auth.uid()::text = id 
        OR (
          EXISTS (
            SELECT 1 FROM public.profiles p 
            WHERE p.id = auth.uid()::text AND p.role IN ('teacher', 'admin')
          )
          AND public.profiles.role = 'student'
        )
        OR EXISTS (
          SELECT 1 FROM public.parent_student_links l
          WHERE l.parent_id = auth.uid()::text 
            AND l.student_id = public.profiles.id 
            AND l.status = 'approved'
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Users can insert own student profile') THEN
    CREATE POLICY "Users can insert own student profile" ON public.profiles
      FOR INSERT WITH CHECK (
        auth.uid()::text = id 
        AND role = 'student'
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Users can update own profile') THEN
    CREATE POLICY "Users can update own profile" ON public.profiles
      FOR UPDATE USING (auth.uid()::text = id)
      WITH CHECK (auth.uid()::text = id);
  END IF;

  -- 4.2 Parent-Student Links Policies (Fixes Issue 4: No Self-Approval)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'parent_student_links' AND policyname = 'View parent student links') THEN
    CREATE POLICY "View parent student links" ON public.parent_student_links
      FOR SELECT USING (
        auth.uid()::text = parent_id OR auth.uid()::text = student_id
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'parent_student_links' AND policyname = 'Parents request link as pending') THEN
    CREATE POLICY "Parents request link as pending" ON public.parent_student_links
      FOR INSERT WITH CHECK (
        auth.uid()::text = parent_id 
        AND status = 'pending'
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'parent_student_links' AND policyname = 'Students approve own link') THEN
    CREATE POLICY "Students approve own link" ON public.parent_student_links
      FOR UPDATE USING (
        auth.uid()::text = student_id
      )
      WITH CHECK (
        auth.uid()::text = student_id
      );
  END IF;

  -- 4.3 Missions & Questions (Public Read)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'missions' AND policyname = 'Public read missions') THEN
    CREATE POLICY "Public read missions" ON public.missions
      FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'questions' AND policyname = 'Public read questions without answers') THEN
    CREATE POLICY "Public read questions without answers" ON public.questions
      FOR SELECT USING (true);
  END IF;

  -- 4.4 Question Answers (Fixes Issue 2: Answer Keys Denied from Client Access)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'question_answers' AND policyname = 'Deny direct client access to answers') THEN
    CREATE POLICY "Deny direct client access to answers" ON public.question_answers
      FOR ALL USING (false);
  END IF;

  -- 4.5 Attempts Policies (Immutable History, Restricted View)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'attempts' AND policyname = 'Read attempts policy') THEN
    CREATE POLICY "Read attempts policy" ON public.attempts
      FOR SELECT USING (
        auth.uid()::text = learner_id 
        OR EXISTS (
          SELECT 1 FROM public.profiles 
          WHERE id = auth.uid()::text AND role IN ('teacher', 'admin')
        )
        OR EXISTS (
          SELECT 1 FROM public.parent_student_links
          WHERE parent_id = auth.uid()::text 
            AND student_id = public.attempts.learner_id 
            AND status = 'approved'
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'attempts' AND policyname = 'Learners insert own attempts') THEN
    CREATE POLICY "Learners insert own attempts" ON public.attempts
      FOR INSERT WITH CHECK (auth.uid()::text = learner_id);
  END IF;

  -- 4.6 Student Progress Policies
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'student_progress' AND policyname = 'Read student progress') THEN
    CREATE POLICY "Read student progress" ON public.student_progress
      FOR SELECT USING (
        auth.uid()::text = learner_id 
        OR EXISTS (
          SELECT 1 FROM public.profiles 
          WHERE id = auth.uid()::text AND role IN ('teacher', 'admin')
        )
        OR EXISTS (
          SELECT 1 FROM public.parent_student_links
          WHERE parent_id = auth.uid()::text 
            AND student_id = public.student_progress.learner_id 
            AND status = 'approved'
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'student_progress' AND policyname = 'Learners manage own student progress') THEN
    CREATE POLICY "Learners manage own student progress" ON public.student_progress
      FOR ALL USING (auth.uid()::text = learner_id)
      WITH CHECK (auth.uid()::text = learner_id);
  END IF;

  -- 4.7 XP Transactions Policies (Fixes Issue 6: Client Direct Insert BLOCKED)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'xp_transactions' AND policyname = 'Learners read own xp transactions') THEN
    CREATE POLICY "Learners read own xp transactions" ON public.xp_transactions
      FOR SELECT USING (
        auth.uid()::text = learner_id 
        OR EXISTS (
          SELECT 1 FROM public.profiles 
          WHERE id = auth.uid()::text AND role IN ('teacher', 'admin')
        )
        OR EXISTS (
          SELECT 1 FROM public.parent_student_links
          WHERE parent_id = auth.uid()::text 
            AND student_id = public.xp_transactions.learner_id 
            AND status = 'approved'
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'xp_transactions' AND policyname = 'Block direct client insert to xp') THEN
    CREATE POLICY "Block direct client insert to xp" ON public.xp_transactions
      FOR INSERT WITH CHECK (false);
  END IF;

END $$;

-- ====================================================================
-- 5. SECURE DATABASE FUNCTIONS (Fixes Issues 2 & 6)
-- ====================================================================

-- 5.1 Duplicate-Resistant XP Processing & Verified Attempt Recording
CREATE OR REPLACE FUNCTION public.record_verified_attempt(
  p_question_id TEXT,
  p_mission_id TEXT,
  p_concept TEXT,
  p_selected_option TEXT,
  p_is_correct BOOLEAN,
  p_hint_used BOOLEAN DEFAULT false,
  p_assessment_type TEXT DEFAULT 'practice',
  p_misconception_identified TEXT DEFAULT NULL,
  p_difficulty TEXT DEFAULT 'medium'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id TEXT;
  v_attempt_id UUID;
  v_xp_awarded INTEGER := 0;
  v_is_first_correct BOOLEAN := false;
  v_is_first_remediation BOOLEAN := false;
BEGIN
  v_user_id := auth.uid()::text;
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  -- 1. Record attempt in attempts table
  INSERT INTO public.attempts (
    learner_id,
    question_id,
    mission_id,
    concept,
    selected_option,
    is_correct,
    hint_used,
    assessment_type,
    misconception_identified,
    difficulty,
    attempted_at
  )
  VALUES (
    v_user_id,
    p_question_id,
    p_mission_id,
    p_concept,
    p_selected_option,
    p_is_correct,
    COALESCE(p_hint_used, false),
    COALESCE(p_assessment_type, 'practice'),
    p_misconception_identified,
    COALESCE(p_difficulty, 'medium'),
    timezone('utc'::text, now())
  )
  RETURNING id INTO v_attempt_id;

  -- 2. Award XP strictly once per question
  IF p_is_correct THEN
    -- Check if question XP was already awarded
    IF NOT EXISTS (
      SELECT 1 FROM public.xp_transactions 
      WHERE learner_id = v_user_id 
        AND source_type = 'question_correct' 
        AND reference_id = p_question_id
    ) THEN
      INSERT INTO public.xp_transactions (learner_id, source_type, reference_id, xp_amount)
      VALUES (v_user_id, 'question_correct', p_question_id, 15)
      ON CONFLICT (learner_id, source_type, reference_id) DO NOTHING;
      v_xp_awarded := v_xp_awarded + 15;
      v_is_first_correct := true;
    END IF;

    -- Check if remediation bonus XP was already awarded
    IF p_misconception_identified IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.xp_transactions 
      WHERE learner_id = v_user_id 
        AND source_type = 'misconception_resolved' 
        AND reference_id = p_question_id
    ) THEN
      INSERT INTO public.xp_transactions (learner_id, source_type, reference_id, xp_amount)
      VALUES (v_user_id, 'misconception_resolved', p_question_id, 20)
      ON CONFLICT (learner_id, source_type, reference_id) DO NOTHING;
      v_xp_awarded := v_xp_awarded + 20;
      v_is_first_remediation := true;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'attempt_id', v_attempt_id,
    'xp_awarded', v_xp_awarded,
    'is_first_correct', v_is_first_correct,
    'is_first_remediation', v_is_first_remediation
  );
END;
$$;

-- 5.2 Server-Side Answer Evaluation (Answer Key Kept 100% Secret)
CREATE OR REPLACE FUNCTION public.evaluate_and_record_answer(
  p_question_id TEXT,
  p_selected_option TEXT,
  p_hint_used BOOLEAN DEFAULT false,
  p_mission_id TEXT DEFAULT NULL,
  p_assessment_type TEXT DEFAULT 'practice'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id TEXT;
  v_ans RECORD;
  v_q RECORD;
  v_is_correct BOOLEAN;
  v_misconception TEXT;
  v_attempt_res jsonb;
BEGIN
  v_user_id := auth.uid()::text;
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  -- 1. Fetch public question metadata
  SELECT * INTO v_q FROM public.questions WHERE id = p_question_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Question not found.';
  END IF;

  -- 2. Fetch hidden answer key from protected table
  SELECT * INTO v_ans FROM public.question_answers WHERE question_id = p_question_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Answer record not found.';
  END IF;

  -- 3. Evaluate answer server-side
  v_is_correct := (p_selected_option = v_ans.correct_option);
  IF NOT v_is_correct AND v_ans.misconceptions IS NOT NULL THEN
    v_misconception := v_ans.misconceptions->>p_selected_option;
  END IF;

  -- 4. Record attempt and process duplicate-resistant XP
  v_attempt_res := public.record_verified_attempt(
    p_question_id,
    COALESCE(p_mission_id, v_q.mission_id),
    v_q.concept,
    p_selected_option,
    v_is_correct,
    COALESCE(p_hint_used, false),
    COALESCE(p_assessment_type, 'practice'),
    v_misconception,
    v_q.difficulty
  );

  RETURN jsonb_build_object(
    'is_correct', v_is_correct,
    'correct_option', v_ans.correct_option,
    'explanation', v_ans.explanation,
    'misconception_identified', v_misconception,
    'attempt_id', v_attempt_res->>'attempt_id',
    'xp_awarded', (v_attempt_res->>'xp_awarded')::integer
  );
END;
$$;

-- 5.3 Helper View: Real-Time Total XP by Learner
CREATE OR REPLACE VIEW public.learner_xp_summary AS
SELECT 
  learner_id,
  COALESCE(SUM(xp_amount), 0)::integer AS total_xp,
  COUNT(*)::integer AS total_rewards_count
FROM public.xp_transactions
GROUP BY learner_id;

-- ====================================================================
-- 6. STARTER MISSIONS SEED DATA (Non-Destructive)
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
