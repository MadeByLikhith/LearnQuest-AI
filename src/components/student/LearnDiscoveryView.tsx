import React, { useState } from 'react';
import { 
  Calculator, 
  Atom, 
  Cpu, 
  Search, 
  Sparkles, 
  BookOpen, 
  ArrowRight, 
  Clock, 
  Zap, 
  CheckCircle2, 
  Lock, 
  Layers,
  PieChart,
  Hash,
  Shapes,
  BarChart2,
  Sprout,
  Magnet,
  Sun,
  Droplets,
  Monitor,
  GitFork,
  Shield,
  Filter,
  X,
  Play,
  RotateCcw,
  Gauge
} from 'lucide-react';
import { 
  SubjectId, 
  CurriculumTopic, 
  QuestionSet, 
  Difficulty, 
  LearnerProfile, 
  Attempt, 
  StudentProgress 
} from '../../types';
import { SUBJECTS, CURRICULUM_TOPICS } from '../../data/curriculumData';
import { PenguinExplorer } from '../common/PenguinExplorer';
import { getSavedRaceSession } from '../../services/raceStorageService';
import { BikeSelectionModal } from '../racing/BikeSelectionModal';
import { TopicLearningAcademy } from './TopicLearningAcademy';
import { AVAILABLE_BIKES, AVAILABLE_RIDERS } from '../../types/racing';

interface LearnDiscoveryViewProps {
  activeProfile: LearnerProfile;
  attempts: Attempt[];
  progressMap: Record<string, StudentProgress>;
  language: 'en' | 'te';
  onStartQuestionSet?: (set: QuestionSet, topic: CurriculumTopic) => void;
  onStartRacingGame: (topic: CurriculumTopic, difficulty: Difficulty) => void;
  onOpenAdventureMap: () => void;
}

