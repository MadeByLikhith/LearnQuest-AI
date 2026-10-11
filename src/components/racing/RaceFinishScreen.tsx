import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  Trophy, 
  Zap, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  RotateCcw, 
  Home, 
  Sparkles, 
  Award,
  BookOpen
} from 'lucide-react';
import { RaceSessionState } from '../../types/racing';
import { PenguinExplorer } from '../common/PenguinExplorer';

export interface RaceFinishScreenProps {
  session: RaceSessionState;
  onReplay: () => void;
  onChooseAnotherTopic: () => void;
  onGoToDashboard: () => void;
}

export const RaceFinishScreen: React.FC<RaceFinishScreenProps> = ({
  session,
  onReplay,
  onChooseAnotherTopic,
  onGoToDashboard,
}) => {
  useEffect(() => {
    // Multi-color celebratory confetti burst
    try {
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.5 },
        colors: ['#10B981', '#38BDF8', '#FBBF24', '#F43F5E', '#A855F7'],
      });
      setTimeout(() => {
        confetti({
          particleCount: 80,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
        });
        confetti({
          particleCount: 80,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
        });
      }, 400);
    } catch {}
  }, []);

  const mins = Math.floor(session.elapsedTime / 60);
  const secs = Math.floor(session.elapsedTime % 60);
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const accuracy = session.totalAttempts > 0 
    ? Math.round((session.correctAnswers / session.totalAttempts) * 100) 
    : 100;

  return (
    <div className="fixed inset-0 z-50 bg-[#0f172a]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-fadeIn">
      
      <div className="bg-[#FFF9EF] max-w-2xl w-full rounded-3xl border-4 border-[#18294F] shadow-2xl overflow-hidden my-auto">
        
        {/* Finish Line Header Banner */}
        <div className="bg-gradient-to-r from-[#17345C] via-[#0284C7] to-[#10B981] p-6 text-white text-center border-b-4 border-[#18294F] relative overflow-hidden">
          <div className="relative z-10 space-y-1">
            <span className="text-4xl block animate-bounce">🏁</span>
            <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-white/20 text-yellow-300 text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Circuit Conquered!</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Grand Prix Victory!
            </h1>
            <p className="text-xs sm:text-sm text-slate-100 font-semibold">
              {session.topicName} • {session.classGrade}
            </p>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          
          {/* Mascot Celebration Badge */}
          <div className="flex flex-col sm:flex-row items-center bg-white p-4 rounded-3xl border-2 border-slate-200 gap-4 text-center sm:text-left">
            <PenguinExplorer mood="celebrate" size={120} speechBubble="Champion! 15/15 Passed!" />
            <div className="space-y-1">
              <h3 className="text-lg font-black text-[#18294F]">
                Outstanding Racing Mastery!
              </h3>
              <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                You successfully navigated through all 15 academic barriers along the curved track. Every mistake was turned into a learning victory!
              </p>
            </div>
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Checkpoints */}
            <div className="bg-white p-3.5 rounded-2xl border-2 border-slate-200 text-center">
              <span className="text-[10px] font-black uppercase text-slate-400 block">Checkpoints</span>
              <span className="text-xl font-black text-[#18294F]">15 / 15</span>
            </div>

            {/* Accuracy */}
            <div className="bg-white p-3.5 rounded-2xl border-2 border-slate-200 text-center">
              <span className="text-[10px] font-black uppercase text-slate-400 block">Accuracy</span>
              <span className="text-xl font-black text-[#10B981]">{accuracy}%</span>
            </div>

            {/* Total XP */}
            <div className="bg-white p-3.5 rounded-2xl border-2 border-slate-200 text-center">
              <span className="text-[10px] font-black uppercase text-slate-400 block">XP Earned</span>
              <span className="text-xl font-black text-amber-500">+{session.xpEarned} XP</span>
            </div>

            {/* Time Taken */}
            <div className="bg-white p-3.5 rounded-2xl border-2 border-slate-200 text-center">
              <span className="text-[10px] font-black uppercase text-slate-400 block">Lap Time</span>
              <span className="text-xl font-black font-mono text-[#0284C7]">{timeFormatted}</span>
            </div>
          </div>

          {/* Action Navigation Buttons */}
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={onReplay}
              className="btn-3d-blue py-3 rounded-2xl text-xs font-black flex items-center justify-center space-x-1.5 shadow-duo-blue cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Race Again</span>
            </button>

            <button
              onClick={onChooseAnotherTopic}
              className="btn-3d-green py-3 rounded-2xl text-xs font-black flex items-center justify-center space-x-1.5 shadow-duo-green cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Explore Topics</span>
            </button>

            <button
              onClick={onGoToDashboard}
              className="btn-3d-white py-3 rounded-2xl text-xs font-black flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Dashboard</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
