import React, { useState } from 'react';
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  User, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  GraduationCap, 
  Users, 
  Heart,
  Compass,
  Smile,
  ShieldCheck,
  Check,
  RotateCcw
} from 'lucide-react';
import { LearnerProfile, UserRole, AvatarConfig } from '../../types';
import { signInUser, signUpUser, resetPasswordForUser, SignUpData } from '../../services/authService';
import { PenguinExplorer } from '../common/PenguinExplorer';
import { StudentAvatar, DEFAULT_AVATAR, ARCHETYPE_PRESETS } from '../common/StudentAvatar';
import { AppLogo } from '../common/AppLogo';
import { isSupabaseConfigured } from '../../lib/supabase';

interface AuthPageProps {
  initialMode?: 'signin' | 'signup';
  onAuthSuccess: (profile: LearnerProfile) => void;
  onBackToLanding: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'signin',
  onAuthSuccess,
  onBackToLanding,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot_password'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Sign In state
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Multi-step Registration state
  const [regStep, setRegStep] = useState<1 | 2 | 3>(1);
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  
  // Step 2 profile details
  const [regRole, setRegRole] = useState<UserRole>('student');
  const [regAge, setRegAge] = useState<number>(11);
  const [regGrade, setRegGrade] = useState('Class 6');
  const [regSchool, setRegSchool] = useState('');
  const [regLanguage, setRegLanguage] = useState<'en' | 'te'>('en');
  const [regAvatar, setRegAvatar] = useState<AvatarConfig>(DEFAULT_AVATAR);
  
  // Teacher-specific
  const [regSubject, setRegSubject] = useState('Mathematics');
  const [regClassesTaught, setRegClassesTaught] = useState<string[]>(['Class 6']);

  // Parent-specific
  const [regRelationship, setRegRelationship] = useState('Parent');
  const [regStudentCode, setRegStudentCode] = useState('');

  // General form feedback states
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [verificationPendingEmail, setVerificationPendingEmail] = useState<string | null>(null);

  // Forgot password email
  const [forgotEmail, setForgotEmail] = useState('');

  // ==========================================
  // SIGN IN SUBMISSION
  // ==========================================
  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      const res = await signInUser(signInEmail, signInPassword);

