import React from 'react';
import { LogOut, Save, Play, AlertCircle, CheckCircle2, Clock, Zap, Loader2 } from 'lucide-react';
import { RaceSessionState } from '../../types/racing';

export interface QuitConfirmModalProps {
  isOpen: boolean;
  session: RaceSessionState;
  isSaving?: boolean;
  saveError?: string | null;
  onResumeRace: () => void;
  onSaveAndQuit: () => void;
  onQuitWithoutSaving?: () => void;
}

export const QuitConfirmModal: React.FC<QuitConfirmModalProps> = ({
  isOpen,
  session,
  isSaving = false,
  saveError = null,
  onResumeRace,
  onSaveAndQuit,
  onQuitWithoutSaving,
}) => {
  if (!isOpen) return null;

  const mins = Math.floor(session.elapsedTime / 60);
  const secs = Math.floor(session.elapsedTime % 60);
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const completedCount = session.completedCheckpointIds?.length ?? session.currentCheckpointIndex;

  return (
    <div className="fixed inset-0 z-70 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-[#FFF9EF] max-w-md w-full rounded-3xl border-4 border-[#18294F] shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#17345C] via-[#0284C7] to-[#0369A1] p-5 text-white text-center border-b-4 border-[#18294F]">
          <div className="w-14 h-14 mx-auto mb-2 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg border-2 border-white">
            <AlertCircle className="w-8 h-8 stroke-[2.5]" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">Leave this race?</h2>
          <p className="text-xs font-semibold text-slate-200 mt-1 max-w-xs mx-auto">
            Your answers and completed checkpoints will be saved. You can continue learning from your current progress later.
          </p>
        </div>

        {/* Save Error Notice if encountered */}
        {saveError && (
          <div className="m-4 mb-0 p-3 bg-red-100 border-2 border-red-400 rounded-2xl text-xs font-bold text-red-800 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{saveError} Please try again.</span>
          </div>
        )}

        {/* Race Progress Summary */}
        <div className="p-5 space-y-4">
          <div className="bg-white p-4 rounded-2xl border-2 border-slate-200 grid grid-cols-3 gap-2 text-center shadow-xs">
            <div>
              <span className="text-[10px] font-black uppercase text-slate-400 block">Checkpoints</span>
              <div className="flex items-center justify-center space-x-1 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-sm font-black text-[#18294F]">
                  {completedCount}/15
                </span>
              </div>
            </div>
            <div>
              <span className="text-[10px] font-black uppercase text-slate-400 block">Time</span>
              <div className="flex items-center justify-center space-x-1 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-sky-500" />
                <span className="text-sm font-black font-mono text-[#0284C7]">
                  {timeFormatted}
                </span>
              </div>
            </div>
            <div>
              <span className="text-[10px] font-black uppercase text-slate-400 block">XP Earned</span>
              <div className="flex items-center justify-center space-x-1 mt-0.5">
                <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                <span className="text-sm font-black text-emerald-600">
                  +{session.xpEarned}
                </span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-center font-bold text-slate-500">
            {session.topicName} • {session.classGrade}
          </p>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-1">
            {/* 1. Resume Race */}
            <button
              onClick={onResumeRace}
              disabled={isSaving}
              className="btn-3d-green w-full py-3.5 rounded-2xl text-sm font-black flex items-center justify-center space-x-2 shadow-duo-green cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-white stroke-[2]" />
              <span>Resume Race</span>
            </button>

            {/* 2. Save & Exit */}
            <button
              onClick={onSaveAndQuit}
              disabled={isSaving}
              className="btn-3d-blue w-full py-3.5 rounded-2xl text-sm font-black flex items-center justify-center space-x-2 shadow-duo-blue cursor-pointer disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Progress...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 stroke-[2.5]" />
                  <span>Save & Exit</span>
                </>
              )}
            </button>

            {/* 3. Quit Without Saving (Secondary option) */}
            {onQuitWithoutSaving && (
              <button
                onClick={onQuitWithoutSaving}
                disabled={isSaving}
                className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-xs font-bold text-slate-500 flex items-center justify-center space-x-2 cursor-pointer transition-colors disabled:opacity-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Quit Without Saving</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
