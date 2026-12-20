'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../context/AppContext';
import { WorkspaceRole } from '../../types';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  Briefcase,
  PlusCircle,
  UserCheck,
  Search,
  Building,
  Layers,
  CheckCircle2,
  ArrowRight,
  LogOut,
  KeyRound
} from 'lucide-react';

const ROLE_OPTIONS: {
  role: WorkspaceRole;
  title: string;
  subtitle: string;
  icon: React.ElementType;
}[] = [
  { role: 'CANDIDATE', title: 'Job Seeker', subtitle: 'Find & apply for CA/CS/CMA/Finance roles', icon: Briefcase },
  { role: 'RECRUITER', title: 'Recruiter / Employer', subtitle: 'Post jobs & manage ATS candidate pipeline', icon: PlusCircle },
  { role: 'PROFESSIONAL', title: 'Professional', subtitle: 'CA/CS/CMA directory profile & consulting', icon: UserCheck },
  { role: 'COMPANY_BUYER', title: 'Company Buyer', subtitle: 'Discover entities, submit enquiries & LOIs', icon: Search },
  { role: 'COMPANY_SELLER', title: 'Company Seller', subtitle: 'List Pvt Ltd / LLP & manage NDA vault', icon: Building },
  { role: 'CUSTOMER', title: 'Customer / Client', subtitle: 'Hire CA/CS/CMA professionals for services', icon: UserCheck },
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
    logout
  } = useApp();

  const [mode, setMode] = useState<'SIGN_IN' | 'REGISTER'>('SIGN_IN');

  // Sign-In state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Register state
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [icaiNumber, setIcaiNumber] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<WorkspaceRole[]>(['CANDIDATE']);
  const [highlightedRole, setHighlightedRole] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('mode') === 'register') {
        setMode('REGISTER');
      }
      const roleParam = params.get('role')?.toUpperCase();
      if (roleParam) {
        const matched = demoAccounts.find(acc => acc.badge === roleParam || acc.user.activeWorkspace === roleParam);
        if (matched) {
          setMode('SIGN_IN');
          setEmail(matched.email);
          setPassword(matched.password);
          setHighlightedRole(matched.id);
        }
      }
    }
  }, [demoAccounts]);

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const result = loginWithCredentials(email, password);
    if (!result.success) {
      setErrorMsg(result.error || 'Authentication failed.');
      return;
    }
    router.push(result.user?.activeWorkspace === 'CANDIDATE' ? '/jobs' : '/dashboard');
  };

  const handleQuickLogin = (accountId: string) => {
    const loggedInUser = loginWithDemoRole(accountId);
    if (loggedInUser) {
      router.push(loggedInUser.activeWorkspace === 'CANDIDATE' ? '/jobs' : '/dashboard');
    }
  };

  const handleFillCredentials = (demoEmail: string, demoPassword: string) => {
    setMode('SIGN_IN');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMsg('');
  };

  const toggleRoleSelection = (role: WorkspaceRole) => {
    setSelectedRoles(prev =>
      prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]
    );
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const result = registerAccount({
      fullName,
      email: regEmail,
      phone,
      password: regPassword,
      companyName,
      icaiNumber,
      selectedWorkspaces: selectedRoles
    });
    if (!result.success) {
      setErrorMsg(result.error || 'Could not create account.');
      return;
    }
    router.push('/dashboard');
  };

  const getRoleBadgeStyle = (badge: string) => {
    switch (badge) {
      case 'CANDIDATE':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'RECRUITER':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'PROFESSIONAL':
        return 'bg-violet-50 text-violet-700 border-violet-200';
      case 'COMPANY_BUYER':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'COMPANY_SELLER':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'CUSTOMER':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getRoleTopBorder = (badge: string) => {
    switch (badge) {
      case 'CANDIDATE':
        return 'border-t-4 border-t-blue-600';
      case 'RECRUITER':
        return 'border-t-4 border-t-emerald-500';
      case 'PROFESSIONAL':
        return 'border-t-4 border-t-violet-500';
      case 'COMPANY_BUYER':
        return 'border-t-4 border-t-amber-500';
      case 'COMPANY_SELLER':
        return 'border-t-4 border-t-rose-500';
      case 'CUSTOMER':
        return 'border-t-4 border-t-indigo-600';
      default:
        return 'border-t-4 border-t-blue-600';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20 pt-2">
      {/* Current Session Banner */}
      {isAuthenticated && (
        <div className="bg-[#F6F4FE] text-[#170D45] rounded-2xl p-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs border border-[#DDD6FB]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-[#0E9F6E] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#532BE2] uppercase tracking-wider">
                Currently Signed In ({currentUser.activeWorkspace.replace('_', ' ')})
              </p>
              <p className="text-sm font-extrabold text-[#170D45]">
                {currentUser.fullName} <span className="text-[#5D5B76] font-medium text-xs">({currentUser.email})</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-[#532BE2] hover:bg-[#431EC9] text-white text-xs font-bold transition-colors"
            >
              Go to Workspace
            </button>
            <button
              onClick={logout}
              className="flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F6F4FE] text-[#170D45] text-xs font-bold border border-[#DDD6FB] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Unified Sign In / Multi-Role Registration Form */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full overflow-hidden shadow-sm ring-1 ring-slate-200 shrink-0">
                <img src="/logo.jpg" alt="Tax Destinations" className="w-full h-full object-cover scale-105" />
              </div>
              <span className="inline-flex items-center space-x-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#532BE2] bg-[#F6F4FE] px-2.5 py-1 rounded-lg border border-[#DDD6FB]">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Unified Platform Access</span>
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 pt-1">
              {mode === 'SIGN_IN' ? 'Sign In to Tax Destinations' : 'Create Unified Account'}
            </h1>
            <p className="text-xs text-slate-500">
              {mode === 'SIGN_IN'
                ? 'Access your personalized role workspace or switch between multi-role dashboards.'
                : 'One account supports multiple roles—no duplicate sign-ups needed.'}
            </p>
          </div>

          {/* Auth Mode Switcher */}
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('SIGN_IN');
                setErrorMsg('');
              }}
              className={`py-2 rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                mode === 'SIGN_IN' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('REGISTER');
                setErrorMsg('');
              }}
              className={`py-2 rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                mode === 'REGISTER' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {mode === 'SIGN_IN' ? (
            <form onSubmit={handleSignInSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="e.g. recruiter@taxdestinations.in"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:outline-none text-base sm:text-xs font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter password (Demo: Password@123)"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:outline-none text-base sm:text-xs font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#532BE2] hover:bg-[#431EC9] text-white font-extrabold text-xs flex items-center justify-center space-x-2 shadow-sm transition-all"
              >
                <span>Sign In to Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="CA / Investor Name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+91 98xxx xxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-xs font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Work / Personal Email *</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  placeholder="name@firm.in"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-xs font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Organization / Firm</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={e => setCompanyName(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ICAI / ICSI / ICMAI No.</label>
                  <input
                    type="text"
                    value={icaiNumber}
                    onChange={e => setIcaiNumber(e.target.value)}
                    placeholder="Optional verification ID"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-xs font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={e => setRegPassword(e.target.value)}
                  placeholder="Create a secure password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Select Your Role(s) — Single Account Access *
                </label>
                <div className="space-y-2">
                  {ROLE_OPTIONS.map(opt => {
                    const Icon = opt.icon;
                    const isChecked = selectedRoles.includes(opt.role);
                    return (
                      <button
                        type="button"
                        key={opt.role}
                        onClick={() => toggleRoleSelection(opt.role)}
                        className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                          isChecked
                            ? 'bg-blue-50/70 border-blue-400 text-slate-900'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <Icon className={`w-4 h-4 shrink-0 ${isChecked ? 'text-blue-600' : 'text-slate-400'}`} />
                          <div>
                            <span className="block text-xs font-bold">{opt.title}</span>
                            <span className="block text-[10px] text-slate-500">{opt.subtitle}</span>
                          </div>
                        </div>
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center border ${
                            isChecked ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isChecked && <CheckCircle2 className="w-3 h-3" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#532BE2] hover:bg-[#431EC9] text-white font-extrabold text-xs flex items-center justify-center space-x-2 shadow-sm transition-all"
              >
                <span>Create Account &amp; Enter Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

        {/* RIGHT COLUMN: Separate Role Logins Directory */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-black text-[#170D45] flex items-center space-x-2">
                <Layers className="w-5 h-5 text-[#532BE2]" />
                <span>Separate Role Logins</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Each login opens only that person&apos;s dedicated workspace and data — nothing is mixed across roles.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {demoAccounts.map(acc => {
              const isCurrent = isAuthenticated && currentUser.email.toLowerCase() === acc.email.toLowerCase();
              const isHighlighted = highlightedRole === acc.id;
              return (
                <div
                  key={acc.id}
                  className={`bg-white rounded-2xl border p-5 space-y-3 transition-all flex flex-col justify-between ${getRoleTopBorder(acc.badge)} ${
                    isCurrent || isHighlighted ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md' : 'border-slate-200 shadow-2xs hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider border ${getRoleBadgeStyle(acc.badge)}`}>
                        {acc.badge}
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          Active Session
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">{acc.roleTitle}</h3>
                      <p className="text-xs font-semibold text-slate-600">{acc.headline}</p>
                    </div>

                    {/* Credentials Box */}
                    <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80 text-[11px] space-y-1 font-mono">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Email:</span>
                        <span className="font-bold text-slate-800 truncate">{acc.email}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Password:</span>
                        <span className="font-bold text-slate-800">{acc.password}</span>
                      </div>
                    </div>

                    <ul className="space-y-1 text-[11px] text-slate-600">
                      {acc.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-start space-x-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleFillCredentials(acc.email, acc.password)}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold transition-colors"
                    >
                      Fill Form
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickLogin(acc.id)}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#532BE2] hover:bg-[#431EC9] text-white text-xs font-extrabold flex items-center justify-center space-x-1.5 shadow-2xs transition-all"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>1-Click Sign In</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
