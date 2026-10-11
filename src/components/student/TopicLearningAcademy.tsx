import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  BookOpen, 
  HelpCircle, 
  RotateCcw, 
  Check, 
  X, 
  Zap, 
  Trophy, 
  ShieldCheck, 
  SlidersHorizontal,
  ChevronRight,
  Eye,
  Layers
} from 'lucide-react';
import { CurriculumTopic, Difficulty, LearnerProfile } from '../../types';
import { TopicLesson, LessonStep } from '../../types/lesson';
import { getTopicLesson } from '../../data/topicLessonData';
import { 
  getTopicLessonProgress, 
  recordStepVisited, 
  recordPracticeAttempt, 
  recordLessonCompleted 
} from '../../services/topicLessonService';
import { InteractiveLessonVisual } from './InteractiveLessonVisual';
import { PenguinExplorer } from '../common/PenguinExplorer';
import { BikeSelectionModal } from '../racing/BikeSelectionModal';
import { AVAILABLE_BIKES, AVAILABLE_RIDERS } from '../../types/racing';
import { getSavedRaceSession } from '../../services/raceStorageService';

export interface TopicLearningAcademyProps {
  topic: CurriculumTopic;
  activeProfile: LearnerProfile;
  initialDifficulty?: Difficulty;
  onBackToTopics: () => void;
  onStartRace: (topic: CurriculumTopic, difficulty: Difficulty) => void;
}

