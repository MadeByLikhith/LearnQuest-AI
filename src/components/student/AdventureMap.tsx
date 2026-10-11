import React, { useState } from 'react';
import { 
  Compass, 
  Lock, 
  Play, 
  Crown, 
  Star, 
  RotateCcw, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight, 
  X,
  Zap,
  Calculator,
  Atom,
  Cpu,
  Trophy,
  Flame
} from 'lucide-react';
import { Mission, StudentProgress, LearnerProfile, Attempt, SubjectId } from '../../types';
import { MISSIONS } from '../../data/missions';
import { PenguinExplorer } from '../common/PenguinExplorer';
import { StudentAvatar } from '../common/StudentAvatar';
import { calculateRealLevel, calculateRealXP } from '../../services/dataService';

export interface WorldStage {
  id: string;
  missionId?: string;
  topicId?: string;
  world: SubjectId;
  stageNumber: number;
  title: string;
  zoneName: string;
  description: string;
  objective: string;
  type: 'diagnostic' | 'mission' | 'post_test';
  iconEmoji: string;
  prerequisiteText: string;
  badgeAwarded: string;
  accentColor: string;
  requiredXp: number;
}

export const WORLD_STAGES: WorldStage[] = [
  // ==========================================
  // MATHEMATICS WORLD
  // ==========================================
  {
    id: 'stage-math-camp',
    missionId: 'diagnostic',
    world: 'mathematics',
    stageNumber: 1,
    title: 'Explorer Base Camp',
    zoneName: 'Diagnostic Assessment',
    description: 'Diagnose your baseline: discover your mathematical strengths and fractional readiness.',
    objective: 'Complete 5 diagnostic questions to configure your adaptive journey.',
    type: 'diagnostic',
    iconEmoji: '🏕️',
    prerequisiteText: 'None — Start your adventure here!',
    badgeAwarded: 'Rookie Scout',
    accentColor: '#1CB0F6',
    requiredXp: 0,
  },
  {
    id: 'stage-math-fractions-1',
    missionId: 'm1',
    topicId: 'math-fractions',
    world: 'mathematics',
    stageNumber: 2,
    title: 'Fraction Forest',
    zoneName: 'Foundations & Shaded Models',
    description: 'Learn parts of a whole, numerators, denominators, and visual fraction bars.',
    objective: 'Reach 80%+ accuracy identifying shaded parts and denominators.',
    type: 'mission',
    iconEmoji: '🌲',
    prerequisiteText: 'Reach Level 2 (100 XP) & Base Camp',
    badgeAwarded: 'Fraction Explorer',
    accentColor: '#58CC02',
    requiredXp: 100,
  },
  {
    id: 'stage-math-fractions-2',
    missionId: 'm2',
    topicId: 'math-fractions',
    world: 'mathematics',
    stageNumber: 3,
    title: 'Equivalence Island',
    zoneName: 'Scaling & Proportions',
    description: 'Discover how fractions with different numbers can represent the exact same amount.',
    objective: 'Master equivalent fraction multipliers without whole-number fallacies.',
    type: 'mission',
    iconEmoji: '🏝️',
    prerequisiteText: 'Reach Level 3 (250 XP) & Fraction Forest',
    badgeAwarded: 'Balance Master',
    accentColor: '#FFC800',
    requiredXp: 250,
  },
  {
    id: 'stage-math-geometry',
    topicId: 'math-geometry',
    world: 'mathematics',
    stageNumber: 4,
    title: 'Geometry Galaxy',
    zoneName: 'Lines, Rays & Angles',
    description: 'Chart points, line segments, rays, acute angles, and polygon boundaries.',
    objective: 'Classify angles and geometric figures with visual accuracy.',
    type: 'mission',
    iconEmoji: '📐',
    prerequisiteText: 'Reach Level 4 (500 XP) & Equivalence Island',
    badgeAwarded: 'Spatial Pioneer',
    accentColor: '#8B5CF6',
    requiredXp: 500,
  },
  {
    id: 'stage-math-castle',
    missionId: 'm3',
    topicId: 'math-fractions',
    world: 'mathematics',
    stageNumber: 5,
    title: 'Mastery Citadel',
    zoneName: 'Problem-Solving Capstone',
    description: 'Solve real-world comparison word problems and unlock the grand champion crest.',
    objective: 'Demonstrate deep application mastery across all Class 6 fraction concepts.',
    type: 'mission',
    iconEmoji: '🏰',
    prerequisiteText: 'Reach Level 5 (1000 XP) & Geometry Galaxy',
    badgeAwarded: 'Concept Champion',
    accentColor: '#EF4444',
    requiredXp: 1000,
  },

  // ==========================================
  // SCIENCE WORLD
  // ==========================================
  {
    id: 'stage-sci-plants',
    topicId: 'sci-plants',
    world: 'science',
    stageNumber: 1,
    title: 'Botanical Grove',
    zoneName: 'Getting to Know Plants',
    description: 'Explore herbs, shrubs, trees, taproots vs fibrous roots, and flower anatomy.',
    objective: 'Classify leaf venation patterns and plant structures.',
    type: 'mission',
    iconEmoji: '🌿',
    prerequisiteText: 'Available for all explorers',
    badgeAwarded: 'Green Botanist',
    accentColor: '#059669',
    requiredXp: 0,
  },
  {
    id: 'stage-sci-circuits',
    topicId: 'sci-electricity',
    world: 'science',
    stageNumber: 2,
    title: 'Circuit City',
    zoneName: 'Electricity & Circuits',
    description: 'Construct complete closed circuits with cells, switches, and glowing light bulbs.',
    objective: 'Differentiate electrical conductors and insulators in closed loops.',
    type: 'mission',
    iconEmoji: '⚡',
    prerequisiteText: 'Reach Level 2 (100 XP) & Botanical Grove',
    badgeAwarded: 'Circuit Builder',
    accentColor: '#EAB308',
    requiredXp: 100,
  },
  {
    id: 'stage-sci-magnets',
    topicId: 'sci-magnets',
    world: 'science',
    stageNumber: 3,
    title: 'Magnet Caverns',
    zoneName: 'Magnetic Forces & Poles',
    description: 'Test attraction and repulsion between North and South poles and chart compass directions.',
    objective: 'Master laws of magnetic attraction and repulsion.',
    type: 'mission',
    iconEmoji: '🧲',
    prerequisiteText: 'Reach Level 3 (250 XP) & Circuit City',
    badgeAwarded: 'Magnetic Force',
    accentColor: '#DC2626',
    requiredXp: 250,
  },
  {
    id: 'stage-sci-water',
    topicId: 'sci-water-cycle',
    world: 'science',
    stageNumber: 4,
    title: 'Atmospheric Summit',
    zoneName: 'The Water Cycle in Nature',
    description: 'Follow solar evaporation, condensation forming clouds, and precipitation as rain.',
    objective: 'Trace the continuous cycle of water through the atmosphere.',
    type: 'mission',
    iconEmoji: '💧',
    prerequisiteText: 'Reach Level 4 (500 XP) & Magnet Caverns',
    badgeAwarded: 'Eco Guardian',
    accentColor: '#0284C7',
    requiredXp: 500,
  },

  // ==========================================
  // COMPUTER WORLD
  // ==========================================
  {
    id: 'stage-comp-io',
    topicId: 'comp-hardware-io',
    world: 'computers',
    stageNumber: 1,
    title: 'Hardware Harbor',
    zoneName: 'IPO Architecture',
    description: 'Sort input devices, CPU computation, and output screens and printers.',
    objective: 'Understand how information moves through a computer system.',
    type: 'mission',
    iconEmoji: '🖥️',
    prerequisiteText: 'Available for all explorers',
    badgeAwarded: 'Hardware Scout',
    accentColor: '#7C3AED',
    requiredXp: 0,
  },
  {
    id: 'stage-comp-algo',
    topicId: 'comp-algorithms',
    world: 'computers',
    stageNumber: 2,
    title: 'Algorithm Alps',
    zoneName: 'Flowchart Logic & Decisions',
    description: 'Connect start ovals, action rectangles, and decision diamonds with logical sequences.',
    objective: 'Trace step-by-step algorithms and conditional branching.',
    type: 'mission',
    iconEmoji: '🔀',
    prerequisiteText: 'Reach Level 2 (100 XP) & Hardware Harbor',
    badgeAwarded: 'Logic Architect',
    accentColor: '#4F46E5',
    requiredXp: 100,
  },
  {
    id: 'stage-comp-safety',
    topicId: 'comp-safety',
    world: 'computers',
    stageNumber: 3,
    title: 'Cyber Fortress',
    zoneName: 'Internet Safety & Etiquette',
    description: 'Build unbreakable passwords and learn responsible digital citizenship.',
    objective: 'Protect personal privacy and recognize online security rules.',
    type: 'mission',
    iconEmoji: '🛡️',
    prerequisiteText: 'Reach Level 3 (250 XP) & Algorithm Alps',
    badgeAwarded: 'Cyber Shield',
    accentColor: '#DB2777',
    requiredXp: 250,
  },
];

