-- ====================================================================
-- LEARNQUEST AI — SUPABASE SEED DATA
-- Missions, Questions, Demo Profiles & Sample Assessment Attempts
-- ====================================================================

-- 1. SEED PROFILES
INSERT INTO public.profiles (id, display_name, role, preferred_language, avatar_color)
VALUES
  ('demo-student-1', 'Aarav Sharma', 'student', 'en', '#0D9488'),
  ('demo-student-2', 'Diya Patel', 'student', 'en', '#8B5CF6'),
  ('demo-student-3', 'Vikram Reddy', 'student', 'te', '#F59E0B'),
  ('demo-student-4', 'Ananya Iyer', 'student', 'en', '#EC4899'),
  ('demo-teacher-1', 'Sunita Rao (Teacher)', 'teacher', 'en', '#2563EB')
ON CONFLICT (id) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  role = EXCLUDED.role;

-- 2. SEED MISSIONS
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
  description = EXCLUDED.description,
  learning_objective = EXCLUDED.learning_objective;

-- 3. SEED QUESTIONS (Core Sample Items for Supabase Editor)
INSERT INTO public.questions (id, mission_id, concept, concept_display_name, question_text, visual, options, correct_option, explanation, hint, difficulty, question_type)
VALUES
  (
    'diag-1',
    'diagnostic',
    'numerator_denominator',
    'Numerator & Denominator',
    'In the fraction 3/8, what does the number 8 represent?',
    NULL,
    '[{"id": "opt-a", "text": "The number of parts we have taken or shaded"}, {"id": "opt-b", "text": "The total number of equal parts the whole is divided into"}, {"id": "opt-c", "text": "The difference between numerator and whole"}, {"id": "opt-d", "text": "The number of parts left over"}]'::jsonb,
    'opt-b',
    'The denominator (bottom number) represents the total number of equal parts in the whole.',
    'Think: "D" is for Down and Denominator. It tells you the total pieces into which the whole object was sliced.',
    'easy',
    'multiple_choice'
  ),
  (
    'diag-2',
    'diagnostic',
    'visual_representation',
    'Visual Fractions',
    'Look at this rectangular fraction bar. What fraction of the bar is shaded?',
    '{"type": "fraction_bar", "numerator": 4, "denominator": 6, "title": "Fraction Bar Diagram"}'::jsonb,
    '[{"id": "opt-a", "text": "4/6"}, {"id": "opt-b", "text": "2/6"}, {"id": "opt-c", "text": "4/2"}, {"id": "opt-d", "text": "6/4"}]'::jsonb,
    'opt-a',
    '4 out of the 6 equal sections are shaded, which is written as 4/6.',
    'Count the colored parts first (numerator), then count all the parts combined (denominator).',
    'easy',
    'multiple_choice'
  ),
  (
    'm1-q1',
    'm1',
    'numerator_denominator',
    'Numerator & Denominator',
    'In the fraction 5/7, which number is the NUMERATOR and what does it tell us?',
    NULL,
    '[{"id": "opt-a", "text": "5 is the numerator; it tells us how many equal parts we are considering"}, {"id": "opt-b", "text": "7 is the numerator; it tells us the total number of parts"}, {"id": "opt-c", "text": "5 is the numerator; it tells us the total number of parts"}, {"id": "opt-d", "text": "7 is the numerator; it tells us how many parts are left"}]'::jsonb,
    'opt-a',
    'The numerator is the top number (5). It counts the specific number of equal parts being considered.',
    'Numerator = Number of parts counted (North/Up). Denominator = Division of the whole (Down).',
    'easy',
    'multiple_choice'
  )
ON CONFLICT (id) DO UPDATE SET
  question_text = EXCLUDED.question_text,
  correct_option = EXCLUDED.correct_option;