export const TopicLearningAcademy: React.FC<TopicLearningAcademyProps> = ({
  topic,
  activeProfile,
  initialDifficulty = 'medium',
  onBackToTopics,
  onStartRace,
}) => {
  const lesson: TopicLesson = getTopicLesson(topic);

  // Restore saved lesson progress (Phase 4)
  const savedProgress = getTopicLessonProgress(activeProfile.id, topic.id);
  const [currentStepNumber, setCurrentStepNumber] = useState<number>(() => {
    return savedProgress.lastVisitedStep >= 1 && savedProgress.lastVisitedStep <= 6
      ? savedProgress.lastVisitedStep
      : 1;
  });

  const [completedSteps, setCompletedSteps] = useState<number[]>(savedProgress.completedSteps || [1]);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(initialDifficulty);
  const [isGarageOpen, setIsGarageOpen] = useState<boolean>(false);

  // Practice Question State (Step 5)
  const [selectedPracticeOption, setSelectedPracticeOption] = useState<string | null>(null);
  const [isPracticeSubmitted, setIsPracticeSubmitted] = useState<boolean>(savedProgress.practiceAttempted);
  const [isPracticeCorrect, setIsPracticeCorrect] = useState<boolean>(savedProgress.practiceCorrect);
  const [showPracticeHint, setShowPracticeHint] = useState<boolean>(false);

  // Active saved race session check
  const savedRaceSession = getSavedRaceSession(activeProfile.id, topic.id);

  const activeStep: LessonStep = lesson.steps.find(s => s.stepNumber === currentStepNumber) || lesson.steps[0];

  // Track and save step progression
  const handleSelectStep = (stepNum: number) => {
    setCurrentStepNumber(stepNum);
    const updated = recordStepVisited(activeProfile.id, topic.id, stepNum);
    setCompletedSteps(updated.completedSteps);
  };

  const handleNextStep = () => {
    if (currentStepNumber < 6) {
      handleSelectStep(currentStepNumber + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStepNumber > 1) {
      handleSelectStep(currentStepNumber - 1);
    }
  };

  // Practice Question Submission
  const handlePracticeSubmit = () => {
    if (!selectedPracticeOption || !activeStep.practiceQuestion) return;
    const isCorrect = selectedPracticeOption === activeStep.practiceQuestion.correctOptionId;
    setIsPracticeCorrect(isCorrect);
    setIsPracticeSubmitted(true);
    recordPracticeAttempt(activeProfile.id, topic.id, isCorrect);
  };

  const handlePracticeRetry = () => {
    setSelectedPracticeOption(null);
    setIsPracticeSubmitted(false);
    setIsPracticeCorrect(false);
    setShowPracticeHint(false);
  };

  const handleLaunchRace = () => {
    recordLessonCompleted(activeProfile.id, topic.id);
    onStartRace(topic, selectedDifficulty);
  };

  const progressPercent = Math.round((currentStepNumber / 6) * 100);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fadeIn pb-16 px-3 sm:px-6">
      
      {/* 1. TOP ACADEMY HEADER */}
      <div className="bg-gradient-to-r from-[#17345C] via-[#1E3A8A] to-[#0284C7] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-2xl border-4 border-[#18294F]">
        <div className="relative z-10 space-y-4">
          
          {/* Back button and metadata tags */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={onBackToTopics}
              className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-black transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Topic Catalog</span>
            </button>

            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full bg-white/15 text-yellow-300 border border-white/25 text-xs font-black">
                {lesson.classGrade}
              </span>
              <span className="px-3 py-1 rounded-full bg-sky-400/20 text-sky-200 border border-sky-400/30 text-xs font-black capitalize">
                {lesson.subjectId}
              </span>
              <span className="flex items-center space-x-1 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-black">
                <Clock className="w-3.5 h-3.5" />
                <span>~{lesson.estimatedMinutes} mins</span>
              </span>
            </div>
          </div>

          {/* Topic Title & Description */}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              {lesson.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 font-semibold max-w-3xl leading-relaxed">
              {lesson.subtitle}
            </p>
            <div className="text-[11px] text-slate-300 font-mono">
              Curriculum: {lesson.curriculumReference}
            </div>
          </div>

          {/* Overall Lesson Progress Bar */}
          <div className="pt-2">
            <div className="flex justify-between items-center text-xs font-bold text-slate-200 mb-1.5">
              <span>Interactive Academy Progress: Step {currentStepNumber} of 6</span>
              <span className="text-yellow-300 font-black">{progressPercent}% Completed</span>
            </div>
            <div className="w-full h-3 bg-black/40 rounded-full overflow-hidden border border-white/20 p-0.5">
              <div 
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>

        </div>
      </div>

      {/* 2. SIX-STEP NAVIGATION TABS (Horizontal on mobile, pill list) */}
      <div className="bg-white p-2 sm:p-2.5 rounded-2xl border-2 border-slate-200 shadow-xs flex items-center overflow-x-auto gap-2 no-scrollbar">
        {lesson.steps.map((st) => {
          const isActive = st.stepNumber === currentStepNumber;
          const isDone = completedSteps.includes(st.stepNumber);

          return (
            <button
              key={st.id}
              onClick={() => handleSelectStep(st.stepNumber)}
              className={`flex-1 min-w-[140px] px-3.5 py-2.5 rounded-xl text-xs font-black flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#18294F] text-white shadow-md'
                  : isDone
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                isActive
                  ? 'bg-amber-400 text-slate-900'
                  : isDone
                  ? 'bg-emerald-500 text-white'
                  : 'bg-slate-300 text-slate-700'
              }`}>
                {isDone && !isActive ? '✓' : st.stepNumber}
              </div>
              <span className="truncate">{st.title.replace(/^Step \d+ — /, '')}</span>
            </button>
          );
        })}
      </div>

      {/* 3. MAIN LEARNING STAGE CARD */}
      <div className="bg-[#FFF9EF] rounded-3xl border-4 border-[#18294F] shadow-xl overflow-hidden flex flex-col">
        
        {/* Step Banner */}
        <div className="bg-white px-6 py-4 border-b-2 border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#0284C7] bg-[#E0F2FE] px-2.5 py-1 rounded-full border border-sky-200">
              {activeStep.title}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[#18294F] mt-1">
              {activeStep.subtitle}
            </h2>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {savedRaceSession && (
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs">
                🏎️ Active Race Saved (Chk {savedRaceSession.currentCheckpointIndex + 1})
              </span>
            )}
          </div>
        </div>

        {/* Step Content Area */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Concept Explanation Card */}
          <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-xs space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Core Principle</h3>
            <p className="text-sm sm:text-base font-semibold text-[#18294F] leading-relaxed">
              {activeStep.conceptSummary}
            </p>
          </div>

          {/* STEP 2: INTERACTIVE EXPLORER */}
          {activeStep.stepType === 'explore' && (
            <div className="space-y-4">
              <InteractiveLessonVisual 
                step={activeStep} 
                onExplored={() => {
                  if (!completedSteps.includes(2)) {
                    setCompletedSteps(prev => [...prev, 2]);
                  }
                }} 
              />
            </div>
          )}

          {/* STEP 1: DISCOVER VISUAL */}
          {activeStep.stepType === 'discover' && (
            <div className="space-y-4">
              <InteractiveLessonVisual step={activeStep} />
            </div>
          )}

          {/* STEP 3: WORKED EXAMPLE */}
          {activeStep.stepType === 'worked_example' && activeStep.workedExample && (
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-2xl border-2 border-sky-200 shadow-sm space-y-4">
                <div className="flex items-center space-x-2 text-sky-700 font-black text-sm">
                  <BookOpen className="w-5 h-5" />
                  <span>Problem Statement:</span>
                </div>
                <div className="p-4 bg-sky-50 rounded-xl border border-sky-100 text-slate-800 font-bold text-sm leading-relaxed">
                  {activeStep.workedExample.problemStatement}
                </div>

                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">Solution Derivation:</h4>
                  {activeStep.workedExample.steps.map((st) => (
                    <div key={st.stepNumber} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-start space-x-3">
                      <div className="w-6 h-6 rounded-full bg-sky-600 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {st.stepNumber}
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs sm:text-sm font-semibold text-slate-800">{st.explanation}</p>
                        {st.mathExpression && (
                          <div className="font-mono text-xs font-bold text-sky-700 bg-sky-100/60 px-2.5 py-1 rounded-md inline-block">
                            {st.mathExpression}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-emerald-50 rounded-xl border-2 border-emerald-300 flex items-center space-x-3 text-emerald-900 font-black text-xs sm:text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Final Result: {activeStep.workedExample.finalAnswer}</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: REAL-WORLD CONNECTION */}
          {activeStep.stepType === 'real_world' && activeStep.realWorldConnection && (
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-2xl border-2 border-amber-200 shadow-xs space-y-4">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">{activeStep.realWorldConnection.iconEmoji}</span>
                  <div>
                    <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider">Everyday Connection</span>
                    <h3 className="text-lg font-black text-slate-900">{activeStep.realWorldConnection.headline}</h3>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                  {activeStep.realWorldConnection.scenario}
                </p>

                <div className="p-4 bg-white/80 rounded-xl border border-amber-200 text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                  {activeStep.realWorldConnection.realWorldExample}
                </div>

                <div className="p-3 bg-amber-500/15 rounded-xl border border-amber-400 text-amber-900 text-xs font-black flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Key Takeaway: {activeStep.realWorldConnection.takeaway}</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: QUICK PRACTICE QUESTION */}
          {activeStep.stepType === 'practice' && activeStep.practiceQuestion && (
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-2xl border-2 border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                    Knowledge Check
                  </span>
                  {activeStep.practiceQuestion.hint && !showPracticeHint && (
                    <button
                      onClick={() => setShowPracticeHint(true)}
                      className="text-xs font-bold text-sky-600 hover:text-sky-800 flex items-center space-x-1 cursor-pointer"
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>Need a hint?</span>
                    </button>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-black text-[#18294F]">
                  {activeStep.practiceQuestion.questionText}
                </h3>

                {showPracticeHint && (
                  <div className="p-3.5 bg-yellow-50 rounded-xl border border-yellow-200 text-xs font-semibold text-amber-900">
                    💡 <strong>Hint:</strong> {activeStep.practiceQuestion.hint}
                  </div>
                )}

                {/* Options */}
                <div className="space-y-2.5 pt-1">
                  {activeStep.practiceQuestion.options.map((opt) => {
                    const isSelected = selectedPracticeOption === opt.id;
                    const isCorrect = opt.id === activeStep.practiceQuestion?.correctOptionId;

                    let btnClass = 'border-slate-200 bg-white hover:border-slate-300 text-slate-800';
                    if (isPracticeSubmitted) {
                      if (isCorrect) {
                        btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                      } else if (isSelected && !isCorrect) {
                        btnClass = 'border-rose-500 bg-rose-50 text-rose-900';
                      }
                    } else if (isSelected) {
                      btnClass = 'border-sky-500 bg-sky-50 text-sky-900 shadow-sm';
                    }

                    return (
                      <button
                        key={opt.id}
                        disabled={isPracticeSubmitted}
                        onClick={() => setSelectedPracticeOption(opt.id)}
                        className={`w-full p-4 rounded-xl border-2 text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center justify-between ${btnClass}`}
                      >
                        <span>{opt.text}</span>
                        {isPracticeSubmitted && isCorrect && <Check className="w-4 h-4 text-emerald-600" />}
                        {isPracticeSubmitted && isSelected && !isCorrect && <X className="w-4 h-4 text-rose-600" />}
                      </button>
                    );
                  })}
                </div>

                {/* Action Button: Submit or Retry */}
                <div className="pt-2">
                  {!isPracticeSubmitted ? (
                    <button
                      disabled={!selectedPracticeOption}
                      onClick={handlePracticeSubmit}
                      className={`btn-3d-green w-full py-3.5 rounded-xl font-black text-sm flex items-center justify-center space-x-2 shadow-duo-green cursor-pointer ${
                        !selectedPracticeOption ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    >
                      <span>Check Practice Answer</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div className={`p-4 rounded-xl border text-xs sm:text-sm font-semibold ${
                        isPracticeCorrect 
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
                          : 'bg-rose-50 border-rose-300 text-rose-900'
                      }`}>
                        <div className="font-black mb-1">
                          {isPracticeCorrect ? '🎉 Correct!' : '⚠️ Not quite:'}
                        </div>
                        <p>{activeStep.practiceQuestion.explanation}</p>
                      </div>

                      {!isPracticeCorrect && (
                        <button
                          onClick={handlePracticeRetry}
                          className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-black text-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer transition-colors"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Retry Question</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* STEP 6: READY TO RACE! (Prominent Start Game) */}
          {activeStep.stepType === 'start_race' && (
            <div className="space-y-6">
              
              {/* Ready Visual Banner */}
              <InteractiveLessonVisual step={activeStep} />

              {/* Active Saved Session Notice if player has a race to resume */}
              {savedRaceSession && (
                <div className="p-4 sm:p-5 bg-[#FEF9C3] rounded-2xl border-2 border-[#FDE047] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                  <div className="space-y-1 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start space-x-2 text-xs font-black text-amber-900">
                      <span>🏎️ Existing Race In Progress</span>
                    </div>
                    <p className="text-xs font-semibold text-amber-800">
                      Paused at Checkpoint {savedRaceSession.currentCheckpointIndex + 1} of 15 • Score: {savedRaceSession.score} PTS • +{savedRaceSession.xpEarned} XP
                    </p>
                  </div>
                  <button
                    onClick={handleLaunchRace}
                    className="btn-3d-green px-6 py-3 text-xs sm:text-sm font-black shrink-0 cursor-pointer shadow-duo-green"
                  >
                    Resume Saved Race
                  </button>
                </div>
              )}

              {/* Challenge Difficulty Selector */}
              <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-slate-200 space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Select Race Challenge Level:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    onClick={() => setSelectedDifficulty('easy')}
                    className={`p-4 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                      selectedDifficulty === 'easy'
                        ? 'border-[#58CC02] bg-[#DDF8E8] shadow-duo-green'
                        : 'border-[#E5E7EB] bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="text-2xl block mb-1">🌱</span>
                    <span className="text-xs font-black text-[#18294F] block">Explorer</span>
                    <span className="text-[10px] font-bold text-[#46A302] block mt-0.5">Easy • 15 Barriers</span>
                  </button>

                  <button
                    onClick={() => setSelectedDifficulty('medium')}
                    className={`p-4 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                      selectedDifficulty === 'medium'
                        ? 'border-[#1CB0F6] bg-[#DFF5FF] shadow-duo-blue'
                        : 'border-[#E5E7EB] bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="text-2xl block mb-1">⚡</span>
                    <span className="text-xs font-black text-[#18294F] block">Challenger</span>
                    <span className="text-[10px] font-bold text-[#1899D6] block mt-0.5">Medium • 15 Barriers</span>
                  </button>

                  <button
                    onClick={() => setSelectedDifficulty('hard')}
                    className={`p-4 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                      selectedDifficulty === 'hard'
                        ? 'border-[#EAB308] bg-[#FEF9C3] shadow-duo-yellow'
                        : 'border-[#E5E7EB] bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="text-2xl block mb-1">👑</span>
                    <span className="text-xs font-black text-[#18294F] block">Mastery</span>
                    <span className="text-[10px] font-bold text-[#CA8A04] block mt-0.5">Hard • 15 Barriers</span>
                  </button>
                </div>
              </div>

              {/* Motorcycle Customization Garage link */}
              <div className="flex justify-center">
                <button
                  onClick={() => setIsGarageOpen(true)}
                  className="text-xs font-black text-[#0284C7] hover:underline flex items-center space-x-1.5 cursor-pointer"
                >
                  <span>🏍️ Customize Superbike & Rider Avatar</span>
                </button>
              </div>

              {/* PROMINENT START GAME BUTTON */}
              <button
                onClick={handleLaunchRace}
                className="w-full py-4 sm:py-5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 hover:from-emerald-600 hover:via-teal-600 hover:to-sky-600 text-white font-black text-lg sm:text-xl shadow-xl shadow-emerald-500/30 border-b-4 border-emerald-700 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center space-x-3 cursor-pointer group"
              >
                <span className="text-2xl sm:text-3xl group-hover:scale-125 transition-transform">🏍️</span>
                <span className="tracking-wide">START GAME — ENTER RACING CIRCUIT</span>
                <ArrowRight className="w-6 h-6 stroke-[3] group-hover:translate-x-1.5 transition-transform" />
              </button>

            </div>
          )}

        </div>

        {/* 4. BOTTOM CONTROLS FOOTER */}
        <div className="bg-white px-6 py-4 border-t-2 border-slate-200 flex items-center justify-between">
          <button
            disabled={currentStepNumber === 1}
            onClick={handlePrevStep}
            className={`px-4 py-2.5 rounded-xl border text-xs font-black flex items-center space-x-1.5 transition-colors ${
              currentStepNumber === 1 
                ? 'opacity-40 border-slate-200 text-slate-400 cursor-not-allowed' 
                : 'border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-500">
              Step {currentStepNumber} of 6
            </span>
          </div>

          {currentStepNumber < 6 ? (
            <button
              onClick={handleNextStep}
              className="btn-3d-blue px-5 py-2.5 rounded-xl text-xs font-black flex items-center space-x-1.5 shadow-duo-blue cursor-pointer"
            >
              <span>Next Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleLaunchRace}
              className="btn-3d-green px-5 py-2.5 rounded-xl text-xs font-black flex items-center space-x-1.5 shadow-duo-green cursor-pointer"
            >
              <span>Start Game</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>

      {/* 5. GARAGE MODAL */}
      {isGarageOpen && (
        <BikeSelectionModal
          initialBikeId={localStorage.getItem('learnquest_selected_bike_id') || AVAILABLE_BIKES[0].id}
          initialRiderId={localStorage.getItem('learnquest_selected_rider_id') || AVAILABLE_RIDERS[0].id}
          onConfirmSelection={() => setIsGarageOpen(false)}
          onClose={() => setIsGarageOpen(false)}
        />
      )}

    </div>
  );
};