interface AdventureMapProps {
  progressMap: Record<string, StudentProgress>;
  attempts: Attempt[];
  activeProfile: LearnerProfile;
  language: 'en' | 'te';
  onStartMission: (mission: Mission) => void;
  onStartDiagnostic: () => void;
  onStartPostTest?: () => void;
  onOpenAvatarCustomizer?: () => void;
}

export const AdventureMap: React.FC<AdventureMapProps> = ({
  progressMap,
  attempts,
  activeProfile,
  language,
  onStartMission,
  onStartDiagnostic,
  onStartPostTest,
  onOpenAvatarCustomizer,
}) => {
  const [activeWorld, setActiveWorld] = useState<SubjectId>('mathematics');
  const [selectedStage, setSelectedStage] = useState<WorldStage | null>(null);

  // Authoritative XP & Level Calculation
  const currentXp = Math.max(activeProfile.xp || 0, calculateRealXP(attempts, progressMap));
  const levelInfo = calculateRealLevel(currentXp);

  const levelTitles: Record<number, string> = {
    1: 'Rookie Explorer',
    2: 'Curious Learner',
    3: 'Skill Seeker',
    4: 'Knowledge Adventurer',
    5: 'Concept Champion',
    6: 'Mastery Hero',
  };

  const worldStages = WORLD_STAGES.filter(s => s.world === activeWorld);

  // Determine stage status: XP eligibility separate from educational mastery (>= 80% accuracy)
  const getStageStatus = (stage: WorldStage): 'locked' | 'available' | 'in_progress' | 'mastered' => {
    // 1. XP / Level eligibility
    if (currentXp < stage.requiredXp) {
      return 'locked';
    }

    // 2. Educational mastery checks
    if (stage.type === 'diagnostic') {
      const diagAttempts = attempts.filter(a => a.assessment_type === 'diagnostic');
      if (diagAttempts.length >= 5) {
        const diagCorrect = diagAttempts.filter(a => a.isCorrect || a.is_correct).length;
        return (diagCorrect / diagAttempts.length >= 0.8) ? 'mastered' : 'in_progress';
      }
      return diagAttempts.length > 0 ? 'in_progress' : 'available';
    }

    // Check progress map
    const prog = stage.missionId ? progressMap[stage.missionId] : (stage.topicId ? progressMap[stage.topicId] : undefined);
    if (prog && prog.mastery_status === 'mastered') {
      return 'mastered';
    }

    // Check verified attempts
    const stageAttempts = attempts.filter(a => 
      (stage.missionId && a.mission_id === stage.missionId) ||
      (stage.topicId && a.topic_id === stage.topicId)
    );

    if (stageAttempts.length >= 5) {
      const correct = stageAttempts.filter(a => a.isCorrect || a.is_correct).length;
      if (correct / stageAttempts.length >= 0.8) {
        return 'mastered';
      }
      return 'in_progress';
    }

    if (stageAttempts.length > 0 || (prog && prog.questions_attempted > 0)) {
      return 'in_progress';
    }

    return 'available';
  };

  // Determine current active stage to position the student's avatar marker
  const activeStageId = (() => {
    const inProg = [...worldStages].reverse().find(s => getStageStatus(s) === 'in_progress');
    if (inProg) return inProg.id;
    const avail = worldStages.find(s => getStageStatus(s) === 'available');
    if (avail) return avail.id;
    const lastMastered = [...worldStages].reverse().find(s => getStageStatus(s) === 'mastered');
    if (lastMastered) return lastMastered.id;
    return worldStages[0]?.id;
  })();

  // Connector between alternating stages
  const renderConnector = (fromStage: WorldStage, toStage: WorldStage, isLeftToRight: boolean) => {
    const fromStatus = getStageStatus(fromStage);
    const toStatus = getStageStatus(toStage);

    let connectorStatus: 'mastered' | 'active' | 'locked' = 'locked';
    if (toStatus === 'mastered') {
      connectorStatus = 'mastered';
    } else if (toStatus === 'available' || toStatus === 'in_progress' || fromStatus === 'mastered') {
      connectorStatus = 'active';
    }

    const pathD = isLeftToRight
      ? 'M 40 0 C 40 45, 360 35, 360 80'
      : 'M 360 0 C 360 45, 40 35, 40 80';

    return (
      <div className="relative h-20 w-full pointer-events-none z-0 my-[-6px]">
        <svg
          viewBox="0 0 400 80"
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          {connectorStatus === 'mastered' && (
            <>
              {/* Soft emerald glow background */}
              <path
                d={pathD}
                fill="none"
                stroke="#A7F3D0"
                strokeWidth="12"
                strokeLinecap="round"
                strokeOpacity="0.6"
              />
              {/* Main solid green trail */}
              <path
                d={pathD}
                fill="none"
                stroke="#10B981"
                strokeWidth="6"
                strokeLinecap="round"
              />
              {/* Stepping dots */}
              <path
                d={pathD}
                fill="none"
                stroke="#047857"
                strokeWidth="10"
                strokeDasharray="2 24"
                strokeLinecap="round"
              />
            </>
          )}

          {connectorStatus === 'active' && (
            <>
              {/* Glowing sky blue background */}
              <path
                d={pathD}
                fill="none"
                stroke="#BAE6FD"
                strokeWidth="12"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />
              {/* Core active blue path */}
              <path
                d={pathD}
                fill="none"
                stroke="#0284C7"
                strokeWidth="6"
                strokeLinecap="round"
              />
              {/* Pulsing/marching overlay */}
              <path
                d={pathD}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="6"
                strokeDasharray="10 10"
                strokeLinecap="round"
                className="animate-pulse"
              />
            </>
          )}

          {connectorStatus === 'locked' && (
            <path
              d={pathD}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="4"
              strokeDasharray="8 8"
              strokeLinecap="round"
            />
          )}
        </svg>
      </div>
    );
  };

  const handleLaunchStage = (stage: WorldStage) => {
    setSelectedStage(null);
    if (stage.type === 'diagnostic') {
      onStartDiagnostic();
      return;
    }

    // Find corresponding mission or create one
    if (stage.missionId) {
      const foundMission = MISSIONS.find(m => m.id === stage.missionId);
      if (foundMission) {
        onStartMission(foundMission);
        return;
      }
    }

    // Fallback mission
    onStartMission({
      id: stage.id,
      sequence_number: stage.stageNumber,
      title: stage.title,
      short_title: stage.zoneName,
      description: stage.description,
      learning_objective: stage.objective,
      mastery_threshold: 0.80,
      min_questions: 5,
      icon: stage.iconEmoji,
      color: stage.accentColor,
      badge_name: stage.badgeAwarded,
      subject_id: stage.world,
      topic_id: stage.topicId,
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      
      {/* 1. LEVEL PROGRESSION & AVATAR BANNER */}
      <div className="bg-gradient-to-r from-[#17345C] via-[#1E3A8A] to-[#0284C7] rounded-3xl p-6 text-white shadow-duo-navy relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-5 relative z-10">
          
          {/* Avatar & Title */}
          <div className="flex items-center space-x-4">
            <StudentAvatar avatar={activeProfile.avatar} size={76} pose="celebrate" />
            <div className="space-y-1 text-center sm:text-left">
              <div className="inline-flex items-center space-x-1.5 px-3 py-0.5 rounded-full bg-white/10 backdrop-blur-md text-[10px] font-black uppercase text-yellow-300">
                <Trophy className="w-3.5 h-3.5" />
                <span>Level {levelInfo.level} • {levelTitles[levelInfo.level] || 'Hero'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {activeProfile.display_name}’s Roadmap
              </h2>
              <p className="text-xs text-slate-200 font-semibold">
                Explore stages, unlock checkpoints, and turn every mistake into mastery!
              </p>
            </div>
          </div>

          {/* XP Level Bar */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 w-full sm:w-64 space-y-1.5 text-xs font-black">
            <div className="flex justify-between text-yellow-300 text-[11px]">
              <span>{currentXp} XP Total</span>
              <span>Next: Level {levelInfo.level + 1}</span>
            </div>
            <div className="w-full h-3 bg-black/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full transition-all duration-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-300 block text-right">
              {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP ({levelInfo.progressPercent}%)
            </span>
          </div>

        </div>
      </div>

      {/* 2. SUBJECT WORLD SELECTOR TABS */}
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={() => setActiveWorld('mathematics')}
          className={`px-5 py-3 rounded-2xl text-xs font-black flex items-center space-x-2 transition-all cursor-pointer ${
            activeWorld === 'mathematics'
              ? 'bg-[#1CB0F6] text-white shadow-duo-blue scale-105'
              : 'bg-white text-[#18294F] border-2 border-[#E5E7EB] hover:bg-slate-50'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>📐 Mathematics World</span>
        </button>

        <button
          onClick={() => setActiveWorld('science')}
          className={`px-5 py-3 rounded-2xl text-xs font-black flex items-center space-x-2 transition-all cursor-pointer ${
            activeWorld === 'science'
              ? 'bg-[#059669] text-white shadow-duo-green scale-105'
              : 'bg-white text-[#18294F] border-2 border-[#E5E7EB] hover:bg-slate-50'
          }`}
        >
          <Atom className="w-4 h-4" />
          <span>🔬 Science World</span>
        </button>

        <button
          onClick={() => setActiveWorld('computers')}
          className={`px-5 py-3 rounded-2xl text-xs font-black flex items-center space-x-2 transition-all cursor-pointer ${
            activeWorld === 'computers'
              ? 'bg-[#7C3AED] text-white shadow-lg shadow-purple-500/20 scale-105'
              : 'bg-white text-[#18294F] border-2 border-[#E5E7EB] hover:bg-slate-50'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>💻 Computer Citadel</span>
        </button>
      </div>

      {/* 3. INTERACTIVE ADVENTURE ROADMAP PATH */}
      <div className="bg-white rounded-3xl border-3 border-[#E5E7EB] p-6 sm:p-10 relative overflow-hidden shadow-xs">
        
        {/* Background decorative path line */}
        <div className="max-w-lg mx-auto relative">
          
          {worldStages.map((stage, idx) => {
            const status = getStageStatus(stage);
            const isLeft = idx % 2 === 0;
            const isCurrentActive = stage.id === activeStageId;
            const nextStage = worldStages[idx + 1];

            return (
              <React.Fragment key={stage.id}>
                <div 
                  className={`flex items-center ${isLeft ? 'flex-row' : 'flex-row-reverse'} justify-between relative z-10`}
                >
                  {/* Node Button */}
                  <div className="relative group">
                    <button
                      onClick={() => setSelectedStage(stage)}
                      className={`w-20 h-20 rounded-3xl border-4 flex flex-col items-center justify-center transition-all cursor-pointer shadow-md transform hover:scale-110 active:scale-95 ${
                        status === 'mastered'
                          ? 'bg-[#DDF8E8] border-[#58CC02] text-[#15803D]'
                          : status === 'available' || status === 'in_progress'
                          ? 'bg-[#DFF5FF] border-[#1CB0F6] text-[#0284C7]'
                          : 'bg-slate-100 border-slate-300 text-slate-400 opacity-60'
                      }`}
                    >
                      <span className="text-2xl">{stage.iconEmoji}</span>
                      <span className="text-[10px] font-black uppercase mt-0.5">
                        Stage {stage.stageNumber}
                      </span>
                    </button>

                    {/* Mastered Crown / Check Badge */}
                    {status === 'mastered' && (
                      <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#10B981] text-white flex items-center justify-center text-xs font-black shadow-md border-2 border-white">
                        ✓
                      </div>
                    )}
                    {/* Locked Badge */}
                    {status === 'locked' && (
                      <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-slate-400 text-white flex items-center justify-center text-xs shadow-md border-2 border-white">
                        <Lock className="w-3.5 h-3.5" />
                      </div>
                    )}
                    {/* In Progress Badge */}
                    {status === 'in_progress' && (
                      <div className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] font-black shadow-md border-2 border-white">
                        ⚡
                      </div>
                    )}

                    {/* Current Active Stage Avatar Marker */}
                    {isCurrentActive && (
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center animate-bounce pointer-events-none">
                        <div className="bg-[#1CB0F6] text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-md whitespace-nowrap mb-0.5 border border-white tracking-wider">
                          YOU ARE HERE
                        </div>
                        <StudentAvatar avatar={activeProfile.avatar} size={36} />
                      </div>
                    )}
                  </div>

                  {/* Stage Info Card Beside Node */}
                  <div 
                    onClick={() => setSelectedStage(stage)}
                    className={`w-64 p-4 rounded-2xl border-2 transition-all cursor-pointer text-left ${
                      status === 'mastered' 
                        ? 'bg-[#F0FDF4] border-[#58CC02] hover:border-[#15803D]' 
                        : status === 'available' || status === 'in_progress'
                        ? 'bg-white border-[#1CB0F6] shadow-duo-blue hover:shadow-lg'
                        : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#777777] block">
                      {stage.zoneName}
                    </span>
                    <h4 className="text-sm font-black text-[#18294F]">
                      {stage.title}
                    </h4>
                    <p className="text-[11px] font-semibold text-[#777777] line-clamp-1 mt-0.5">
                      {stage.description}
                    </p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[10px] font-black">
                      <span className={status === 'mastered' ? 'text-[#15803D]' : status === 'locked' ? 'text-slate-400' : 'text-[#0284C7]'}>
                        {status === 'mastered' 
                          ? 'Mastered (80%+)' 
                          : status === 'locked' 
                          ? `Unlocks at ${stage.requiredXp} XP` 
                          : status === 'in_progress' 
                          ? 'In Progress ⚡' 
                          : 'Ready to Start →'}
                      </span>
                      <span className="text-yellow-600">🏆 {stage.badgeAwarded}</span>
                    </div>
                  </div>

                </div>

                {/* Connecting SVG Path to next stage */}
                {nextStage && renderConnector(stage, nextStage, isLeft)}
              </React.Fragment>
            );
          })}

        </div>

      </div>

      {/* 4. STAGE DETAIL MODAL */}
      {selectedStage && (
        <div className="fixed inset-0 z-50 bg-[#17345C]/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#FFF9EF] max-w-md w-full rounded-3xl border-4 border-[#18294F] shadow-duo-navy overflow-hidden">
            
            {/* Modal Header */}
            <div className="bg-white px-6 py-4 border-b-2 border-[#E5E7EB] flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-3xl">{selectedStage.iconEmoji}</span>
                <div>
                  <h3 className="text-lg font-black text-[#18294F]">
                    {selectedStage.title}
                  </h3>
                  <span className="text-xs font-bold text-[#777777]">
                    Stage {selectedStage.stageNumber} • {selectedStage.zoneName}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedStage(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4 text-xs font-semibold text-[#18294F]">
              <p className="text-sm font-bold text-[#777777] leading-relaxed">
                {selectedStage.description}
              </p>

              <div className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-[10px] font-black uppercase text-[#B45309] block">
                  Learning Objective:
                </span>
                <p className="font-bold text-[#18294F]">
                  {selectedStage.objective}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
                <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block uppercase">Prerequisites</span>
                  <span>{selectedStage.prerequisiteText}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block uppercase">Crest Reward</span>
                  <span className="text-amber-600 font-black">🏆 {selectedStage.badgeAwarded}</span>
                </div>
              </div>

              {/* Status Notice */}
              {getStageStatus(selectedStage) === 'locked' && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-800 text-xs font-bold flex items-center space-x-2">
                  <Lock className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>This stage unlocks at {selectedStage.requiredXp} XP. You currently have {currentXp} XP (Level {levelInfo.level} • {levelTitles[levelInfo.level] || 'Explorer'}). Complete races and practice to level up!</span>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="bg-white px-6 py-4 border-t-2 border-[#E5E7EB] flex items-center justify-between">
              <button
                onClick={() => setSelectedStage(null)}
                className="text-xs font-bold text-[#777777] hover:text-[#18294F] cursor-pointer"
              >
                Close
              </button>

              <button
                onClick={() => handleLaunchStage(selectedStage)}
                disabled={getStageStatus(selectedStage) === 'locked'}
                className="btn-3d-green px-6 py-3 text-xs font-black shadow-duo-green disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>
                  {getStageStatus(selectedStage) === 'locked' 
                    ? `Locked (Requires ${selectedStage.requiredXp} XP) 🔒` 
                    : getStageStatus(selectedStage) === 'mastered'
                    ? 'Replay Stage Quest 🔄'
                    : 'Start Stage Quest →'}
                </span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
