import React, { useState, useEffect, useRef } from 'react';
import { 
  CurriculumTopic, 
  Difficulty, 
  LearnerProfile 
} from '../../types';
import { 
  BikeModel, 
  RiderAvatar, 
  RaceSessionState, 
  CheckpointData,
  CheckpointRaceState,
  RacingCanvasHandle,
  RacingDiagnostics,
  AVAILABLE_BIKES, 
  AVAILABLE_RIDERS 
} from '../../types/racing';
import { RacingCanvas } from '../../game/racing/RacingCanvas';
import { RacingHUD } from './RacingHUD';
import { BarrierQuestionModal } from './BarrierQuestionModal';
import { PauseMenuModal } from './PauseMenuModal';
import { RaceFinishScreen } from './RaceFinishScreen';
import { BikeSelectionModal } from './BikeSelectionModal';
import { QuitConfirmModal } from './QuitConfirmModal';
import { soundEngine } from '../../game/racing/soundEngine';
import { buildRaceCheckpoints } from '../../game/racing/checkpointManager';
import { generateRacingTrack } from '../../game/racing/trackGenerator';
import { saveRaceSession, getSavedRaceSession, clearRaceSession } from '../../services/raceStorageService';

export interface BikeRacingGameProps {
  activeProfile: LearnerProfile;
  topic: CurriculumTopic;
  difficulty: Difficulty;
  onExitToLearn: () => void;
  onGoToDashboard: () => void;
  onRaceExitedWithResults: (session: RaceSessionState) => void;
}

