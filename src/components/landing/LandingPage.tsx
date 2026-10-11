import React from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Compass, 
  Lightbulb, 
  Award, 
  Target, 
  CheckCircle2, 
  Languages, 
  Zap, 
  BookOpen, 
  Users,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { PenguinExplorer } from '../common/PenguinExplorer';
import { AppLogo } from '../common/AppLogo';
import { TRANSLATIONS } from '../../data/translations';

interface LandingPageProps {
  language: 'en' | 'te';
  onStartLearning: () => void;
  onOpenSignIn: () => void;
  onToggleLanguage: () => void;
  onOpenTeacher: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  language,
  onStartLearning,
  onOpenSignIn,
  onToggleLanguage,
  onOpenTeacher,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="min-h-screen bg-[#FFF9EF] flex flex-col font-sans text-[#18294F] overflow-x-hidden">
      
      {/* 1. TOP LANDING HEADER */}
      <header className="sticky top-0 z-30 bg-[#FFF9EF]/95 backdrop-blur-md border-b-2 border-[#E5E7EB] py-3.5 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div className="cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <AppLogo size="md" />
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-3">
            {/* Teacher Dashboard quick access */}
            <button
              onClick={onOpenTeacher}
              className="hidden md:flex items-center space-x-1.5 px-3 py-1.5 text-xs font-extrabold text-[#17345C] hover:text-[#1CB0F6] cursor-pointer"
            >
              <Users className="w-4 h-4 text-[#1CB0F6]" />
              <span>Teachers</span>
            </button>

            {/* I Already Have an Account */}
            <button
              onClick={onOpenSignIn}
              className="btn-3d-white px-4 py-2 text-xs font-black hidden sm:flex cursor-pointer"
            >
              Sign In
            </button>

            {/* Start Learning 3D Green Button */}
            <button
              onClick={onStartLearning}
              className="btn-3d-green px-5 py-2.5 text-xs font-black cursor-pointer"
            >
              <span>Start Learning</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-8 pt-10 sm:pt-16 pb-16 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Column: Headline & Calls to Action */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#DDF8E8] border border-[#58CC02]/40 text-[#46A302] text-xs font-black tracking-wide">
              <Sparkles className="w-4 h-4 text-[#FFC800]" />
              <span>Class 6 Adaptive Fractions Quest</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#17345C] tracking-tight leading-[1.12]">
              Turn every mistake into a <span className="text-[#58CC02] underline decoration-wavy decoration-[#FFC800]">learning victory</span>.
            </h1>

            <p className="text-base sm:text-lg text-[#777777] font-semibold max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Explore interactive math missions, discover fractions visually, and build real confidence with helpful hints and challenges designed around your progress.
            </p>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                onClick={onStartLearning}
                className="btn-3d-green w-full sm:w-auto px-8 py-4 text-base font-black shadow-duo-green flex items-center justify-center space-x-2.5 cursor-pointer"
              >
                <span>Start My Adventure</span>
                <ArrowRight className="w-5 h-5 stroke-[2.5]" />
              </button>

              <button
                onClick={onOpenSignIn}
                className="btn-3d-white w-full sm:w-auto px-6 py-4 text-sm font-black cursor-pointer"
              >
                <span>I Already Have an Account</span>
              </button>
            </div>

            <p className="text-xs font-bold text-[#A0AEC0] pt-1">
              ✨ Real-time adaptive mastery engine • Works online with Supabase & offline fallback
            </p>
          </div>

          {/* Right Column: Cartoon Learning Mascot & Floating Fraction Tiles */}
          <div className="lg:col-span-5 flex items-center justify-center relative">
            
            {/* Background circular halo */}
            <div className="w-72 h-72 sm:w-88 sm:h-88 bg-gradient-to-tr from-[#DDF8E8] via-[#DFF5FF] to-[#FFE5D6] rounded-full blur-xl absolute -z-10 opacity-70"></div>

            {/* Floating Fraction Card 1: Top Left */}
            <div className="absolute -top-4 left-4 sm:left-2 bg-white rounded-2xl border-2 border-[#E5E7EB] p-3 shadow-duo-gray animate-float-slow z-10 flex items-center space-x-2.5">
              <span className="text-2xl">🍕</span>
              <div>
                <span className="text-[11px] font-black uppercase text-[#1CB0F6] block">Visual Bar</span>
                <span className="text-base font-black text-[#17345C] font-mono">¾ &gt; ½</span>
              </div>
            </div>

