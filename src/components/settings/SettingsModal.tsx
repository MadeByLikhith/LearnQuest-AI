import React, { useState } from 'react';
import { 
  X, 
  User, 
  Database, 
  RotateCcw, 
  CheckCircle2, 
  LogOut, 
  Copy, 
  Check, 
  Sparkles, 
  Award, 
  GraduationCap, 
  Users, 
  ShieldCheck, 
  Languages,
  BookOpen
} from 'lucide-react';
import { LearnerProfile } from '../../types';
import { resetLocalData, updateLearnerProfile } from '../../services/dataService';
import { signOutUser, isSupabaseCurrentlyReachable } from '../../services/authService';
import { StudentAvatar } from '../common/StudentAvatar';
import { isSupabaseConfigured } from '../../lib/supabase';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: LearnerProfile | null;
  onProfileChange?: (profile: LearnerProfile) => void;
  language: 'en' | 'te';
  onLanguageChange: (lang: 'en' | 'te') => void;
  onResetComplete: () => void;
  onOpenAvatar?: () => void;
  onSignOut?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  activeProfile,
  onProfileChange,
  language,
  onLanguageChange,
  onResetComplete,
  onOpenAvatar,
  onSignOut,
}) => {
  const [resetting, setResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [savingGrade, setSavingGrade] = useState(false);

  if (!isOpen) return null;

  const handleGradeChange = async (newGrade: string) => {
    if (!activeProfile) return;
    setSavingGrade(true);
    try {
      const updatedProfile: LearnerProfile = { ...activeProfile, grade: newGrade };
      await updateLearnerProfile(updatedProfile);
      if (onProfileChange) {
        onProfileChange(updatedProfile);
      }
    } catch (err) {
      console.error('Failed to update grade:', err);
    } finally {
      setSavingGrade(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleResetData = () => {
    setResetting(true);
    resetLocalData();
    setTimeout(() => {
      setResetting(false);
      setResetSuccess(true);
      onResetComplete();
      setTimeout(() => setResetSuccess(false), 2500);
    }, 400);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      if (onSignOut) {
        await onSignOut();
      } else {
        await signOutUser();
      }
      onClose();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#17345C]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="card-tactile bg-white max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#E5E7EB] pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#DDF8E8] text-[#46A302] flex items-center justify-center font-black">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-[#17345C]">
                Account &amp; Settings
              </h2>
              <span className="text-[11px] font-bold text-[#777777]">
                Manage your profile, language, and preferences
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#777777] hover:text-[#17345C] rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6 stroke-[3]" />
          </button>
        </div>

        {/* 1. Authenticated User Profile Summary */}
        {activeProfile ? (
          <div className="p-4 rounded-2xl border-2 border-[#E5E7EB] bg-[#FFF9EF] space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3.5">
                {activeProfile.avatar ? (
                  <StudentAvatar avatar={activeProfile.avatar} size={52} />
                ) : (
                  <div 
                    className="w-13 h-13 rounded-2xl flex items-center justify-center text-white text-lg font-black border-b-4 border-black/20"
                    style={{ backgroundColor: activeProfile.avatar_color || '#43B7F5' }}
                  >
                    {activeProfile.display_name.charAt(0)}
                  </div>
                )}
                <div>
                  <h3 className="text-base font-black text-[#17345C]">
                    {activeProfile.display_name}
                  </h3>
                  <p className="text-xs font-semibold text-[#777777] truncate max-w-[200px]">
                    {activeProfile.email || 'Authenticated Learner'}
                  </p>
                  <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    activeProfile.role === 'teacher'
                      ? 'bg-[#EDE5FF] text-[#A559D9] border border-[#CE82FF]/40'
                      : activeProfile.role === 'parent'
                      ? 'bg-[#FFF7D6] text-[#E5A500] border border-[#FFC800]/40'
                      : 'bg-[#DDF8E8] text-[#46A302] border border-[#58CC02]/40'
                  }`}>
                    {activeProfile.role === 'teacher' ? '👨‍🏫 Teacher' : activeProfile.role === 'parent' ? '👨‍👩‍👧 Parent' : '🎒 Student'}
                  </span>
                </div>
              </div>

              {/* Avatar Wardrobe button for students */}
              {activeProfile.role === 'student' && onOpenAvatar && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenAvatar();
                  }}
                  className="btn-3d-white px-3 py-2 text-xs font-black flex items-center space-x-1.5 cursor-pointer"
                  title="Customize Avatar"
                >
                  <Award className="w-4 h-4 text-[#FFD45A]" />
                  <span>Wardrobe</span>
                </button>
              )}
            </div>

            {/* Profile specific metadata */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#E5E7EB]">
              {activeProfile.role === 'student' && (
                <>
                  <div className="bg-white p-2.5 rounded-xl border border-[#E5E7EB]">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-[#777777] uppercase">Grade / Class</span>
                      {savingGrade && <span className="text-[9px] text-[#1CB0F6] font-bold animate-pulse">Saving...</span>}
                    </div>
                    <select
                      value={activeProfile.grade || 'Class 6'}
                      onChange={(e) => handleGradeChange(e.target.value)}
                      disabled={savingGrade}
                      className="w-full bg-[#F7F9FA] border border-[#E5E7EB] rounded-lg py-1 px-1.5 text-xs font-black text-[#17345C] focus:outline-none focus:border-[#1CB0F6] cursor-pointer"
                    >
                      <option value="Class 6">Class 6 (Foundations)</option>
                      <option value="Class 7">Class 7 (Advanced)</option>
                      <option value="Class 8">Class 8 (Pre-Secondary)</option>
                      <option value="Class 9">Class 9 (Secondary)</option>
                      <option value="Class 10">Class 10 (Board Exam)</option>
                    </select>
                  </div>

                  {activeProfile.student_code && (
                    <div className="bg-white p-2.5 rounded-xl border border-[#E5E7EB] flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-[#777777] block uppercase">Explorer Code</span>
                        <span className="font-mono font-black text-[#1CB0F6]">{activeProfile.student_code}</span>
                      </div>
                      <button
                        onClick={() => handleCopyCode(activeProfile.student_code!)}
                        className="p-1 text-[#777777] hover:text-[#1CB0F6] cursor-pointer"
                        title="Copy Explorer Code for Parent Portal"
                      >
                        {copiedCode ? <Check className="w-4 h-4 text-[#58CC02]" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  )}
                </>
              )}

              {activeProfile.role === 'teacher' && (
                <>
                  <div className="bg-white p-2.5 rounded-xl border border-[#E5E7EB]">
                    <span className="text-[10px] font-bold text-[#777777] block uppercase">Subject</span>
                    <span className="font-black text-[#17345C]">{activeProfile.subject_taught || 'Mathematics'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-[#E5E7EB]">
                    <span className="text-[10px] font-bold text-[#777777] block uppercase">School</span>
                    <span className="font-black text-[#17345C] truncate block">{activeProfile.school_name || 'Class 6'}</span>
                  </div>
                </>
              )}

              {activeProfile.role === 'parent' && (
                <div className="col-span-2 bg-white p-2.5 rounded-xl border border-[#E5E7EB]">
                  <span className="text-[10px] font-bold text-[#777777] block uppercase">Relationship</span>
                  <span className="font-black text-[#17345C]">{activeProfile.relationship || 'Guardian'}</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl border-2 border-dashed border-[#E5E7EB] text-center space-y-2">
            <p className="text-xs font-bold text-[#777777]">Currently browsing as Guest.</p>
            <p className="text-xs text-[#17345C] font-semibold">Sign in to save progress and earn rewards!</p>
          </div>
        )}

        {/* 2. Persistence Engine Status */}
        <div className="p-4 rounded-2xl border-2 border-[#E5E7EB] bg-[#FFFCF5] space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs font-black text-[#17345C]">
              <Database className="w-4 h-4 text-[#1CB0F6]" />
              <span>Data Engine</span>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
              isSupabaseCurrentlyReachable()
                ? 'bg-[#DDF8E8] text-[#46A302] border border-[#58CC02]/30'
                : 'bg-[#FFF7D6] text-[#E5A500] border border-[#FFC800]/30'
            }`}>
              {isSupabaseCurrentlyReachable()
                ? 'Supabase PostgreSQL'
                : isSupabaseConfigured
                ? 'Local Mode (Cloud Offline)'
                : 'Local Storage Engine'}
            </span>
          </div>
          <p className="text-xs text-[#777777] font-semibold leading-relaxed">
            {isSupabaseCurrentlyReachable()
              ? 'Connected to live cloud PostgreSQL database with Row-Level Security for authenticated users.'
              : isSupabaseConfigured
              ? 'Cloud database is currently unreachable. Accounts and progress are safely stored on this device.'
              : 'Operating with full feature persistence in browser storage. Attempts and mastery progress persist across sessions.'}
          </p>
        </div>

        {/* 4. Reset & Sign Out Actions */}
        <div className="pt-2 border-t-2 border-[#E5E7EB] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-black text-[#17345C] block">
                Reset My Practice Attempts
              </span>
              <span className="text-[11px] text-[#777777] font-semibold">
                Clear test attempts for clean demonstration
              </span>
            </div>

            <button
              onClick={handleResetData}
              disabled={resetting}
              className="btn-3d-white px-3.5 py-2 text-xs font-black cursor-pointer"
            >
              <RotateCcw className={`w-3.5 h-3.5 mr-1.5 ${resetting ? 'animate-spin' : ''}`} />
              <span>{resetSuccess ? 'Reset Done!' : 'Reset'}</span>
            </button>
          </div>

          {activeProfile && (
            <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between">
              <span className="text-xs font-bold text-[#777777]">
                Finished your session?
              </span>
              <button
                onClick={handleSignOut}
                disabled={signingOut}
                className="btn-3d-red px-4 py-2 text-xs font-black flex items-center space-x-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{signingOut ? 'Signing Out...' : 'Sign Out'}</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