export const LearnDiscoveryView: React.FC<LearnDiscoveryViewProps> = ({
  activeProfile,
  attempts,
  progressMap,
  language,
  onStartRacingGame,
  onOpenAdventureMap,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('mathematics');
  const [selectedClass, setSelectedClass] = useState<string>(activeProfile.grade || 'Class 6');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<CurriculumTopic | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('easy');
  const [isGarageOpen, setIsGarageOpen] = useState<boolean>(false);

  // Filter topics by selected class, subject, and search query
  const filteredTopics = CURRICULUM_TOPICS.filter(t => {
    const matchClass = t.class_grade === selectedClass;
    const matchSubject = t.subject_id === selectedSubject;
    const matchSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchClass && matchSubject && matchSearch;
  });

  // Calculate subject-wise completion for selected class
  const getSubjectStats = (subjectId: SubjectId) => {
    const subjectTopics = CURRICULUM_TOPICS.filter(t => t.subject_id === subjectId && t.class_grade === selectedClass);
    const subjectAttempts = attempts.filter(a => a.subject_id === subjectId);
    const totalCorrect = subjectAttempts.filter(a => a.isCorrect || a.is_correct).length;
    const accuracy = subjectAttempts.length > 0 ? Math.round((totalCorrect / subjectAttempts.length) * 100) : 0;
    return {
      topicCount: subjectTopics.length,
      attemptsCount: subjectAttempts.length,
      accuracy,
    };
  };

  const getTopicIcon = (iconName: string) => {
    switch (iconName) {
      case 'PieChart': return <PieChart className="w-5 h-5" />;
      case 'Hash': return <Hash className="w-5 h-5" />;
      case 'Shapes': return <Shapes className="w-5 h-5" />;
      case 'BarChart2': return <BarChart2 className="w-5 h-5" />;
      case 'Sprout': return <Sprout className="w-5 h-5" />;
      case 'Zap': return <Zap className="w-5 h-5" />;
      case 'Magnet': return <Magnet className="w-5 h-5" />;
      case 'Sun': return <Sun className="w-5 h-5" />;
      case 'Droplets': return <Droplets className="w-5 h-5" />;
      case 'Monitor': return <Monitor className="w-5 h-5" />;
      case 'GitFork': return <GitFork className="w-5 h-5" />;
      case 'Shield': return <Shield className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  // Check if selected topic has an active saved race session
  const savedRaceSession = selectedTopic 
    ? getSavedRaceSession(activeProfile.id, selectedTopic.id)
    : null;

  // Dedicated Interactive Topic Learning Academy (Requirement 1)
  if (selectedTopic) {
    return (
      <TopicLearningAcademy
        topic={selectedTopic}
        activeProfile={activeProfile}
        initialDifficulty={selectedDifficulty}
        onBackToTopics={() => setSelectedTopic(null)}
        onStartRace={(topic, difficulty) => {
          onStartRacingGame(topic, difficulty);
          setSelectedTopic(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      
      {/* 1. TOP DISCOVERY HERO BANNER */}
      <div className="bg-gradient-to-r from-[#17345C] via-[#1E3A8A] to-[#0284C7] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-duo-navy">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-yellow-300 text-xs font-black">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span>{selectedClass} Racing Circuit & Academic Hub</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Learn by Racing: Conquer 15 Track Barriers!
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 font-semibold leading-relaxed">
              Step onto the asphalt in an interactive 3D motorcycle racing simulator. Speed through curves, tackle academic checkpoints along the track, and turn every mistake into mastery!
            </p>

            {/* Topic Search Input */}
            <div className="pt-2 flex items-center max-w-md">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search fractions, circuits, algorithms, magnets..."
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white text-xs font-bold text-[#18294F] shadow-inner focus:outline-hidden"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="shrink-0 flex flex-col items-center">
            <PenguinExplorer mood="celebrate" size={135} speechBubble="Choose a topic & start racing!" />
          </div>
        </div>
      </div>

      {/* 2. CLASS TABS & SUBJECT SELECTOR */}
      <div className="space-y-4">
        {/* Class Selection Tabs (Class 6 - 10) */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'].map((grade) => {
            const isSelected = selectedClass === grade;
            return (
              <button
                key={grade}
                onClick={() => setSelectedClass(grade)}
                className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-black whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'btn-3d-blue shadow-duo-blue'
                    : 'bg-white text-[#18294F] border-2 border-[#E5E7EB] hover:border-slate-300'
                }`}
              >
                {grade}
              </button>
            );
          })}
        </div>

        {/* Subject Cards (Math, Science, Computer Fundamentals) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {SUBJECTS.map((sub) => {
            const isSelected = selectedSubject === sub.id;
            const stats = getSubjectStats(sub.id);
            return (
              <div
                key={sub.id}
                onClick={() => setSelectedSubject(sub.id)}
                className={`p-5 rounded-3xl border-3 transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#0284C7] bg-[#DFF5FF] shadow-duo-blue'
                    : 'border-[#E5E7EB] bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center space-x-3 mb-2">
                  <div 
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-xs"
                    style={{ backgroundColor: sub.primaryColor }}
                  >
                    {sub.id === 'mathematics' ? <Calculator className="w-6 h-6" /> : sub.id === 'science' ? <Atom className="w-6 h-6" /> : <Cpu className="w-6 h-6" />}
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#18294F]">{sub.name}</h3>
                    <span className="text-[11px] font-bold text-slate-500">{stats.topicCount} Curriculum Quests</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] font-black text-slate-500">
                  <span>Accuracy: {stats.accuracy}%</span>
                  <span className="text-[#0284C7] flex items-center space-x-1">
                    <span>View Quests</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. TOPIC CARDS GRID */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-[#18294F]">
            {selectedClass} {SUBJECTS.find(s => s.id === selectedSubject)?.name} Topics
          </h2>
          <span className="text-xs font-bold text-slate-500">
            {filteredTopics.length} Quests available
          </span>
        </div>

        {filteredTopics.length === 0 ? (
          <div className="p-8 bg-white rounded-3xl border-2 border-slate-200 text-center space-y-2">
            <span className="text-3xl block">🔍</span>
            <h4 className="text-base font-black text-[#18294F]">No topics found</h4>
            <p className="text-xs font-semibold text-slate-500">
              Try adjusting your search query or select another grade level.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTopics.map((topic) => {
              const topicAttempts = attempts.filter(a => a.topic_id === topic.id);
              const totalAttempted = topicAttempts.length;
              const correct = topicAttempts.filter(a => a.isCorrect || a.is_correct).length;
              const accuracy = totalAttempted > 0 ? Math.round((correct / totalAttempted) * 100) : 0;
              const saved = getSavedRaceSession(activeProfile.id, topic.id);

              return (
                <div
                  key={topic.id}
                  className="bg-white p-5 rounded-3xl border-2 border-[#E5E7EB] hover:border-[#0284C7] shadow-xs hover:shadow-duo-blue transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div 
                        className="w-10 h-10 rounded-2xl flex items-center justify-center text-white"
                        style={{ backgroundColor: topic.color || '#0284C7' }}
                      >
                        {getTopicIcon(topic.icon)}
                      </div>
                      
                      {saved && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-black text-[10px] animate-pulse">
                          🏎️ Race Saved (Chk {saved.currentCheckpointIndex + 1}/15)
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-black text-[#18294F] leading-snug">
                        {topic.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#777777] line-clamp-2 mt-1">
                        {topic.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      {totalAttempted > 0 ? (
                        <span className="text-xs font-black text-[#58CC02]">
                          ✓ {accuracy}% Accuracy
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-slate-400">
                          15 Road Barriers
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => setSelectedTopic(topic)}
                      className="btn-3d-green px-4 py-2 text-xs font-black flex items-center space-x-1.5 shadow-duo-green cursor-pointer"
                    >
                      <span>{saved ? 'Resume / Race' : 'Select Quest'}</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. BIKE & RIDER CUSTOMIZATION GARAGE MODAL */}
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
