-- ====================================================================
-- LEARNQUEST AI — FIX QUESTIONS SCHEMA & ISOLATE ANSWER KEYS
-- Resolves ERROR 23502 (null value in column "correct_option" violates not-null constraint)
-- Run this in your Supabase SQL Editor -> New Query -> Run
-- ====================================================================

-- 1. Ensure question_answers table exists
CREATE TABLE IF NOT EXISTS public.question_answers (
  question_id TEXT PRIMARY KEY REFERENCES public.questions(id) ON DELETE CASCADE,
  correct_option TEXT NOT NULL,
  explanation TEXT NOT NULL,
  misconceptions JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Migrate existing answer keys from public.questions into public.question_answers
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
  END IF;
END $$;

-- 3. Drop answer columns from public.questions
-- This removes the NOT NULL constraint AND prevents students from inspecting answers in network requests
ALTER TABLE public.questions DROP COLUMN IF EXISTS correct_option CASCADE;
ALTER TABLE public.questions DROP COLUMN IF EXISTS explanation CASCADE;
ALTER TABLE public.questions DROP COLUMN IF EXISTS misconceptions CASCADE;

-- 4. Re-verify RLS is enabled on question_answers with zero client access
ALTER TABLE public.question_answers ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'question_answers' 
      AND policyname = 'Deny direct client access to answers'
  ) THEN
    CREATE POLICY "Deny direct client access to answers" ON public.question_answers
      FOR ALL USING (false);
  END IF;
END $$;
