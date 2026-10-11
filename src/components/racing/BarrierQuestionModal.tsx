import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Zap, 
  ArrowRight, 
  RotateCcw, 
  ShieldCheck, 
  Lock, 
  Lightbulb, 
  BookOpen,
  Sparkles,
  Eye,
  Target
} from 'lucide-react';
import { CheckpointData, CheckpointRaceState } from '../../types/racing';
import { LearnerProfile, Question } from '../../types';
import { PenguinExplorer } from '../common/PenguinExplorer';
import { ConceptVisualRenderer } from '../common/ConceptVisualRenderer';
import { soundEngine } from '../../game/racing/soundEngine';
import { saveAttempt } from '../../services/dataService';

export interface BarrierQuestionModalProps {
  checkpoint: CheckpointData;
  activeProfile: LearnerProfile;
  topicName: string;
  onStateChange?: (state: CheckpointRaceState) => void;
  onAnswerSubmitted?: (isCorrect: boolean, awardedXp: number) => void;
  onRetry?: () => void;
  onBarrierUnlocked: (earnedXp: number, isFirstAttempt: boolean) => void;
}

function getRealWorldExample(question: Question, topicName: string): string {
  const text = (question.question_text + ' ' + (question.concept || '') + ' ' + topicName).toLowerCase();
  if (text.includes('fraction')) {
    return 'Imagine sharing a pizza sliced into equal pieces: taking 2 slices out of 4 (2/4) gives you the exact same amount of food as taking 4 slices out of 8 (4/8). The ratio and proportion remain identical!';
  }
  if (text.includes('perimeter') || text.includes('area') || text.includes('rectangle')) {
    return 'Think of installing safety fencing around a sports field: you fence two opposite lengths and two opposite breadths. Total fence = 2 × (Length + Breadth)!';
  }
  if (text.includes('circuit') || text.includes('electric') || text.includes('current')) {
    return 'Like water flowing through a closed circular pipe with a pump, electric charge only flows through continuous unbroken loops. An open switch stops all current immediately!';
  }
  if (text.includes('flowchart') || text.includes('algorithm') || text.includes('decision') || text.includes('diamond')) {
    return 'Like an automated railway signal checking "Is the track clear? If YES: signal green; If NO: signal red", a flowchart decision diamond splits logic along true/false conditions!';
  }
  if (text.includes('energy') || text.includes('conservation') || text.includes('force')) {
    return 'Think of a racing bike descending a hill: potential gravitational energy transforms into kinetic speed, with total system energy strictly conserved!';
  }
  return 'In real-world engineering and science, identifying known parameters and systematically applying fundamental principles guarantees correct results every time!';
}

