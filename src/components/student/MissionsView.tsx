import React, { useState } from 'react';
import { 
  BookOpen, 
  Map, 
  ListOrdered, 
  Crown, 
  Star, 
  RotateCcw, 
  Compass, 
  Lock 
} from 'lucide-react';
import { Mission, StudentProgress, LearnerProfile, Attempt } from '../../types';
import { MISSIONS } from '../../data/missions';
import { AdventureMap } from './AdventureMap';
import { PenguinExplorer } from '../common/PenguinExplorer';

interface MissionsViewProps {
  progressMap: Record<string, StudentProgress>;
  attempts?: Attempt[];
  activeProfile?: LearnerProfile;
  language: 'en' | 'te';
  onStartMission: (mission: Mission) => void;
  onStartDiagnostic: () => void;
  onStartPostTest?: () => void;
  onOpenAvatarCustomizer?: () => void;
}

export const MissionsView: React.FC<MissionsViewProps> = ({
  progressMap,
  attempts = [],
  activeProfile = { id: 'guest', display_name: 'Guest Explorer', role: 'student', preferred_language: 'en', created_at: '' },
  language,
  onStartMission,
  onStartDiagnostic,
  onStartPostTest = () => {},
  onOpenAvatarCustomizer,
}) => {
  const [viewMode, setViewMode] = useState<'adventure_map' | 'list'>('adventure_map');

  return (
    <div className="space-y-6 animate-fadeIn pb-16 max-w-4xl mx-auto">
      
      {/* View Switcher Pill */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('adventure_map')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              viewMode === 'adventure_map'
                ? 'bg-[#18294F] text-white shadow-duo-navy'
                : 'bg-white text-[#18294F] border-2 border-[#E5E7EB] hover:bg-slate-50'
            }`}
          >
            <Map className="w-4 h-4 text-[#FFD45A]" />
            <span>Adventure Map (6 Checkpoints)</span>
          </button>

          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[#18294F] text-white shadow-duo-navy'
                : 'bg-white text-[#18294F] border-2 border-[#E5E7EB] hover:bg-slate-50'
            }`}
          >
            <ListOrdered className="w-4 h-4 text-[#43B7F5]" />
            <span>Mission Stepping Stones</span>
          </button>
        </div>
      </div>

      {/* Main View Display */}
      {viewMode === 'adventure_map' ? (
        <AdventureMap
          progressMap={progressMap}
          attempts={attempts}
          activeProfile={activeProfile}
          language={language}
          onStartMission={onStartMission}
          onStartDiagnostic={onStartDiagnostic}
          onStartPostTest={onStartPostTest}
          onOpenAvatarCustomizer={onOpenAvatarCustomizer}
        />
      ) : (
        <div className="space-y-12 animate-fadeIn pb-16 max-w-4xl mx-auto">
          {/* Header */}
          <div className="card-tactile p-6 sm:p-8 bg-white flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#DDF8E8] text-[#46A302] text-xs font-black">
                <Compass className="w-3.5 h-3.5 text-[#58CC02]" />
                <span>Class 6 Learning Path</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-[#18294F] tracking-tight">
                Missions Roadmap
              </h1>
              <p className="text-xs sm:text-sm text-[#777777] font-semibold max-w-lg leading-relaxed">
                Step by step progression from fraction foundations to real-world applications. Earn crowns and unlock milestones by achieving 80% mastery!
              </p>
            </div>

            <PenguinExplorer mood="book" size={120} className="shrink-0" />
          </div>

          {/* Stepping Stones Path */}
          <div className="space-y-14 w-full relative z-10">
            {MISSIONS.map((mission, index) => {
              const p = progressMap[mission.id];
              const isMastered = p?.mastery_status === 'mastered';
              const isLocked = p?.mastery_status === 'locked';
              const isAvailable = p?.mastery_status === 'available' || p?.mastery_status === 'in_progress';
              const isNeedsPractice = p?.mastery_status === 'needs_practice';

              const alignment = index % 2 === 0 ? 'sm:flex-row' : 'sm:flex-row-reverse';

              return (
                <div 
                  key={mission.id}
                  className={`flex flex-col ${alignment} items-center justify-center gap-6 sm:gap-10`}
                >
                  <button
                    onClick={() => !isLocked && onStartMission(mission)}
                    disabled={isLocked}
                    className={`relative w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
                      isMastered
                        ? 'bg-[#58CC02] text-white shadow-duo-green border-4 border-[#46A302] hover:scale-110'
                        : isAvailable
                        ? 'bg-[#43B7F5] text-white shadow-duo-ocean border-4 border-[#2AA2E3] hover:scale-110 animate-gentle-bounce'
                        : isNeedsPractice
                        ? 'bg-[#FFD45A] text-[#18294F] shadow-duo-sunny border-4 border-[#E5B833] hover:scale-110'
                        : 'bg-[#E2E8F0] text-[#94A3B8] border-4 border-[#CBD5E1] cursor-not-allowed opacity-80'
                    }`}
                    title={mission.title}
                  >
                    {isMastered ? (
                      <Crown className="w-10 h-10 fill-white" />
                    ) : isAvailable ? (
                      <Star className="w-10 h-10 fill-white" />
                    ) : isNeedsPractice ? (
                      <RotateCcw className="w-9 h-9" />
                    ) : (
                      <Lock className="w-8 h-8" />
                    )}

                    <span className="absolute -bottom-2 bg-white text-[#18294F] border-2 border-[#E5E7EB] text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs">
                      0{mission.sequence_number}
                    </span>
                  </button>

                  <div className={`card-tactile p-5 max-w-md w-full text-left space-y-2.5 ${
                    isAvailable ? 'border-[#43B7F5] ring-2 ring-[#E5F6FD]' : ''
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase text-[#43B7F5]">
                        Mission 0{mission.sequence_number}
                      </span>

                      {isMastered && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#DDF8E8] text-[#46A302]">
                          ✓ Mastered
                        </span>
                      )}
                      {isAvailable && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#E5F6FD] text-[#2AA2E3]">
                          ★ Active Challenge
                        </span>
                      )}
                      {isLocked && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-slate-100 text-[#777777]">
                          Locked
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-black text-[#18294F]">
                      {mission.title}
                    </h3>
                    <p className="text-xs text-[#777777] font-semibold leading-relaxed">
                      {mission.description}
                    </p>

                    <div className="pt-2 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#A0AEC0]">
                        Min. 5 Questions • 80% to Pass
                      </span>

                      {!isLocked && (
                        <button
                          onClick={() => onStartMission(mission)}
                          className={`px-4 py-2 text-xs font-black ${
                            isMastered ? 'btn-3d-white' : 'btn-3d-green'
                          } cursor-pointer`}
                        >
                          {isMastered ? 'Practice' : 'Start'}
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