      if (res.success && res.profile) {
        setSuccessMessage(
          res.usedLocalFallback
            ? 'Welcome back! Signed in with your saved device account.'
            : 'Welcome back! Preparing your adventure...'
        );
        setTimeout(() => {
          onAuthSuccess(res.profile!);
        }, 400);
      } else {
        setErrorMessage(res.error || 'Invalid email or password.');
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to sign in right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // REGISTRATION VALIDATION & SUBMISSION
  // ==========================================
  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!regFullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!regEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (regPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }

    setRegStep(2);
  };

  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setRegStep(3);
  };

  const handleFinalRegisterSubmit = async () => {
    if (loading) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);

    const signUpData: SignUpData = {
      email: regEmail,
      password: regPassword,
      displayName: regFullName,
      role: regRole,
      age: regAge,
      grade: regRole === 'student' ? regGrade : undefined,
      schoolName: regSchool.trim() || undefined,
      preferredLanguage: regLanguage,
      avatar: regAvatar,
      subjectTaught: regRole === 'teacher' ? regSubject : undefined,
      classesTaught: regRole === 'teacher' ? regClassesTaught : undefined,
      relationship: regRole === 'parent' ? regRelationship : undefined,
      studentCodeToLink: regRole === 'parent' && regStudentCode.trim() ? regStudentCode.trim() : undefined,
    };

    try {
      const res = await signUpUser(signUpData);

      if (res.success && res.profile) {
        if (res.requiresEmailVerification) {
          setVerificationPendingEmail(regEmail.trim());
        } else {
          setSuccessMessage(
            res.usedLocalFallback
              ? 'Account created! Saved on this device (cloud server unavailable). Embarking on your quest...'
              : 'Account created successfully! Embarking on your quest...'
          );
          setTimeout(() => {
            onAuthSuccess(res.profile!);
          }, 500);
        }
      } else {
        setErrorMessage(res.error || 'Registration failed. Please try again.');
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // FORGOT PASSWORD SUBMISSION
  // ==========================================
  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      const res = await resetPasswordForUser(forgotEmail);

      if (res.success) {
        setSuccessMessage(res.message);
      } else {
        setErrorMessage(res.message);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not send reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9EF] flex flex-col justify-between font-sans text-[#18294F]">
      
      {/* Top Header */}
      <header className="px-6 py-4 border-b-2 border-[#E5E7EB] bg-white flex items-center justify-between">
        <AppLogo size="md" onClick={onBackToLanding} />
        
        <button
          onClick={onBackToLanding}
          className="px-4 py-2 text-xs font-black text-[#18294F] hover:bg-slate-100 rounded-xl border border-[#E5E7EB] transition-colors cursor-pointer"
        >
          Return to Home
        </button>
      </header>

      {/* Main Two-Panel Layout */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-8 flex items-center justify-center">
        <div className="w-full bg-white rounded-3xl border-4 border-[#18294F] shadow-duo-navy overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
          
          {/* LEFT PANEL: Educational Adventure Illustration */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#18294F] via-[#22396B] to-[#0F1D38] text-white p-8 flex flex-col justify-between relative overflow-hidden">
            {/* Background floating decor */}
            <div className="absolute top-4 right-4 text-3xl opacity-20">★</div>
            <div className="absolute bottom-16 left-6 text-4xl opacity-20">½</div>
            <div className="absolute top-1/3 left-4 text-2xl opacity-25">¾</div>
            <div className="absolute bottom-4 right-10 text-3xl opacity-25">🍕</div>

            {/* Top Badge */}
            <div className="relative z-10 space-y-2">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#FFD45A] text-xs font-black uppercase tracking-wider backdrop-blur-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Class 6 Math Adventure</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                Turn every mistake into a learning victory.
              </h2>
              <p className="text-xs text-white/80 font-medium leading-relaxed">
                Join LearnQuest AI to master fractions through adaptive missions, responsive visual hints, and personal progression.
              </p>
            </div>

            {/* Mascot in Center */}
            <div className="relative z-10 my-6 flex flex-col items-center">
              <PenguinExplorer 
                mood={mode === 'signin' ? 'greeting' : 'celebrate'} 
                size={170} 
                speechBubble={mode === 'signin' ? "Welcome back!" : "Let's begin!"}
              />
              
              {/* Mini progression stones preview */}
              <div className="mt-4 flex items-center space-x-2 bg-black/25 px-4 py-2 rounded-2xl border border-white/10 backdrop-blur-xs">
                <span className="text-xs font-black text-[#FFD45A]">Camp</span>
                <span className="text-white/40">→</span>
                <span className="text-xs font-black text-[#43B7F5]">Forest</span>
                <span className="text-white/40">→</span>
                <span className="text-xs font-black text-[#8CE5C0]">Cove</span>
                <span className="text-white/40">→</span>
                <span className="text-xs font-black text-[#FF8066]">Castle</span>
              </div>
            </div>

            {/* Bottom Security / Privacy Note */}
            <div className="relative z-10 pt-4 border-t border-white/15 text-[11px] text-white/70 flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-[#8CE5C0] shrink-0" />
              <span>Safe & Private: Learner data is stored securely with Row Level Security.</span>
            </div>
          </div>

          {/* RIGHT PANEL: Professional Authentication Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-[#FFF9EF]">
            
            {/* Feedback Banners */}
            {errorMessage && (
              <div className="mb-5 p-3.5 bg-[#FFE5E5] border-2 border-[#FF4B4B] rounded-2xl text-xs font-bold text-[#991B1B] flex items-center space-x-2 animate-fadeIn">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-5 p-3.5 bg-[#DDF8E8] border-2 border-[#58CC02] rounded-2xl text-xs font-bold text-[#14532D] flex items-center space-x-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Verification Pending Screen */}
            {verificationPendingEmail ? (
              <div className="text-center space-y-4 py-8 animate-fadeIn">
                <div className="w-16 h-16 rounded-full bg-[#E5F6FD] border-2 border-[#43B7F5] flex items-center justify-center text-[#2AA2E3] mx-auto">
                  <Mail className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-[#18294F]">Verification Email Sent!</h3>
                <p className="text-xs sm:text-sm text-[#777777] font-semibold max-w-md mx-auto leading-relaxed">
                  We sent a confirmation link to <strong>{verificationPendingEmail}</strong>. Please check your inbox and verify your email to begin your quest.
                </p>
                <button
                  onClick={() => {
                    setVerificationPendingEmail(null);
                    setMode('signin');
                  }}
                  className="btn-3d-ocean px-8 py-3 text-xs font-black shadow-duo-ocean mx-auto cursor-pointer"
                >
                  Proceed to Sign In
                </button>
              </div>
            ) : mode === 'signin' ? (
              /* ==========================================
                 SIGN IN FORM
                 ========================================== */
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-black text-[#18294F] tracking-tight">
                    Welcome back, explorer!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#777777] font-semibold mt-1">
                    Sign in to your LearnQuest AI account to continue your learning journey.
                  </p>
                </div>

                <form onSubmit={handleSignInSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#777777] absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        required
                        value={signInEmail}
                        onChange={(e) => setSignInEmail(e.target.value)}
                        placeholder="explorer@school.edu"
                        className="w-full pl-10 pr-4 py-3 rounded-2xl border-2 border-[#E5E7EB] bg-white text-xs font-bold text-[#18294F] focus:border-[#43B7F5] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-black uppercase tracking-wider text-[#18294F]">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setMode('forgot_password')}
                        className="text-xs font-bold text-[#43B7F5] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#777777] absolute left-3.5 top-3.5" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={signInPassword}
                        onChange={(e) => setSignInPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-11 py-3 rounded-2xl border-2 border-[#E5E7EB] bg-white text-xs font-bold text-[#18294F] focus:border-[#43B7F5] focus:outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(prev => !prev)}
                        className="absolute right-3.5 top-3.5 text-[#777777] hover:text-[#18294F]"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-3d-green w-full py-4 text-xs font-black shadow-duo-green cursor-pointer mt-2"
                  >
                    <span>{loading ? 'Verifying Credentials...' : 'Sign In to My Adventure'}</span>
                  </button>
                </form>

                <div className="pt-4 border-t-2 border-[#E5E7EB] text-center text-xs font-bold text-[#777777]">
                  <span>New to LearnQuest AI? </span>
                  <button
                    onClick={() => {
                      setMode('signup');
                      setErrorMessage(null);
                      setSuccessMessage(null);
                    }}
                    className="text-[#43B7F5] hover:underline font-black cursor-pointer"
                  >
                    Create an Account
                  </button>
                </div>
              </div>
            ) : mode === 'forgot_password' ? (
              /* ==========================================
                 FORGOT PASSWORD FORM
                 ========================================== */
              <div className="space-y-6">
                <div>
                  <button
                    onClick={() => setMode('signin')}
                    className="text-xs font-black text-[#43B7F5] flex items-center space-x-1 mb-2 hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Sign In</span>
                  </button>
                  <h3 className="text-2xl font-black text-[#18294F]">Reset Your Password</h3>
                  <p className="text-xs text-[#777777] font-semibold mt-1">
                    Enter your account email address and we will dispatch a password recovery link.
                  </p>
                </div>

                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                      Account Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#777777] absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="your-email@school.edu"
                        className="w-full pl-10 pr-4 py-3 rounded-2xl border-2 border-[#E5E7EB] bg-white text-xs font-bold text-[#18294F] focus:border-[#43B7F5] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-3d-ocean w-full py-3.5 text-xs font-black shadow-duo-ocean cursor-pointer"
                  >
                    <span>{loading ? 'Sending Request...' : 'Send Recovery Link'}</span>
                  </button>
                </form>
              </div>
            ) : (
              /* ==========================================
                 MULTI-STEP REGISTRATION
                 ========================================== */
              <div className="space-y-5">
                
                {/* Step Indicator Header */}
                <div className="flex items-center justify-between border-b-2 border-[#E5E7EB] pb-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#43B7F5] bg-[#E5F6FD] px-2.5 py-0.5 rounded-full">
                      Step {regStep} of 3
                    </span>
                    <h3 className="text-xl font-black text-[#18294F] mt-1">
                      {regStep === 1 
                        ? 'Create Your Account' 
                        : regStep === 2 
                        ? 'Personalise Experience' 
                        : 'Review & Embark'}
                    </h3>
                  </div>

                  {/* Step progress pills */}
                  <div className="flex items-center space-x-1.5">
                    {[1, 2, 3].map(stepNum => (
                      <div
                        key={stepNum}
                        className={`w-7 h-7 rounded-xl font-black text-xs flex items-center justify-center border-2 ${
                          regStep === stepNum
                            ? 'bg-[#18294F] text-white border-[#0F1D38]'
                            : regStep > stepNum
                            ? 'bg-[#DDF8E8] text-[#46A302] border-[#58CC02]'
                            : 'bg-white text-[#94A3B8] border-[#E5E7EB]'
                        }`}
                      >
                        {regStep > stepNum ? '✓' : stepNum}
                      </div>
                    ))}
                  </div>
                </div>

                {/* STEP 1: CREDENTIALS */}
                {regStep === 1 && (
                  <form onSubmit={handleStep1Next} className="space-y-3.5">
                    <div>
                      <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                        Full Name / Explorer Name *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#777777] absolute left-3.5 top-3.5" />
                        <input
                          type="text"
                          required
                          value={regFullName}
                          onChange={(e) => setRegFullName(e.target.value)}
                          placeholder="e.g. Maya Chen"
                          className="w-full pl-10 pr-4 py-3 rounded-2xl border-2 border-[#E5E7EB] bg-white text-xs font-bold text-[#18294F] focus:border-[#43B7F5] focus:outline-hidden"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#777777] absolute left-3.5 top-3.5" />
                        <input
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="maya@school.edu"
                          className="w-full pl-10 pr-4 py-3 rounded-2xl border-2 border-[#E5E7EB] bg-white text-xs font-bold text-[#18294F] focus:border-[#43B7F5] focus:outline-hidden"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                          Password *
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-[#777777] absolute left-3.5 top-3.5" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="Min. 6 chars"
                            className="w-full pl-10 pr-10 py-3 rounded-2xl border-2 border-[#E5E7EB] bg-white text-xs font-bold text-[#18294F] focus:border-[#43B7F5] focus:outline-hidden"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(prev => !prev)}
                            className="absolute right-3 top-3.5 text-[#777777]"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                          Confirm Password *
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-[#777777] absolute left-3.5 top-3.5" />
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            value={regConfirmPassword}
                            onChange={(e) => setRegConfirmPassword(e.target.value)}
                            placeholder="Re-type password"
                            className="w-full pl-10 pr-10 py-3 rounded-2xl border-2 border-[#E5E7EB] bg-white text-xs font-bold text-[#18294F] focus:border-[#43B7F5] focus:outline-hidden"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(prev => !prev)}
                            className="absolute right-3 top-3.5 text-[#777777]"
                          >
                            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setMode('signin')}
                        className="text-xs font-bold text-[#777777] hover:text-[#18294F] cursor-pointer"
                      >
                        Already have an account?
                      </button>

                      <button
                        type="submit"
                        className="btn-3d-ocean px-6 py-3 text-xs font-black shadow-duo-ocean flex items-center space-x-1.5 cursor-pointer"
                      >
                        <span>Continue to Step 2</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}

                {/* STEP 2: PERSONALISATION & ROLE */}
                {regStep === 2 && (
                  <form onSubmit={handleStep2Next} className="space-y-4">
                    {/* User Type Selector */}
                    <div>
                      <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1.5">
                        I am joining as a:
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setRegRole('student')}
                          className={`p-3 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                            regRole === 'student'
                              ? 'border-[#43B7F5] bg-[#E5F6FD] shadow-duo-ocean'
                              : 'border-[#E5E7EB] bg-white hover:bg-slate-50'
                          }`}
                        >
                          <GraduationCap className="w-5 h-5 mx-auto text-[#2AA2E3] mb-1" />
                          <span className="text-xs font-black text-[#18294F] block">Student</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setRegRole('teacher')}
                          className={`p-3 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                            regRole === 'teacher'
                              ? 'border-[#B7A4FF] bg-[#F1EDFF] shadow-duo-lavender'
                              : 'border-[#E5E7EB] bg-white hover:bg-slate-50'
                          }`}
                        >
                          <Users className="w-5 h-5 mx-auto text-[#9981F5] mb-1" />
                          <span className="text-xs font-black text-[#18294F] block">Teacher</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setRegRole('parent')}
                          className={`p-3 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                            regRole === 'parent'
                              ? 'border-[#FF8066] bg-[#FFE8E3] shadow-duo-coral'
                              : 'border-[#E5E7EB] bg-white hover:bg-slate-50'
                          }`}
                        >
                          <Heart className="w-5 h-5 mx-auto text-[#E8654A] mb-1" />
                          <span className="text-xs font-black text-[#18294F] block">Parent</span>
                        </button>
                      </div>
                    </div>

                    {/* Role-Specific Fields */}
                    {regRole === 'student' && (
                      <div className="space-y-4 bg-white p-4 rounded-2xl border-2 border-[#E5E7EB]">
                        {/* 1. Class 6 to 10 Selection (Prompt 2.1) */}
                        <div>
                          <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1.5">
                            Select Your Class / Grade (Classes 6–10) *
                          </label>
                          <div className="grid grid-cols-5 gap-2">
                            {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'].map((cls) => (
                              <button
                                key={cls}
                                type="button"
                                onClick={() => setRegGrade(cls)}
                                className={`py-2 px-1 text-center rounded-xl border-2 font-black text-xs transition-all cursor-pointer ${
                                  regGrade === cls
                                    ? 'border-[#1CB0F6] bg-[#DFF5FF] text-[#0284C7] shadow-xs'
                                    : 'border-[#E5E7EB] bg-white text-[#777777] hover:border-slate-300'
                                }`}
                              >
                                {cls}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* 2. Personalized Avatar Gallery (Prompts 4.1, 4.2) */}
                        <div className="space-y-2 pt-2 border-t border-slate-100">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-black uppercase tracking-wider text-[#18294F]">
                              Choose Your Avatar Character *
                            </label>
                            <span className="text-[10px] font-bold text-slate-500">Gender-inclusive &amp; open to all</span>
                          </div>

                          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-48 overflow-y-auto p-2 bg-slate-50 rounded-2xl border-2 border-[#E5E7EB]">
                            {ARCHETYPE_PRESETS.map((preset) => {
                              const isSelected = regAvatar.archetype === preset.id;
                              return (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() => setRegAvatar(preset.config)}
                                  className={`p-2 rounded-xl border-2 flex flex-col items-center text-center transition-all cursor-pointer ${
                                    isSelected
                                      ? 'border-[#58CC02] bg-[#DDF8E8] shadow-duo-green scale-105'
                                      : 'border-[#E5E7EB] bg-white hover:border-slate-300'
                                  }`}
                                  title={preset.name}
                                >
                                  <StudentAvatar avatar={preset.config} size={42} />
                                  <span className="text-[9px] font-black text-[#18294F] mt-1 truncate w-full">
                                    {preset.name.split(' ')[0]}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 3. Age & School */}
                        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                          <div>
                            <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                              Age (Years)
                            </label>
                            <input
                              type="number"
                              min={8}
                              max={18}
                              value={regAge}
                              onChange={(e) => setRegAge(Number(e.target.value))}
                              className="w-full px-3 py-2.5 rounded-xl border-2 border-[#E5E7EB] text-xs font-bold text-[#18294F] bg-white"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                              School Name (Optional)
                            </label>
                            <input
                              type="text"
                              value={regSchool}
                              onChange={(e) => setRegSchool(e.target.value)}
                              placeholder="e.g. Model Public School"
                              className="w-full px-3 py-2.5 rounded-xl border-2 border-[#E5E7EB] text-xs font-bold text-[#18294F] bg-white"
                            />
                          </div>
                        </div>

                        <p className="text-[11px] text-[#777777] font-semibold">
                          🛡️ <em>Privacy guarantee:</em> Your grade and selected avatar persist to your authentic Supabase account. Personal information is protected under Row Level Security.
                        </p>
                      </div>
                    )}

                    {regRole === 'teacher' && (
                      <div className="space-y-3 bg-white p-4 rounded-2xl border-2 border-[#E5E7EB]">
                        <div>
                          <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                            Subject Taught
                          </label>
                          <input
                            type="text"
                            value={regSubject}
                            onChange={(e) => setRegSubject(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl border-2 border-[#E5E7EB] text-xs font-bold text-[#18294F] bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                            School / Institution
                          </label>
                          <input
                            type="text"
                            value={regSchool}
                            onChange={(e) => setRegSchool(e.target.value)}
                            placeholder="e.g. Delhi Public School"
                            className="w-full px-3 py-2.5 rounded-xl border-2 border-[#E5E7EB] text-xs font-bold text-[#18294F] bg-white"
                          />
                        </div>
                      </div>
                    )}

                    {regRole === 'parent' && (
                      <div className="space-y-3 bg-white p-4 rounded-2xl border-2 border-[#E5E7EB]">
                        <div>
                          <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                            Relationship to Learner
                          </label>
                          <select
                            value={regRelationship}
                            onChange={(e) => setRegRelationship(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl border-2 border-[#E5E7EB] text-xs font-bold text-[#18294F] bg-white"
                          >
                            <option value="Parent">Parent</option>
                            <option value="Guardian">Guardian</option>
                            <option value="Tutor">Home Tutor</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-black uppercase tracking-wider text-[#18294F] block mb-1">
                            Student Explorer Code (Optional — Can Link Later)
                          </label>
                          <input
                            type="text"
                            value={regStudentCode}
                            onChange={(e) => setRegStudentCode(e.target.value.toUpperCase())}
                            placeholder="e.g. EXP-8421"
                            className="w-full px-3 py-2.5 rounded-xl border-2 border-[#E5E7EB] text-xs font-bold text-[#18294F] bg-white font-mono uppercase"
                          />
                          <span className="text-[10px] text-[#777777] mt-1 block">
                            Found on your child's student dashboard. You can also link anytime inside the Parent Portal.
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="pt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setRegStep(1)}
                        className="btn-3d-white px-5 py-3 text-xs font-black cursor-pointer flex items-center space-x-1"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        className="btn-3d-ocean px-6 py-3 text-xs font-black shadow-duo-ocean flex items-center space-x-1.5 cursor-pointer"
                      >
                        <span>Review & Finish</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}

                {/* STEP 3: REVIEW & CONFIRM */}
                {regStep === 3 && (
                  <div className="space-y-4">
                    <div className="bg-white p-5 rounded-2xl border-2 border-[#E5E7EB] space-y-3">
                      <div className="flex items-center space-x-4 border-b border-[#E5E7EB] pb-3">
                        <StudentAvatar avatar={regAvatar} size={60} />
                        <div>
                          <span className="text-base font-black text-[#18294F] block">{regFullName}</span>
                          <span className="text-xs text-[#777777] font-semibold">{regEmail}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2.5 bg-[#FFF9EF] rounded-xl border border-[#E5E7EB]">
                          <span className="text-[10px] font-black uppercase text-[#777777] block">Role</span>
                          <span className="font-black text-[#18294F] capitalize">{regRole}</span>
                        </div>

                        <div className="p-2.5 bg-[#FFF9EF] rounded-xl border border-[#E5E7EB]">
                          <span className="text-[10px] font-black uppercase text-[#777777] block">Language</span>
                          <span className="font-black text-[#18294F]">English</span>
                        </div>

                        {regRole === 'student' && (
                          <div className="p-2.5 bg-[#FFF9EF] rounded-xl border border-[#E5E7EB] col-span-2">
                            <span className="text-[10px] font-black uppercase text-[#777777] block">Class Level</span>
                            <span className="font-black text-[#18294F]">{regGrade} • {regAge} years old</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-3 bg-[#E5F6FD] border border-[#43B7F5]/30 rounded-2xl text-xs text-[#2AA2E3] font-semibold flex items-center space-x-2">
                      <Sparkles className="w-4 h-4 shrink-0 text-[#FFD45A]" />
                      <span>Ready to explore! Your profile will be saved to your authentic database account.</span>
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setRegStep(2)}
                        className="btn-3d-white px-5 py-3 text-xs font-black cursor-pointer flex items-center space-x-1"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Edit Details</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleFinalRegisterSubmit}
                        disabled={loading}
                        className="btn-3d-green px-8 py-3.5 text-xs font-black shadow-duo-green flex items-center space-x-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>{loading ? 'Creating Account...' : 'Complete & Start Learning'}</span>
                      </button>
                    </div>
                  </div>
                )}

              </div>
            )}

          </div>

        </div>
      </main>

      {/* Clean Footer */}
      <footer className="px-6 py-4 border-t-2 border-[#E5E7EB] bg-white text-xs text-[#777777] text-center">
        <span>LearnQuest AI • Real-Time Adaptive Fractions Learning Engine</span>
      </footer>

    </div>
  );
};
