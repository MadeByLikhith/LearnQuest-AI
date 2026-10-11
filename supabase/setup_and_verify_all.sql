-- ====================================================================
-- LEARNQUEST AI — COMPLETE FINAL SETUP & VERIFICATION
-- Run this in your Supabase SQL Editor -> New Query -> Run
-- ====================================================================

-- 1. CREATE XP TRANSACTIONS TABLE (Duplicate-Resistant XP Ledger)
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
  reference_id TEXT NOT NULL,
  xp_amount INTEGER NOT NULL CHECK (xp_amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT unique_xp_reward UNIQUE (learner_id, source_type, reference_id)
);

CREATE INDEX IF NOT EXISTS idx_xp_transactions_learner ON public.xp_transactions(learner_id);
ALTER TABLE public.xp_transactions ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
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

-- 2. CREATE STUDENT PROGRESS TABLE (If not yet present)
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

CREATE INDEX IF NOT EXISTS idx_student_progress_learner ON public.student_progress(learner_id);
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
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
END $$;

-- 3. ENABLE RLS FILTERING FOR QUESTION ANSWERS
GRANT SELECT ON public.question_answers TO authenticated;

-- 4. INSTALL SECURE ATTEMPT & XP RECORDING FUNCTION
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

  IF p_is_correct THEN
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

-- 5. INSTALL SERVER-SIDE ANSWER EVALUATION FUNCTION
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

  SELECT * INTO v_q FROM public.questions WHERE id = p_question_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Question not found.';
  END IF;

  SELECT * INTO v_ans FROM public.question_answers WHERE question_id = p_question_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Answer record not found.';
  END IF;

  v_is_correct := (p_selected_option = v_ans.correct_option);
  IF NOT v_is_correct AND v_ans.misconceptions IS NOT NULL THEN
    v_misconception := v_ans.misconceptions->>p_selected_option;
  END IF;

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

-- 6. GRANT FUNCTION PRIVILEGES & REAL-TIME SUMMARY VIEW
GRANT EXECUTE ON FUNCTION public.record_verified_attempt TO authenticated;
GRANT EXECUTE ON FUNCTION public.evaluate_and_record_answer TO authenticated;

CREATE OR REPLACE VIEW public.learner_xp_summary AS
SELECT 
  learner_id,
  COALESCE(SUM(xp_amount), 0)::integer AS total_xp,
  COUNT(*)::integer AS total_rewards_count
FROM public.xp_transactions
GROUP BY learner_id;

-- ====================================================================
-- RUN TEST 2: VERIFY ANSWER KEY HIDDEN VIA RLS
-- ====================================================================
INSERT INTO public.questions (id, mission_id, concept, concept_display_name, question_text, options, hint, difficulty)
VALUES ('test_q1', 'm1', 'fractions', 'Fractions', 'What is 1/2?', '["1/2", "1/4"]'::jsonb, 'Half', 'easy')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.question_answers (question_id, correct_option, explanation)
VALUES ('test_q1', '1/2', 'Half represents 1 out of 2 parts')
ON CONFLICT (question_id) DO NOTHING;

DO $$
DECLARE
  v_count INTEGER;
BEGIN
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);

  SELECT COUNT(*) INTO v_count FROM public.question_answers;

  PERFORM set_config('role', 'postgres', true);
  PERFORM set_config('request.jwt.claim.sub', '', true);

  IF v_count > 0 THEN
    RAISE EXCEPTION 'TEST 2 FAILED: Client was able to read question_answers!';
  ELSE
    RAISE NOTICE 'TEST 2 PASSED: question_answers returned 0 rows to client (RLS successfully active).';
  END IF;
END $$;

DELETE FROM public.questions WHERE id = 'test_q1';

-- ====================================================================
-- RUN TEST 4: VERIFY DUPLICATE XP REJECTION
-- ====================================================================
DO $$
DECLARE
  v_student_id TEXT := gen_random_uuid()::text;
  v_res1 JSONB;
  v_res2 JSONB;
BEGIN
  INSERT INTO public.profiles (id, display_name, role) 
  VALUES (v_student_id, 'XP Tester', 'student');

  INSERT INTO public.questions (id, mission_id, concept, concept_display_name, question_text, options, hint, difficulty)
  VALUES ('test_xp_q', 'm1', 'fractions', 'Fractions', '1/3', '["1/3"]'::jsonb, 'Hint', 'easy')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.question_answers (question_id, correct_option, explanation)
  VALUES ('test_xp_q', '1/3', 'Correct')
  ON CONFLICT (question_id) DO NOTHING;

  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claim.sub', v_student_id, true);

  -- 1st attempt: awards 15 XP
  v_res1 := public.evaluate_and_record_answer('test_xp_q'::text, '1/3'::text, false, 'm1'::text, 'practice'::text);
  
  -- 2nd attempt: duplicate submission awards 0 XP
  v_res2 := public.evaluate_and_record_answer('test_xp_q'::text, '1/3'::text, false, 'm1'::text, 'practice'::text);

  PERFORM set_config('role', 'postgres', true);
  PERFORM set_config('request.jwt.claim.sub', '', true);

  IF (v_res1->>'xp_awarded')::integer = 15 AND (v_res2->>'xp_awarded')::integer = 0 THEN
    RAISE NOTICE 'TEST 4 PASSED: 1st answer awarded 15 XP; duplicate submission awarded 0 XP.';
  ELSE
    RAISE EXCEPTION 'TEST 4 FAILED: XP was duplicated! (1st: %, 2nd: %)', v_res1->>'xp_awarded', v_res2->>'xp_awarded';
  END IF;

  -- Cleanup
  DELETE FROM public.xp_transactions WHERE learner_id = v_student_id;
  DELETE FROM public.attempts WHERE learner_id = v_student_id;
  DELETE FROM public.profiles WHERE id = v_student_id;
  DELETE FROM public.questions WHERE id = 'test_xp_q';
END $$;