export const BarrierQuestionModal: React.FC<BarrierQuestionModalProps> = ({
  checkpoint,
  activeProfile,
  topicName,
  onStateChange,
  onAnswerSubmitted,
  onRetry,
  onBarrierUnlocked,
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [attemptCount, setAttemptCount] = useState<number>(checkpoint.attemptsCount || 0);
  const [earnedXp, setEarnedXp] = useState<number>(0);

  const question = checkpoint.question;

  const handleSubmitAnswer = async () => {
    if (!selectedOptionId || isEvaluating) return;
    setIsEvaluating(true);

    const isAnswerCorrect = selectedOptionId === question.correct_option;
    const newAttemptCount = attemptCount + 1;
    setAttemptCount(newAttemptCount);

    const misconception = !isAnswerCorrect && question.misconceptions 
      ? question.misconceptions[selectedOptionId] 
      : undefined;

    // Record verified attempt with Supabase backend / local fallback
    let awardedXp = 0;
    try {
      await saveAttempt({
        learner_id: activeProfile.id,
        question_id: question.id,
        mission_id: question.mission_id || 'race',
        subject_id: question.subject_id || 'mathematics',
        topic_id: question.topic_id,
        concept: question.concept || 'general',
        selected_option: selectedOptionId,
        is_correct: isAnswerCorrect,
        isCorrect: isAnswerCorrect,
        hint_used: showHint,
        assessment_type: 'practice',
        misconception_identified: misconception,
        difficulty: question.difficulty || 'medium',
        attempted_at: new Date().toISOString(),
      });
      awardedXp = isAnswerCorrect ? (newAttemptCount === 1 ? 20 : 15) : 0;
    } catch {
      awardedXp = isAnswerCorrect ? (newAttemptCount === 1 ? 20 : 15) : 0;
    }

    setEarnedXp(awardedXp);
    setIsCorrect(isAnswerCorrect);
    setIsAnswerSubmitted(true);
    setIsEvaluating(false);

    if (isAnswerCorrect) {
      onStateChange?.('CORRECT_ANSWER');
      onAnswerSubmitted?.(true, awardedXp);
      soundEngine.playCorrectAnswer();
      try {
        confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10B981', '#38BDF8', '#FBBF24', '#F43F5E'],
        });
      } catch {}
    } else {
      onStateChange?.('WRONG_ANSWER_EXPLANATION');
      onAnswerSubmitted?.(false, 0);
      soundEngine.playWrongAnswer();
    }
  };

  const handleRetry = () => {
    setSelectedOptionId(null);
    setIsAnswerSubmitted(false);
    setIsCorrect(false);
    onStateChange?.('QUIZ_ACTIVE');
    onRetry?.();
  };

  const handleResumeRace = () => {
    soundEngine.playBarrierUnlock();
    onStateChange?.('BARRIER_OPENING');
    onBarrierUnlocked(earnedXp, attemptCount === 1);
  };

  // Extract diagnosed misconception explanation
  const diagnosedMisconception = selectedOptionId && question.misconceptions
    ? question.misconceptions[selectedOptionId]
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
      
      {/* Modal Container */}
      <div className="bg-[#FFF9EF] max-w-2xl w-full rounded-3xl border-4 border-[#18294F] shadow-2xl flex flex-col overflow-hidden max-h-[92vh]">
        
        {/* 1. MODAL HEADER: CHECKPOINT BANNER */}
        <div className="bg-gradient-to-r from-[#17345C] via-[#0284C7] to-[#0369A1] p-4 text-white flex items-center justify-between border-b-4 border-[#18294F]">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-lg border-2 border-white shadow-md ${
              isCorrect ? 'bg-emerald-500' : 'bg-red-500'
            }`}>
              {isCorrect ? <CheckCircle2 className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full border border-white/30 text-yellow-300">
                  Checkpoint {checkpoint.sequenceNumber} of 15
                </span>
                <span className="text-[11px] font-bold text-slate-200">
                  {topicName}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black tracking-tight text-white mt-0.5">
                {isCorrect ? 'Road Barrier Unlocked!' : 'Academic Learning Barrier'}
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 bg-black/30 px-3 py-1.5 rounded-xl border border-white/20 text-xs font-black text-amber-300">
            <Zap className="w-4 h-4 fill-amber-300" />
            <span>+15 XP</span>
          </div>
        </div>

        {/* 2. MODAL BODY (SCROLLABLE) */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          
          {/* A. QUESTION ACTIVE STATE (Before submitting answer) */}
          {!isAnswerSubmitted && (
            <div className="space-y-4">
              
              {/* Question Text Card */}
              <div className="bg-white p-4 sm:p-5 rounded-2xl border-2 border-[#E5E7EB] shadow-xs">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#0284C7] bg-[#E0F2FE] px-2.5 py-1 rounded-full inline-block mb-2">
                  {question.concept_display_name || 'Concept Challenge'}
                </span>
                <h3 className="text-base sm:text-lg font-black text-[#18294F] leading-snug">
                  {question.question_text}
                </h3>

                {/* Optional Interactive Visual Model (Fraction bars, circuits, diagrams) */}
                {question.visual && (
                  <div className="mt-3">
                    <ConceptVisualRenderer visual={question.visual} />
                  </div>
                )}
              </div>

              {/* Hint Accordion */}
              {question.hint && (
                <div>
                  {!showHint ? (
                    <button
                      onClick={() => setShowHint(true)}
                      className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
                    >
                      <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-400" />
                      <span>Need a hint?</span>
                    </button>
                  ) : (
                    <div className="p-3 bg-[#FEF9C3] rounded-2xl border-2 border-[#FDE047] text-xs font-semibold text-[#854D0E] flex items-start space-x-2 animate-fadeIn">
                      <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <p>{question.hint}</p>
                    </div>
                  )}
                </div>
              )}

              {/* 4 Interactive Answer Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {question.options.map((opt, idx) => {
                  const isSelected = selectedOptionId === opt.id;
                  const letter = String.fromCharCode(65 + idx); // A, B, C, D
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setSelectedOptionId(opt.id)}
                      className={`p-3.5 rounded-2xl border-2 text-left flex items-start space-x-3 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#0284C7] bg-[#E0F2FE] shadow-md ring-2 ring-[#0284C7]/40'
                          : 'border-[#E5E7EB] bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                        isSelected
                          ? 'bg-[#0284C7] text-white'
                          : 'bg-slate-100 text-[#18294F]'
                      }`}>
                        {letter}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#18294F] mt-0.5 leading-snug">
                        {opt.text}
                      </span>
                    </button>
                  );
                })}
              </div>

            </div>
          )}

          {/* B. CORRECT ANSWER CELEBRATION STATE */}
          {isAnswerSubmitted && isCorrect && (
            <div className="space-y-4 text-center py-2 animate-fadeIn">
              <div className="flex justify-center">
                <PenguinExplorer mood="celebrate" size={130} speechBubble="Awesome! Gate Open!" />
              </div>

              <div className="p-4 bg-[#DDF8E8] rounded-2xl border-2 border-[#10B981] text-left">
                <div className="flex items-center space-x-2 text-[#047857] font-black text-sm mb-1">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Correct Answer! You earned +{earnedXp} XP</span>
                </div>
                <p className="text-xs font-semibold text-[#065F46] leading-relaxed">
                  {question.explanation}
                </p>
              </div>
            </div>
          )}

          {/* C. WRONG ANSWER: MISTAKE-TO-MASTERY LEARNING ENGINE */}
          {isAnswerSubmitted && !isCorrect && (
            <div className="space-y-4 animate-fadeIn">
              
              {/* Penguin holding sign: "Retry, you can do it!" */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start bg-[#FEF2F2] p-4 rounded-2xl border-2 border-[#EF4444] gap-4">
                <div className="shrink-0">
                  <PenguinExplorer 
                    mood="encourage" 
                    size={110} 
                    speechBubble="Retry, you can do it!" 
                  />
                </div>

                <div className="space-y-1.5 text-center sm:text-left">
                  <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-black uppercase">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Barrier Locked • Mistake Breakdown</span>
                  </div>
                  <h4 className="text-sm sm:text-base font-black text-[#991B1B]">
                    Every mistake is a step toward mastery!
                  </h4>
                  <p className="text-xs font-semibold text-[#7F1D1D] leading-relaxed">
                    Don't worry! Review the step-by-step concept breakdown below, then click Retry to conquer this barrier.
                  </p>
                </div>
              </div>

              {/* 6-STEP CONCEPTUAL LEARNING SEQUENCE (Mistake-to-Mastery Engine) */}
              <div className="bg-white p-4 sm:p-5 rounded-2xl border-2 border-[#E5E7EB] space-y-3.5">
                <div className="flex items-center justify-between border-b pb-2.5">
                  <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-[#0284C7]">
                    <BookOpen className="w-4 h-4" />
                    <span>6-Step Mastery Breakdown:</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    {question.concept_display_name || topicName}
                  </span>
                </div>

                {/* Step 1: Understand the Goal */}
                <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200 text-xs text-blue-950 space-y-1">
                  <div className="flex items-center space-x-2 font-black text-blue-900">
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">1</span>
                    <Target className="w-3.5 h-3.5 text-blue-700" />
                    <span className="uppercase tracking-wider">Understand the Goal</span>
                  </div>
                  <p className="font-semibold text-slate-700 pl-7 leading-relaxed">
                    Identify what is given in the question and isolate the unknown value to be calculated.
                  </p>
                </div>

                {/* Step 2: Core Concept & Formula */}
                <div className="p-3 bg-amber-50/80 rounded-xl border border-amber-200 text-xs text-amber-950 space-y-1">
                  <div className="flex items-center space-x-2 font-black text-amber-900">
                    <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px]">2</span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                    <span className="uppercase tracking-wider">Core Concept & Governing Rule</span>
                  </div>
                  <p className="font-semibold text-amber-900 pl-7 leading-relaxed">
                    {question.hint ? question.hint : `In ${topicName}, apply fundamental mathematical definitions and physical conservation laws systematically.`}
                  </p>
                </div>

                {/* Step 3: Step-by-Step Calculation & Logic */}
                <div className="p-3 bg-emerald-50/80 rounded-xl border border-emerald-200 text-xs text-emerald-950 space-y-1">
                  <div className="flex items-center space-x-2 font-black text-emerald-900">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">3</span>
                    <Zap className="w-3.5 h-3.5 text-emerald-700" />
                    <span className="uppercase tracking-wider">Step-by-Step Calculation & Logic</span>
                  </div>
                  <div className="font-semibold text-emerald-900 pl-7 leading-relaxed">
                    {question.explanation}
                  </div>
                </div>

                {/* Step 4: Diagnosed Misconception / Common Trap */}
                <div className="p-3 bg-rose-50/80 rounded-xl border border-rose-200 text-xs text-rose-950 space-y-1">
                  <div className="flex items-center space-x-2 font-black text-rose-900">
                    <span className="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center text-[10px]">4</span>
                    <XCircle className="w-3.5 h-3.5 text-rose-700" />
                    <span className="uppercase tracking-wider">Common Trap Diagnosed</span>
                  </div>
                  <p className="font-semibold text-rose-900 pl-7 leading-relaxed">
                    {diagnosedMisconception 
                      ? diagnosedMisconception 
                      : 'Trap: Be careful not to apply operations partially or forget balancing factors across both sides.'}
                  </p>
                </div>

                {/* Step 5: Visual Diagram Model */}
                <div className="p-3 bg-purple-50/70 rounded-xl border border-purple-200 text-xs text-purple-950 space-y-2">
                  <div className="flex items-center space-x-2 font-black text-purple-900">
                    <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px]">5</span>
                    <Eye className="w-3.5 h-3.5 text-purple-700" />
                    <span className="uppercase tracking-wider">Visual Concept Model</span>
                  </div>
                  <div className="pl-7">
                    {question.visual ? (
                      <ConceptVisualRenderer visual={question.visual} />
                    ) : (
                      <div className="p-3 bg-white rounded-xl border border-purple-100 text-[11px] font-bold text-slate-700 flex items-center justify-around">
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-md">Input Parameters</span>
                        <ArrowRight className="w-4 h-4 text-purple-500" />
                        <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded-md">Mathematical Rule</span>
                        <ArrowRight className="w-4 h-4 text-purple-500" />
                        <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded-md">Verified Result</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Step 6: Real-World Example & Mastery Verification */}
                <div className="p-3 bg-indigo-50/80 rounded-xl border border-indigo-200 text-xs text-indigo-950 space-y-2">
                  <div className="flex items-center space-x-2 font-black text-indigo-900">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">6</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-700" />
                    <span className="uppercase tracking-wider">Real-World Example & Verification</span>
                  </div>
                  <div className="pl-7 space-y-1.5">
                    <div className="p-2.5 bg-white/80 rounded-lg border border-indigo-100 text-[11px] font-semibold text-indigo-950 leading-relaxed">
                      <strong className="text-indigo-800 block mb-0.5">🌍 Real-World Analogy:</strong>
                      {getRealWorldExample(question, topicName)}
                    </div>
                    <p className="font-semibold text-indigo-900 leading-relaxed">
                      Now that you understand the concept, click <strong>Retry Checkpoint</strong> below to select the verified answer and open the road barrier!
                    </p>
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>

        {/* 3. MODAL FOOTER: ACTION BUTTONS */}
        <div className="bg-white p-4 border-t-2 border-[#E5E7EB] flex items-center justify-between">
          <span className="text-xs font-bold text-[#777777]">
            {isCorrect ? 'Ready to accelerate!' : 'Road locked until answered correctly'}
          </span>

          {!isAnswerSubmitted ? (
            <button
              onClick={handleSubmitAnswer}
              disabled={!selectedOptionId || isEvaluating}
              className={`px-6 py-2.5 rounded-2xl font-black text-xs sm:text-sm flex items-center space-x-2 transition-all cursor-pointer ${
                selectedOptionId && !isEvaluating
                  ? 'btn-3d-green shadow-duo-green'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>{isEvaluating ? 'Evaluating...' : 'Submit Answer'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : isCorrect ? (
            <button
              onClick={handleResumeRace}
              className="btn-3d-green px-6 py-2.5 text-xs sm:text-sm font-black flex items-center space-x-2 shadow-duo-green cursor-pointer animate-bounce"
            >
              <span>Accelerate & Continue Race</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleRetry}
              className="btn-3d-blue px-6 py-2.5 text-xs sm:text-sm font-black flex items-center space-x-2 shadow-duo-blue cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry Checkpoint</span>
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
