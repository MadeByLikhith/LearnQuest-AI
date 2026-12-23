import React, { useState } from 'react';
import { 
  X, 
  LogIn, 
  UserPlus, 
  CheckCircle2, 
  AlertCircle,
  Lock,
  Mail,
  User,
  GraduationCap,
  Users
} from 'lucide-react';
import { LearnerProfile } from '../../types';
import { signUpUser, signInUser } from '../../services/authService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { PenguinExplorer } from '../common/PenguinExplorer';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (profile: LearnerProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMessage(null);
    setSuccessNotice(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (!displayName.trim()) {
          setErrorMessage('Please enter your adventurer display name.');
          return;
        }

        const res = await signUpUser({
          email,
          password,
          displayName: displayName.trim(),
          role,
          grade: role === 'student' ? 'Class 6' : undefined,
        });

        if (res.success && res.profile) {
          if (res.requiresEmailVerification) {
            setSuccessNotice('Verification email sent! Please confirm your email before signing in.');
          } else {
            setSuccessNotice('Account created successfully! Welcome aboard.');
            setTimeout(() => {
              onAuthSuccess(res.profile!);
              onClose();
            }, 400);
          }
        } else {
          setErrorMessage(res.error || 'Failed to create account.');
        }
      } else {
        const res = await signInUser(email, password);
        if (res.success && res.profile) {
          setSuccessNotice('Signed in successfully! Loading your quest...');
          setTimeout(() => {
            onAuthSuccess(res.profile!);
            onClose();
          }, 400);
        } else {
          setErrorMessage(res.error || 'Invalid email or password.');
        }
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Request failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#FFF9EF] w-full max-w-lg rounded-3xl border-4 border-[#18294F] shadow-duo-navy overflow-hidden max-h-[94vh] flex flex-col">
        
        {/* Top Header */}
        <div className="bg-white px-6 py-4 border-b-2 border-[#E5E7EB] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#43B7F5] flex items-center justify-center text-white">
              {mode === 'signin' ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-xl font-black text-[#18294F]">
                {mode === 'signin' ? 'Sign In to LearnQuest' : 'Create Adventurer Account'}
              </h2>
              <span className="text-xs font-semibold text-[#777777]">
                {isSupabaseConfigured ? '🟢 Connected to Supabase Cloud' : '🟡 Local Storage Authentication'}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#777777] hover:text-[#18294F] hover:bg-slate-100 rounded-full cursor-pointer transition-colors"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          
          {/* Penguin greeting banner */}
          <div className="bg-white rounded-2xl border-2 border-[#E5E7EB] p-4 flex items-center space-x-4 shadow-xs">
            <PenguinExplorer mood={mode === 'signin' ? 'greeting' : 'celebrate'} size={70} className="shrink-0" />
            <div className="text-left text-xs font-semibold text-[#18294F]">
              <span className="font-black block text-sm">
                {mode === 'signin' ? 'Welcome Back!' : 'Start Your Adventure!'}
              </span>
              <span>
                {mode === 'signin' 
                  ? 'Sign in to access your fraction quest and checkpoints.' 
                  : 'Join Class 6 fraction missions and turn mistakes into mastery!'}
              </span>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl">
            <button
              onClick={() => { setMode('signin'); setErrorMessage(null); }}
              className={`py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                mode === 'signin'
                  ? 'bg-white text-[#18294F] shadow-xs'
                  : 'text-[#777777] hover:text-[#18294F]'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('signup'); setErrorMessage(null); }}
              className={`py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                mode === 'signup'
                  ? 'bg-white text-[#18294F] shadow-xs'
                  : 'text-[#777777] hover:text-[#18294F]'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Notice / Errors */}
          {errorMessage && (
            <div className="p-3 bg-[#FFE5E5] border-2 border-[#FF4B4B] rounded-2xl text-xs font-bold text-[#991B1B] flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successNotice && (
            <div className="p-3 bg-[#DDF8E8] border-2 border-[#58CC02] rounded-2xl text-xs font-bold text-[#14532D] flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successNotice}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                  Full Name / Display Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#777777] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border-2 border-[#E5E7EB] bg-white text-xs font-bold text-[#18294F] focus:border-[#43B7F5] focus:outline-hidden"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#777777] absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your-email@school.edu"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border-2 border-[#E5E7EB] bg-white text-xs font-bold text-[#18294F] focus:border-[#43B7F5] focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#777777] absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border-2 border-[#E5E7EB] bg-white text-xs font-bold text-[#18294F] focus:border-[#43B7F5] focus:outline-hidden"
                />
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                  I am a:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`py-2 px-3 rounded-xl border-2 text-xs font-black flex items-center justify-center space-x-1.5 cursor-pointer ${
                      role === 'student'
                        ? 'border-[#43B7F5] bg-[#E5F6FD] text-[#2AA2E3]'
                        : 'border-[#E5E7EB] bg-white text-[#777777]'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>Student</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className={`py-2 px-3 rounded-xl border-2 text-xs font-black flex items-center justify-center space-x-1.5 cursor-pointer ${
                      role === 'teacher'
                        ? 'border-[#B7A4FF] bg-[#F1EDFF] text-[#9981F5]'
                        : 'border-[#E5E7EB] bg-white text-[#777777]'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    <span>Teacher</span>
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-3d-green w-full py-3.5 text-xs font-black shadow-duo-green cursor-pointer mt-2"
            >
              <span>{loading ? 'Processing...' : mode === 'signin' ? 'Sign In' : 'Create Adventurer Account'}</span>
            </button>
          </form>

        </div>

      </div>
    </div>
  );
};
