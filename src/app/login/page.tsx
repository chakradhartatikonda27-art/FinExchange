'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../../context/AppContext';
import { getWorkspaceRoute } from '../../lib/workspaceRoutes';
import { WorkspaceRole } from '../../types';
import {
  Briefcase,
  Users,
  User as UserIcon,
  Search,
  Building2,
  IndianRupee,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

type AuthScreenMode = 'SIGN_IN' | 'PHONE_OTP' | 'REGISTER' | 'CHOOSE_WORKSPACE';

const ROLE_CARDS: Array<{
  role: WorkspaceRole;
  accountId: string;
  label: string;
  registerDesc: string;
  icon: React.ReactNode;
}> = [
  {
    role: 'CANDIDATE',
    accountId: 'demo-candidate',
    label: 'Job seeker',
    registerDesc: 'Find CA, CS and CMA jobs',
    icon: <Briefcase className="w-4 h-4" />
  },
  {
    role: 'RECRUITER',
    accountId: 'demo-recruiter',
    label: 'Recruiter',
    registerDesc: 'Post jobs and hire',
    icon: <Users className="w-4 h-4" />
  },
  {
    role: 'PROFESSIONAL',
    accountId: 'demo-professional',
    label: 'Professional',
    registerDesc: 'Offer your services',
    icon: <UserIcon className="w-4 h-4" />
  },
  {
    role: 'CUSTOMER',
    accountId: 'demo-customer',
    label: 'Customer',
    registerDesc: 'Hire a professional',
    icon: <Search className="w-4 h-4" />
  },
  {
    role: 'COMPANY_BUYER',
    accountId: 'demo-buyer',
    label: 'Company buyer',
    registerDesc: 'Find a company to buy',
    icon: <Building2 className="w-4 h-4" />
  },
  {
    role: 'COMPANY_SELLER',
    accountId: 'demo-seller',
    label: 'Company seller',
    registerDesc: 'Sell your company',
    icon: <IndianRupee className="w-4 h-4" />
  }
];

export default function LoginPage() {
  const router = useRouter();
  const {
    currentUser,
    isAuthenticated,
    demoAccounts,
    loginWithCredentials,
    loginWithDemoRole,
    registerAccount,
    switchWorkspace,
    hasProfileForUser,
    resetDemoData
  } = useApp();

  const [mode, setMode] = useState<AuthScreenMode>('SIGN_IN');
  const [signInMethod, setSignInMethod] = useState<'EMAIL' | 'PHONE'>('EMAIL');

  // Sign-In state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phoneInput, setPhoneInput] = useState('+91 98765 43210');
  const [otpInput, setOtpInput] = useState('');
  const [resendSeconds, setResendSeconds] = useState(24);

  // Register state
  const [fullName, setFullName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<WorkspaceRole[]>(['PROFESSIONAL', 'CUSTOMER']);

  // Feedback
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [nextPath, setNextPath] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('mode') === 'register') {
        setMode('REGISTER');
      }
      const nextParam = params.get('next');
      if (nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')) {
        setNextPath(nextParam);
      }
      const roleParam = params.get('role')?.toUpperCase();
      if (roleParam) {
        const matched = demoAccounts.find(
          (acc) => acc.badge === roleParam || acc.user.activeWorkspace === roleParam
        );
        if (matched) {
          setSelectedRoles([matched.user.activeWorkspace]);
        }
      }
    }
  }, [demoAccounts]);

  useEffect(() => {
    if (mode !== 'PHONE_OTP' || resendSeconds <= 0) return;
    const timer = setTimeout(() => setResendSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(timer);
  }, [mode, resendSeconds]);

  const navigateForWorkspace = (workspace: WorkspaceRole, userId?: string) => {
    if (workspace === 'CANDIDATE') {
      if (userId && !hasProfileForUser(userId)) {
        router.push('/candidate?tab=CREATE_PROFILE');
        return;
      }
      if (nextPath && nextPath.startsWith('/candidate')) {
        router.push(nextPath);
        return;
      }
      router.push(nextPath && nextPath.startsWith('/jobs') ? nextPath : '/jobs');
      return;
    }
    if (nextPath) {
      if (nextPath.startsWith('/companies') && workspace === 'COMPANY_BUYER') {
        router.push(nextPath);
        return;
      }
      if (
        nextPath.startsWith('/directory') &&
        (workspace === 'CUSTOMER' || workspace === 'PROFESSIONAL' || workspace === 'RECRUITER')
      ) {
        router.push(nextPath);
        return;
      }
      if (nextPath.startsWith('/jobs') && workspace === 'RECRUITER') {
        router.push(nextPath);
        return;
      }
    }
    router.push(getWorkspaceRoute(workspace));
  };

  const handleEmailSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const result = loginWithCredentials(email, password);
    if (!result.success || !result.user) {
      setErrorMsg(result.error || 'Invalid email or password.');
      return;
    }
    if (result.user.availableWorkspaces.length > 1) {
      setMode('CHOOSE_WORKSPACE');
      return;
    }
    navigateForWorkspace(result.user.activeWorkspace, result.user.id);
  };

  const handleSendPhoneCode = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (phoneInput.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    setOtpInput('');
    setResendSeconds(24);
    setMode('PHONE_OTP');
  };

  const handleVerifyPhoneOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (otpInput.replace(/\D/g, '').length < 6) {
      setErrorMsg('Enter the 6-digit verification code.');
      return;
    }
    const cleanDigits = phoneInput.replace(/\D/g, '').slice(-10);
    const matchedAcc =
      demoAccounts.find((a) => a.user.phone.replace(/\D/g, '').endsWith(cleanDigits)) ||
      demoAccounts[0];
    const loggedIn = matchedAcc ? loginWithDemoRole(matchedAcc.id) : null;
    if (loggedIn) {
      if (loggedIn.availableWorkspaces.length > 1) {
        setMode('CHOOSE_WORKSPACE');
      } else {
        navigateForWorkspace(loggedIn.activeWorkspace, loggedIn.id);
      }
    }
  };

  const handleQuickDemoLogin = (accountId: string) => {
    setErrorMsg('');
    setInfoMsg('');
    const loggedInUser = loginWithDemoRole(accountId);
    if (loggedInUser) {
      navigateForWorkspace(loggedInUser.activeWorkspace, loggedInUser.id);
    }
  };

  const toggleRoleSelection = (role: WorkspaceRole) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (regPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    const result = registerAccount({
      fullName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
      selectedWorkspaces: selectedRoles
    });
    if (!result.success || !result.user) {
      setErrorMsg(result.error || 'Could not create account.');
      return;
    }
    if (result.user.availableWorkspaces.length > 1) {
      setMode('CHOOSE_WORKSPACE');
      return;
    }
    navigateForWorkspace(result.user.activeWorkspace, result.user.id);
  };

  const handlePickWorkspace = (workspace: WorkspaceRole) => {
    switchWorkspace(workspace);
    navigateForWorkspace(workspace, currentUser.id);
  };

  const workspaceOptions =
    isAuthenticated && currentUser.availableWorkspaces.length > 0
      ? currentUser.availableWorkspaces
      : selectedRoles;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAFAFF] text-[#150B42] font-sans">
      {/* ===================================================
          LEFT BRAND PANEL (Desktop lg+)
         =================================================== */}
      <aside className="hidden lg:flex lg:w-[40%] xl:w-[38%] shrink-0 bg-[#150B42] text-white flex-col justify-between p-10 xl:p-12">
        <Link href="/" className="inline-flex items-center gap-2.5 self-start">
          <div className="w-9 h-9 rounded-full overflow-hidden ring-1 ring-white/20 shrink-0">
            <img src="/logo.jpg" alt="Tax Destinations" className="w-full h-full object-cover scale-105" />
          </div>
          <span className="text-[18px] font-bold tracking-tight text-white">Tax Destinations</span>
        </Link>

        <div className="space-y-8 my-auto py-8 max-w-md">
          <h1 className="text-[38px] xl:text-[42px] font-extrabold tracking-tight leading-[1.12] text-white">
            Jobs, professionals and companies. One account.
          </h1>

          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center shrink-0">
                <Briefcase className="w-4 h-4" />
              </div>
              <span className="text-[15px] text-white/90 font-medium">
                Apply to CA, CS and CMA jobs
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center shrink-0">
                <UserIcon className="w-4 h-4" />
              </div>
              <span className="text-[15px] text-white/90 font-medium">
                Hire verified professionals by service
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <span className="text-[15px] text-white/90 font-medium">
                Buy or sell a private limited company or LLP
              </span>
            </div>
          </div>
        </div>

        <p className="text-xs text-white/75">
          Every CA, CS and CMA profile is checked by our team.
        </p>
      </aside>

      {/* ===================================================
          MOBILE TOP BRAND HEADER (< lg)
         =================================================== */}
      <header className="lg:hidden bg-[#150B42] text-white px-5 py-4 flex items-center justify-between shrink-0">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full overflow-hidden ring-1 ring-white/20 shrink-0">
            <img src="/logo.jpg" alt="Tax Destinations" className="w-full h-full object-cover scale-105" />
          </div>
          <span className="text-[16px] font-bold tracking-tight text-white">Tax Destinations</span>
        </Link>
      </header>

      {/* ===================================================
          RIGHT AUTH CONTENT PANEL
         =================================================== */}
      <main className="flex-1 flex items-center justify-center p-5 sm:p-10 pb-10">
        <div className="w-full max-w-[440px]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6D28D9] hover:underline mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to home</span>
          </Link>
          {nextPath && !infoMsg && !errorMsg && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-[#F3EEFF] border border-[#DDD6FE] text-[#4C1D95] text-xs font-semibold">
              Sign in or create an account to open{' '}
              <span className="font-extrabold">
                {nextPath.startsWith('/jobs')
                  ? 'Find Jobs'
                  : nextPath.startsWith('/directory')
                  ? 'Discover Professionals'
                  : nextPath.startsWith('/companies')
                  ? 'Explore Companies'
                  : nextPath.startsWith('/buyer')
                  ? 'Company Buyer Portal'
                  : nextPath.startsWith('/seller')
                  ? 'Company Seller Portal'
                  : nextPath.startsWith('/customer')
                  ? 'Customer Portal'
                  : nextPath.startsWith('/professional')
                  ? 'Professional Portal'
                  : nextPath.startsWith('/recruiter')
                  ? 'Recruiter Portal'
                  : nextPath.startsWith('/candidate')
                  ? 'Job Seeker Portal'
                  : 'your portal'}
              </span>
              .
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-[#065F46] text-xs sm:text-sm font-semibold flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {/* ==================== 1. SIGN IN (WELCOME BACK) ==================== */}
          {mode === 'SIGN_IN' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[28px] font-extrabold tracking-tight text-[#150B42]">
                  Welcome back
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Sign in to your Tax Destinations account.
                </p>
              </div>

              {/* Email / Phone Segmented Control */}
              <div className="bg-[#EFEAFE] p-1 rounded-xl grid grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setSignInMethod('EMAIL');
                    setErrorMsg('');
                  }}
                  className={`py-2.5 min-h-[42px] rounded-lg text-sm font-bold transition-all cursor-pointer touch-manipulation ${
                    signInMethod === 'EMAIL'
                      ? 'bg-white text-[#150B42] shadow-xs'
                      : 'text-slate-600 hover:text-[#150B42]'
                  }`}
                >
                  Email
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSignInMethod('PHONE');
                    setErrorMsg('');
                  }}
                  className={`py-2.5 min-h-[42px] rounded-lg text-sm font-bold transition-all cursor-pointer touch-manipulation ${
                    signInMethod === 'PHONE'
                      ? 'bg-white text-[#150B42] shadow-xs'
                      : 'text-slate-600 hover:text-[#150B42]'
                  }`}
                >
                  Phone
                </button>
              </div>

              {signInMethod === 'EMAIL' ? (
                <form onSubmit={handleEmailSignIn} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#150B42] mb-1.5">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-3 min-h-[46px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-[#150B42]">Password</label>
                      <button
                        type="button"
                        onClick={() =>
                          setInfoMsg(
                            'For the demo, choose any role card below or sign in with Password@123.'
                          )
                        }
                        className="text-xs font-bold text-[#6D28D9] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full pl-3.5 pr-11 py-3 min-h-[46px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#150B42] p-1 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 min-h-[48px] rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold transition-colors shadow-xs cursor-pointer touch-manipulation"
                  >
                    Sign in
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSendPhoneCode} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#150B42] mb-1.5">
                      Mobile number
                    </label>
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      required
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-3 min-h-[46px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 min-h-[48px] rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold transition-colors shadow-xs cursor-pointer touch-manipulation"
                  >
                    Send code
                  </button>
                </form>
              )}

              <p className="text-center text-sm text-slate-600">
                New here?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('REGISTER');
                    setErrorMsg('');
                    setInfoMsg('');
                  }}
                  className="font-bold text-[#6D28D9] hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </p>

              {/* Divider + Demo Account Grid */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-[#150B42]">Try a demo account</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      For the client demo only. Remove before launch.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setErrorMsg('');
                      setInfoMsg('Demo data restored to default state.');
                    }}
                    className="text-[11px] font-bold text-[#6D28D9] hover:underline shrink-0 cursor-pointer touch-manipulation"
                  >
                    Reset demo data
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {ROLE_CARDS.map((card) => (
                    <button
                      key={card.accountId}
                      type="button"
                      onClick={() => handleQuickDemoLogin(card.accountId)}
                      className="px-3.5 py-3 min-h-[46px] rounded-xl border border-slate-200 bg-white hover:border-[#6D28D9] hover:bg-[#FAF9FE] text-left flex items-center gap-2.5 transition-all cursor-pointer touch-manipulation"
                    >
                      <span className="text-[#6D28D9] shrink-0">{card.icon}</span>
                      <span className="text-xs sm:text-[13px] font-bold text-[#150B42] truncate">
                        {card.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== 2. ENTER THE CODE (PHONE OTP) ==================== */}
          {mode === 'PHONE_OTP' && (
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => {
                  setMode('SIGN_IN');
                  setSignInMethod('PHONE');
                  setErrorMsg('');
                }}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6D28D9] hover:underline min-h-[36px] cursor-pointer touch-manipulation"
              >
                <ArrowLeft className="w-4 h-4" />
                Change number
              </button>

              <div>
                <h2 className="text-[28px] font-extrabold tracking-tight text-[#150B42]">
                  Enter the code
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  We sent a 6-digit code to {phoneInput}.
                </p>
              </div>

              <form onSubmit={handleVerifyPhoneOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#150B42] mb-1.5">
                    6-digit code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6 digits"
                    autoFocus
                    className="w-full px-3.5 py-3 min-h-[48px] rounded-xl border border-slate-300 bg-white text-base font-bold tracking-[0.2em] text-[#150B42] placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 min-h-[48px] rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold transition-colors shadow-xs cursor-pointer touch-manipulation"
                >
                  Verify and sign in
                </button>
              </form>

              <p className="text-center text-xs text-slate-500">
                {resendSeconds > 0 ? (
                  <>
                    Didn&apos;t get it? You can resend in 0:
                    {String(resendSeconds).padStart(2, '0')}.
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setResendSeconds(24);
                      setInfoMsg(`Verification code resent to ${phoneInput}.`);
                    }}
                    className="font-bold text-[#6D28D9] hover:underline cursor-pointer"
                  >
                    Resend code
                  </button>
                )}
              </p>
            </div>
          )}

          {/* ==================== 3. CREATE YOUR ACCOUNT ==================== */}
          {mode === 'REGISTER' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-[28px] font-extrabold tracking-tight text-[#150B42]">
                  Create your account
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  One account for jobs, professionals and companies.
                </p>
              </div>

              <div className="space-y-2.5">
                <div>
                  <p className="text-xs font-extrabold text-[#150B42]">What will you use it for?</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Choose one or more. You can add more later.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {ROLE_CARDS.map((card) => {
                    const active = selectedRoles.includes(card.role);
                    return (
                      <button
                        key={card.role}
                        type="button"
                        onClick={() => toggleRoleSelection(card.role)}
                        className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer touch-manipulation ${
                          active
                            ? 'border-[1.5px] border-[#6D28D9] bg-white shadow-xs'
                            : 'border-slate-200 bg-white hover:border-[#C4B5F7]'
                        }`}
                      >
                        <span className="text-[#6D28D9] mt-0.5 shrink-0">{card.icon}</span>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-[13px] font-extrabold text-[#150B42] leading-tight">
                            {card.label}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {card.registerDesc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#150B42] mb-1">Full name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      placeholder="Priya Sharma"
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#150B42] mb-1">
                      Mobile number
                    </label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="98765 43210"
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#150B42] mb-1">Email</label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#150B42] mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      required
                      minLength={8}
                      className="w-full pl-3.5 pr-11 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#150B42] p-1 cursor-pointer"
                    >
                      {showRegPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">At least 8 characters.</p>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 min-h-[48px] rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold transition-colors shadow-xs cursor-pointer touch-manipulation"
                >
                  Create account
                </button>
              </form>

              <p className="text-center text-[11px] text-slate-500 leading-relaxed">
                By creating an account you agree to the{' '}
                <Link href="/#verification" className="underline hover:text-[#150B42]">
                  Terms
                </Link>{' '}
                and{' '}
                <Link href="/#verification" className="underline hover:text-[#150B42]">
                  Privacy policy
                </Link>
                .
              </p>

              <p className="text-center text-sm text-slate-600">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('SIGN_IN');
                    setErrorMsg('');
                    setInfoMsg('');
                  }}
                  className="font-bold text-[#6D28D9] hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </p>
            </div>
          )}

          {/* ==================== 4. CHOOSE A WORKSPACE ==================== */}
          {mode === 'CHOOSE_WORKSPACE' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[28px] font-extrabold tracking-tight text-[#150B42]">
                  Choose a workspace
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Your account has more than one. You can switch any time from the menu.
                </p>
              </div>

              <div className="space-y-3">
                {workspaceOptions.map((roleKey) => {
                  const meta = ROLE_CARDS.find((c) => c.role === roleKey);
                  if (!meta) return null;
                  return (
                    <button
                      key={roleKey}
                      type="button"
                      onClick={() => handlePickWorkspace(roleKey)}
                      className="w-full p-4 rounded-2xl border border-slate-200 bg-white hover:border-[#6D28D9] hover:bg-[#FAF9FE] transition-all flex items-center justify-between gap-3.5 text-left cursor-pointer touch-manipulation"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#F3EEFF] text-[#6D28D9] flex items-center justify-center shrink-0">
                          {meta.icon}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-[#150B42]">{meta.label}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{meta.registerDesc}</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#150B42] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
