import React from 'react';
import { Play, Save, RotateCcw, Volume2, VolumeX, LogOut, CheckCircle2, Clock, Trophy, Zap } from 'lucide-react';
import { RaceSessionState } from '../../types/racing';

export interface PauseMenuModalProps {
  session: RaceSessionState;
  isMuted: boolean;
  onResume: () => void;
  onSaveAndExit: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
}

export const PauseMenuModal: React.FC<PauseMenuModalProps> = ({
  session,
  isMuted,
  onResume,
  onSaveAndExit,
  onRestart,
  onToggleMute,
}) => {
  const mins = Math.floor(session.elapsedTime / 60);
  const secs = Math.floor(session.elapsedTime % 60);
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-50 bg-[#0f172a]/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      
      <div className="bg-[#FFF9EF] max-w-md w-full rounded-3xl border-4 border-[#18294F] shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#17345C] via-[#0284C7] to-[#0369A1] p-5 text-white text-center border-b-4 border-[#18294F]">
          <span className="text-3xl block mb-1">⏸️</span>
          <h2 className="text-2xl font-black tracking-tight text-white">Race Paused</h2>
          <p className="text-xs font-semibold text-slate-200 mt-0.5">
            {session.topicName} • {session.classGrade}
          </p>
        </div>

        {/* Current Progress Statistics */}
        <div className="p-5 space-y-4">
          <div className="bg-white p-4 rounded-2xl border-2 border-slate-200 grid grid-cols-3 gap-2 text-center">
            <div>
              <span className="text-[10px] font-black uppercase text-slate-400 block">Checkpoints</span>
              <span className="text-base font-black text-[#18294F]">
                {session.currentCheckpointIndex}/15
              </span>
            </div>
            <div>
              <span className="text-[10px] font-black uppercase text-slate-400 block">Elapsed</span>
              <span className="text-base font-black font-mono text-[#0284C7]">
                {timeFormatted}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-black uppercase text-slate-400 block">XP Earned</span>
              <span className="text-base font-black text-emerald-600">
                +{session.xpEarned}
              </span>
            </div>
          </div>

          {/* Action Menu Buttons */}
          <div className="space-y-2.5">
            {/* Resume Button */}
            <button
              onClick={onResume}
              className="btn-3d-green w-full py-3.5 rounded-2xl text-sm font-black flex items-center justify-center space-x-2 shadow-duo-green cursor-pointer"
            >
              <Play className="w-5 h-5 fill-white stroke-[2]" />
              <span>Resume Race</span>
            </button>

            {/* Save and Exit */}
            <button
              onClick={onSaveAndExit}
              className="btn-3d-blue w-full py-3.5 rounded-2xl text-sm font-black flex items-center justify-center space-x-2 shadow-duo-blue cursor-pointer"
            >
              <Save className="w-5 h-5 stroke-[2.5]" />
              <span>Save & Exit to Learn</span>
            </button>

            {/* Toggle Sound */}
            <button
              onClick={onToggleMute}
              className="w-full py-3 rounded-2xl bg-white border-2 border-slate-200 hover:border-slate-300 text-xs font-black text-[#18294F] flex items-center justify-center space-x-2 cursor-pointer transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-emerald-500" />}
              <span>Audio: {isMuted ? 'Muted' : 'Sound Enabled'}</span>
            </button>

            {/* Restart Race */}
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to restart this race from Checkpoint 1?')) {
                  onRestart();
                }
              }}
              className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 flex items-center justify-center space-x-2 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart Race</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
