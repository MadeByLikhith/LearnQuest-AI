import React, { useState } from 'react';
import { 
  AlertCircle, 
  CheckCircle2, 
  RotateCcw, 
  Filter, 
  Sparkles, 
  BookOpen, 
  Calculator, 
  Atom, 
  Cpu, 
  Brain,
  Check,
  ChevronDown
} from 'lucide-react';
import { Attempt, LearnerProfile, SubjectId, Question } from '../../types';
import { QUESTION_BANK } from '../../data/questionBank';
import { CURRICULUM_TOPICS } from '../../data/curriculumData';
import { ConceptVisualRenderer } from '../common/ConceptVisualRenderer';
import { StudentAvatar } from '../common/StudentAvatar';
import { saveAttempt } from '../../services/dataService';
import confetti from 'canvas-confetti';

interface ReviewMistakesViewProps {
  activeProfile: LearnerProfile;
  attempts: Attempt[];
  language: 'en' | 'te';
  onRefreshData?: () => void;
  onExploreLearn?: () => void;
}

export const ReviewMistakesView: React.FC<ReviewMistakesViewProps> = ({
  activeProfile,
  attempts,
  language,
  onRefreshData,
  onExploreLearn,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [activeRetryQuestionId, setActiveRetryQuestionId] = useState<string | null>(null);
  const [selectedRetryOption, setSelectedRetryOption] = useState<string | null>(null);
  const [retryResult, setRetryResult] = useState<{ questionId: string; isCorrect: boolean } | null>(null);
  const [resolvedQuestionIds, setResolvedQuestionIds] = useState<Set<string>>(new Set());

  // Find all questions the student has answered incorrectly in their attempt history
  const incorrectAttempts = attempts.filter(a => !(a.isCorrect || a.is_correct));

  // Deduplicate by question_id so the student reviews distinct misconceptions
  const uniqueMistakeQuestions: { question: Question; lastAttempt: Attempt }[] = [];
  const seenQuestionIds = new Set<string>();

  for (const att of incorrectAttempts) {
    if (!seenQuestionIds.has(att.question_id)) {
      seenQuestionIds.add(att.question_id);
      const q = QUESTION_BANK.find(qb => qb.id === att.question_id);
      if (q) {
        uniqueMistakeQuestions.push({ question: q, lastAttempt: att });
      }
    }
  }

  // Filter by subject
  const filteredMistakes = uniqueMistakeQuestions.filter(({ question }) => {
    if (selectedSubject === 'all') return true;
    return question.subject_id === selectedSubject;
  });

  const handleVerifyRetry = async (question: Question) => {
    if (!selectedRetryOption) return;

    const isCorrect = selectedRetryOption === question.correct_option;
    setRetryResult({ questionId: question.id, isCorrect });

    if (isCorrect) {
      setResolvedQuestionIds(prev => new Set(prev).add(question.id));
      try {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#58CC02', '#FFD45A', '#1CB0F6'],
        });
      } catch {
        // fallback
      }
    }

    // Save retry attempt with idempotent tracking
    await saveAttempt({
      learner_id: activeProfile.id,
      question_id: question.id,
      subject_id: question.subject_id || 'mathematics',
      topic_id: question.topic_id,
      concept: question.concept,
      selected_option: selectedRetryOption,
      is_correct: isCorrect,
      isCorrect,
      hint_used: false,
      assessment_type: 'practice',
      attempted_at: new Date().toISOString(),
      difficulty: question.difficulty,
    });

    if (onRefreshData) {
      onRefreshData();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-fadeIn">
      
      {/* 1. HEADER BANNER */}
      <div className="bg-gradient-to-r from-[#FFF1F2] via-[#FFE4E6] to-[#FED7AA] border-3 border-[#FDA4AF] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-duo-coral">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#E11D48] text-white text-xs font-black">
            <Brain className="w-4 h-4" />
            <span>Mistake-to-Mastery Review Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#881337] tracking-tight">
            Review &amp; Resolve Past Mistakes
          </h1>
          <p className="text-xs sm:text-sm text-[#9F1239] font-semibold max-w-xl leading-relaxed">
            Every wrong answer is an opportunity for breakthrough understanding. Study the visual explanations, understand what went wrong, and retry to update your concept mastery!
          </p>
        </div>

        <div className="shrink-0">
          <StudentAvatar
            avatar={activeProfile.avatar}
            size={88}
            pose={filteredMistakes.length > 0 ? 'thinking' : 'celebrate'}
            placardText={filteredMistakes.length > 0 ? 'Retry, you can do it!' : 'Great job!'}
          />
        </div>
      </div>

      {/* 2. SUBJECT FILTER BUTTONS */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border-2 border-[#E5E7EB] shadow-xs">
        <div className="flex items-center space-x-2 text-xs font-black text-[#18294F]">
          <Filter className="w-4 h-4 text-[#1CB0F6]" />
          <span>Filter by Subject:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedSubject('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              selectedSubject === 'all'
                ? 'bg-[#18294F] text-white shadow-xs'
                : 'bg-slate-100 text-[#777777] hover:bg-slate-200'
            }`}
          >
            All Mistakes ({uniqueMistakeQuestions.length})
          </button>

          <button
            onClick={() => setSelectedSubject('mathematics')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center space-x-1.5 ${
              selectedSubject === 'mathematics'
                ? 'bg-[#1CB0F6] text-white shadow-xs'
                : 'bg-slate-100 text-[#777777] hover:bg-slate-200'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Math</span>
          </button>

          <button
            onClick={() => setSelectedSubject('science')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center space-x-1.5 ${
              selectedSubject === 'science'
                ? 'bg-[#059669] text-white shadow-xs'
                : 'bg-slate-100 text-[#777777] hover:bg-slate-200'
            }`}
          >
            <Atom className="w-3.5 h-3.5" />
            <span>Science</span>
          </button>

          <button
            onClick={() => setSelectedSubject('computers')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center space-x-1.5 ${
              selectedSubject === 'computers'
                ? 'bg-[#7C3AED] text-white shadow-xs'
                : 'bg-slate-100 text-[#777777] hover:bg-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Computers</span>
          </button>
        </div>
      </div>

      {/* 3. MISTAKE CARDS OR EMPTY STATE */}
      {filteredMistakes.length === 0 ? (
        <div className="card-tactile bg-white p-10 text-center space-y-4 border-2 border-[#E5E7EB]">
          <div className="w-16 h-16 bg-[#DDF8E8] text-[#15803D] rounded-full mx-auto flex items-center justify-center text-3xl font-black">
            🎉
          </div>
          <h3 className="text-xl font-black text-[#18294F]">
            No un-resolved mistakes in this category!
          </h3>
          <p className="text-xs text-[#777777] font-semibold max-w-md mx-auto">
            You currently have zero pending misconceptions recorded. Continue exploring new topics or challenges in the Learn section to expand your knowledge.
          </p>
          {onExploreLearn && (
            <button
              onClick={onExploreLearn}
              className="btn-3d-green px-6 py-3 text-xs font-black shadow-duo-green cursor-pointer mt-2"
            >
              Explore New Curriculum Topics
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {filteredMistakes.map(({ question, lastAttempt }, index) => {
            const isRetrying = activeRetryQuestionId === question.id;
            const isResolved = resolvedQuestionIds.has(question.id);
            const topicMeta = CURRICULUM_TOPICS.find(t => t.id === question.topic_id);

            return (
              <div 
                key={question.id}
                className={`card-tactile p-6 bg-white border-2 transition-all space-y-4 ${
                  isResolved 
                    ? 'border-[#58CC02] bg-[#F0FDF4]/30' 
                    : 'border-[#FDA4AF]'
                }`}
              >
                {/* Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-lg bg-rose-100 text-rose-700 text-xs font-black flex items-center justify-center">
                      #{index + 1}
                    </span>
                    <span className="text-xs font-black text-[#18294F]">
                      {question.concept_display_name}
                    </span>
                    {topicMeta && (
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        {topicMeta.short_name}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {isResolved ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#DDF8E8] text-[#15803D] border border-[#58CC02] flex items-center space-x-1">
                        <Check className="w-3 h-3" />
                        <span>Resolved</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#FFE4E6] text-[#BE123C] border border-[#FDA4AF]">
                        Needs Practice
                      </span>
                    )}
                  </div>
                </div>

                {/* Question Text */}
                <h3 className="text-base sm:text-lg font-black text-[#18294F]">
                  {question.question_text}
                </h3>

                {/* Visual Representation (if question has visual model) */}
                {question.visual && (
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                    <ConceptVisualRenderer visual={question.visual} />
                  </div>
                )}

                {/* Diagnosis of What Went Wrong */}
                <div className="p-3.5 bg-[#FFF9EF] border border-[#FED7AA] rounded-2xl space-y-1">
                  <span className="text-[10px] font-black uppercase text-[#EA580C] block">
                    Misconception Diagnosis:
                  </span>
                  <p className="text-xs font-semibold text-[#777777] leading-relaxed">
                    {lastAttempt.misconception_identified || question.explanation}
                  </p>
                </div>

                {/* Step-by-Step Explanation */}
                {question.remediation && (
                  <div className="p-3.5 bg-blue-50/50 border border-blue-200 rounded-2xl space-y-1.5">
                    <span className="text-[10px] font-black uppercase text-[#0284C7] block">
                      Correct Thought Process:
                    </span>
                    <ol className="list-decimal list-inside text-xs font-semibold text-[#18294F] space-y-1">
                      {question.remediation.stepByStep.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ol>
                    {question.remediation.realWorldConnection && (
                      <p className="text-[11px] font-bold text-[#166534] pt-1">
                        🌍 <strong>Real-World Link:</strong> {question.remediation.realWorldConnection}
                      </p>
                    )}
                  </div>
                )}

                {/* Interactive Retry Mode inside the Card */}
                {!isRetrying ? (
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => {
                        setActiveRetryQuestionId(question.id);
                        setSelectedRetryOption(null);
                        setRetryResult(null);
                      }}
                      className="btn-3d-ocean px-5 py-2.5 text-xs font-black shadow-duo-ocean flex items-center space-x-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retry This Challenge</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-200 space-y-3 animate-fadeIn">
                    <span className="text-xs font-black text-[#18294F] block">
                      Choose the correct answer to overcome this misconception:
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {question.options.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => setSelectedRetryOption(opt.id)}
                          className={`p-3 rounded-xl border-2 text-xs font-bold text-left transition-all cursor-pointer ${
                            selectedRetryOption === opt.id
                              ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'border-[#E5E7EB] bg-white hover:bg-slate-100 text-[#18294F]'
                          }`}
                        >
                          {opt.text}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        onClick={() => setActiveRetryQuestionId(null)}
                        className="text-xs font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        Cancel
                      </button>

                      <button
                        onClick={() => handleVerifyRetry(question)}
                        disabled={!selectedRetryOption}
                        className="btn-3d-green px-6 py-2.5 text-xs font-black shadow-duo-green disabled:opacity-40 cursor-pointer"
                      >
                        Submit Retry
                      </button>
                    </div>

                    {retryResult && retryResult.questionId === question.id && (
                      <div className={`p-3 rounded-xl text-xs font-black flex items-center space-x-2 ${
                        retryResult.isCorrect 
                          ? 'bg-[#DDF8E8] text-[#15803D] border border-[#58CC02]' 
                          : 'bg-[#FFE4E6] text-[#BE123C] border border-[#FDA4AF]'
                      }`}>
                        {retryResult.isCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-[#58CC02]" />
                            <span>✓ Excellent work! Misconception resolved and mastery recorded!</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4 text-[#EF4444]" />
                            <span>Still not quite right. Review the explanation above and try again.</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
