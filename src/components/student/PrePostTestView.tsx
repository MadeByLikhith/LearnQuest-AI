import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  Award, 
  Play, 
  RotateCcw,
  Sparkles,
  Info,
  X
} from 'lucide-react';
import { Attempt, LearnerProfile, PrePostTestComparison, Question } from '../../types';
import { QUESTION_BANK } from '../../data/questionBank';
import { FractionVisual } from '../common/FractionVisual';
import { getPrePostTestComparison, saveAttempt } from '../../services/dataService';
import { analyzeAnswerAttempt } from '../../services/adaptiveEngine';
import { MascotIllustration } from '../common/MascotIllustration';

interface PrePostTestViewProps {
  activeProfile: LearnerProfile;
  language: 'en' | 'te';
  onRefresh: () => void;
}

export const PrePostTestView: React.FC<PrePostTestViewProps> = ({
  activeProfile,
  language,
  onRefresh,
}) => {
  const [comparison, setComparison] = useState<PrePostTestComparison | null>(null);
  const [activeTestMode, setActiveTestMode] = useState<'none' | 'pre_test' | 'post_test'>('none');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [sessionAttempts, setSessionAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadComparison();
  }, [activeProfile.id]);

  const loadComparison = async () => {
    const data = await getPrePostTestComparison(activeProfile.id);
    setComparison(data);
  };

  const testQuestions = QUESTION_BANK.filter(q => q.mission_id === activeTestMode);
  const currentQuestion = testQuestions[currentIndex];

  const handleStartTest = (mode: 'pre_test' | 'post_test') => {
    setActiveTestMode(mode);
    setCurrentIndex(0);
    setSelectedOption(null);
    setHasSubmitted(false);
    setSessionAttempts([]);
  };

  const handleSubmit = async () => {
    if (!selectedOption || !currentQuestion || hasSubmitted) return;
    setLoading(true);

    const { isCorrect } = analyzeAnswerAttempt(
      currentQuestion,
      selectedOption,
      false,
      sessionAttempts
    );

    setHasSubmitted(true);

    const newAttempt = await saveAttempt({
      learner_id: activeProfile.id,
      question_id: currentQuestion.id,
      concept: currentQuestion.concept,
      selected_option: selectedOption,
      is_correct: isCorrect,
      isCorrect,
      hint_used: false,
      assessment_type: activeTestMode as 'pre_test' | 'post_test',
      attempted_at: new Date().toISOString(),
      difficulty: currentQuestion.difficulty,
    });

    setSessionAttempts(prev => [...prev, newAttempt]);
    setLoading(false);
  };

  const handleNext = async () => {
    if (currentIndex < testQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setHasSubmitted(false);
    } else {
      setActiveTestMode('none');
      await loadComparison();
      onRefresh();
    }
  };

  // ACTIVE TEST RUNNER
  if (activeTestMode !== 'none' && currentQuestion) {
    const progressPercent = Math.round(((currentIndex + 1) / testQuestions.length) * 100);

    return (
      <div className="max-w-2xl mx-auto flex flex-col justify-between min-h-[75vh] animate-fadeIn pb-32">
        <div className="flex items-center justify-between gap-4 py-4 mb-2">
          <button
            onClick={() => setActiveTestMode('none')}
            className="p-2 text-[#777777] hover:text-[#17345C] hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-6 h-6 stroke-[3]" />
          </button>

          <div className="flex-1 bg-[#E5E7EB] h-4 rounded-full overflow-hidden p-0.5 shadow-inner">
            <div 
              className="bg-[#1CB0F6] h-full rounded-full transition-all duration-300 relative"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-white/40 rounded-full"></div>
            </div>
          </div>

          <span className="text-xs font-black text-[#1CB0F6]">
            {currentIndex + 1} / {testQuestions.length}
          </span>
        </div>

        <div className="space-y-4 my-auto">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#1CB0F6] bg-[#DFF5FF] px-3 py-1 rounded-full border border-[#BAE6FD]">
            {activeTestMode === 'pre_test' ? 'Baseline Pre-Test' : 'Post-Missions Post-Test'}
          </span>

          <h2 className="text-xl sm:text-2xl font-black text-[#17345C] leading-snug">
            {currentQuestion.question_text}
          </h2>

          {currentQuestion.visual && (
            <div className="py-2">
              <FractionVisual visual={currentQuestion.visual} />
            </div>
          )}

          <div className="space-y-3 pt-2">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === option.id;
              const isCorrectOption = option.id === currentQuestion.correct_option;
              const optionLetter = String.fromCharCode(65 + idx);

              let optionClass = 'btn-quiz-option';
              if (isSelected && !hasSubmitted) optionClass += ' selected';
              if (hasSubmitted) {
                if (isCorrectOption) optionClass += ' correct';
                else if (isSelected && !isCorrectOption) optionClass += ' incorrect';
              }

              return (
                <button
                  key={option.id}
                  onClick={() => !hasSubmitted && setSelectedOption(option.id)}
                  disabled={hasSubmitted}
                  className={optionClass}
                >
                  <div className="flex items-center space-x-3.5">
                    <span className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center shrink-0 border-2 ${
                      isSelected && !hasSubmitted
                        ? 'bg-[#1CB0F6] text-white border-[#1899D6]'
                        : hasSubmitted && isCorrectOption
                        ? 'bg-[#58CC02] text-white border-[#46A302]'
                        : hasSubmitted && isSelected && !isCorrectOption
                        ? 'bg-[#FF4B4B] text-white border-[#EA2B2B]'
                        : 'bg-slate-100 text-[#777777] border-[#E5E7EB]'
                    }`}>
                      {optionLetter}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-[#17345C] text-left">
                      {option.text}
                    </span>
                  </div>

                  {hasSubmitted && isCorrectOption && (
                    <CheckCircle className="w-5 h-5 text-[#58CC02] shrink-0 ml-2" />
                  )}
                  {hasSubmitted && isSelected && !isCorrectOption && (
                    <XCircle className="w-5 h-5 text-[#FF4B4B] shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Feedback Dock */}
        <div className={`fixed bottom-0 left-0 right-0 z-50 transition-all duration-200 border-t-2 ${
          hasSubmitted
            ? selectedOption === currentQuestion.correct_option
              ? 'bg-[#DDF8E8] border-[#58CC02]'
              : 'bg-[#FFE5E5] border-[#FF4B4B]'
            : 'bg-white border-[#E5E7EB]'
        }`}>
          <div className="max-w-3xl mx-auto px-4 sm:px-8 py-4 sm:py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {!hasSubmitted ? (
              <div className="text-xs font-bold text-[#777777]">
                Select an option to submit your test answer
              </div>
            ) : (
              <div className="text-left text-xs font-semibold">
                <span className="font-black text-[#17345C] block">
                  {selectedOption === currentQuestion.correct_option ? 'Correct Response' : 'Incorrect Response'}
                </span>
                <span className="text-[#777777]">{currentQuestion.explanation}</span>
              </div>
            )}

            <div>
              {!hasSubmitted ? (
                <button
                  onClick={handleSubmit}
                  disabled={!selectedOption || loading}
                  className="btn-3d-blue px-8 py-3.5 text-xs font-black disabled:opacity-40 disabled:cursor-not-allowed shadow-duo-blue cursor-pointer"
                >
                  {loading ? 'Submitting...' : 'Submit Answer'}
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="btn-3d-green px-8 py-3.5 text-xs font-black shadow-duo-green cursor-pointer"
                >
                  <span>{currentIndex < testQuestions.length - 1 ? 'Next Question' : 'Finish Test'}</span>
                </button>
              )}
            </div>

          </div>
        </div>

      </div>
    );
  }

  // PRE/POST GAIN OVERVIEW SCREEN
  return (
    <div className="space-y-10 animate-fadeIn pb-16 max-w-4xl mx-auto">
      
      {/* 1. Header with Mascot */}
      <div className="card-tactile p-6 sm:p-8 bg-white flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#DFF5FF] text-[#1CB0F6] text-xs font-black">
            <TrendingUp className="w-3.5 h-3.5 text-[#1CB0F6]" />
            <span>Learning Gain Demonstration</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#17345C] tracking-tight">
            Pre-Test vs Post-Test Gain
          </h1>
          <p className="text-xs sm:text-sm text-[#777777] font-semibold max-w-lg leading-relaxed">
            Measure observable short-term learning improvement by comparing diagnostic pre-assessment accuracy against post-mission assessment.
          </p>
        </div>

        <MascotIllustration mood="celebrate" size={120} className="shrink-0" />
      </div>

      {/* 2. Side-by-Side Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Pre-Test Score */}
        <div className="card-tactile p-6 bg-white flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <span className="text-xs font-black uppercase text-[#777777]">Pre-Test Score</span>
            <div className="text-3xl font-black text-[#17345C]">
              {comparison?.preQuestionsAttempted ? `${comparison.preTestAccuracy}%` : 'Not Taken'}
            </div>
            <span className="text-xs font-bold text-[#A0AEC0]">
              {comparison?.preQuestionsAttempted || 0} questions completed
            </span>
          </div>

          <button
            onClick={() => handleStartTest('pre_test')}
            className="btn-3d-white py-3 text-xs font-black cursor-pointer"
          >
            <span>{comparison?.preQuestionsAttempted ? 'Retake Pre-Test' : 'Start Pre-Test'}</span>
          </button>
        </div>

        {/* Post-Test Score */}
        <div className="card-tactile p-6 bg-white flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <span className="text-xs font-black uppercase text-[#1CB0F6]">Post-Test Score</span>
            <div className="text-3xl font-black text-[#1CB0F6]">
              {comparison?.postQuestionsAttempted ? `${comparison.postTestAccuracy}%` : 'Not Taken'}
            </div>
            <span className="text-xs font-bold text-[#A0AEC0]">
              {comparison?.postQuestionsAttempted || 0} questions completed
            </span>
          </div>

          <button
            onClick={() => handleStartTest('post_test')}
            className="btn-3d-blue py-3 text-xs font-black cursor-pointer shadow-duo-blue"
          >
            <span>{comparison?.postQuestionsAttempted ? 'Retake Post-Test' : 'Start Post-Test'}</span>
          </button>
        </div>

        {/* Learning Gain Card */}
        <div className="card-tactile p-6 bg-[#DDF8E8] border-[#58CC02]/40 flex flex-col justify-between space-y-4 shadow-duo-green">
          <div className="space-y-1">
            <span className="text-xs font-black uppercase text-[#46A302]">Net Learning Gain</span>
            <div className="text-4xl font-black text-[#14532D]">
              {comparison?.completed
                ? `+${comparison.percentagePointGain}%`
                : comparison?.postQuestionsAttempted && comparison?.preQuestionsAttempted
                ? `${comparison.percentagePointGain >= 0 ? '+' : ''}${comparison.percentagePointGain}%`
                : 'Pending'}
            </div>
            <span className="text-xs font-bold text-[#166534]">
              Percentage point increase
            </span>
          </div>

          <p className="text-[11px] font-bold text-[#14532D]">
            {comparison?.completed && comparison.percentagePointGain > 0
              ? '🌟 Observable mastery improvement verified!'
              : 'Complete both assessments to evaluate learning gain.'}
          </p>
        </div>

      </div>

      {/* 3. Concept Improvement Breakdown */}
      {comparison && (
        <div className="card-tactile p-6 bg-white space-y-4">
          <h3 className="text-lg font-black text-[#17345C]">
            Concept Advancement Breakdown
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[#DDF8E8] border border-[#58CC02]/30 rounded-2xl space-y-2">
              <span className="text-xs font-black uppercase text-[#14532D] block">
                ✓ Concepts with Observable Improvement:
              </span>
              {comparison.conceptsImproved.length > 0 ? (
                <ul className="text-xs font-bold text-[#166534] space-y-1 pl-4 list-disc">
                  {comparison.conceptsImproved.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#166534] font-medium">Complete Post-Test to see concept advancements.</p>
              )}
            </div>

            <div className="p-4 bg-[#FFF7D6] border border-[#FFC800]/30 rounded-2xl space-y-2">
              <span className="text-xs font-black uppercase text-[#78350F] block">
                ⚡ Concepts for Continued Practice:
              </span>
              {comparison.conceptsNeedingPractice.length > 0 ? (
                <ul className="text-xs font-bold text-[#78350F] space-y-1 pl-4 list-disc">
                  {comparison.conceptsNeedingPractice.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#78350F] font-medium">
                  {comparison.completed ? 'No persistent gaps identified!' : 'Pending test completion.'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. Honest Educational Integrity Statement */}
      <div className="p-5 bg-white border-2 border-[#E5E7EB] rounded-2xl flex items-start space-x-3 text-xs text-[#777777] font-semibold">
        <Info className="w-5 h-5 text-[#1CB0F6] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="text-[#17345C]">Educational Integrity Statement:</strong>
          <p>
            Score gains in this prototype are labelled strictly as a <strong>demonstration of short-term learning progress</strong>. No single pre/post test proves permanent mathematical retention. Genuine fluency requires ongoing spaced retrieval and formative practice.
          </p>
        </div>
      </div>

    </div>
  );
};
