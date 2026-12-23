import React from 'react';
import { 
  GraduationCap, 
  BookOpen, 
  BarChart2, 
  Settings, 
  Languages, 
  TrendingUp, 
  Flame, 
  Zap, 
  Award,
  Users,
  CheckCircle2,
  LogIn,
  LogOut,
  Home,
  Map
} from 'lucide-react';
import { LearnerProfile } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { StudentAvatar } from '../common/StudentAvatar';
import { AppLogo } from '../common/AppLogo';

interface NavbarProps {
  currentTab: 'landing' | 'student' | 'learn' | 'missions' | 'progress' | 'prepost' | 'review_mistakes' | 'teacher' | 'parent' | 'settings';
  onSelectTab: (tab: 'landing' | 'student' | 'learn' | 'missions' | 'progress' | 'prepost' | 'review_mistakes' | 'teacher' | 'parent' | 'settings') => void;
  activeProfile: LearnerProfile | null;
  language: 'en' | 'te';
  onToggleLanguage: () => void;
  onOpenSettings: () => void;
  onOpenAvatar?: () => void;
  onOpenAuth?: () => void;
  onSignOut?: () => void;
  xpPoints?: number;
  streakCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  activeProfile,
  language,
  onToggleLanguage,
  onOpenSettings,
  onOpenAvatar,
  onOpenAuth,
  onSignOut,
  xpPoints = 0,
  streakCount = 0,
}) => {
  const t = TRANSLATIONS[language];
  const role = activeProfile?.role || 'student';

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FFFCF5]/95 backdrop-blur-md border-b-2 border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18">
            
            {/* Logo & Brand */}
            <div 
              className="cursor-pointer group" 
              onClick={() => onSelectTab('landing')}
              title="Return to Home"
            >
              <AppLogo size="md" />
            </div>

            {/* Desktop Navigation Links (Role-Aware) */}
            <nav className="hidden lg:flex items-center space-x-1.5">
              {role === 'student' && (
                <>
                  <button
                    onClick={() => onSelectTab('student')}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      currentTab === 'student'
                        ? 'bg-[#DDF8E8] text-[#46A302] border-2 border-[#58CC02]/40 shadow-xs'
                        : 'text-[#17345C] hover:bg-white hover:text-[#58CC02]'
                    }`}
                  >
                    <Home className="w-4 h-4" />
                    <span>Dashboard</span>
                  </button>

                  <button
                    onClick={() => onSelectTab('learn')}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      currentTab === 'learn'
                        ? 'bg-[#DDF8E8] text-[#46A302] border-2 border-[#58CC02]/40 shadow-xs'
                        : 'text-[#17345C] hover:bg-white hover:text-[#58CC02]'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Learn</span>
                  </button>

                  <button
                    onClick={() => onSelectTab('missions')}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      currentTab === 'missions'
                        ? 'bg-[#DFF5FF] text-[#1CB0F6] border-2 border-[#1CB0F6]/40 shadow-xs'
                        : 'text-[#17345C] hover:bg-white hover:text-[#1CB0F6]'
                    }`}
                  >
                    <Map className="w-4 h-4" />
                    <span>Adventure Map</span>
                  </button>

                  <button
                    onClick={() => onSelectTab('progress')}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      currentTab === 'progress'
                        ? 'bg-[#EDE5FF] text-[#A559D9] border-2 border-[#CE82FF]/40 shadow-xs'
                        : 'text-[#17345C] hover:bg-white hover:text-[#A559D9]'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    <span>Progress</span>
                  </button>

                  <button
                    onClick={() => onSelectTab('review_mistakes')}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      currentTab === 'review_mistakes'
                        ? 'bg-[#FFF7D6] text-[#E5A500] border-2 border-[#FFC800]/40 shadow-xs'
                        : 'text-[#17345C] hover:bg-white hover:text-[#E5A500]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Review Mistakes</span>
                  </button>
                </>
              )}

              {role === 'teacher' && (
                <>
                  <button
                    onClick={() => onSelectTab('teacher')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      currentTab === 'teacher'
                        ? 'bg-[#EDE5FF] text-[#A559D9] border-2 border-[#CE82FF]/40 shadow-xs'
                        : 'text-[#17345C] hover:bg-white hover:text-[#A559D9]'
                    }`}
                  >
                    <BarChart2 className="w-4 h-4" />
                    <span>Teacher Hub</span>
                  </button>

                  <button
                    onClick={() => onSelectTab('learn')}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      currentTab === 'learn'
                        ? 'bg-[#DDF8E8] text-[#46A302] border-2 border-[#58CC02]/40 shadow-xs'
                        : 'text-[#17345C] hover:bg-white hover:text-[#58CC02]'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Curriculum Topics</span>
                  </button>
                </>
              )}

              {role === 'parent' && (
                <>
                  <button
                    onClick={() => onSelectTab('parent')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      currentTab === 'parent'
                        ? 'bg-[#FFF7D6] text-[#E5A500] border-2 border-[#FFC800]/40 shadow-xs'
                        : 'text-[#17345C] hover:bg-white hover:text-[#E5A500]'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>Parent Portal</span>
                  </button>

                  <button
                    onClick={() => onSelectTab('learn')}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      currentTab === 'learn'
                        ? 'bg-[#DDF8E8] text-[#46A302] border-2 border-[#58CC02]/40 shadow-xs'
                        : 'text-[#17345C] hover:bg-white hover:text-[#58CC02]'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Sample Quests</span>
                  </button>
                </>
              )}
            </nav>

            {/* Right Action Controls */}
            <div className="flex items-center space-x-2 sm:space-x-2.5">
              
              {/* Gamification Stats (Only for Students) */}
              {activeProfile && role === 'student' && (
                <div className="flex items-center space-x-1.5 sm:space-x-2">
                  {/* Streak Flame */}
                  <div 
                    className="flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white border-2 border-[#E5E7EB] text-xs font-black text-[#FF9600] shadow-xs"
                    title="Daily Practice Streak (derived from real calendar attempts)"
                  >
                    <Flame className="w-3.5 h-3.5 fill-[#FF9600] text-[#FF9600]" />
                    <span>{streakCount}</span>
                  </div>

                  {/* XP Lightning */}
                  <div 
                    className="flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white border-2 border-[#E5E7EB] text-xs font-black text-[#FFC800] shadow-xs"
                    title="Total XP Points Earned"
                  >
                    <Zap className="w-3.5 h-3.5 fill-[#FFC800] text-[#E5A500]" />
                    <span>{xpPoints} XP</span>
                  </div>
                </div>
              )}

              {/* Profile or Sign-In */}
              {activeProfile ? (
                <>
                  {/* User Profile Pill */}
                  <button
                    onClick={onOpenSettings}
                    className="flex items-center space-x-2 pl-1.5 pr-3 py-1 rounded-2xl bg-white hover:bg-slate-50 border-2 border-[#E5E7EB] transition-all cursor-pointer shadow-xs"
                    title="Active Profile &amp; Settings"
                  >
                    {activeProfile.avatar ? (
                      <StudentAvatar avatar={activeProfile.avatar} size={28} />
                    ) : (
                      <div 
                        className="w-7 h-7 rounded-xl flex items-center justify-center text-white text-xs font-black border-b-2 border-black/20"
                        style={{ backgroundColor: activeProfile.avatar_color || '#43B7F5' }}
                      >
                        {activeProfile.display_name.charAt(0)}
                      </div>
                    )}
                    <span className="text-xs font-black text-[#18294F] max-w-[90px] truncate hidden sm:inline">
                      {activeProfile.display_name.split(' ')[0]}
                    </span>
                  </button>

                  {/* Avatar Wardrobe Quick Button (Students Only) */}
                  {role === 'student' && onOpenAvatar && (
                    <button
                      onClick={onOpenAvatar}
                      className="p-2 text-[#43B7F5] hover:bg-white rounded-xl border-2 border-transparent hover:border-[#E5E7EB] transition-all cursor-pointer hidden sm:flex"
                      title="Customize Superhero Avatar"
                    >
                      <Award className="w-5 h-5 text-[#FFD45A]" />
                    </button>
                  )}

                  {/* Settings Icon */}
                  <button
                    onClick={onOpenSettings}
                    className="p-2 text-[#777777] hover:text-[#18294F] hover:bg-white rounded-xl border-2 border-transparent hover:border-[#E5E7EB] transition-all cursor-pointer"
                    title="Settings"
                  >
                    <Settings className="w-5 h-5" />
                  </button>

                  {/* Quick Sign Out Button */}
                  {onSignOut && (
                    <button
                      onClick={onSignOut}
                      className="hidden sm:flex items-center space-x-1.5 px-3 py-2 text-xs font-black text-[#DC2626] bg-white hover:bg-[#FEE2E2] rounded-xl border-2 border-[#E5E7EB] hover:border-[#FCA5A5] transition-all cursor-pointer"
                      title="Sign Out"
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="hidden md:inline">Sign Out</span>
                    </button>
                  )}
                </>
              ) : (
                <button
                  onClick={onOpenAuth}
                  className="btn-3d-green px-4 py-2 text-xs font-black flex items-center space-x-1.5 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </button>
              )}

            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t-2 border-[#E5E7EB] px-2 py-2 flex items-center justify-around shadow-lg">
        {role === 'student' && (
          <>
            <button
              onClick={() => onSelectTab('student')}
              className={`flex flex-col items-center py-1 px-2.5 rounded-xl text-[10px] font-black uppercase ${
                currentTab === 'student' ? 'text-[#46A302] bg-[#DDF8E8]' : 'text-[#777777]'
              }`}
            >
              <Home className="w-5 h-5" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => onSelectTab('learn')}
              className={`flex flex-col items-center py-1 px-2.5 rounded-xl text-[10px] font-black uppercase ${
                currentTab === 'learn' ? 'text-[#46A302] bg-[#DDF8E8]' : 'text-[#777777]'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              <span>Learn</span>
            </button>

            <button
              onClick={() => onSelectTab('missions')}
              className={`flex flex-col items-center py-1 px-2.5 rounded-xl text-[10px] font-black uppercase ${
                currentTab === 'missions' ? 'text-[#1CB0F6] bg-[#DFF5FF]' : 'text-[#777777]'
              }`}
            >
              <Map className="w-5 h-5" />
              <span>Map</span>
            </button>

            <button
              onClick={() => onSelectTab('progress')}
              className={`flex flex-col items-center py-1 px-2.5 rounded-xl text-[10px] font-black uppercase ${
                currentTab === 'progress' ? 'text-[#A559D9] bg-[#EDE5FF]' : 'text-[#777777]'
              }`}
            >
              <TrendingUp className="w-5 h-5" />
              <span>Progress</span>
            </button>
          </>
        )}

        {role === 'teacher' && (
          <>
            <button
              onClick={() => onSelectTab('teacher')}
              className={`flex flex-col items-center py-1 px-3 rounded-xl text-[10px] font-black uppercase ${
                currentTab === 'teacher' ? 'text-[#A559D9] bg-[#EDE5FF]' : 'text-[#777777]'
              }`}
            >
              <BarChart2 className="w-5 h-5" />
              <span>Teacher</span>
            </button>

            <button
              onClick={() => onSelectTab('learn')}
              className={`flex flex-col items-center py-1 px-3 rounded-xl text-[10px] font-black uppercase ${
                currentTab === 'learn' ? 'text-[#46A302] bg-[#DDF8E8]' : 'text-[#777777]'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              <span>Curriculum</span>
            </button>
          </>
        )}

        {role === 'parent' && (
          <>
            <button
              onClick={() => onSelectTab('parent')}
              className={`flex flex-col items-center py-1 px-3 rounded-xl text-[10px] font-black uppercase ${
                currentTab === 'parent' ? 'text-[#E5A500] bg-[#FFF7D6]' : 'text-[#777777]'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Parent</span>
            </button>

            <button
              onClick={() => onSelectTab('learn')}
              className={`flex flex-col items-center py-1 px-3 rounded-xl text-[10px] font-black uppercase ${
                currentTab === 'learn' ? 'text-[#46A302] bg-[#DDF8E8]' : 'text-[#777777]'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              <span>Quests</span>
            </button>
          </>
        )}

        {/* Settings button on mobile */}
        <button
          onClick={onOpenSettings}
          className="flex flex-col items-center py-1 px-2.5 rounded-xl text-[10px] font-black uppercase text-[#777777]"
        >
          <Settings className="w-5 h-5" />
          <span>Profile</span>
        </button>
      </div>
    </>
  );
};
