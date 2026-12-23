import React, { useState, useEffect } from 'react';
import { Navbar } from './components/navigation/Navbar';
import { LandingPage } from './components/landing/LandingPage';
import { StudentDashboard } from './components/student/StudentDashboard';
import { LearnDiscoveryView } from './components/student/LearnDiscoveryView';
import { MissionsView } from './components/student/MissionsView';
import { MyProgress } from './components/student/MyProgress';
import { PrePostTestView } from './components/student/PrePostTestView';
import { ReviewMistakesView } from './components/student/ReviewMistakesView';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { ParentDashboard } from './components/parent/ParentDashboard';
import { DiagnosticAssessment } from './components/student/DiagnosticAssessment';
import { MissionRunner } from './components/student/MissionRunner';
import { SettingsModal } from './components/settings/SettingsModal';
import { AvatarCustomizer } from './components/student/AvatarCustomizer';
import { AuthPage } from './components/auth/AuthPage';
import { 
  Attempt, 
  LearnerProfile, 
  Mission, 
  StudentProgress, 
  QuestionSet, 
  CurriculumTopic,
  Difficulty 
} from './types';
import { BikeRacingGame } from './components/racing/BikeRacingGame';
import { RaceResultsView } from './components/racing/RaceResultsView';
import { RaceSessionState } from './types/racing';
import { CURRICULUM_TOPICS } from './data/curriculumData';
import { 
  getActiveProfile, 
  getAttemptsForLearner, 
  getStudentProgress, 
  calculateRealXP,
  calculateRealStreak
} from './services/dataService';
import { restoreSession, signOutUser } from './services/authService';

