import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Link as LinkIcon, 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  Sparkles,
  User,
  Clock,
  ArrowRight
} from 'lucide-react';
import { LearnerProfile, Attempt, StudentProgress } from '../../types';
import { linkStudentToParent, getLinkedStudentsForParent } from '../../services/dataService';
import { StudentAvatar } from '../common/StudentAvatar';
import { PenguinExplorer } from '../common/PenguinExplorer';

interface ParentDashboardProps {
  activeProfile: LearnerProfile;
  language?: 'en' | 'te';
  onExploreMissions?: () => void;
}

interface LinkedStudentData {
  profile: LearnerProfile;
  attempts: Attempt[];
  progress: Record<string, StudentProgress>;
  accuracy: number;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({ 
  activeProfile,
  language = 'en',
  onExploreMissions
}) => {
  const [studentCodeInput, setStudentCodeInput] = useState('');
  const [linkedStudents, setLinkedStudents] = useState<LinkedStudentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [linking, setLinking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    loadLinkedStudents();
  }, [activeProfile.id]);

  const loadLinkedStudents = async () => {
    setLoading(true);
    const data = await getLinkedStudentsForParent(activeProfile.id);
    setLinkedStudents(data);
    setLoading(false);
  };

  const handleLinkStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setLinking(true);

    const res = await linkStudentToParent(activeProfile.id, studentCodeInput);
    setLinking(false);

