-- ====================================================================
-- LEARNQUEST AI — IMMEDIATE WORKING FIX FOR PROFILES & REVIEWER LOGIN
-- Run this in your Supabase SQL Editor -> New Query -> Run
-- ====================================================================

-- 1. Remove NOT NULL constraint on legacy full_name column
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'full_name'
  ) THEN
    ALTER TABLE public.profiles ALTER COLUMN full_name DROP NOT NULL;
  END IF;
END $$;

-- 2. Insert or update the reviewer profile
INSERT INTO public.profiles (
  id, email, display_name, role, grade, preferred_language
)
SELECT 
  id, email, 'Student Reviewer', 'student', 'Class 6', 'en'
FROM auth.users
WHERE email = 'reviewer.learnquest@gmail.com'
ON CONFLICT (id) DO UPDATE SET
  display_name = 'Student Reviewer',
  grade = 'Class 6';

-- 3. Sync full_name if column exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'full_name'
  ) THEN
    UPDATE public.profiles SET full_name = display_name WHERE full_name IS NULL;
  END IF;
END $$;

-- 4. Confirm and update your personal account (ponnalikhith01@gmail.com)
DO $$
DECLARE
  v_my_email TEXT := 'ponnalikhith01@gmail.com';
  v_my_pass TEXT := 'LearnQuest2026!';
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE email = v_my_email) THEN
    UPDATE auth.users 
    SET 
      encrypted_password = crypt(v_my_pass, gen_salt('bf')),
      email_confirmed_at = COALESCE(email_confirmed_at, now()),
      updated_at = now()
    WHERE email = v_my_email;

    INSERT INTO public.profiles (
      id, email, display_name, role, grade, preferred_language
    )
    SELECT 
      id, email, 'Likhith', 'student', 'Class 6', 'en'
    FROM auth.users
    WHERE email = v_my_email
    ON CONFLICT (id) DO UPDATE SET
      display_name = 'Likhith',
      grade = 'Class 6';

    RAISE NOTICE 'Personal account % confirmed with password %', v_my_email, v_my_pass;
  END IF;
END $$;
