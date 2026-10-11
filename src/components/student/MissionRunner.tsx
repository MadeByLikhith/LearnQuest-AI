import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  Lightbulb, 
  Award, 
  RotateCcw, 
  Sparkles, 
  X, 
  Zap, 
  Brain, 
  Check, 
  Trophy, 
  BookOpen, 
  Clock, 
  Flame,
  ArrowLeft
} from 'lucide-react';
import { 
  Mission, 
  Question, 
  Attempt, 
  LearnerProfile, 
  QuestionSet, 
  CurriculumTopic, 
  Difficulty,
  Badge
} from '../../types';
import { QUESTION_BANK } from '../../data/questionBank';
import { ConceptVisualRenderer } from '../common/ConceptVisualRenderer';
import { PenguinExplorer } from '../common/PenguinExplorer';
import { StudentAvatar } from '../common/StudentAvatar';
import { saveAttempt } from '../../services/dataService';
import { ALL_BADGES } from '../../data/badges';

interface MissionRunnerProps {
  mission?: Mission;
  questionSet?: QuestionSet;
  topic?: CurriculumTopic;
  activeProfile: LearnerProfile;
  language: 'en' | 'te';
  onComplete: () => void;
  onExit: () => void;
  onOpenAdventureMap?: () => void;
}

export const MissionRunner: React.FC<MissionRunnerProps> = ({
  mission,
  questionSet,
  topic,
  activeProfile,
  language,
  onComplete,
  onExit,
  onOpenAdventureMap,
}) => {
  // Determine question pool
  let initialQuestions: Question[] = [];
  if (questionSet) {
    initialQuestions = QUESTION_BANK.filter(q => q.set_id === questionSet.id);
  } else if (mission) {
    initialQuestions = QUESTION_BANK.filter(q => q.mission_id === mission.id);
  }

  // Fallback if empty
  if (initialQuestions.length === 0) {
    if (topic) {
      initialQuestions = QUESTION_BANK.filter(q => q.topic_id === topic.id);
    }
    if (initialQuestions.length === 0) {
      initialQuestions = QUESTION_BANK.slice(0, 5);
    }
  }

  // Quiz state
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hintUsedOnCurrent, setHintUsedOnCurrent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Per-question progress tracking (for Previous navigation & session history)
  const [questionProgress, setQuestionProgress] = useState<Record<number, {
    selectedOption: string | null;
    hasSubmitted: boolean;
    isCorrect: boolean;
    isRetry?: boolean;
    xpEarned?: number;
  }>>({});
  const [isRetryMode, setIsRetryMode] = useState(false);
  const [currentXpEarnedThisQuestion, setCurrentXpEarnedThisQuestion] = useState(0);

  // Mistake-to-Mastery 5-step engine state
  const [isRemediationActive, setIsRemediationActive] = useState(false);
  const [remediationStep, setRemediationStep] = useState<number>(1);
  const [retryAnswer, setRetryAnswer] = useState<string | null>(null);
  const [retrySubmitted, setRetrySubmitted] = useState(false);
  const [retryVerified, setRetryVerified] = useState(false);

  // Session stats
  const [sessionAttempts, setSessionAttempts] = useState<Attempt[]>([]);
  const [sessionXpEarned, setSessionXpEarned] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [startTime] = useState<number>(Date.now());
  const [timeSpentSeconds, setTimeSpentSeconds] = useState(0);
  const [avatarPose, setAvatarPose] = useState<'idle' | 'thinking' | 'celebrate' | 'support'>('idle');

  const currentQuestion = questions[currentIndex];
  const progressPercent = Math.round(((currentIndex) / questions.length) * 100);

  const encouragingCorrectMessages = [
    'Brilliant deduction, explorer!',
    'Spot on! Your instincts are razor sharp!',
    'Outstanding work! That is completely correct!',
    'Magnificent thinking, champ!',
    'Mastery level rising! Keep going!',
  ];

  const handleSelectOption = (optionId: string) => {
    if (hasSubmitted) return;
    setSelectedOption(optionId);
  };

  const handleToggleHint = () => {
    setShowHint(true);
    setHintUsedOnCurrent(true);
  };

  const handleSubmit = async () => {
    if (!selectedOption || !currentQuestion || hasSubmitted || submitting) return;
    setSubmitting(true);

    const isCorrect = selectedOption === currentQuestion.correct_option;
    const earnedThisStep = isCorrect ? (isRetryMode ? 5 : 10) : 0;

    if (isCorrect) {
      setSessionXpEarned(prev => prev + earnedThisStep);
      setCurrentXpEarnedThisQuestion(earnedThisStep);
      setAvatarPose('celebrate');
      try {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#58CC02', '#FFC800', '#1CB0F6'],
        });
      } catch {
        // fallback
      }
    } else {
      setAvatarPose('support');
      setCurrentXpEarnedThisQuestion(0);
      setIsRemediationActive(true);
      setRemediationStep(1);
      setRetryAnswer(null);
      setRetrySubmitted(false);
      setRetryVerified(false);
    }

    const misconceptionDiagnosis = !isCorrect && currentQuestion.misconceptions
      ? currentQuestion.misconceptions[selectedOption]
      : undefined;

    const newAttempt: Attempt = await saveAttempt({
      learner_id: activeProfile.id,
      question_id: currentQuestion.id,
      mission_id: mission?.id,
      subject_id: currentQuestion.subject_id || topic?.subject_id || 'mathematics',
      topic_id: currentQuestion.topic_id || topic?.id,
      concept: currentQuestion.concept,
      selected_option: selectedOption,
      is_correct: isCorrect,
      isCorrect,
      hint_used: hintUsedOnCurrent,
      assessment_type: questionSet ? 'quiz_set' : 'mission',
      attempted_at: new Date().toISOString(),
      misconception_identified: misconceptionDiagnosis,
      difficulty: currentQuestion.difficulty,
    });

    setSessionAttempts(prev => [...prev, newAttempt]);
    setQuestionProgress(prev => ({
      ...prev,
      [currentIndex]: {
        selectedOption,
        hasSubmitted: true,
        isCorrect,
        isRetry: isRetryMode,
        xpEarned: earnedThisStep,
      }
    }));
    setHasSubmitted(true);
    setSubmitting(false);
  };

  // Previous button navigation (Prompt 8.3)
  const handlePrevious = () => {
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1;
      setCurrentIndex(prevIdx);
      const saved = questionProgress[prevIdx];
      if (saved) {
        setSelectedOption(saved.selectedOption);
        setHasSubmitted(saved.hasSubmitted);
        setAvatarPose(saved.isCorrect ? 'celebrate' : saved.hasSubmitted ? 'support' : 'idle');
        setIsRemediationActive(saved.hasSubmitted && !saved.isCorrect);
        setIsRetryMode(saved.isRetry || false);
        setCurrentXpEarnedThisQuestion(saved.xpEarned || 0);
      } else {
        setSelectedOption(null);
        setHasSubmitted(false);
        setAvatarPose('idle');
        setIsRemediationActive(false);
        setIsRetryMode(false);
        setCurrentXpEarnedThisQuestion(0);
      }
      setShowHint(false);
    }
  };

  // Retry current question (Prompt 8.4)
  const handleRetryCurrent = () => {
    setSelectedOption(null);
    setHasSubmitted(false);
    setIsRemediationActive(false);
    setIsRetryMode(true);
    setCurrentXpEarnedThisQuestion(0);
    setAvatarPose('thinking');
  };

  const handleVerifyRetry = () => {
    if (!retryAnswer || !currentQuestion.remediation) return;
    setRetrySubmitted(true);
    const isRetryCorrect = retryAnswer === currentQuestion.remediation.retryQuestion.correct_option;
    if (isRetryCorrect) {
      setRetryVerified(true);
      setSessionXpEarned(prev => prev + 20); // Bonus +20 XP for verified misconception mastery
      setAvatarPose('celebrate');
      try {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#58CC02', '#FFC800', '#38BDF8'],
        });
      } catch {
        // fallback
      }
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      const saved = questionProgress[nextIdx];
      if (saved) {
        setSelectedOption(saved.selectedOption);
        setHasSubmitted(saved.hasSubmitted);
        setAvatarPose(saved.isCorrect ? 'celebrate' : saved.hasSubmitted ? 'support' : 'idle');
        setIsRemediationActive(saved.hasSubmitted && !saved.isCorrect);
        setIsRetryMode(saved.isRetry || false);
        setCurrentXpEarnedThisQuestion(saved.xpEarned || 0);
      } else {
        setSelectedOption(null);
        setHasSubmitted(false);
        setShowHint(false);
        setHintUsedOnCurrent(false);
        setIsRemediationActive(false);
        setRemediationStep(1);
        setRetryAnswer(null);
        setRetrySubmitted(false);
        setRetryVerified(false);
        setIsRetryMode(false);
        setCurrentXpEarnedThisQuestion(0);
        setAvatarPose('idle');
      }
    } else {
      // Finished all questions
      const totalSeconds = Math.round((Date.now() - startTime) / 1000);
      setTimeSpentSeconds(totalSeconds);
      setIsFinished(true);
      setAvatarPose('celebrate');
      try {
        confetti({
          particleCount: 80,
          spread: 90,
          origin: { y: 0.5 },
        });
      } catch {
        // fallback
      }
    }
  };

  // ==========================================
  // RESULTS VIEW (END OF QUIZ)
  // ==========================================
  if (isFinished) {
    const totalCount = sessionAttempts.length;
    const correctCount = sessionAttempts.filter(a => a.isCorrect || a.is_correct).length;
    const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const isMastered = accuracy >= 80;

    const conceptsDemonstrated = Array.from(new Set(
      sessionAttempts.filter(a => a.isCorrect || a.is_correct).map(a => a.concept)
    ));
    const conceptsNeedingPractice = Array.from(new Set(
      sessionAttempts.filter(a => !(a.isCorrect || a.is_correct)).map(a => a.concept)
    ));

    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn py-6">
        
        {/* Results Banner */}
        <div className={`p-8 rounded-3xl border-4 text-center relative overflow-hidden shadow-duo-navy ${
          isMastered ? 'bg-[#DDF8E8] border-[#58CC02]' : 'bg-[#FFF9EF] border-[#18294F]'
        }`}>
          <div className="relative z-10 space-y-3">
            <div className="flex justify-center">
              <StudentAvatar avatar={activeProfile.avatar} size={90} pose="celebrate" />
            </div>

            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-white text-xs font-black shadow-xs">
              <Sparkles className="w-4 h-4 text-yellow-500" />
              <span>{isMastered ? 'Quest Mastered!' : 'Challenge Completed!'}</span>
            </div>

            <h2 className="text-3xl font-black text-[#18294F]">
              {isMastered ? 'Outstanding Performance!' : 'Great Effort, Explorer!'}
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-[#777777] max-w-md mx-auto">
              {isMastered 
                ? 'You demonstrated remarkable concept mastery and earned valuable validated XP!' 
                : 'Every attempt strengthens your neural pathways. Review your mistakes below to reach full mastery!'}
            </p>

            {/* Score Grid */}
            <div className="grid grid-cols-3 gap-3 pt-4 max-w-md mx-auto">
              <div className="bg-white p-3 rounded-2xl border-2 border-[#E5E7EB] shadow-xs">
                <span className="text-[10px] font-black uppercase text-[#777777] block">Accuracy</span>
                <span className="text-2xl font-black text-[#58CC02]">{accuracy}%</span>
              </div>
              <div className="bg-white p-3 rounded-2xl border-2 border-[#E5E7EB] shadow-xs">
                <span className="text-[10px] font-black uppercase text-[#777777] block">XP Earned</span>
                <span className="text-2xl font-black text-[#FFC800]">+{sessionXpEarned}</span>
              </div>
              <div className="bg-white p-3 rounded-2xl border-2 border-[#E5E7EB] shadow-xs">
                <span className="text-[10px] font-black uppercase text-[#777777] block">Time</span>
                <span className="text-2xl font-black text-[#1CB0F6]">{Math.max(1, Math.round(timeSpentSeconds / 60))}m</span>
              </div>
            </div>
          </div>
        </div>

        {/* Concept Mastery Breakdown */}
        <div className="card-tactile bg-white p-6 space-y-4 border-2 border-[#E5E7EB]">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#18294F]">
            Concept Performance Radar
          </h3>

          <div className="space-y-3">
            {conceptsDemonstrated.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-black text-[#46A302] flex items-center space-x-1.5">
                  <CheckCircle className="w-4 h-4 text-[#58CC02]" />
                  <span>Demonstrated Concepts:</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {conceptsDemonstrated.map((c, idx) => (
                    <span key={idx} className="px-3 py-1 bg-[#DDF8E8] text-[#166534] rounded-xl text-xs font-bold border border-[#58CC02]/30 capitalize">
                      {c.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {conceptsNeedingPractice.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-black text-[#E11D48] flex items-center space-x-1.5">
                  <Brain className="w-4 h-4 text-[#FF8066]" />
                  <span>Concepts Recommended for Practice:</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {conceptsNeedingPractice.map((c, idx) => (
                    <span key={idx} className="px-3 py-1 bg-[#FFE4E6] text-[#9F1239] rounded-xl text-xs font-bold border border-[#FDA4AF] capitalize">
                      {c.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => {
              setCurrentIndex(0);
              setSelectedOption(null);
              setHasSubmitted(false);
              setShowHint(false);
              setHintUsedOnCurrent(false);
              setIsFinished(false);
              setSessionAttempts([]);
              setSessionXpEarned(0);
            }}
            className="btn-3d-white w-full sm:w-auto px-6 py-3.5 text-xs font-black flex items-center justify-center space-x-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry This Question Set</span>
          </button>

          {onOpenAdventureMap && (
            <button
              onClick={onOpenAdventureMap}
              className="btn-3d-blue w-full sm:w-auto px-6 py-3.5 text-xs font-black flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>View Adventure Map</span>
            </button>
          )}

          <button
            onClick={onComplete}
            className="btn-3d-green w-full sm:w-auto px-8 py-3.5 text-xs font-black shadow-duo-green flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Continue Adventure</span>
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>
        </div>

      </div>
    );
  }

  // ==========================================
  // ACTIVE QUESTION SCREEN (ONE AT A TIME)
  // ==========================================
  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-28 animate-fadeIn">
      
      {/* 1. TOP STATUS BAR */}
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-2xl border-2 border-[#E5E7EB] shadow-xs">
        <button
          onClick={onExit}
          className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          title="Exit Quiz"
        >
          <X className="w-5 h-5 stroke-[2.5]" />
        </button>

        {/* Progress Bar */}
        <div className="flex-1 max-w-xs mx-4">
          <div className="flex justify-between text-[10px] font-black uppercase text-[#777777] mb-1">
            <span>Question {currentIndex + 1} of {questions.length}</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <div 
              className="h-full bg-gradient-to-r from-[#58CC02] to-[#46A302] rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* XP Counter */}
        <div className="flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-[#FFF9EF] border-2 border-[#FFD45A] text-xs font-black text-[#B45309]">
          <Zap className="w-4 h-4 fill-[#F59E0B] text-[#D97706]" />
          <span>+{sessionXpEarned} XP</span>
        </div>
      </div>

      {/* 2. MAIN QUESTION CARD */}
      <div className="card-tactile bg-white p-6 sm:p-8 space-y-5 border-2 border-[#E5E7EB]">
        
        {/* Concept Badge */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-[#1CB0F6] bg-[#DFF5FF] px-3 py-1 rounded-full border border-[#BAE6FD]">
            {currentQuestion.concept_display_name}
          </span>
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
            currentQuestion.difficulty === 'easy' ? 'bg-[#DDF8E8] text-[#166534]' :
            currentQuestion.difficulty === 'medium' ? 'bg-[#DFF5FF] text-[#0369A1]' :
            'bg-[#FEF9C3] text-[#854D0E]'
          }`}>
            {currentQuestion.difficulty} Mode
          </span>
        </div>

        {/* Question Text */}
        <h3 className="text-xl sm:text-2xl font-black text-[#18294F] leading-snug">
          {currentQuestion.question_text}
        </h3>

        {/* Visual Diagram Representation (if present) */}
        {currentQuestion.visual && (
          <ConceptVisualRenderer visual={currentQuestion.visual} />
        )}

        {/* Multiple Choice Options */}
        <div className="space-y-3 pt-2">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedOption === option.id;
            const isCorrectOption = option.id === currentQuestion.correct_option;
            const letter = String.fromCharCode(65 + idx);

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
                      ? 'bg-[#1CB0F6] text-white border-[#0284C7]'
                      : hasSubmitted && isCorrectOption
                      ? 'bg-[#58CC02] text-white border-[#46A302]'
                      : hasSubmitted && isSelected && !isCorrectOption
                      ? 'bg-[#EF4444] text-white border-[#DC2626]'
                      : 'bg-slate-100 text-[#777777] border-[#E5E7EB]'
                  }`}>
                    {letter}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#18294F] text-left">
                    {option.text}
                  </span>
                </div>

                {hasSubmitted && isCorrectOption && (
                  <CheckCircle className="w-5 h-5 text-[#58CC02] shrink-0 ml-2" />
                )}
                {hasSubmitted && isSelected && !isCorrectOption && (
                  <XCircle className="w-5 h-5 text-[#EF4444] shrink-0 ml-2" />
                )}
              </button>
            );
          })}
        </div>

        {/* Hint Toggle */}
        <div className="pt-2">
          {!showHint ? (
            <button
              onClick={handleToggleHint}
              className="inline-flex items-center space-x-1.5 text-xs font-black text-[#B45309] bg-[#FFFBEB] hover:bg-[#FEF3C7] px-3.5 py-2 rounded-xl border border-[#FDE68A] transition-colors cursor-pointer"
            >
              <Lightbulb className="w-4 h-4 text-[#F59E0B]" />
              <span>Need a Hint?</span>
            </button>
          ) : (
            <div className="p-3.5 bg-[#FFFBEB] border-2 border-[#FDE68A] rounded-2xl text-xs text-[#92400E] flex items-start space-x-2.5 font-semibold animate-fadeIn">
              <Lightbulb className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
              <div>
                <span className="font-black text-[#B45309]">Scaffold Hint: </span>
                {currentQuestion.hint}
              </div>
            </div>
          )}
        </div>

        {/* ======================================================== */}
        {/* CHECK ANSWER BUTTON INSIDE QUESTION CARD (Prompt 8.2) */}
        {/* ======================================================== */}
        {!hasSubmitted && (
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t-2 border-[#E5E7EB]">
            {currentIndex > 0 ? (
              <button
                type="button"
                onClick={handlePrevious}
                className="btn-3d-white px-5 py-3 text-xs font-black flex items-center space-x-1.5 cursor-pointer w-full sm:w-auto justify-center"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
            ) : <div className="hidden sm:block" />}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!selectedOption || submitting}
              className="btn-3d-green px-8 py-3.5 text-xs font-black shadow-duo-green disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center space-x-2 w-full sm:w-auto justify-center"
            >
              <span>{submitting ? 'Checking...' : 'Check Answer'}</span>
              <Check className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        )}

        {/* ======================================================== */}
        {/* FEEDBACK & PLACARD INSIDE QUESTION CARD (Prompts 9, 10)  */}
        {/* ======================================================== */}
        {hasSubmitted && (
          <div className="pt-4 border-t-2 border-[#E5E7EB] space-y-4 animate-fadeIn">
            
            {/* Avatar Placard & Reaction Banner */}
            {selectedOption === currentQuestion.correct_option ? (
              /* CORRECT ANSWER FEEDBACK */
              <div className="p-4 bg-[#DDF8E8] border-2 border-[#58CC02] rounded-2xl flex flex-col sm:flex-row items-center gap-4">
                <div className="shrink-0 flex items-center justify-center">
                  <StudentAvatar
                    avatar={activeProfile.avatar}
                    size={72}
                    pose="celebrate"
                    placardText="Great job!"
                  />
                </div>
                <div className="flex-1 text-center sm:text-left space-y-1">
                  <div className="inline-flex items-center space-x-1.5 px-3 py-0.5 rounded-full bg-[#15803D] text-white text-xs font-black">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                    <span>+{currentXpEarnedThisQuestion} XP earned!</span>
                  </div>
                  <h4 className="text-base font-black text-[#15803D]">
                    {encouragingCorrectMessages[currentIndex % encouragingCorrectMessages.length]}
                  </h4>
                  <p className="text-xs text-[#166534] font-semibold leading-relaxed">
                    {currentQuestion.explanation}
                  </p>
                </div>
              </div>
            ) : (
              /* INCORRECT ANSWER FEEDBACK */
              <div className="p-4 bg-[#FFE4E6] border-2 border-[#FDA4AF] rounded-2xl flex flex-col sm:flex-row items-center gap-4">
                <div className="shrink-0 flex items-center justify-center">
                  <StudentAvatar
                    avatar={activeProfile.avatar}
                    size={72}
                    pose="support"
                    placardText="Retry, you can do it!"
                  />
                </div>
                <div className="flex-1 text-center sm:text-left space-y-1">
                  <span className="text-xs font-black uppercase tracking-wider text-[#BE123C] bg-[#FECDD3] px-2.5 py-0.5 rounded-full inline-block">
                    Every mistake is a step toward mastery
                  </span>
                  <h4 className="text-base font-black text-[#BE123C]">
                    Retry, you can do it!
                  </h4>
                  <p className="text-xs text-[#9F1239] font-semibold leading-relaxed">
                    {selectedOption && currentQuestion.misconceptions && currentQuestion.misconceptions[selectedOption]
                      ? currentQuestion.misconceptions[selectedOption]
                      : currentQuestion.explanation}
                  </p>
                </div>
              </div>
            )}

            {/* 5-Step Mistake-to-Mastery Remediation Card (on incorrect) */}
            {selectedOption !== currentQuestion.correct_option && isRemediationActive && (
              <div className="bg-[#FFF9EF] rounded-3xl border-3 border-[#FF8066] p-5 shadow-duo-coral space-y-4 animate-fadeIn my-4">
                {/* Remediation Header */}
                <div className="flex items-center justify-between border-b border-[#FED7AA] pb-3">
                  <div className="flex items-center space-x-2">
                    <Brain className="w-5 h-5 text-[#EA580C]" />
                    <span className="text-xs font-black uppercase tracking-wider text-[#EA580C]">
                      Mistake-to-Mastery Remediation Engine
                    </span>
                  </div>
                  <span className="text-[10px] font-black uppercase bg-[#FFE4E6] text-[#BE123C] px-2.5 py-0.5 rounded-full font-bold">
                    5-Step Learning Loop
                  </span>
                </div>

                {/* Step 1: Understand the Mistake */}
                <div className="p-3.5 bg-white rounded-xl border border-[#FED7AA] space-y-1">
                  <span className="text-[10px] font-black uppercase text-[#EA580C] block">
                    Step 1 — Understand the Mistake
                  </span>
                  <p className="text-xs font-semibold text-[#777777] leading-relaxed">
                    {selectedOption && currentQuestion.misconceptions && currentQuestion.misconceptions[selectedOption]
                      ? currentQuestion.misconceptions[selectedOption]
                      : currentQuestion.explanation}
                  </p>
                </div>

                {/* Step 2: Look at the Visual Representation */}
                {currentQuestion.visual && (
                  <div className="p-3.5 bg-white rounded-xl border border-[#FED7AA] space-y-2">
                    <span className="text-[10px] font-black uppercase text-[#0284C7] block">
                      Step 2 — Look at the Visual Model
                    </span>
                    <ConceptVisualRenderer visual={currentQuestion.visual} />
                  </div>
                )}

                {/* Step 3 & 4: Step-by-Step Breakdown & Real-World Connection */}
                {currentQuestion.remediation && (
                  <div className="p-3.5 bg-white rounded-xl border border-[#FED7AA] space-y-2">
                    <span className="text-[10px] font-black uppercase text-[#0284C7] block">
                      Step 3 — Step-by-Step Solution
                    </span>
                    <ol className="list-decimal list-inside text-xs font-semibold text-[#18294F] space-y-1">
                      {currentQuestion.remediation.stepByStep.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ol>

                    {currentQuestion.remediation.realWorldConnection && (
                      <div className="pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-black uppercase text-[#166534] block">
                          Step 4 — Real-World Connection
                        </span>
                        <p className="text-xs font-bold text-[#166534] mt-0.5">
                          🌍 {currentQuestion.remediation.realWorldConnection}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 5: Verification Challenge (Prompt 12) */}
                {currentQuestion.remediation?.retryQuestion && (
                  <div className="p-3.5 bg-white rounded-xl border-2 border-[#E5E7EB] space-y-2.5">
                    <span className="text-[10px] font-black uppercase text-[#18294F] block">
                      Step 5 — Verify Your Understanding (+20 Bonus XP)
                    </span>
                    <p className="text-xs font-black text-[#18294F]">
                      {currentQuestion.remediation.retryQuestion.question_text}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {currentQuestion.remediation.retryQuestion.options.map((opt) => (
                        <button
                          key={opt.id}
                          disabled={retrySubmitted}
                          onClick={() => setRetryAnswer(opt.id)}
                          className={`p-2.5 rounded-xl border-2 text-xs font-bold text-left transition-all cursor-pointer ${
                            retryAnswer === opt.id
                              ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'border-[#E5E7EB] bg-slate-50 hover:bg-white text-[#18294F]'
                          }`}
                        >
                          {opt.text}
                        </button>
                      ))}
                    </div>

                    {!retrySubmitted ? (
                      <button
                        onClick={handleVerifyRetry}
                        disabled={!retryAnswer}
                        className="btn-3d-green px-5 py-2 text-xs font-black shadow-duo-green disabled:opacity-40 cursor-pointer"
                      >
                        Verify Understanding (+20 Bonus XP)
                      </button>
                    ) : retryVerified ? (
                      <div className="p-2.5 bg-[#DDF8E8] border border-[#58CC02] rounded-xl text-xs font-black text-[#15803D] flex items-center justify-between">
                        <span>✓ Correct! Misconception Overcome (+20 XP Earned)</span>
                        <span className="text-[10px] bg-white px-2 py-0.5 rounded-full border border-[#58CC02]">
                          Mastery Updated
                        </span>
                      </div>
                    ) : (
                      <div className="p-2.5 bg-[#FFF1F2] border border-[#FDA4AF] rounded-xl text-xs font-black text-[#BE123C]">
                        Review the visual explanation above and try again.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* CARD CONTROLS: PREVIOUS, RETRY QUESTION, CONTINUE (Prompts 8.3, 8.4, 8.5) */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                {currentIndex > 0 && (
                  <button
                    type="button"
                    onClick={handlePrevious}
                    className="btn-3d-white px-4 py-3 text-xs font-black flex items-center space-x-1.5 cursor-pointer flex-1 sm:flex-none justify-center"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                )}

                {selectedOption !== currentQuestion.correct_option && (
                  <button
                    type="button"
                    onClick={handleRetryCurrent}
                    className="btn-3d-ocean px-5 py-3 text-xs font-black shadow-duo-ocean flex items-center space-x-1.5 cursor-pointer flex-1 sm:flex-none justify-center"
                    title="Retry this question for +5 XP"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Retry Question</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="btn-3d-green px-8 py-3.5 text-xs font-black shadow-duo-green flex items-center space-x-1.5 cursor-pointer w-full sm:w-auto justify-center"
              >
                <span>{currentIndex + 1 < questions.length ? 'Continue' : 'Finish Quiz'}</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>

          </div>
        )}

      </div>

    </div>
  );
};