    if (res.success && res.studentProfile) {
      setSuccessMessage(`Successfully linked to ${res.studentProfile.display_name}!`);
      setStudentCodeInput('');
      await loadLinkedStudents();
    } else {
      setErrorMessage(res.error || 'Failed to link account.');
    }
  };

  return (
    <div className="space-y-10 animate-fadeIn pb-16 max-w-5xl mx-auto">
      
      {/* 1. HEADER */}
      <div className="card-tactile p-6 sm:p-8 bg-white flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#FFE8E3] text-[#E8654A] text-xs font-black border border-[#FF8066]/30">
            <Heart className="w-3.5 h-3.5 text-[#FF8066]" />
            <span>Parent & Guardian Learning Portal</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#18294F] tracking-tight">
            Welcome, {activeProfile.display_name.split(' ')[0]}!
          </h1>
          <p className="text-xs sm:text-sm text-[#777777] font-semibold max-w-lg leading-relaxed">
            Monitor your student's authentic learning progress, view mastered fraction concepts, and celebrate their growth with complete privacy protection.
          </p>
        </div>

        <PenguinExplorer mood="book" size={120} className="shrink-0" />
      </div>

      {/* 2. LINK A STUDENT WORKFLOW */}
      <div className="card-tactile p-6 bg-white space-y-4">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#E5F6FD] text-[#2AA2E3] flex items-center justify-center font-black">
            <LinkIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-black text-[#18294F]">Link a Student Account</h3>
            <p className="text-xs text-[#777777] font-semibold">
              Enter your child's 6-character Explorer Code found on their student dashboard.
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 bg-[#FFE5E5] border-2 border-[#FF4B4B] rounded-2xl text-xs font-bold text-[#991B1B] flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-[#DDF8E8] border-2 border-[#58CC02] rounded-2xl text-xs font-bold text-[#14532D] flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleLinkStudent} className="flex flex-col sm:flex-row items-center gap-3 pt-1">
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              required
              value={studentCodeInput}
              onChange={(e) => setStudentCodeInput(e.target.value.toUpperCase())}
              placeholder="e.g. EXP-8421"
              className="w-full px-4 py-3 rounded-2xl border-2 border-[#E5E7EB] bg-[#FFF9EF] font-mono text-sm font-black text-[#18294F] uppercase focus:border-[#43B7F5] focus:outline-hidden"
            />
          </div>

          <button
            type="submit"
            disabled={linking || !studentCodeInput.trim()}
            className="btn-3d-ocean px-6 py-3.5 text-xs font-black shadow-duo-ocean whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
          >
            <span>{linking ? 'Verifying Code...' : 'Connect Student Account'}</span>
          </button>
        </form>

        <div className="text-[11px] text-[#777777] font-medium pt-1 flex items-center space-x-1.5">
          <ShieldCheck className="w-4 h-4 text-[#58CC02]" />
          <span>Student accounts can only be accessed with their verified Explorer Code.</span>
        </div>
      </div>

      {/* 3. LINKED STUDENTS LIST */}
      <div className="space-y-6">
        <h2 className="text-2xl font-black text-[#18294F]">
          Connected Learners ({linkedStudents.length})
        </h2>

        {loading ? (
          <div className="p-12 text-center text-[#777777] font-black">
            Loading student records...
          </div>
        ) : linkedStudents.length === 0 ? (
          /* GENUINE EMPTY STATE */
          <div className="card-tactile p-8 bg-white text-center space-y-4">
            <PenguinExplorer mood="thinking" size={100} className="mx-auto" />
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="text-xl font-black text-[#18294F]">No Students Linked Yet</h3>
              <p className="text-xs text-[#777777] font-semibold leading-relaxed">
                Connect your child's account using their unique Explorer Code above to monitor their fraction missions, adaptive hints, and learning growth.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {linkedStudents.map(({ profile, attempts, progress, accuracy }) => {
              const masteredMissions = Object.values(progress).filter(p => p.mastery_status === 'mastered').length;
              const totalAttempts = attempts.length;

              return (
                <div key={profile.id} className="card-tactile p-6 bg-white space-y-6">
                  {/* Student Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-4">
                    <div className="flex items-center space-x-3.5">
                      <StudentAvatar avatar={profile.avatar} size={64} />
                      <div>
                        <h3 className="text-xl font-black text-[#18294F]">{profile.display_name}</h3>
                        <span className="text-xs font-semibold text-[#777777]">
                          {profile.grade || 'Class 6'} • Code: {profile.student_code}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-[#E5F6FD] text-[#2AA2E3] border border-[#43B7F5]/30">
                        {masteredMissions} of 3 Missions Mastered
                      </span>
                    </div>
                  </div>

                  {/* Summary Metric Cards */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 bg-[#FFF9EF] rounded-2xl border border-[#E5E7EB] text-center">
                      <span className="text-[10px] font-black uppercase text-[#777777] block">Accuracy</span>
                      <span className="text-2xl font-black text-[#58CC02]">{accuracy}%</span>
                    </div>

                    <div className="p-3 bg-[#FFF9EF] rounded-2xl border border-[#E5E7EB] text-center">
                      <span className="text-[10px] font-black uppercase text-[#777777] block">Questions Solved</span>
                      <span className="text-2xl font-black text-[#18294F]">{totalAttempts}</span>
                    </div>

                    <div className="p-3 bg-[#FFF9EF] rounded-2xl border border-[#E5E7EB] text-center">
                      <span className="text-[10px] font-black uppercase text-[#777777] block">Active Streak</span>
                      <span className="text-2xl font-black text-[#FF8066]">
                        {profile.streak || 0} Days
                      </span>
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-[#18294F] mb-2 flex items-center space-x-1.5">
                      <Clock className="w-4 h-4 text-[#43B7F5]" />
                      <span>Recent Practice Activity:</span>
                    </h4>

                    {attempts.length === 0 ? (
                      <p className="text-xs text-[#777777] italic p-3 bg-slate-50 rounded-xl">
                        Your student has not answered questions yet. When they start their first mission, their progress will display here.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {attempts.slice(-3).reverse().map((att) => (
                          <div key={att.id} className="p-2.5 rounded-xl bg-slate-50 border border-[#E5E7EB] text-xs flex items-center justify-between">
                            <span className="font-bold text-[#18294F] capitalize">
                              {att.concept.replace('_', ' ')}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                              att.isCorrect || att.is_correct ? 'bg-[#DDF8E8] text-[#46A302]' : 'bg-[#FFE8E3] text-[#FF8066]'
                            }`}>
                              {att.isCorrect || att.is_correct ? 'Correct' : 'Remediated'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