export function App() {
  const [activeProfile, setActiveProfile] = useState<LearnerProfile | null>(getActiveProfile());
  const [language, setLanguage] = useState<'en' | 'te'>('en');
  const [currentTab, setCurrentTab] = useState<'landing' | 'auth' | 'student' | 'learn' | 'missions' | 'progress' | 'prepost' | 'review_mistakes' | 'teacher' | 'parent' | 'settings'>('landing');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  
  // Data states
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, StudentProgress>>({});
  const [loading, setLoading] = useState(true);

  // Active activity states
  const [activeMission, setActiveMission] = useState<Mission | null>(null);
  const [activeQuestionSet, setActiveQuestionSet] = useState<QuestionSet | null>(null);
  const [activeTopic, setActiveTopic] = useState<CurriculumTopic | null>(null);
  const [activeRacingTopic, setActiveRacingTopic] = useState<CurriculumTopic | null>(null);
  const [activeRacingDifficulty, setActiveRacingDifficulty] = useState<Difficulty>('medium');
  const [activeRaceResultsSession, setActiveRaceResultsSession] = useState<RaceSessionState | null>(null);
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);

  // Attempt session restoration on startup
  useEffect(() => {
    async function checkSession() {
      const restored = await restoreSession();
      if (restored) {
        setActiveProfile(restored);
        if (restored.preferred_language) {
          setLanguage(restored.preferred_language);
        }
      }
      setLoading(false);
    }
    checkSession();
  }, []);

  // Load learner data whenever activeProfile changes
  useEffect(() => {
    if (activeProfile?.id) {
      loadUserData(activeProfile.id);
    } else {
      setAttempts([]);
      setProgressMap({});
    }
  }, [activeProfile?.id]);

  const loadUserData = async (learnerId?: string) => {
    const id = learnerId || activeProfile?.id;
    if (!id) {
      setAttempts([]);
      setProgressMap({});
      return;
    }

    setLoading(true);
    const [userAttempts, userProgress] = await Promise.all([
      getAttemptsForLearner(id),
      getStudentProgress(id),
    ]);
    setAttempts(userAttempts);
    setProgressMap(userProgress);
    setLoading(false);
  };

  const handleStartMission = (mission: Mission) => {
    setActiveMission(mission);
    setActiveQuestionSet(null);
    setActiveTopic(null);
  };

  const handleStartQuestionSet = (set: QuestionSet, topic: CurriculumTopic) => {
    setActiveQuestionSet(set);
    setActiveTopic(topic);
    setActiveMission(null);
  };

  const handleCompleteActivity = async () => {
    setActiveMission(null);
    setActiveQuestionSet(null);
    setActiveTopic(null);
    if (activeProfile?.id) {
      await loadUserData(activeProfile.id);
    }
  };

  const handleStartDiagnostic = () => {
    setIsDiagnosticOpen(true);
  };

  const handleCompleteDiagnostic = async () => {
    setIsDiagnosticOpen(false);
    if (activeProfile?.id) {
      await loadUserData(activeProfile.id);
    }
    setCurrentTab('learn');
  };

  const handleToggleLanguage = () => {
    setLanguage(prev => (prev === 'en' ? 'te' : 'en'));
  };

  const handleProfileChange = (newProfile: LearnerProfile) => {
    setActiveProfile(newProfile);
    if (newProfile.preferred_language) {
      setLanguage(newProfile.preferred_language);
    }
    if (newProfile.role === 'teacher') {
      setCurrentTab('teacher');
    } else if (newProfile.role === 'parent') {
      setCurrentTab('parent');
    }
  };

  const handleAuthSuccess = (profile: LearnerProfile) => {
    setActiveProfile(profile);
    if (profile.preferred_language) {
      setLanguage(profile.preferred_language);
    }

    if (profile.role === 'teacher') {
      setCurrentTab('teacher');
    } else if (profile.role === 'parent') {
      setCurrentTab('parent');
    } else {
      setCurrentTab('learn');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setActiveProfile(null);
    setAttempts([]);
    setProgressMap({});
    setActiveMission(null);
    setActiveQuestionSet(null);
    setActiveTopic(null);
    setActiveRacingTopic(null);
    setActiveRaceResultsSession(null);
    setIsDiagnosticOpen(false);
    setIsSettingsOpen(false);
    setIsAvatarOpen(false);
    setCurrentTab('landing');
  };

  const handleOpenAuth = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setCurrentTab('auth');
  };

  // Real Gamification metrics (strictly derived from real attempts)
  const xpPoints = activeProfile ? calculateRealXP(attempts, progressMap) : 0;
  const streakCount = calculateRealStreak(attempts);

  // Active quiz session runner check
  const isQuizActive = Boolean(activeMission || (activeQuestionSet && activeTopic));

  return (
    <div className="min-h-screen bg-[#FFF9EF] flex flex-col font-sans text-[#18294F]">
      
      {/* Top Navigation - shown on all application tabs except landing, auth, and active 3D racing */}
      {currentTab !== 'landing' && currentTab !== 'auth' && !activeRacingTopic && (
        <Navbar
          currentTab={currentTab}
          onSelectTab={(tab) => {
            if (tab === 'settings') {
              setIsSettingsOpen(true);
            } else {
              setActiveRaceResultsSession(null);
              setCurrentTab(tab);
            }
          }}
          activeProfile={activeProfile}
          language={language}
          onToggleLanguage={handleToggleLanguage}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenAvatar={() => setIsAvatarOpen(true)}
          onOpenAuth={() => handleOpenAuth('signin')}
          onSignOut={handleSignOut}
          xpPoints={xpPoints}
          streakCount={streakCount}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-28 text-[#777777]">
            <div className="w-12 h-12 border-4 border-[#43B7F5] border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-xs font-black text-[#18294F]">Loading LearnQuest AI...</p>
          </div>
        ) : activeRacingTopic ? (
          <div className="w-full">
            <BikeRacingGame
              activeProfile={activeProfile || {
                id: 'guest',
                display_name: 'Guest Racer',
                role: 'student',
                preferred_language: language,
                created_at: new Date().toISOString(),
              }}
              topic={activeRacingTopic}
              difficulty={activeRacingDifficulty}
              onExitToLearn={() => {
                setActiveRacingTopic(null);
                if (activeProfile?.id) {
                  loadUserData(activeProfile.id);
                }
                setCurrentTab('learn');
              }}
              onGoToDashboard={() => {
                setActiveRacingTopic(null);
                if (activeProfile?.id) {
                  loadUserData(activeProfile.id);
                }
                setCurrentTab('student');
              }}
              onRaceExitedWithResults={(savedSession) => {
                setActiveRacingTopic(null);
                if (activeProfile?.id) {
                  loadUserData(activeProfile.id);
                }
                setActiveRaceResultsSession(savedSession);
              }}
            />
          </div>
        ) : activeRaceResultsSession ? (
          <div className="w-full">
            <RaceResultsView
              session={activeRaceResultsSession}
              activeProfile={activeProfile || {
                id: 'guest',
                display_name: 'Guest Racer',
                role: 'student',
                preferred_language: language,
                created_at: new Date().toISOString(),
              }}
              attempts={attempts}
              onResumeRace={() => {
                const matchedTopic = CURRICULUM_TOPICS.find(t => t.id === activeRaceResultsSession.topicId);
                if (matchedTopic) {
                  setActiveRacingDifficulty(activeRaceResultsSession.difficulty || 'medium');
                  setActiveRacingTopic(matchedTopic);
                }
                setActiveRaceResultsSession(null);
              }}
              onBackToAdventureMap={() => {
                setActiveRaceResultsSession(null);
                setCurrentTab('student');
              }}
              onContinueLearning={() => {
                setActiveRaceResultsSession(null);
                setCurrentTab('learn');
              }}
              onReviewMistakes={() => {
                setActiveRaceResultsSession(null);
                setCurrentTab('review_mistakes');
              }}
            />
          </div>
        ) : isDiagnosticOpen && activeProfile ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <DiagnosticAssessment
              activeProfile={activeProfile}
              language={language}
              onComplete={handleCompleteDiagnostic}
              onClose={() => setIsDiagnosticOpen(false)}
            />
          </div>
        ) : isQuizActive && activeProfile ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <MissionRunner
              mission={activeMission || undefined}
              questionSet={activeQuestionSet || undefined}
              topic={activeTopic || undefined}
              activeProfile={activeProfile}
              language={language}
              onComplete={handleCompleteActivity}
              onExit={() => {
                setActiveMission(null);
                setActiveQuestionSet(null);
                setActiveTopic(null);
              }}
              onOpenAdventureMap={() => {
                setActiveMission(null);
                setActiveQuestionSet(null);
                setActiveTopic(null);
                setCurrentTab('missions');
              }}
            />
          </div>
        ) : currentTab === 'auth' ? (
          <AuthPage
            initialMode={authMode}
            onAuthSuccess={handleAuthSuccess}
            onBackToLanding={() => setCurrentTab('landing')}
          />
        ) : currentTab === 'landing' ? (
          <LandingPage
            language={language}
            onStartLearning={() => {
              if (activeProfile) {
                setCurrentTab(activeProfile.role === 'teacher' ? 'teacher' : activeProfile.role === 'parent' ? 'parent' : 'learn');
              } else {
                handleOpenAuth('signup');
              }
            }}
            onOpenSignIn={() => handleOpenAuth('signin')}
            onToggleLanguage={handleToggleLanguage}
            onOpenTeacher={() => setCurrentTab('teacher')}
          />
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            
            {/* Student Dashboard */}
            {currentTab === 'student' && activeProfile && (
              <StudentDashboard
                activeProfile={activeProfile}
                attempts={attempts}
                progressMap={progressMap}
                language={language}
                onStartMission={handleStartMission}
                onStartDiagnostic={handleStartDiagnostic}
                onNavigateToProgress={() => setCurrentTab('progress')}
                onNavigateToPrePost={() => setCurrentTab('prepost')}
                onNavigateToReviewMistakes={() => setCurrentTab('review_mistakes')}
                onNavigateToMissions={() => setCurrentTab('missions')}
                onOpenAvatarCustomizer={() => setIsAvatarOpen(true)}
                onExploreSubjects={() => setCurrentTab('learn')}
                onViewAdventureMap={() => setCurrentTab('missions')}
              />
            )}

            {/* Learn Discovery View (Class -> Subject -> Topic -> Difficulty -> Set) */}
            {currentTab === 'learn' && (
              <LearnDiscoveryView
                activeProfile={activeProfile || {
                  id: 'guest',
                  display_name: 'Guest Explorer',
                  role: 'student',
                  preferred_language: language,
                  created_at: new Date().toISOString(),
                }}
                attempts={attempts}
                progressMap={progressMap}
                language={language}
                onStartQuestionSet={handleStartQuestionSet}
                onStartRacingGame={(topic, difficulty) => {
                  setActiveRacingTopic(topic);
                  setActiveRacingDifficulty(difficulty);
                }}
                onOpenAdventureMap={() => setCurrentTab('missions')}
              />
            )}

            {/* Guest fallback for student dashboard */}
            {currentTab === 'student' && !activeProfile && (
              <div className="text-center py-16 space-y-4 max-w-md mx-auto">
                <div className="w-16 h-16 bg-[#DDF8E8] rounded-3xl mx-auto flex items-center justify-center text-[#46A302] text-2xl font-black">
                  🎒
                </div>
                <h2 className="text-2xl font-black text-[#17345C]">Sign in to start your adventure</h2>
                <p className="text-xs font-semibold text-[#777777]">
                  Create an account or sign in to save your fraction quest progress, earn badges, and customize your penguin explorer!
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <button onClick={() => handleOpenAuth('signin')} className="btn-3d-white px-5 py-2.5 text-xs font-black cursor-pointer">
                    Sign In
                  </button>
                  <button onClick={() => handleOpenAuth('signup')} className="btn-3d-green px-5 py-2.5 text-xs font-black cursor-pointer">
                    Create Account
                  </button>
                </div>
              </div>
            )}

            {/* Missions View / Adventure Map */}
            {currentTab === 'missions' && (
              <MissionsView
                progressMap={progressMap}
                attempts={attempts}
                activeProfile={activeProfile || {
                  id: 'guest',
                  display_name: 'Guest Adventurer',
                  role: 'student',
                  preferred_language: language,
                  created_at: new Date().toISOString(),
                }}
                language={language}
                onStartMission={handleStartMission}
                onStartDiagnostic={handleStartDiagnostic}
                onStartPostTest={() => setCurrentTab('prepost')}
                onOpenAvatarCustomizer={() => setIsAvatarOpen(true)}
              />
            )}

            {/* My Progress */}
            {currentTab === 'progress' && activeProfile && (
              <MyProgress
                activeProfile={activeProfile}
                attempts={attempts}
                language={language}
                onBackToDashboard={() => setCurrentTab('student')}
              />
            )}

            {/* Pre/Post Test View */}
            {currentTab === 'prepost' && activeProfile && (
              <PrePostTestView
                activeProfile={activeProfile}
                language={language}
                onRefresh={() => loadUserData(activeProfile.id)}
              />
            )}

            {/* Review Mistakes View (Mistake-to-Mastery Engine) */}
            {currentTab === 'review_mistakes' && activeProfile && (
              <ReviewMistakesView
                activeProfile={activeProfile}
                attempts={attempts}
                language={language}
                onRefreshData={() => loadUserData(activeProfile.id)}
                onExploreLearn={() => setCurrentTab('learn')}
              />
            )}

            {/* Teacher Dashboard */}
            {currentTab === 'teacher' && (
              <TeacherDashboard />
            )}

            {/* Parent Dashboard */}
            {currentTab === 'parent' && activeProfile && (
              <ParentDashboard
                activeProfile={activeProfile}
                language={language}
                onExploreMissions={() => setCurrentTab('missions')}
              />
            )}
          </div>
        )}
      </main>

      {/* Avatar Customizer Modal */}
      {activeProfile && (
        <AvatarCustomizer
          isOpen={isAvatarOpen}
          onClose={() => setIsAvatarOpen(false)}
          activeProfile={activeProfile}
          onProfileUpdated={handleProfileChange}
        />
      )}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        activeProfile={activeProfile}
        onProfileChange={handleProfileChange}
        language={language}
        onLanguageChange={setLanguage}
        onResetComplete={() => {
          if (activeProfile?.id) {
            loadUserData(activeProfile.id);
          }
        }}
        onOpenAvatar={() => setIsAvatarOpen(true)}
        onSignOut={handleSignOut}
      />

      {/* Global Clean Footer for non-landing pages */}
      {currentTab !== 'landing' && currentTab !== 'auth' && !activeRacingTopic && (
        <footer className="bg-white border-t-2 border-[#E5E7EB] py-6 text-center text-xs text-[#777777]">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <span className="font-black text-[#18294F]">LearnQuest AI</span>
              <span>•</span>
              <span className="font-semibold">NCERT Class 6 Gamified Adaptive Learning</span>
            </div>
            <div className="font-semibold text-center sm:text-right">
              Turn every mistake into a learning victory • Powered by React &amp; Supabase
            </div>
          </div>
        </footer>
      )}

    </div>
  );
}

export default App;