            {/* Floating Fraction Card 2: Bottom Right */}
            <div className="absolute -bottom-4 right-4 sm:right-2 bg-white rounded-2xl border-2 border-[#58CC02] p-3 shadow-duo-green animate-float-reverse z-10 flex items-center space-x-2">
              <div className="w-7 h-7 rounded-full bg-[#DDF8E8] flex items-center justify-center text-[#46A302] font-black text-xs">
                ✓
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-[#46A302] block">Mastery Score</span>
                <span className="text-sm font-black text-[#17345C]">80%+ Gated</span>
              </div>
            </div>

            {/* Penguin Explorer in Center */}
            <div className="relative py-6">
              <PenguinExplorer mood="wave" size={230} className="filter drop-shadow-md" />
            </div>

          </div>
        </div>
      </section>

      {/* 3. LEARNING HIGHLIGHTS (3 CORE BENEFITS CARDS) */}
      <section className="bg-white border-y-2 border-[#E5E7EB] py-16 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-black uppercase tracking-wider text-[#1CB0F6] bg-[#DFF5FF] px-3 py-1 rounded-full border border-[#BAE6FD]">
              The LearnQuest Difference
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#17345C]">
              Built for real understanding, not just clicking.
            </h2>
            <p className="text-sm text-[#777777] font-semibold">
              Most platforms only test memorization. LearnQuest AI diagnoses the exact root causes of confusion and guides learners to mastery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            
            {/* Benefit 1 */}
            <div className="card-tactile p-6 sm:p-8 space-y-4 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-3xl bg-[#DDF8E8] border-2 border-[#58CC02] flex items-center justify-center text-[#46A302] shadow-xs">
                <Compass className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-[#17345C]">
                1. Learn Through Missions
              </h3>
              <p className="text-xs sm:text-sm text-[#777777] font-semibold leading-relaxed">
                Step-by-step Class 6 curriculum covering numerators, visual fraction bars, equivalent fractions, and real-world sharing.
              </p>
            </div>

            {/* Benefit 2 */}
            <div className="card-tactile p-6 sm:p-8 space-y-4 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-3xl bg-[#DFF5FF] border-2 border-[#1CB0F6] flex items-center justify-center text-[#1899D6] shadow-xs">
                <Lightbulb className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-[#17345C]">
                2. Improve with Smart Hints
              </h3>
              <p className="text-xs sm:text-sm text-[#777777] font-semibold leading-relaxed">
                Made a mistake like believing 1/5 &gt; 1/3? Our engine detects the whole-number fallacy and offers a targeted visual scaffold.
              </p>
            </div>

            {/* Benefit 3 */}
            <div className="card-tactile p-6 sm:p-8 space-y-4 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-3xl bg-[#FFF7D6] border-2 border-[#FFC800] flex items-center justify-center text-[#E5A500] shadow-xs">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-[#17345C]">
                3. Observable Mastery Gating
              </h3>
              <p className="text-xs sm:text-sm text-[#777777] font-semibold leading-relaxed">
                Missions unlock only after achieving an 80% accuracy threshold. Measure real growth with pre-test and post-test comparisons.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS (STEP-BY-STEP SEQUENCE) */}
      <section className="py-16 px-4 sm:px-8 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-[#58CC02] bg-[#DDF8E8] px-3 py-1 rounded-full border border-[#58CC02]/30">
            How It Works
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#17345C]">
            From Misconception to Mastery
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="card-tactile p-5 text-center flex flex-col items-center space-y-2.5">
            <div className="w-10 h-10 rounded-full bg-[#1CB0F6] text-white font-black text-sm flex items-center justify-center">
              1
            </div>
            <h4 className="font-black text-base text-[#17345C]">Choose a Mission</h4>
            <p className="text-xs text-[#777777] font-semibold">
              Select an unlocked challenge tailored to your skill level.
            </p>
          </div>

          <div className="card-tactile p-5 text-center flex flex-col items-center space-y-2.5">
            <div className="w-10 h-10 rounded-full bg-[#FFC800] text-[#17345C] font-black text-sm flex items-center justify-center">
              2
            </div>
            <h4 className="font-black text-base text-[#17345C]">Solve Challenges</h4>
            <p className="text-xs text-[#777777] font-semibold">
              Work with interactive fraction bars, pizza circles, and grids.
            </p>
          </div>

          <div className="card-tactile p-5 text-center flex flex-col items-center space-y-2.5">
            <div className="w-10 h-10 rounded-full bg-[#FF4B4B] text-white font-black text-sm flex items-center justify-center">
              3
            </div>
            <h4 className="font-black text-base text-[#17345C]">Learn from Errors</h4>
            <p className="text-xs text-[#777777] font-semibold">
              Receive age-appropriate explanations for specific mistakes.
            </p>
          </div>

          <div className="card-tactile p-5 text-center flex flex-col items-center space-y-2.5">
            <div className="w-10 h-10 rounded-full bg-[#58CC02] text-white font-black text-sm flex items-center justify-center">
              4
            </div>
            <h4 className="font-black text-base text-[#17345C]">Master the Concept</h4>
            <p className="text-xs text-[#777777] font-semibold">
              Reach 80% mastery to unlock the next adventure!
            </p>
          </div>

        </div>
      </section>

      {/* 5. FINAL CALL TO ACTION */}
      <section className="bg-[#DDF8E8] border-t-2 border-[#58CC02]/30 py-16 px-4 sm:px-8 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <PenguinExplorer mood="celebrate" size={130} className="mx-auto" />
          
          <h2 className="text-3xl sm:text-4xl font-black text-[#17345C]">
            Ready to become a Fraction Champion?
          </h2>
          <p className="text-base text-[#46A302] font-extrabold max-w-xl mx-auto">
            Take the 5-question diagnostic assessment and let our adaptive engine customize your learning journey.
          </p>

          <button
            onClick={onStartLearning}
            className="btn-3d-green px-10 py-4 text-base font-black mx-auto cursor-pointer"
          >
            <span>Begin My First Mission</span>
            <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        </div>
      </section>

      {/* 6. CLEAN FOOTER */}
      <footer className="bg-white border-t-2 border-[#E5E7EB] py-8 px-4 sm:px-8 text-xs text-[#777777]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-black text-sm text-[#17345C]">LearnQuest AI</span>
            <span>•</span>
            <span className="font-semibold">Class 6 Adaptive Fractions Mastery</span>
          </div>

          <div className="font-semibold text-center sm:text-right">
            Interactive Math Adventure • Powered by React &amp; Supabase
          </div>
        </div>
      </footer>

    </div>
  );
};
