import React, { useState } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  ArrowLeft, 
  Lightbulb, 
  Award, 
  X
} from 'lucide-react';
import { Question, Attempt, LearnerProfile } from '../../types';
import { QUESTION_BANK } from '../../data/questionBank';
import { FractionVisual } from '../common/FractionVisual';
import { analyzeAnswerAttempt } from '../../services/adaptiveEngine';
import { saveAttempt } from '../../services/dataService';
import { TRANSLATIONS } from '../../data/translations';
import { PenguinExplorer } from '../common/PenguinExplorer';

interface DiagnosticAssessmentProps {
  activeProfile: LearnerProfile;
  language: 'en' | 'te';
  onComplete: () => void;
  onClose: () => void;
}

export const DiagnosticAssessment: React.FC<DiagnosticAssessmentProps> = ({
  activeProfile,
  language,
  onComplete,
  onClose,
}) => {
  const t = TRANSLATIONS[language];
  const diagnosticQuestions = QUESTION_BANK.filter(q => q.mission_id === 'diagnostic');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [attemptsHistory, setAttemptsHistory] = useState<Attempt[]>([]);
  const [currentMisconception, setCurrentMisconception] = useState<string | null>(null);
  const [isAssessmentFinished, setIsAssessmentFinished] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const currentQuestion = diagnosticQuestions[currentIndex];

  const handleSelectOption = (optionId: string) => {
    if (hasSubmitted) return;
    setSelectedOption(optionId);
  };

  const handleSubmitAnswer = async () => {
    if (!selectedOption || hasSubmitted || submitting) return;
    setSubmitting(true);

    const { isCorrect, misconceptionExplanation } = analyzeAnswerAttempt(
      currentQuestion,
      selectedOption,
      showHint,
      attemptsHistory
    );

    setCurrentMisconception(misconceptionExplanation || null);
    setHasSubmitted(true);

    const newAttempt = await saveAttempt({
      learner_id: activeProfile.id,
      question_id: currentQuestion.id,
      concept: currentQuestion.concept,
      selected_option: selectedOption,
      is_correct: isCorrect,
      isCorrect,
      hint_used: showHint,
      assessment_type: 'diagnostic',
      attempted_at: new Date().toISOString(),
      misconception_identified: misconceptionExplanation,
      difficulty: currentQuestion.difficulty,
    });

    setAttemptsHistory(prev => [...prev, newAttempt]);
    setSubmitting(false);
  };

  const handleNext = () => {
    if (currentIndex < diagnosticQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setHasSubmitted(false);
      setShowHint(false);
      setCurrentMisconception(null);
    } else {
      setIsAssessmentFinished(true);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setSelectedOption(null);
      setHasSubmitted(false);
      setShowHint(false);
      setCurrentMisconception(null);
    }
  };

  const totalCorrect = attemptsHistory.filter(a => a.isCorrect || a.is_correct).length;
  const accuracyPercentage = Math.round((totalCorrect / diagnosticQuestions.length) * 100);

  const conceptsNeedingPractice = diagnosticQuestions
    .map(q => {
      const att = attemptsHistory.find(a => a.question_id === q.id);
      return {
        concept: q.concept,
        name: q.concept_display_name,
        isCorrect: att ? (att.isCorrect || att.is_correct) : false,
      };
    })
    .filter(item => !item.isCorrect);

  // SUMMARY SCREEN
  if (isAssessmentFinished) {
    return (
      <div className="max-w-xl mx-auto card-tactile p-6 sm:p-10 text-center animate-fadeIn my-6">
        <PenguinExplorer mood="celebrate" size={140} className="mx-auto mb-4" />

        <h2 className="text-3xl font-black text-[#17345C]">
          Diagnostic Assessment Complete!
        </h2>
        <p className="text-sm text-[#777777] font-semibold mt-2 max-w-md mx-auto leading-relaxed">
          Great job, {activeProfile.display_name}! We've mapped your baseline placement across the 5 core fraction foundations.
        </p>

        {/* Score & Next Step Cards */}
        <div className="grid grid-cols-2 gap-4 my-6">
          <div className="card-tactile p-4 text-center">
            <span className="text-[10px] font-black uppercase text-[#777777]">Diagnostic Score</span>
            <p className="text-3xl font-black text-[#17345C] mt-1">
              {totalCorrect} / {diagnosticQuestions.length}
            </p>
            <span className="text-xs font-bold text-[#58CC02]">({accuracyPercentage}% accuracy)</span>
          </div>

          <div className="card-tactile p-4 text-center bg-[#DDF8E8] border-[#58CC02]/30">
            <span className="text-[10px] font-black uppercase text-[#46A302]">Ready To Learn</span>
            <p className="text-lg font-black text-[#14532D] mt-1">
              Mission 1 Unlocked
            </p>
            <span className="text-xs font-bold text-[#46A302]">Adaptive Path Set</span>
          </div>
        </div>

        {/* Identified Focus Areas */}
        <div className="mb-6 text-left">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#17345C] mb-2.5">
            Targeted Learning Path Recommendations:
          </h3>
          {conceptsNeedingPractice.length === 0 ? (
            <div className="p-4 bg-[#DDF8E8] border border-[#58CC02]/40 rounded-2xl text-xs font-bold text-[#14532D]">
              🌟 Outstanding baseline! You answered all 5 diagnostic questions correctly. You are ready to excel across all missions!
            </div>
          ) : (
            <div className="space-y-2">
              {conceptsNeedingPractice.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-[#FFF7D6] border border-[#FFC800]/40 rounded-xl text-xs font-bold text-[#78350F]">
                  <span>{item.name}</span>
                  <span className="bg-white px-2 py-0.5 rounded-lg border border-[#E5E7EB] text-[10px]">
                    Practice in Missions
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-xs text-[#777777] font-semibold mb-6">
          <strong>Note on Adaptive Mastery:</strong> The diagnostic assessment provides baseline placement and does not automatically certify mastery. Full mastery is achieved with 80%+ accuracy on missions.
        </p>

        <button
          onClick={onComplete}
          className="btn-3d-green w-full py-4 text-sm font-black cursor-pointer shadow-duo-green"
        >
          <span>Proceed to Learning Missions</span>
          <ArrowRight className="w-5 h-5 ml-2" />
        </button>
      </div>
    );
  }

  // ACTIVE DIAGNOSTIC TEST RUNNER
  const progressPercent = Math.round(((currentIndex + 1) / diagnosticQuestions.length) * 100);

  return (
    <div className="max-w-2xl mx-auto flex flex-col justify-between min-h-[75vh] animate-fadeIn pb-32">
      
      {/* 1. Header with Step Progress Bar */}
      <div className="flex items-center justify-between gap-4 py-4 mb-2">
        <button
          onClick={onClose}
          className="p-2 text-[#777777] hover:text-[#17345C] hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
          title="Exit Diagnostic"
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
          {currentIndex + 1} / {diagnosticQuestions.length}
        </span>
      </div>

      {/* 2. Question Area */}
      <div className="space-y-4 my-auto">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#1CB0F6] bg-[#DFF5FF] px-3 py-1 rounded-full border border-[#BAE6FD]">
            {currentQuestion.concept_display_name}
          </span>
          <span className="text-xs font-bold text-[#A0AEC0]">
            Diagnostic Assessment
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-[#17345C] leading-snug">
          {currentQuestion.question_text}
        </h2>

        {currentQuestion.visual && (
          <div className="py-2">
            <FractionVisual visual={currentQuestion.visual} />
          </div>
        )}

        {/* Options */}
        <div className="space-y-3 pt-2">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedOption === option.id;
            const isCorrectOption = option.id === currentQuestion.correct_option;
            const optionLetter = String.fromCharCode(65 + idx);

            let optionClass = 'btn-quiz-option';
            if (isSelected && !hasSubmitted) {
              optionClass += ' selected';
            }
            if (hasSubmitted) {
              if (isCorrectOption) {
                optionClass += ' correct';
              } else if (isSelected && !isCorrectOption) {
                optionClass += ' incorrect';
              }
            }

            return (
              <button
                key={option.id}
                onClick={() => handleSelectOption(option.id)}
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

        {/* Scaffold Hint */}
        <div className="pt-2">
          {!showHint ? (
            <button
              onClick={() => setShowHint(true)}
              className="inline-flex items-center space-x-1.5 text-xs font-black text-[#E5A500] hover:text-[#B45309] bg-[#FFF7D6] hover:bg-[#FEF08A] px-3.5 py-2 rounded-xl border border-[#FFC800]/40 transition-colors cursor-pointer"
            >
              <Lightbulb className="w-4 h-4 text-[#FFC800]" />
              <span>Need a Hint?</span>
            </button>
          ) : (
            <div className="p-3.5 bg-[#FFF7D6] border-2 border-[#FFC800] rounded-2xl text-xs text-[#78350F] flex items-start space-x-2.5 font-semibold animate-fadeIn">
              <Lightbulb className="w-4 h-4 text-[#FFC800] shrink-0 mt-0.5" />
              <div>
                <span className="font-black text-[#B45309]">Scaffold Hint: </span>
                {currentQuestion.hint}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. Bottom Feedback Dock */}
      <div className={`fixed bottom-0 left-0 right-0 z-50 transition-all duration-200 border-t-2 ${
        hasSubmitted
          ? selectedOption === currentQuestion.correct_option
            ? 'bg-[#DDF8E8] border-[#58CC02]'
            : 'bg-[#FFE5E5] border-[#FF4B4B]'
          : 'bg-white border-[#E5E7EB]'
      }`}>
        <div className="max-w-3xl mx-auto px-4 sm:px-8 py-4 sm:py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {!hasSubmitted ? (
            <div className="flex items-center space-x-3 text-xs font-bold text-[#777777]">
              <span>Select an option above to check your diagnostic response</span>
            </div>
          ) : selectedOption === currentQuestion.correct_option ? (
            <div className="flex items-center space-x-3.5 text-left">
              <PenguinExplorer mood="celebrate" size={55} className="shrink-0 hidden sm:inline-flex" />
              <div className="space-y-0.5">
                <span className="text-base sm:text-lg font-black text-[#14532D] block">
                  🎉 Correct!
                </span>
                <p className="text-xs text-[#166534] font-semibold max-w-md">
                  {currentQuestion.explanation}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-3.5 text-left">
              <PenguinExplorer mood="thinking" size={55} className="shrink-0 hidden sm:inline-flex" />
              <div className="space-y-1">
                <span className="text-base sm:text-lg font-black text-[#991B1B] block">
                  Diagnostic Insight:
                </span>
                {currentMisconception && (
                  <p className="text-xs text-[#B91C1C] font-bold">
                    {currentMisconception}
                  </p>
                )}
                <p className="text-[11px] text-[#7F1D1D] font-medium max-w-md">
                  {currentQuestion.explanation}
                </p>
              </div>
            </div>
          )}

          <div>
            {!hasSubmitted ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={!selectedOption || submitting}
                className="btn-3d-green px-8 py-3.5 text-xs font-black disabled:opacity-40 disabled:cursor-not-allowed shadow-duo-green cursor-pointer"
              >
                {submitting ? 'Checking...' : 'Check Answer'}
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="btn-3d-green px-8 py-3.5 text-xs font-black shadow-duo-green cursor-pointer"
              >
                <span>{currentIndex < diagnosticQuestions.length - 1 ? 'Next Question' : 'View Results'}</span>
              </button>
            )}
          </div>

        </div>
      </div>

    </div>
  );
};
