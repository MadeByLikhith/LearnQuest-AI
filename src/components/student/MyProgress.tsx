import React, { useState } from 'react';
import { 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  TrendingUp, 
  Award, 
  BookOpen, 
  ArrowRight,
  Filter,
  Sparkles,
  Crown,
  Star
} from 'lucide-react';
import { Attempt, LearnerProfile } from '../../types';
import { calculateConceptMastery } from '../../services/adaptiveEngine';
import { TRANSLATIONS } from '../../data/translations';
import { MascotIllustration } from '../common/MascotIllustration';

interface MyProgressProps {
  activeProfile: LearnerProfile;
  attempts: Attempt[];
  language: 'en' | 'te';
  onBackToDashboard: () => void;
}

export const MyProgress: React.FC<MyProgressProps> = ({
  activeProfile,
  attempts,
  language,
  onBackToDashboard,
}) => {
  const t = TRANSLATIONS[language];
  const conceptMap = calculateConceptMastery(attempts);
  const [filterType, setFilterType] = useState<'all' | 'correct' | 'incorrect'>('all');

  const filteredAttempts = attempts.filter(a => {
    const isCorrect = a.isCorrect || a.is_correct;
    if (filterType === 'correct') return isCorrect;
    if (filterType === 'incorrect') return !isCorrect;
    return true;
  });

  // Calculate Badges
  const badges = [
    { id: 'b1', name: 'First Mission', icon: '🌟', unlocked: attempts.length >= 1, desc: 'Completed your very first fraction challenge' },
    { id: 'b2', name: 'Fraction Explorer', icon: '🧭', unlocked: attempts.filter(a => a.concept === 'numerator_denominator').length >= 3, desc: 'Understood numerators & denominators' },
    { id: 'b3', name: 'Mistake to Mastery', icon: '💡', unlocked: attempts.some(a => a.hint_used && (a.isCorrect || a.is_correct)), desc: 'Corrected a misconception using an adaptive hint' },
    { id: 'b4', name: 'Consistent Learner', icon: '🔥', unlocked: attempts.length >= 5, desc: 'Maintained a persistent learning sequence' },
    { id: 'b5', name: 'Fraction Champion', icon: '👑', unlocked: Object.values(conceptMap).filter(c => c.status === 'Mastered').length >= 2, desc: 'Achieved mastery across multiple competencies' },
  ];

  return (
    <div className="space-y-10 animate-fadeIn pb-16 max-w-4xl mx-auto">
      
      {/* 1. HEADER BANNER */}
      <div className="card-tactile p-6 sm:p-8 bg-white flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#DFF5FF] text-[#1CB0F6] text-xs font-black">
            <TrendingUp className="w-3.5 h-3.5 text-[#1CB0F6]" />
            <span>Learning Roadmap & Analytics</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#17345C] tracking-tight">
            My Mastery Journey
          </h1>
          <p className="text-xs sm:text-sm text-[#777777] font-semibold max-w-lg leading-relaxed">
            Track your mathematical progress across all 5 Class 6 fraction competencies. No public rankings—only personal growth.
          </p>
        </div>

        <MascotIllustration mood="book" size={120} className="shrink-0" />
      </div>

      {/* 2. THREE KEY QUESTIONS (What I Learned / Improving / Practice Next) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-tactile p-5 bg-[#DDF8E8] border-[#58CC02]/30 space-y-2">
          <div className="w-8 h-8 rounded-xl bg-white text-[#46A302] font-black text-xs flex items-center justify-center">
            ✓
          </div>
          <h3 className="font-black text-base text-[#14532D]">What Have I Learned?</h3>
          <p className="text-xs text-[#166534] font-semibold leading-relaxed">
            {Object.values(conceptMap).filter(c => c.status === 'Mastered').length} concepts securely mastered with ≥80% accuracy.
          </p>
        </div>

        <div className="card-tactile p-5 bg-[#DFF5FF] border-[#1CB0F6]/30 space-y-2">
          <div className="w-8 h-8 rounded-xl bg-white text-[#1899D6] font-black text-xs flex items-center justify-center">
            ★
          </div>
          <h3 className="font-black text-base text-[#0C4A6E]">What Am I Improving At?</h3>
          <p className="text-xs text-[#0369A1] font-semibold leading-relaxed">
            Practicing visual models and multi-part fraction strips with adaptive scaffolding.
          </p>
        </div>

        <div className="card-tactile p-5 bg-[#FFF7D6] border-[#FFC800]/30 space-y-2">
          <div className="w-8 h-8 rounded-xl bg-white text-[#E5A500] font-black text-xs flex items-center justify-center">
            ⚡
          </div>
          <h3 className="font-black text-base text-[#78350F]">What Should I Practice Next?</h3>
          <p className="text-xs text-[#B45309] font-semibold leading-relaxed">
            {Object.values(conceptMap).find(c => c.status === 'Needs Support')?.concept_name || 'Equivalent Fractions'} in Mission 2.
          </p>
        </div>
      </div>

      {/* 3. CONCEPT COMPETENCY MAP */}
      <div className="space-y-4">
        <h2 className="text-2xl font-black text-[#17345C]">
          Concept Competency Overview
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.values(conceptMap).map((c) => {
            const isMastered = c.status === 'Mastered';
            const isNeedsSupport = c.status === 'Needs Support';

            return (
              <div
                key={c.concept}
                className="card-tactile p-5 bg-white flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-black text-base text-[#17345C]">
                      {c.concept_name}
                    </h3>
                    <span
                      className={`px-3 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        isMastered
                          ? 'bg-[#DDF8E8] text-[#46A302] border border-[#58CC02]/30'
                          : isNeedsSupport
                          ? 'bg-[#FFE5E5] text-[#FF4B4B] border border-[#FF4B4B]/30'
                          : 'bg-[#FFF7D6] text-[#E5A500] border border-[#FFC800]/30'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>

                  {/* Accuracy Bar */}
                  <div className="space-y-1.5 my-3">
                    <div className="flex justify-between text-xs font-black text-[#777777]">
                      <span>Accuracy</span>
                      <span>{c.accuracy}% ({c.questions_correct}/{c.questions_attempted})</span>
                    </div>
                    <div className="w-full bg-[#E5E7EB] h-3 rounded-full overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isMastered
                            ? 'bg-[#58CC02]'
                            : isNeedsSupport
                            ? 'bg-[#FF4B4B]'
                            : 'bg-[#FFC800]'
                        }`}
                        style={{ width: `${c.accuracy}%` }}
                      />
                    </div>
                  </div>

                  {/* Error pattern insight if any */}
                  {c.common_misconception && (
                    <div className="p-3 bg-[#FFE5E5] border border-[#FF4B4B]/30 rounded-xl text-xs text-[#991B1B] font-semibold">
                      <strong>Focus Error Pattern: </strong>
                      {c.common_misconception}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E5E7EB] text-[11px] font-semibold text-[#777777]">
                  <strong className="text-[#17345C]">Next Step: </strong>
                  {c.recommended_action}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. BADGES SHELF */}
      <div className="card-tactile p-6 bg-white space-y-4">
        <h3 className="text-xl font-black text-[#17345C] flex items-center space-x-2">
          <Award className="w-6 h-6 text-[#FFC800]" />
          <span>Badges & Milestones</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`p-4 rounded-2xl border-2 text-center flex flex-col items-center justify-between space-y-2 transition-all ${
                b.unlocked
                  ? 'bg-[#FFFCF5] border-[#FFC800] shadow-duo-yellow'
                  : 'bg-slate-50 border-[#E5E7EB] opacity-50 grayscale'
              }`}
            >
              <span className="text-3xl">{b.icon}</span>
              <span className="font-black text-xs text-[#17345C] block">
                {b.name}
              </span>
              <span className="text-[10px] font-semibold text-[#777777] line-clamp-2">
                {b.desc}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. ATTEMPT HISTORY LOG */}
      <div className="card-tactile p-6 bg-white space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-[#17345C]">
              Complete Attempt History
            </h3>
            <p className="text-xs text-[#777777] font-semibold">
              Showing {filteredAttempts.length} of {attempts.length} logged items
            </p>
          </div>

          <div className="flex items-center space-x-1.5 bg-[#FFFCF5] p-1 rounded-xl border-2 border-[#E5E7EB] text-xs font-black">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-lg transition-all ${
                filterType === 'all' ? 'bg-[#58CC02] text-white shadow-xs' : 'text-[#777777]'
              }`}
            >
              All ({attempts.length})
            </button>
            <button
              onClick={() => setFilterType('correct')}
              className={`px-3 py-1 rounded-lg transition-all ${
                filterType === 'correct' ? 'bg-[#58CC02] text-white shadow-xs' : 'text-[#777777]'
              }`}
            >
              Correct
            </button>
            <button
              onClick={() => setFilterType('incorrect')}
              className={`px-3 py-1 rounded-lg transition-all ${
                filterType === 'incorrect' ? 'bg-[#FF4B4B] text-white shadow-xs' : 'text-[#777777]'
              }`}
            >
              Incorrect
            </button>
          </div>
        </div>

        {filteredAttempts.length === 0 ? (
          <p className="text-xs text-[#777777] italic text-center py-6">
            No attempts matching this filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-semibold">
              <thead>
                <tr className="border-b-2 border-[#E5E7EB] text-[#777777] font-black uppercase text-[10px]">
                  <th className="pb-3">Assessment</th>
                  <th className="pb-3">Concept</th>
                  <th className="pb-3">Result</th>
                  <th className="pb-3">Misconception</th>
                  <th className="pb-3">Hint</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y border-[#E5E7EB]">
                {filteredAttempts.map((attempt) => {
                  const isCorrect = attempt.isCorrect || attempt.is_correct;
                  return (
                    <tr key={attempt.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 capitalize text-[#17345C] font-black">
                        {attempt.assessment_type.replace('_', ' ')}
                      </td>
                      <td className="py-3 text-[#777777]">
                        {conceptMap[attempt.concept]?.concept_name || attempt.concept}
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          isCorrect ? 'bg-[#DDF8E8] text-[#46A302]' : 'bg-[#FFE5E5] text-[#FF4B4B]'
                        }`}>
                          {isCorrect ? 'Correct' : 'Incorrect'}
                        </span>
                      </td>
                      <td className="py-3 text-[#777777] max-w-xs truncate">
                        {attempt.misconception_identified || '—'}
                      </td>
                      <td className="py-3 text-[#777777]">
                        {attempt.hint_used ? 'Yes' : 'No'}
                      </td>
                      <td className="py-3 text-[#A0AEC0] font-mono text-[11px]">
                        {new Date(attempt.attempted_at).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