export const BikeRacingGame: React.FC<BikeRacingGameProps> = ({
  activeProfile,
  topic,
  difficulty,
  onExitToLearn,
  onGoToDashboard,
  onRaceExitedWithResults,
}) => {
  // Authoritative Racing Canvas imperative reference
  const racingCanvasRef = useRef<RacingCanvasHandle>(null);

  // Check for saved session or initialize new
  const savedSession = getSavedRaceSession(activeProfile.id, topic.id);

  const [bike, setBike] = useState<BikeModel>(() => {
    const savedBikeId = savedSession?.selectedBikeId || localStorage.getItem('learnquest_selected_bike_id');
    return AVAILABLE_BIKES.find(b => b.id === savedBikeId) || AVAILABLE_BIKES[0];
  });

  const [rider, setRider] = useState<RiderAvatar>(() => {
    const savedRiderId = savedSession?.selectedRiderId || localStorage.getItem('learnquest_selected_rider_id');
    return AVAILABLE_RIDERS.find(r => r.id === savedRiderId) || AVAILABLE_RIDERS[0];
  });

  // Checkpoints
  const [checkpoints, setCheckpoints] = useState<CheckpointData[]>(() => {
    const track = generateRacingTrack();
    return buildRaceCheckpoints(topic, difficulty, track.curve, savedSession?.checkpoints);
  });

  const [currentCheckpointIndex, setCurrentCheckpointIndex] = useState<number>(
    savedSession?.currentCheckpointIndex || 0
  );

  const [checkpointRaceState, setCheckpointRaceState] = useState<CheckpointRaceState>(
    () => savedSession?.checkpointRaceState || 'RACING'
  );

  // Live diagnostics from the 3D physics engine (Requirement 9)
  const [diagnostics, setDiagnostics] = useState<RacingDiagnostics | null>(null);
  const [showDiagnostics, setShowDiagnostics] = useState<boolean>(true);

  // Gameplay State
  const [currentSpeed, setCurrentSpeed] = useState<number>(0);
  const [trackProgress, setTrackProgress] = useState<number>(savedSession?.savedTrackProgress || 0);
  const [score, setScore] = useState<number>(savedSession?.score || 0);
  const [xpEarned, setXpEarned] = useState<number>(savedSession?.xpEarned || 0);
  const [elapsedTime, setElapsedTime] = useState<number>(savedSession?.elapsedTime || 0);
  const [totalAttempts, setTotalAttempts] = useState<number>(savedSession?.totalAttempts || 0);
  const [correctAnswers, setCorrectAnswers] = useState<number>(savedSession?.correctAnswers || 0);

  // Modals & Screen States
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isQuitConfirmOpen, setIsQuitConfirmOpen] = useState<boolean>(false);
  const [isSavingSession, setIsSavingSession] = useState<boolean>(false);
  const [saveSessionError, setSaveSessionError] = useState<string | null>(null);
  const [activeQuestionCheckpoint, setActiveQuestionCheckpoint] = useState<CheckpointData | null>(null);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [isCustomizing, setIsCustomizing] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(soundEngine.getIsMuted());

  // Mobile Touch Inputs
  const [mobileInput, setMobileInput] = useState({
    accelerate: false,
    brake: false,
    steerLeft: false,
    steerRight: false,
  });

  // Timer interval for elapsed time
  useEffect(() => {
    if (isPaused || isQuitConfirmOpen || activeQuestionCheckpoint || isFinished) return;

    const interval = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, isQuitConfirmOpen, activeQuestionCheckpoint, isFinished]);

  // Keyboard shortcut for Pause (Esc or P) - always available from any state
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Escape' || e.key.toLowerCase() === 'p') && !isFinished) {
        if (isQuitConfirmOpen) {
          setIsQuitConfirmOpen(false);
        } else {
          setIsPaused(prev => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFinished, isQuitConfirmOpen]);

  // Auto-save session state on checkpoints and milestones
  const persistCurrentState = (isDone = false) => {
    const state: RaceSessionState = {
      sessionId: savedSession?.sessionId || `race_${Date.now()}`,
      userId: activeProfile.id,
      classGrade: topic.class_grade || 'Class 6',
      subjectId: topic.subject_id,
      topicId: topic.id,
      topicName: topic.name,
      difficulty,
      selectedBikeId: bike.id,
      selectedRiderId: rider.id,
      currentCheckpointIndex,
      completedCheckpointIds: checkpoints.filter(c => c.status === 'completed').map(c => c.id),
      checkpoints,
      score,
      xpEarned,
      elapsedTime,
      totalAttempts,
      correctAnswers,
      isFinished: isDone,
      savedTrackProgress: trackProgress,
      checkpointRaceState,
      savedAt: new Date().toISOString(),
    };
    saveRaceSession(state);
  };

  // Checkpoint Reached Handler: called strictly when motorcycle is stopped at the barrier
  const handleReachBarrier = (checkpointIdx: number) => {
    if (checkpointIdx < checkpoints.length) {
      setActiveQuestionCheckpoint(checkpoints[checkpointIdx]);
      setCheckpointRaceState('QUIZ_ACTIVE');
    }
  };

  // Answer Submitted Handler: pass verdict directly to authoritative 3D engine
  const handleAnswerSubmitted = (isCorrect: boolean, _awardedXp: number, selectedOptionId?: string) => {
    racingCanvasRef.current?.submitAnswerResult(isCorrect);
    const updated = [...checkpoints];
    const chk = updated[currentCheckpointIndex];
    if (chk) {
      chk.attemptsCount = (chk.attemptsCount || 0) + 1;
      if (selectedOptionId) chk.userAnswer = selectedOptionId;
    }
    setCheckpoints(updated);
  };

  // Retry Handler: resets question selection while maintaining physical stop lock
  const handleRetryQuestion = () => {
    racingCanvasRef.current?.retryQuestion();
  };

  // Checkpoint Unlocked Handler: called after correct answer validated
  const handleBarrierUnlocked = (earnedQuestionXp: number, isFirstAttempt: boolean) => {
    const updatedCheckpoints = [...checkpoints];
    const chk = updatedCheckpoints[currentCheckpointIndex];
    if (chk) {
      chk.status = 'completed';
      chk.isFirstAttemptCorrect = isFirstAttempt;
    }

    const newScore = score + (isFirstAttempt ? 100 : 60);
    const newXp = xpEarned + earnedQuestionXp;
    const newCorrect = correctAnswers + 1;
    const newAttempts = totalAttempts + 1;

    setCheckpoints(updatedCheckpoints);
    setScore(newScore);
    setXpEarned(newXp);
    setCorrectAnswers(newCorrect);
    setTotalAttempts(newAttempts);
    setActiveQuestionCheckpoint(null);

    // Command authoritative canvas to start barrier beam opening animation
    racingCanvasRef.current?.startBarrierOpening();

    persistCurrentState(false);
  };

  // Checkpoint Sector Completed Handler: called strictly after crossing through the opened barrier
  const handleCheckpointCompleted = (completedIdx: number) => {
    const nextIdx = completedIdx + 1;
    setCurrentCheckpointIndex(nextIdx);
    persistCurrentState(false);
  };

  // Finish Line Crossed Handler
  const handleCrossFinishLine = () => {
    setCheckpointRaceState('RACE_COMPLETED');
    setIsFinished(true);
    const finishedState: RaceSessionState = {
      ...currentSessionState,
      isFinished: true,
      savedTrackProgress: 1.0,
      savedAt: new Date().toISOString(),
    };
    saveRaceSession(finishedState, activeProfile.display_name, activeProfile.avatar);
  };

  // Replay Race Handler
  const handleReplay = () => {
    clearRaceSession(activeProfile.id, topic.id);
    const track = generateRacingTrack();
    setCheckpoints(buildRaceCheckpoints(topic, difficulty, track.curve));
    setCurrentCheckpointIndex(0);
    setCheckpointRaceState('RACING');
    setTrackProgress(0);
    setScore(0);
    setXpEarned(0);
    setElapsedTime(0);
    setTotalAttempts(0);
    setCorrectAnswers(0);
    setIsFinished(false);
    setIsPaused(false);
    setActiveQuestionCheckpoint(null);
    racingCanvasRef.current?.resetRace();
  };

  const handleOpenQuitModal = () => {
    setIsQuitConfirmOpen(true);
  };

  const handleResumeRaceFromQuit = () => {
    setIsQuitConfirmOpen(false);
  };

  const handleSaveAndQuit = async () => {
    if (isSavingSession) return;
    setIsSavingSession(true);
    setSaveSessionError(null);

    try {
      const stateToPersist: RaceSessionState = {
        ...currentSessionState,
        isFinished: false,
        savedTrackProgress: trackProgress,
        checkpointRaceState,
        savedAt: new Date().toISOString(),
      };

      const success = await saveRaceSession(stateToPersist, activeProfile.display_name, activeProfile.avatar);
      if (!success) {
        throw new Error('Failed to write race session.');
      }

      setIsSavingSession(false);
      setIsQuitConfirmOpen(false);
      setIsPaused(false);
      onRaceExitedWithResults(stateToPersist);
    } catch (err: any) {
      console.error('Error saving race session:', err);
      setIsSavingSession(false);
      setSaveSessionError(err?.message || 'Could not save race session.');
    }
  };

  const handleQuitWithoutSaving = () => {
    setIsQuitConfirmOpen(false);
    setIsPaused(false);
    onExitToLearn();
  };

  const currentSessionState: RaceSessionState = {
    sessionId: savedSession?.sessionId || `race_${Date.now()}`,
    userId: activeProfile.id,
    classGrade: topic.class_grade || 'Class 6',
    subjectId: topic.subject_id,
    topicId: topic.id,
    topicName: topic.name,
    difficulty,
    selectedBikeId: bike.id,
    selectedRiderId: rider.id,
    currentCheckpointIndex,
    completedCheckpointIds: checkpoints.filter(c => c.status === 'completed').map(c => c.id),
    checkpoints,
    score,
    xpEarned,
    elapsedTime,
    totalAttempts,
    correctAnswers,
    isFinished,
    savedTrackProgress: trackProgress,
    checkpointRaceState,
    savedAt: new Date().toISOString(),
  };

  return (
    <div className="fixed inset-0 z-40 bg-black flex flex-col overflow-hidden">
      
      {/* 1. 3D WEBGL RACING CANVAS */}
      <div className="relative w-full h-full">
        <RacingCanvas
          ref={racingCanvasRef}
          bike={bike}
          rider={rider}
          checkpoints={checkpoints}
          currentCheckpointIndex={currentCheckpointIndex}
          initialRaceState={checkpointRaceState}
          isPaused={isPaused || isQuitConfirmOpen}
          initialTrackProgress={savedSession?.savedTrackProgress}
          mobileInput={mobileInput}
          onSpeedChange={setCurrentSpeed}
          onDistanceChange={setTrackProgress}
          onReachBarrier={handleReachBarrier}
          onCheckpointCompleted={handleCheckpointCompleted}
          onStateChange={setCheckpointRaceState}
          onCrossFinishLine={handleCrossFinishLine}
          onDiagnosticsUpdate={setDiagnostics}
        />

        {/* 2. RACING HUD OVERLAY */}
        <RacingHUD
          currentSpeed={currentSpeed}
          maxSpeed={bike.specs.topSpeed}
          trackProgress={trackProgress}
          checkpoints={checkpoints}
          currentCheckpointIndex={currentCheckpointIndex}
          checkpointRaceState={checkpointRaceState}
          elapsedTime={elapsedTime}
          score={score}
          xpEarned={xpEarned}
          isMuted={isMuted}
          topicName={topic.name}
          diagnostics={diagnostics}
          showDiagnostics={showDiagnostics}
          onToggleDiagnostics={() => setShowDiagnostics(prev => !prev)}
          onPause={() => setIsPaused(true)}
          onToggleMute={() => setIsMuted(soundEngine.toggleMute())}
          onMobileAccelerateStart={() => setMobileInput(prev => ({ ...prev, accelerate: true }))}
          onMobileAccelerateEnd={() => setMobileInput(prev => ({ ...prev, accelerate: false }))}
          onMobileBrakeStart={() => setMobileInput(prev => ({ ...prev, brake: true }))}
          onMobileBrakeEnd={() => setMobileInput(prev => ({ ...prev, brake: false }))}
          onMobileSteerLeftStart={() => setMobileInput(prev => ({ ...prev, steerLeft: true }))}
          onMobileSteerLeftEnd={() => setMobileInput(prev => ({ ...prev, steerLeft: false }))}
          onMobileSteerRightStart={() => setMobileInput(prev => ({ ...prev, steerRight: true }))}
          onMobileSteerRightEnd={() => setMobileInput(prev => ({ ...prev, steerRight: false }))}
        />
      </div>

      {/* 3. BARRIER QUESTION MODAL */}
      {activeQuestionCheckpoint && (
        <BarrierQuestionModal
          checkpoint={activeQuestionCheckpoint}
          activeProfile={activeProfile}
          topicName={topic.name}
          onStateChange={setCheckpointRaceState}
          onAnswerSubmitted={handleAnswerSubmitted}
          onRetry={handleRetryQuestion}
          onBarrierUnlocked={handleBarrierUnlocked}
        />
      )}

      {/* 4. PAUSE MENU MODAL */}
      {isPaused && (
        <PauseMenuModal
          session={currentSessionState}
          isMuted={isMuted}
          onResume={() => setIsPaused(false)}
          onSaveAndExit={handleOpenQuitModal}
          onRestart={handleReplay}
          onToggleMute={() => setIsMuted(soundEngine.toggleMute())}
        />
      )}

      {/* 5. FINISH LINE CELEBRATION MODAL */}
      {isFinished && (
        <RaceFinishScreen
          session={currentSessionState}
          onReplay={handleReplay}
          onChooseAnotherTopic={() => onRaceExitedWithResults(currentSessionState)}
          onGoToDashboard={onGoToDashboard}
        />
      )}

      {/* 6. GARAGE & CUSTOMIZATION MODAL */}
      {isCustomizing && (
        <BikeSelectionModal
          initialBikeId={bike.id}
          initialRiderId={rider.id}
          onConfirmSelection={(selectedBike, selectedRider) => {
            setBike(selectedBike);
            setRider(selectedRider);
            setIsCustomizing(false);
          }}
          onClose={() => setIsCustomizing(false)}
        />
      )}

      {/* 7. QUIT CONFIRMATION MODAL (Requirement 3 & 4) */}
      <QuitConfirmModal
        isOpen={isQuitConfirmOpen}
        session={currentSessionState}
        isSaving={isSavingSession}
        saveError={saveSessionError}
        onResumeRace={handleResumeRaceFromQuit}
        onSaveAndQuit={handleSaveAndQuit}
        onQuitWithoutSaving={handleQuitWithoutSaving}
      />

    </div>
  );
};
