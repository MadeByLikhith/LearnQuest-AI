import React, { useState } from 'react';
import { 
  Award, 
  Target, 
  Compass, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Lock, 
  Play, 
  RotateCcw, 
  ArrowRight, 
  AlertCircle,
  Flame,
  Zap,
  TrendingUp,
  BookOpen,
  Map,
  Smile,
  Copy,
  Check,
  Trophy,
  Brain,
  History,
  X,
  Layers
} from 'lucide-react';
import { Attempt, LearnerProfile, Mission, StudentProgress } from '../../types';
import { MISSIONS } from '../../data/missions';
import { ALL_BADGES } from '../../data/badges';
import { calculateConceptMastery } from '../../services/adaptiveEngine';
import { calculateRealXP, calculateRealLevel, calculateRealStreak } from '../../services/dataService';
import { PenguinExplorer } from '../common/PenguinExplorer';
import { StudentAvatar } from '../common/StudentAvatar';

interface StudentDashboardProps {
  activeProfile: LearnerProfile;
  attempts: Attempt[];
  progressMap: Record<string, StudentProgress>;
  language: 'en' | 'te';
  onStartMission: (mission: Mission) => void;
  onStartDiagnostic: () => void;
  onNavigateToProgress: () => void;
  onNavigateToPrePost: () => void;
  onNavigateToReviewMistakes?: () => void;
  onNavigateToMissions?: () => void;
  onOpenAvatarCustomizer?: () => void;
  onExploreSubjects?: () => void;
  onViewAdventureMap?: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  activeProfile,
  attempts,
  progressMap,
  language,
  onStartMission,
  onStartDiagnostic,
  onNavigateToProgress,
  onNavigateToPrePost,
  onNavigateToReviewMistakes,
  onNavigateToMissions,
  onOpenAvatarCustomizer,
  onExploreSubjects,
  onViewAdventureMap,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);

  // Derived real metrics
  const totalAttempts = attempts.length;
  const totalCorrect = attempts.filter(a => a.isCorrect || a.is_correct).length;
  const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  
  // Real XP, Level, and Streak derived strictly from authentic attempts
  const xpPoints = calculateRealXP(attempts, progressMap);
  const { level, currentLevelXp, nextLevelXp, progressPercent } = calculateRealLevel(xpPoints);
  const streakCount = calculateRealStreak(attempts);

  const levelTitles: Record<number, string> = {
    1: 'Rookie Explorer',
    2: 'Curious Learner',
    3: 'Skill Seeker',
    4: 'Knowledge Adventurer',
    5: 'Concept Champion',
    6: 'Mastery Hero',
  };

  // Mastered missions count
  const masteredMissionsCount = Object.values(progressMap).filter(
    p => p.mastery_status === 'mastered'
  ).length;

  // Concept mastery
  const conceptMap = calculateConceptMastery(attempts);
  const masteredConcepts = Object.values(conceptMap).filter(c => c.status === 'Mastered');
  const needsPracticeConcepts = Object.values(conceptMap).filter(c => c.status === 'Needs Support');

  const hasCompletedDiagnostic = attempts.some(a => a.assessment_type === 'diagnostic');

  const nextMission = MISSIONS.find(m => {
    const status = progressMap[m.id]?.mastery_status;
    return status === 'available' || status === 'in_progress' || status === 'needs_practice';
  }) || MISSIONS[0];

  const recentAttempts = [...attempts].reverse().slice(0, 5);

  const handleCopyCode = () => {
    if (activeProfile.student_code) {
      navigator.clipboard.writeText(activeProfile.student_code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  // Determine unlocked badges based on real learning state
  const isBadgeUnlocked = (badgeId: string): boolean => {
    switch (badgeId) {
      case 'first-quiz':
        return attempts.length > 0;
      case 'first-mission':
        return masteredMissionsCount > 0;
      case 'visual-thinker':
        return totalCorrect >= 3;
      case 'mistake-to-mastery':
        return attempts.some(a => a.misconception_identified && (a.isCorrect || a.is_correct));
      case 'fraction-explorer':
        return attempts.filter(a => a.concept?.includes('fraction') && (a.isCorrect || a.is_correct)).length >= 5;
      case 'science-discoverer':
        return attempts.some(a => a.subject_id === 'science');
      case 'coding-beginner':
        return attempts.some(a => a.subject_id === 'computers');
      case 'concept-champion':
        return xpPoints >= 250;
      default:
        return false;
    }
  };

  const unlockedCount = ALL_BADGES.filter(b => isBadgeUnlocked(b.id)).length;

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      
      {/* 1. WELCOME HERO WITH REAL AVATAR & PIP THE PENGUIN */}
      <div className="card-tactile p-6 sm:p-8 bg-gradient-to-br from-white via-[#FFF9EF] to-[#E5F6FD]/50 border-2 border-[#E5E7EB] relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 relative z-10">
          
          {/* Welcome Text */}
          <div className="space-y-3 text-center lg:text-left max-w-xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#E5F6FD] border border-[#43B7F5]/40 text-[#2AA2E3] text-xs font-black">
              <Sparkles className="w-3.5 h-3.5 text-[#FFD45A]" />
              <span>Level {level}: {levelTitles[level] || 'Explorer'}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-[#18294F] tracking-tight">
              Welcome, <span className="text-[#43B7F5]">{activeProfile.display_name.split(' ')[0]}</span>! 👋
            </h1>

            <p className="text-sm sm:text-base text-[#777777] font-semibold leading-relaxed">
              {totalAttempts === 0 
                ? "Every mistake is a step toward mastery! Start your adventure by taking the baseline Diagnostic Assessment or exploring class subjects." 
                : "Great momentum! Continue your journey to master fraction models, scientific circuits, and algorithm logic."}
            </p>

            {/* Quick Stats Pill Row (REAL VALUES ONLY) */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
              <div 
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-[#E5E7EB] text-xs font-black text-[#FF8066] shadow-xs"
                title="Active consecutive practice streak"
              >
                <Flame className="w-4 h-4 fill-[#FF8066]" />
                <span>{streakCount} Day Streak</span>
              </div>

              <div 
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-[#E5E7EB] text-xs font-black text-[#FFD45A] shadow-xs"
                title="Authentic XP points earned from verified answers"
              >
                <Zap className="w-4 h-4 fill-[#FFD45A] text-[#E5B833]" />
                <span>{xpPoints} XP Total</span>
              </div>

              <div 
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-[#E5E7EB] text-xs font-black text-[#58CC02] shadow-xs"
                title="Badges unlocked on your journey"
              >
                <Award className="w-4 h-4" />
                <span>{unlockedCount} of {ALL_BADGES.length} Badges</span>
              </div>

              {/* Student Explorer Code for Parent Linking */}
              {activeProfile.student_code && (
                <button
                  onClick={handleCopyCode}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#FFF8DC] border border-[#FFD45A] text-xs font-black text-[#78350F] shadow-xs cursor-pointer hover:bg-[#FEF08A] transition-colors"
                  title="Click to copy your Explorer Code to share with your parents"
                >
                  <span>Code: {activeProfile.student_code}</span>
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-[#46A302]" /> : <Copy className="w-3.5 h-3.5 text-[#78350F]" />}
                </button>
              )}
            </div>

            {/* Level Progress Bar */}
            <div className="pt-2 max-w-md">
              <div className="flex items-center justify-between text-[11px] font-black text-[#777777] mb-1">
                <span>Level {level} ({levelTitles[level]})</span>
                <span>{currentLevelXp} / {nextLevelXp} XP to Level {level + 1}</span>
              </div>
              <div className="w-full bg-[#E2E8F0] h-3 rounded-full overflow-hidden p-0.5 shadow-inner">
                <div 
                  className="bg-gradient-to-r from-[#43B7F5] to-[#58CC02] h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

          </div>

          {/* Right: Student Avatar + Penguin Explorer Mascot Duo */}
          <div className="flex flex-col items-center shrink-0 space-y-4">
            <div className="flex items-center space-x-4">
              <div 
                className="cursor-pointer hover:scale-105 transition-transform"
                onClick={onOpenAvatarCustomizer}
                title="Click to customize your superhero avatar"
              >
                <StudentAvatar avatar={activeProfile.avatar} size={110} pose="celebrate" />
              </div>

              <PenguinExplorer mood={totalAttempts === 0 ? 'greeting' : 'wave'} size={125} />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {onExploreSubjects && (
                <button
                  onClick={onExploreSubjects}
                  className="btn-3d-green px-6 py-2.5 text-xs font-black shadow-duo-green flex items-center space-x-1.5 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Explore Subjects</span>
                </button>
              )}

              {onViewAdventureMap && (
                <button
                  onClick={onViewAdventureMap}
                  className="btn-3d-ocean px-5 py-2.5 text-xs font-black shadow-duo-ocean flex items-center space-x-1.5 cursor-pointer"
                >
                  <Map className="w-4 h-4" />
                  <span>Adventure Map</span>
                </button>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* 2. DASHBOARD QUICK-ACTION BUTTONS GRID (AS MANDATED BY MASTER PROMPT) */}
      <div className="space-y-3">
        <h3 className="text-xs font-black uppercase tracking-wider text-[#18294F]">
          Quick Quest Actions
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            onClick={onExploreSubjects || onNavigateToMissions}
            className="p-3.5 rounded-2xl border-2 border-[#E5E7EB] bg-white hover:border-[#1CB0F6] text-center flex flex-col items-center transition-all cursor-pointer shadow-xs hover:scale-105"
          >
            <span className="text-2xl mb-1">📚</span>
            <span className="text-xs font-black text-[#18294F]">Explore Subjects</span>
            <span className="text-[10px] text-[#777777] font-semibold">NCERT Topics</span>
          </button>

          <button
            onClick={onViewAdventureMap || onNavigateToMissions}
            className="p-3.5 rounded-2xl border-2 border-[#E5E7EB] bg-white hover:border-[#58CC02] text-center flex flex-col items-center transition-all cursor-pointer shadow-xs hover:scale-105"
          >
            <span className="text-2xl mb-1">🗺️</span>
            <span className="text-xs font-black text-[#18294F]">Adventure Map</span>
            <span className="text-[10px] text-[#777777] font-semibold">World Stages</span>
          </button>

          <button
            onClick={onNavigateToReviewMistakes || onNavigateToPrePost}
            className="p-3.5 rounded-2xl border-2 border-[#E5E7EB] bg-white hover:border-[#FF8066] text-center flex flex-col items-center transition-all cursor-pointer shadow-xs hover:scale-105"
          >
            <span className="text-2xl mb-1">🎯</span>
            <span className="text-xs font-black text-[#18294F]">Review Mistakes</span>
            <span className="text-[10px] text-[#777777] font-semibold">Remediate</span>
          </button>

          <button
            onClick={onNavigateToProgress}
            className="p-3.5 rounded-2xl border-2 border-[#E5E7EB] bg-white hover:border-[#FFC800] text-center flex flex-col items-center transition-all cursor-pointer shadow-xs hover:scale-105"
          >
            <span className="text-2xl mb-1">📈</span>
            <span className="text-xs font-black text-[#18294F]">My Progress</span>
            <span className="text-[10px] text-[#777777] font-semibold">Mastery Radar</span>
          </button>

          <button
            onClick={() => setShowAchievementsModal(true)}
            className="p-3.5 rounded-2xl border-2 border-[#E5E7EB] bg-white hover:border-[#8B5CF6] text-center flex flex-col items-center transition-all cursor-pointer shadow-xs hover:scale-105"
          >
            <span className="text-2xl mb-1">🏆</span>
            <span className="text-xs font-black text-[#18294F]">Achievements</span>
            <span className="text-[10px] text-[#777777] font-semibold">{unlockedCount} Unlocked</span>
          </button>

          <button
            onClick={onOpenAvatarCustomizer}
            className="p-3.5 rounded-2xl border-2 border-[#E5E7EB] bg-white hover:border-[#EF4444] text-center flex flex-col items-center transition-all cursor-pointer shadow-xs hover:scale-105"
          >
            <span className="text-2xl mb-1">🦸</span>
            <span className="text-xs font-black text-[#18294F]">Change Avatar</span>
            <span className="text-[10px] text-[#777777] font-semibold">Hero Wardrobe</span>
          </button>
        </div>
      </div>

      {/* 3. STATS & ACCURACY OVERVIEW (REAL VALUES ONLY) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        {/* Metric 1: Accuracy */}
        <div className="card-tactile p-5 flex flex-col justify-between bg-white border-2 border-[#E5E7EB]">
          <div className="flex items-center justify-between text-[#777777] mb-2">
            <span className="text-xs font-black uppercase tracking-wider">Overall Accuracy</span>
            <div className="w-8 h-8 rounded-xl bg-[#DDF8E8] text-[#46A302] flex items-center justify-center font-black">
              %
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-[#18294F]">{overallAccuracy}%</div>
            <div className="w-full bg-[#E5E7EB] h-3 rounded-full mt-2.5 overflow-hidden p-0.5">
              <div 
                className="bg-[#58CC02] h-full rounded-full transition-all duration-500"
                style={{ width: `${overallAccuracy}%` }}
              />
            </div>
          </div>
        </div>

        {/* Metric 2: Questions Solved */}
        <div className="card-tactile p-5 flex flex-col justify-between bg-white border-2 border-[#E5E7EB]">
          <div className="flex items-center justify-between text-[#777777] mb-2">
            <span className="text-xs font-black uppercase tracking-wider">Questions Solved</span>
            <div className="w-8 h-8 rounded-xl bg-[#E5F6FD] text-[#2AA2E3] flex items-center justify-center font-black">
              ✓
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-[#18294F]">{totalCorrect}</div>
            <span className="text-xs text-[#777777] font-bold">
              out of {totalAttempts} total attempts
            </span>
          </div>
        </div>

        {/* Metric 3: Mastered Concepts */}
        <div className="card-tactile p-5 flex flex-col justify-between bg-white border-2 border-[#E5E7EB]">
          <div className="flex items-center justify-between text-[#777777] mb-2">
            <span className="text-xs font-black uppercase tracking-wider">Concepts Mastered</span>
            <div className="w-8 h-8 rounded-xl bg-[#FFF8DC] text-[#E5A500] flex items-center justify-center font-black">
              ★
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-[#18294F]">{masteredConcepts.length}</div>
            <span className="text-xs text-[#777777] font-bold">
              {needsPracticeConcepts.length > 0 ? `${needsPracticeConcepts.length} in remediation` : 'Steady progress'}
            </span>
          </div>
        </div>

        {/* Metric 4: Verified Remediations */}
        <div className="card-tactile p-5 flex flex-col justify-between bg-white border-2 border-[#E5E7EB]">
          <div className="flex items-center justify-between text-[#777777] mb-2">
            <span className="text-xs font-black uppercase tracking-wider">Mistakes Overcome</span>
            <div className="w-8 h-8 rounded-xl bg-[#FFE8E3] text-[#FF8066] flex items-center justify-center font-black">
              💡
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-[#FF8066]">
              {attempts.filter(a => a.misconception_identified && (a.isCorrect || a.is_correct)).length}
            </div>
            <span className="text-xs text-[#777777] font-bold">
              Turned into victories!
            </span>
          </div>
        </div>

      </div>

      {/* 4. RECENT ACTIVITY LOG (REAL RECORDS ONLY) */}
      <div className="card-tactile p-6 bg-white space-y-4 border-2 border-[#E5E7EB]">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-[#43B7F5]" />
            <h3 className="text-base font-black text-[#18294F]">
              Recent Activity Log
            </h3>
          </div>
          <span className="text-xs font-bold text-[#777777]">
            {recentAttempts.length} stored records
          </span>
        </div>

        {recentAttempts.length === 0 ? (
          /* GENUINE EMPTY STATE */
          <div className="text-center py-8 text-[#777777] space-y-3">
            <div className="w-12 h-12 bg-slate-100 rounded-2xl mx-auto flex items-center justify-center text-xl">
              🏕️
            </div>
            <p className="text-xs font-bold">
              No questions logged yet for this account.
            </p>
            <button
              onClick={onStartDiagnostic}
              className="btn-3d-green px-5 py-2.5 text-xs font-black shadow-duo-green mx-auto cursor-pointer"
            >
              Take First Diagnostic Challenge
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-semibold">
              <thead>
                <tr className="border-b-2 border-[#E5E7EB] text-[#777777] font-black uppercase text-[10px]">
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Concept</th>
                  <th className="pb-3">Result</th>
                  <th className="pb-3">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y border-[#E5E7EB]">
                {recentAttempts.map((attempt) => (
                  <tr key={attempt.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 capitalize text-[#18294F] font-black">
                      {attempt.assessment_type.replace('_', ' ')}
                    </td>
                    <td className="py-3 text-[#777777] capitalize">
                      {conceptMap[attempt.concept]?.concept_name || attempt.concept.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3">
                      {attempt.isCorrect || attempt.is_correct ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#DDF8E8] text-[#46A302]">
                          Correct (+15 XP)
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#FFE8E3] text-[#FF8066]">
                          Remediated 💡
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-[#A0AEC0] font-mono text-[11px]">
                      {new Date(attempt.attempted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 5. ACHIEVEMENTS & BADGES MODAL */}
      {showAchievementsModal && (
        <div className="fixed inset-0 z-50 bg-[#17345C]/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#FFF9EF] max-w-2xl w-full rounded-3xl border-4 border-[#18294F] shadow-duo-navy max-h-[92vh] flex flex-col overflow-hidden">
            
            {/* Modal Header */}
            <div className="bg-white px-6 py-4 border-b-2 border-[#E5E7EB] flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#FFD45A] text-[#78350F] flex items-center justify-center font-black">
                  <Trophy className="w-5 h-5 fill-[#B45309]" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-[#18294F]">
                    Explorer Badges &amp; Achievements
                  </h3>
                  <span className="text-xs font-bold text-[#777777]">
                    {unlockedCount} of {ALL_BADGES.length} unlocked based on validated progress
                  </span>
                </div>
              </div>

              <button
                onClick={() => setShowAchievementsModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-6 h-6 stroke-[3]" />
              </button>
            </div>

            {/* Badges Grid */}
            <div className="p-6 overflow-y-auto space-y-3 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ALL_BADGES.map((b) => {
                  const unlocked = isBadgeUnlocked(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`p-4 rounded-2xl border-2 flex items-start space-x-3.5 transition-all ${
                        unlocked 
                          ? 'bg-white border-[#58CC02] shadow-xs' 
                          : 'bg-slate-50 border-slate-200 opacity-60'
                      }`}
                    >
                      <div 
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                          unlocked ? 'bg-[#DDF8E8] text-[#15803D]' : 'bg-slate-200 text-slate-400'
                        }`}
                      >
                        {unlocked ? '🏆' : '🔒'}
                      </div>
                      <div className="space-y-1 text-left">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-black text-[#18294F]">
                            {b.title}
                          </h4>
                          {unlocked && (
                            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-[#DDF8E8] text-[#15803D]">
                              Unlocked ✓
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-semibold text-[#777777] leading-tight">
                          {b.description}
                        </p>
                        <span className="text-[10px] font-bold text-slate-400 block pt-0.5">
                          Req: {b.requirement}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-white px-6 py-3 border-t-2 border-[#E5E7EB] flex justify-end">
              <button
                onClick={() => setShowAchievementsModal(false)}
                className="btn-3d-white px-5 py-2 text-xs font-black cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
