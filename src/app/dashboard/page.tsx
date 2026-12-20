'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '../../context/AppContext';
import { JobListing, CompanyListing, ProfessionalProfile } from '../../types';
import { RecruiterAtsBoard } from '../../components/RecruiterAtsBoard';
import { CentralInbox } from '../../components/CentralInbox';
import { CommunityQuestions } from '../../components/CommunityQuestions';
import { TopicChannels } from '../../components/TopicChannels';
import { JobCard } from '../../components/JobCard';
import { JobDetailsModal } from '../../components/JobDetailsModal';
import { PostJobModal } from '../../components/PostJobModal';
import { CandidateAvatar } from '../../components/Illustrations';
import { ProfessionalCard } from '../../components/ProfessionalCard';
import { MiniCvModal } from '../../components/MiniCvModal';
import { CompanyCard } from '../../components/CompanyCard';
import { CompanyDetailsModal } from '../../components/CompanyDetailsModal';
import { CompanyEnquiryModal } from '../../components/CompanyEnquiryModal';
import { CompanyCompareModal } from '../../components/CompanyCompareModal';
import { SellCompanyWizard } from '../../components/SellCompanyWizard';
import { BuyRequestModal } from '../../components/BuyRequestModal';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Building2, 
  Briefcase, 
  MessageSquare, 
  Lock, 
  Bookmark, 
  Bell, 
  UserCheck, 
  FileText, 
  Search, 
  Plus,
  Eye,
  Check,
  Send,
  Clock,
  ChevronRight,
  Filter,
  Zap,
  Sparkles,
  LogIn,
  KeyRound,
  Upload
} from 'lucide-react';
import { matchCompanyWithBuyers, matchJobWithProfessionals } from '../../lib/matchingEngine';

export default function DashboardPage() {
  const { 
    currentUser, 
    isAuthenticated,
    demoAccounts,
    loginWithDemoRole,
    logout,
    activeWorkspace, 
    switchWorkspace, 
    jobs, 
    companies, 
    applications, 
    withdrawApplication,
    candidateProfile,
    updateCandidateProfile,
    enquiries, 
    termSheets,
    buyRequests, 
    serviceRequirements,
    professionals,
    savedJobIds, 
    savedCompanyIds, 
    comparedCompanyIds,
    clearComparedCompanies,
    verifyListing,
    approveNdaAccess
  } = useApp();

  const [candidateSubTab, setCandidateSubTab] = useState<'APPLICATIONS' | 'PROFILE' | 'INBOX'>('APPLICATIONS');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(candidateProfile);
  const [recruiterSubTab, setRecruiterSubTab] = useState<'CANDIDATE_PROFILES' | 'ATS_BOARD' | 'POSTED_JOBS' | 'INBOX'>('CANDIDATE_PROFILES');
  const [professionalSubTab, setProfessionalSubTab] = useState<'MINI_CV' | 'SERVICES' | 'INVITATIONS' | 'COMMUNITY_QA' | 'TOPICS' | 'INBOX'>('MINI_CV');
  const [buyerSubTab, setBuyerSubTab] = useState<'ALL_COMPANIES' | 'ENQUIRIES' | 'SAVED_COMPANIES' | 'BUY_MANDATES' | 'INBOX'>('ALL_COMPANIES');
  const [sellerSubTab, setSellerSubTab] = useState<'MY_LISTINGS' | 'BUYER_REQUIREMENTS' | 'BUYER_BIDS' | 'ADMIN_VERIFICATION' | 'INBOX'>('MY_LISTINGS');

  // Role-specific interactive filters & modals
  const [jobSearch, setJobSearch] = useState('');
  const [candidateSearch, setCandidateSearch] = useState('');
  const [companySearch, setCompanySearch] = useState('');
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<ProfessionalProfile | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<CompanyListing | null>(null);
  const [enquiryCompany, setEnquiryCompany] = useState<CompanyListing | null>(null);
  const [isPostJobOpen, setIsPostJobOpen] = useState(false);
  const [isSellWizardOpen, setIsSellWizardOpen] = useState(false);
  const [isBuyRequestOpen, setIsBuyRequestOpen] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [inviteToast, setInviteToast] = useState<string | null>(null);

  useEffect(() => {
    setProfileDraft(candidateProfile);
  }, [candidateProfile]);

  useEffect(() => {
    const syncUrlTab = () => {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const tabParam = (params.get('networkTab') || params.get('tab') || '').toUpperCase();
        if (tabParam === 'REQUIREMENTS' && activeWorkspace === 'COMPANY_SELLER') {
          setSellerSubTab('BUYER_REQUIREMENTS');
        } else if (tabParam === 'COMMUNITY_QA' && activeWorkspace === 'PROFESSIONAL') {
          setProfessionalSubTab('COMMUNITY_QA');
        } else if (activeWorkspace === 'CANDIDATE') {
          if (tabParam === 'PROFILE') setCandidateSubTab('PROFILE');
          else if (tabParam === 'INBOX') setCandidateSubTab('INBOX');
          else if (tabParam === 'CREATE_PROFILE') {
            setCandidateSubTab('PROFILE');
            setIsEditingProfile(true);
          } else {
            setCandidateSubTab('APPLICATIONS');
          }
        }
      }
    };

    syncUrlTab();
    const handleCustomTabChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail?.toUpperCase();
      if (detail === 'PROFILE') {
        setCandidateSubTab('PROFILE');
        setIsEditingProfile(false);
      } else if (detail === 'INBOX') {
        setCandidateSubTab('INBOX');
      } else if (detail === 'APPLICATIONS') {
        setCandidateSubTab('APPLICATIONS');
      }
    };

    window.addEventListener('popstate', syncUrlTab);
    window.addEventListener('td-candidate-tab', handleCustomTabChange);
    return () => {
      window.removeEventListener('popstate', syncUrlTab);
      window.removeEventListener('td-candidate-tab', handleCustomTabChange);
    };
  }, [activeWorkspace]);

  const savedJobs = jobs.filter(j => savedJobIds.includes(j.id));
  const savedCompanies = companies.filter(c => savedCompanyIds.includes(c.id));
  const comparedCompanies = companies.filter(c => comparedCompanyIds.includes(c.id));

  // Role-scoped data slices (strict separation so roles never mix unrelated items)
  const myApplications = applications.filter(a => a.applicantId === currentUser.id);
  const myEnquiries = enquiries.filter(e => e.buyerId === currentUser.id);
  const myTermSheets = termSheets.filter(l => l.buyerId === currentUser.id);
  const myBuyRequests = buyRequests.filter(r => r.buyerId === currentUser.id);
  const mySellerCompanies = companies.filter(c => c.sellerId === currentUser.id);
  const sellerInboundEnquiries = enquiries.filter(e => mySellerCompanies.some(c => c.id === e.companyId));
  const myProfessionalProfile = professionals.find(p => p.userId === currentUser.id);

  const filteredDashboardJobs = jobs.filter(j =>
    j.title.toLowerCase().includes(jobSearch.toLowerCase()) ||
    j.companyName.toLowerCase().includes(jobSearch.toLowerCase()) ||
    j.location.toLowerCase().includes(jobSearch.toLowerCase()) ||
    j.skills.some(s => s.toLowerCase().includes(jobSearch.toLowerCase()))
  );

  const filteredDashboardCandidates = professionals.filter(p =>
    p.name.toLowerCase().includes(candidateSearch.toLowerCase()) ||
    p.title.toLowerCase().includes(candidateSearch.toLowerCase()) ||
    p.location.toLowerCase().includes(candidateSearch.toLowerCase()) ||
    p.skills.some(s => s.toLowerCase().includes(candidateSearch.toLowerCase()))
  );

  const filteredDashboardCompanies = companies.filter(c =>
    c.listingTitle.toLowerCase().includes(companySearch.toLowerCase()) ||
    c.industry.toLowerCase().includes(companySearch.toLowerCase()) ||
    c.registeredCity.toLowerCase().includes(companySearch.toLowerCase())
  );

  const handleInviteCandidate = (p: ProfessionalProfile) => {
    setInviteToast(`Invitation sent to ${p.name} via Tax Destinations platform inbox.`);
    setTimeout(() => setInviteToast(null), 3000);
  };

  const jobCandidateMatches = jobs.length > 0 && professionals.length > 0 ? matchJobWithProfessionals(jobs[0], professionals) : [];
  const companyBuyerMatches = companies.length > 0 && buyRequests.length > 0 ? matchCompanyWithBuyers(companies[0], buyRequests) : [];

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 space-y-6">
        <div className="bg-white rounded-3xl border border-[#E7E5F2] shadow-sm p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#F6F4FE] text-[#532BE2] flex items-center justify-center mx-auto border border-[#DDD6FB]">
            <KeyRound className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-[#170D45]">Sign In to Access Your Workspace</h1>
            <p className="text-xs sm:text-sm text-[#5D5B76] max-w-md mx-auto">
              Choose a role account below for instant access, or sign in with your credentials on the login page.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {demoAccounts.map(acc => (
              <button
                key={acc.id}
                onClick={() => loginWithDemoRole(acc.id)}
                className="px-3.5 py-2 rounded-xl bg-[#F6F4FE] hover:bg-[#EDE9FD] border border-[#DDD6FB] text-xs font-bold text-[#170D45] transition-colors"
              >
                {acc.roleTitle}
              </button>
            ))}
          </div>
          <div className="pt-2">
            <Link
              href="/login"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-[#532BE2] hover:bg-[#431EC9] text-white text-xs font-extrabold shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>Open Full Login &amp; Credentials Page</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // WORKSPACE 1: CANDIDATE (JOB SEEKER) — Clean Minimalist Portal
  // -------------------------------------------------------------
  if (activeWorkspace === 'CANDIDATE') {
    const ALL_SKILL_CHIPS = ['GST', 'Income tax', 'Audit', 'Costing', 'ROC filing', 'Excel', 'Tally', 'SAP'];

    const handleToggleDraftSkill = (skill: string) => {
      setProfileDraft(prev => ({
        ...prev,
        skills: prev.skills.includes(skill)
          ? prev.skills.filter(s => s !== skill)
          : [...prev.skills, skill]
      }));
    };

    const handleSaveCandidateProfile = (e: React.FormEvent) => {
      e.preventDefault();
      updateCandidateProfile(profileDraft);
      setIsEditingProfile(false);
    };

    const handleCertificateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        setProfileDraft(prev => ({
          ...prev,
          certificates: [...prev.certificates.filter(c => c !== file.name), file.name]
        }));
      }
    };

    const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        setProfileDraft(prev => ({
          ...prev,
          resumeFileName: file.name
        }));
      }
    };

    return (
      <div className="pb-20 pt-2">
        {/* SCREEN 1: MY APPLICATIONS */}
        {candidateSubTab === 'APPLICATIONS' && (
          <div className="max-w-[560px] mx-auto space-y-5">
            <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">My applications</h1>

            {myApplications.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E7E5F2] p-8 text-center space-y-3 shadow-card">
                <p className="text-xs text-[#5D5B76]">You have no active job applications.</p>
                <Link
                  href="/jobs"
                  className="inline-block px-5 py-2 rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white text-xs font-bold"
                >
                  Find jobs
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myApplications.map(app => (
                  <div
                    key={app.id}
                    className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3.5 shadow-card"
                  >
                    <div>
                      <h2 className="text-sm font-extrabold text-[#170D45]">{app.jobTitle}</h2>
                      <p className="text-xs text-[#5D5B76] mt-0.5">
                        {app.companyName}{app.companyCity ? `, ${app.companyCity}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="inline-block px-3 py-1 rounded-full bg-[#D9F3E9] text-[#0E7A56] text-[11px] font-bold">
                        {app.recruiterStatusLabel || 'Viewed by recruiter'}
                      </span>

                      <button
                        type="button"
                        onClick={() => withdrawApplication(app.id)}
                        className="text-xs font-bold text-[#532BE2] hover:underline"
                      >
                        Withdraw
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SCREEN 2 & SCREEN 4: MY PROFILE (VIEW + CREATE / EDIT FORM) */}
        {candidateSubTab === 'PROFILE' && !isEditingProfile && (
          <div className="max-w-[560px] mx-auto space-y-4">
            {/* Header Summary Card */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 flex items-center justify-between gap-3 shadow-card">
              <div className="flex items-center space-x-3.5 min-w-0">
                <CandidateAvatar className="w-12 h-12" />
                <div className="min-w-0">
                  <h1 className="text-base font-extrabold text-[#170D45] truncate">
                    {candidateProfile.fullName}
                  </h1>
                  <p className="text-xs text-[#5D5B76] truncate">
                    {candidateProfile.course}, {candidateProfile.city}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditingProfile(true)}
                className="px-4 py-1.5 rounded-full border border-[#532BE2] text-[#532BE2] hover:bg-[#F6F4FE] text-xs font-bold shrink-0 transition-colors"
              >
                Edit profile
              </button>
            </div>

            {/* Contact Card */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-2.5 shadow-card">
              <h2 className="text-xs font-extrabold text-[#170D45]">Contact</h2>
              <div className="divide-y divide-[#F0EEF8] text-xs">
                <div className="py-2 flex items-center">
                  <span className="w-28 text-[#5D5B76] shrink-0">Phone</span>
                  <span className="font-bold text-[#170D45]">{candidateProfile.phone}</span>
                </div>
                <div className="py-2 flex items-center">
                  <span className="w-28 text-[#5D5B76] shrink-0">Email</span>
                  <span className="font-bold text-[#170D45]">{candidateProfile.email}</span>
                </div>
              </div>
            </div>

            {/* Looking for Card */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-2.5 shadow-card">
              <h2 className="text-xs font-extrabold text-[#170D45]">Looking for</h2>
              <div className="divide-y divide-[#F0EEF8] text-xs">
                <div className="py-2 flex items-center">
                  <span className="w-28 text-[#5D5B76] shrink-0">Job type</span>
                  <span className="font-bold text-[#170D45]">{candidateProfile.jobType}</span>
                </div>
                <div className="py-2 flex items-center">
                  <span className="w-28 text-[#5D5B76] shrink-0">Role</span>
                  <span className="font-bold text-[#170D45]">{candidateProfile.role}</span>
                </div>
                <div className="py-2 flex items-center">
                  <span className="w-28 text-[#5D5B76] shrink-0">City</span>
                  <span className="font-bold text-[#170D45]">{candidateProfile.preferredCity}</span>
                </div>
              </div>
            </div>

            {/* Qualification Card */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-2.5 shadow-card">
              <h2 className="text-xs font-extrabold text-[#170D45]">Qualification</h2>
              <div className="divide-y divide-[#F0EEF8] text-xs">
                <div className="py-2 flex items-center">
                  <span className="w-28 text-[#5D5B76] shrink-0">Course</span>
                  <span className="font-bold text-[#170D45]">{candidateProfile.course}</span>
                </div>
                <div className="py-2 flex items-center">
                  <span className="w-28 text-[#5D5B76] shrink-0">Registration</span>
                  <span className="font-bold text-[#170D45]">{candidateProfile.registrationNumber}</span>
                </div>
                <div className="py-2 flex items-center">
                  <span className="w-28 text-[#5D5B76] shrink-0">Experience</span>
                  <span className="font-bold text-[#170D45]">{candidateProfile.experience}</span>
                </div>
              </div>
            </div>

            {/* Skills Card */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
              <h2 className="text-xs font-extrabold text-[#170D45]">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {candidateProfile.skills.map(skill => (
                  <span
                    key={skill}
                    className="px-3.5 py-1 rounded-full bg-[#EFEAFE] text-[#170D45] text-[11px] font-bold"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Certificates Card */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
              <h2 className="text-xs font-extrabold text-[#170D45]">Certificates</h2>
              <div className="space-y-2">
                {candidateProfile.certificates.map(cert => (
                  <div
                    key={cert}
                    className="bg-[#F6F4FE] rounded-xl px-4 py-3 flex items-center space-x-2.5 text-xs font-bold text-[#170D45]"
                  >
                    <FileText className="w-4 h-4 text-[#532BE2] shrink-0" />
                    <span>{cert}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Resume Card */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
              <h2 className="text-xs font-extrabold text-[#170D45]">Resume</h2>
              <div className="bg-[#F6F4FE] rounded-xl px-4 py-3 flex items-center space-x-2.5 text-xs font-bold text-[#170D45]">
                <FileText className="w-4 h-4 text-[#532BE2] shrink-0" />
                <span>{candidateProfile.resumeFileName}</span>
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 4: CREATE / EDIT YOUR PROFILE */}
        {candidateSubTab === 'PROFILE' && isEditingProfile && (
          <form onSubmit={handleSaveCandidateProfile} className="max-w-[560px] mx-auto space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">Create your profile</h1>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="text-xs font-bold text-[#5D5B76] hover:text-[#170D45]"
              >
                Cancel
              </button>
            </div>

            {/* Contact Inputs */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3.5 shadow-card">
              <h2 className="text-xs font-extrabold text-[#170D45]">Contact</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1">Full name</label>
                  <input
                    type="text"
                    value={profileDraft.fullName}
                    onChange={e => setProfileDraft({ ...profileDraft, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1">Phone number</label>
                  <input
                    type="tel"
                    value={profileDraft.phone}
                    onChange={e => setProfileDraft({ ...profileDraft, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1">Email</label>
                  <input
                    type="email"
                    value={profileDraft.email}
                    onChange={e => setProfileDraft({ ...profileDraft, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1">City</label>
                  <input
                    type="text"
                    value={profileDraft.city}
                    onChange={e => setProfileDraft({ ...profileDraft, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Looking for Inputs */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3.5 shadow-card">
              <h2 className="text-xs font-extrabold text-[#170D45]">Looking for</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1">Job type</label>
                  <select
                    value={profileDraft.jobType}
                    onChange={e => setProfileDraft({ ...profileDraft, jobType: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                  >
                    <option value="">Choose</option>
                    <option value="Articleship">Articleship</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1">Role</label>
                  <input
                    type="text"
                    value={profileDraft.role}
                    onChange={e => setProfileDraft({ ...profileDraft, role: e.target.value })}
                    placeholder="Audit assistant"
                    className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1">Preferred city</label>
                  <input
                    type="text"
                    value={profileDraft.preferredCity}
                    onChange={e => setProfileDraft({ ...profileDraft, preferredCity: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Qualification Inputs */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3.5 shadow-card">
              <h2 className="text-xs font-extrabold text-[#170D45]">Qualification</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1">Course</label>
                  <select
                    value={profileDraft.course}
                    onChange={e => setProfileDraft({ ...profileDraft, course: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                  >
                    <option value="">Choose</option>
                    <option value="CMA Intermediate">CMA Intermediate</option>
                    <option value="CMA Qualified">CMA Qualified</option>
                    <option value="CA Intermediate">CA Intermediate</option>
                    <option value="CA Qualified">CA Qualified</option>
                    <option value="CS Executive">CS Executive</option>
                    <option value="CS Professional">CS Professional</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1">Experience</label>
                  <select
                    value={profileDraft.experience}
                    onChange={e => setProfileDraft({ ...profileDraft, experience: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                  >
                    <option value="">Choose</option>
                    <option value="Fresher">Fresher</option>
                    <option value="1-3 years">1–3 years</option>
                    <option value="3-5 years">3–5 years</option>
                    <option value="5+ years">5+ years</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1">Registration number</label>
                  <input
                    type="text"
                    value={profileDraft.registrationNumber}
                    onChange={e => setProfileDraft({ ...profileDraft, registrationNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Skills Selector Pills */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
              <h2 className="text-xs font-extrabold text-[#170D45]">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {ALL_SKILL_CHIPS.map(skill => {
                  const isActive = profileDraft.skills.includes(skill);
                  return (
                    <button
                      type="button"
                      key={skill}
                      onClick={() => handleToggleDraftSkill(skill)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        isActive
                          ? 'bg-[#EFEAFE] border-[#532BE2] text-[#532BE2] font-bold'
                          : 'bg-white border-[#D9D4F0] text-[#170D45] hover:bg-[#F6F4FE]'
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Certificates Upload */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
              <h2 className="text-xs font-extrabold text-[#170D45]">Certificates</h2>
              {profileDraft.certificates.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {profileDraft.certificates.map(c => (
                    <span key={c} className="text-[11px] font-bold bg-[#F6F4FE] text-[#170D45] px-3 py-1 rounded-lg">
                      {c}
                    </span>
                  ))}
                </div>
              )}
              <label className="w-full py-3 rounded-xl border border-dashed border-[#A894F2] bg-[#FAF9FE] hover:bg-[#F3F0FE] text-xs font-bold text-[#532BE2] flex items-center justify-center space-x-2 cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                <span>Upload certificate</span>
                <input type="file" accept=".pdf,.png,.jpg" onChange={handleCertificateUpload} className="hidden" />
              </label>
            </div>

            {/* Resume Upload */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
              <h2 className="text-xs font-extrabold text-[#170D45]">Resume</h2>
              {profileDraft.resumeFileName && (
                <div className="text-[11px] font-bold bg-[#F6F4FE] text-[#170D45] px-3 py-1.5 rounded-lg inline-block">
                  Selected: {profileDraft.resumeFileName}
                </div>
              )}
              <label className="w-full py-3 rounded-xl border border-dashed border-[#A894F2] bg-[#FAF9FE] hover:bg-[#F3F0FE] text-xs font-bold text-[#532BE2] flex items-center justify-center space-x-2 cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                <span>Upload resume</span>
                <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} className="hidden" />
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-sm transition-colors"
            >
              Save profile
            </button>
          </form>
        )}

        {/* MESSAGES */}
        {candidateSubTab === 'INBOX' && (
          <div className="max-w-[760px] mx-auto">
            <CentralInbox scope="JOBS" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 pt-2 px-4 sm:px-6">
      
      {/* Top Banner & Dynamic Role Switcher Bar */}
      <div className="bg-gradient-to-r from-[#170D45] via-[#2A1878] to-[#532BE2] text-white rounded-3xl p-6 sm:p-8 shadow-md space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-white text-[#532BE2] text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
                Active Role: {activeWorkspace.replace('_', ' ')}
              </span>
              {currentUser.isIdentityVerified && (
                <span className="flex items-center space-x-1 text-xs text-white font-semibold bg-[#0E9F6E]/90 px-2.5 py-0.5 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5 text-white" />
                  <span>{currentUser.icaiNumber ? `Verified (${currentUser.icaiNumber})` : 'Credential Verified'}</span>
                </span>
              )}
              <Link
                href="/login"
                className="text-[11px] font-bold text-[#DDD6FB] hover:text-white underline underline-offset-2 ml-1"
              >
                Switch Role Login
              </Link>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 tracking-tight">
              Welcome, {currentUser.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-[#DDD6FB] mt-1">
              {currentUser.companyName ? `${currentUser.companyName} • ` : ''}
              Showing tools, pipelines, and listings adapted for your signed-in role.
            </p>
          </div>

          {/* Quick Role / Workspace Tabs inside Banner (only enabled workspaces for this account) */}
          {currentUser.availableWorkspaces.length > 1 ? (
            <div className="w-full md:w-auto bg-white/10 p-1.5 rounded-2xl border border-white/15 flex items-center justify-between sm:justify-start space-x-1 overflow-x-auto no-scrollbar">
              {currentUser.availableWorkspaces.map(ws => (
                <button
                  key={ws}
                  onClick={() => switchWorkspace(ws)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    activeWorkspace === ws
                      ? 'bg-[#F6B519] text-[#170D45] shadow-md scale-105'
                      : 'text-[#DDD6FB] hover:text-white hover:bg-white/10'
                  }`}
                >
                  {ws === 'CANDIDATE' && 'Job Seeker'}
                  {ws === 'RECRUITER' && 'Recruiter'}
                  {ws === 'PROFESSIONAL' && 'Professional'}
                  {ws === 'COMPANY_BUYER' && 'Buyer'}
                  {ws === 'COMPANY_SELLER' && 'Seller'}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center space-x-2 shrink-0">
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-xl bg-white text-[#170D45] hover:bg-[#F6F4FE] text-xs font-extrabold shadow-xs flex items-center space-x-1.5"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#532BE2]" />
                <span>Switch Role</span>
              </Link>
              <button
                onClick={logout}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ⚡ Role-Specific AI Smart Match Banner (Crisp White Card with Amber & Emerald Accents) */}
      <div className="bg-white border border-slate-200 border-t-4 border-t-amber-500 rounded-3xl p-5 text-slate-900 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0 shadow-xs">
            <Zap className="w-5 h-5 text-amber-600 fill-amber-500" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-blue-600 text-white px-2 py-0.5 rounded">
                ⚡ Role-Matched Insights
              </span>
              <span className="text-xs text-slate-500 font-medium">Filtered strictly for {activeWorkspace.replace('_', ' ')}</span>
            </div>
            <h3 className="text-sm font-extrabold text-slate-900 mt-1">
              {activeWorkspace === 'RECRUITER' && `${jobCandidateMatches[0]?.matchScore || 95}% AI Match with ${professionals.length} Verified Candidates`}
              {activeWorkspace === 'PROFESSIONAL' && `${serviceRequirements.length} Active Virtual CFO & Consulting Mandates`}
              {activeWorkspace === 'COMPANY_BUYER' && `${companyBuyerMatches[0]?.matchScore || 92}% Acquisition Overlap Across ${companies.length} Listed Entities`}
              {activeWorkspace === 'COMPANY_SELLER' && `${buyRequests.length} Active Buyer Requirements Matching Your Entity Category`}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              {activeWorkspace === 'RECRUITER' && 'Review candidate Mini-CVs, post new openings, and advance applicants.'}
              {activeWorkspace === 'PROFESSIONAL' && 'Respond to retainership invitations and technical peer discussions.'}
              {activeWorkspace === 'COMPANY_BUYER' && (companyBuyerMatches[0]?.matchReasons.slice(0, 2).join(' • ') || 'Inspect company ROC/GST compliance, financials & NDA vaults.')}
              {activeWorkspace === 'COMPANY_SELLER' && 'Manage your entities for sale, inspect buyer mandates & grant NDA vault access.'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-xs text-emerald-700 font-extrabold bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
            ✓ Isolated Role View
          </span>
        </div>
      </div>

      {/* -------------------------------------------------------------
          WORKSPACE 2: RECRUITER / EMPLOYER
      ------------------------------------------------------------- */}
      {activeWorkspace === 'RECRUITER' && (
        <div className="space-y-6">
          {inviteToast && (
            <div className="bg-blue-600 text-white p-3.5 rounded-2xl shadow-md flex items-center justify-between text-xs font-extrabold">
              <span className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{inviteToast}</span>
              </span>
              <button onClick={() => setInviteToast(null)} className="text-white/80 hover:text-white">Dismiss</button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="bg-white rounded-2xl p-1.5 border border-slate-200 shadow-2xs flex items-center space-x-2 overflow-x-auto no-scrollbar touch-pan-x flex-1">
              <button
                onClick={() => setRecruiterSubTab('CANDIDATE_PROFILES')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                  recruiterSubTab === 'CANDIDATE_PROFILES' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Candidate Profiles ({professionals.length})
              </button>

              <button
                onClick={() => setRecruiterSubTab('ATS_BOARD')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                  recruiterSubTab === 'ATS_BOARD' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Candidate ATS Pipeline
              </button>

              <button
                onClick={() => setRecruiterSubTab('POSTED_JOBS')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                  recruiterSubTab === 'POSTED_JOBS' ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Posted Jobs ({jobs.length})
              </button>

              <button
                onClick={() => setRecruiterSubTab('INBOX')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                  recruiterSubTab === 'INBOX' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Applicant Inbox
              </button>
            </div>

            <button
              onClick={() => setIsPostJobOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center space-x-1.5 shadow-sm shrink-0 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Post New Job</span>
            </button>
          </div>

          {recruiterSubTab === 'CANDIDATE_PROFILES' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Verified Candidate &amp; Talent Profiles</h3>
                  <p className="text-xs text-slate-500">Review credentials, Mini-CV experience, and invite qualified professionals to your roles</p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={candidateSearch}
                    onChange={e => setCandidateSearch(e.target.value)}
                    placeholder="Search CA, CS, CMA, Audit, GST..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-base sm:text-xs font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDashboardCandidates.map(profile => (
                  <ProfessionalCard
                    key={profile.id}
                    profile={profile}
                    onContact={setSelectedProfile}
                  />
                ))}
              </div>
            </div>
          )}

          {recruiterSubTab === 'ATS_BOARD' && <RecruiterAtsBoard />}

          {recruiterSubTab === 'POSTED_JOBS' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">Manage Employer Job Listings</h3>
                <button
                  onClick={() => setIsPostJobOpen(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs flex items-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Post Job</span>
                </button>
              </div>
              <div className="space-y-3">
                {jobs.map(job => (
                  <div key={job.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                    <div>
                      <span className="font-bold text-slate-900 text-sm block">{job.title}</span>
                      <span className="text-slate-500">{job.companyName} • {job.location} • Posted {job.postedAt}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="bg-blue-100 text-blue-800 font-extrabold px-3 py-1 rounded-full text-xs">
                        {job.applicationsCount} Applicants
                      </span>
                      <span className="bg-slate-200 text-slate-700 font-bold px-2.5 py-0.5 rounded text-[10px]">
                        {job.verificationStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recruiterSubTab === 'INBOX' && <CentralInbox scope="JOBS" />}
        </div>
      )}

      {/* -------------------------------------------------------------
          WORKSPACE 3: PROFESSIONAL (MINI-CV & DIRECT HIRE)
      ------------------------------------------------------------- */}
      {activeWorkspace === 'PROFESSIONAL' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-1.5 border border-slate-200 shadow-2xs flex items-center space-x-2 overflow-x-auto no-scrollbar touch-pan-x">
            <button
              onClick={() => setProfessionalSubTab('MINI_CV')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                professionalSubTab === 'MINI_CV' ? 'bg-blue-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              My Mini-CV Profile
            </button>

            <button
              onClick={() => setProfessionalSubTab('SERVICES')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                professionalSubTab === 'SERVICES' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Service Mandates ({serviceRequirements.length})
            </button>

            <button
              onClick={() => setProfessionalSubTab('INVITATIONS')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                professionalSubTab === 'INVITATIONS' ? 'bg-purple-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Inbound Invitations
            </button>

            <button
              onClick={() => setProfessionalSubTab('COMMUNITY_QA')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                professionalSubTab === 'COMMUNITY_QA' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Technical Q&amp;A
            </button>

            <button
              onClick={() => setProfessionalSubTab('TOPICS')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                professionalSubTab === 'TOPICS' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Topic Channels
            </button>

            <button
              onClick={() => setProfessionalSubTab('INBOX')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                professionalSubTab === 'INBOX' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Direct Client Inbox
            </button>
          </div>

          {professionalSubTab === 'MINI_CV' && (
            <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-violet-500 p-6 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <span className="px-2.5 py-1 rounded bg-violet-100 text-violet-800 text-[10px] font-extrabold uppercase tracking-wider">
                    {myProfessionalProfile?.title || 'Verified Finance & Compliance Professional'}
                  </span>
                  <h2 className="text-xl font-black text-slate-900 mt-2">{currentUser.fullName}</h2>
                  <p className="text-xs text-slate-500">
                    {currentUser.companyName} {currentUser.icaiNumber ? `• Membership ID: ${currentUser.icaiNumber}` : ''}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-600 text-white font-extrabold text-xs flex items-center space-x-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verified Professional</span>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <h4 className="font-extrabold text-slate-900">Key Expertise &amp; Skills</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {(myProfessionalProfile?.skills || ['ROC Filings', 'Companies Act 2013', 'SEBI Compliance', 'Secretarial Audit', 'Mergers']).map(s => (
                      <span key={s} className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <h4 className="font-extrabold text-slate-900">Availability &amp; Retainership</h4>
                  <p className="text-slate-600">
                    {myProfessionalProfile?.bio || 'Available for Part-Time Advisory, Secretarial Audits, & Virtual CFO Retainerships.'}
                  </p>
                  <span className="inline-block text-[10px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    ✓ Open to Platform Enquiries
                  </span>
                </div>
              </div>
            </div>
          )}

          {professionalSubTab === 'SERVICES' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900">Active Professional Service Mandates</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {serviceRequirements.map(srv => (
                  <div key={srv.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
                    <div className="flex justify-between items-start">
                      <span className="font-extrabold text-slate-900 text-sm">{srv.serviceType}</span>
                      <span className="font-extrabold text-violet-700 bg-violet-50 px-2.5 py-1 rounded-lg border border-violet-200">
                        {srv.budgetDisplay}
                      </span>
                    </div>
                    <p className="text-slate-600">{srv.industry} • {srv.location}</p>
                    <p className="text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">{srv.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {professionalSubTab === 'INVITATIONS' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900">Recruiter &amp; Client Direct Invitations</h3>
              <div className="space-y-3">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">Solenis GSS India - Secretarial &amp; Compliance Retainership</span>
                    <span className="text-slate-500">Inbound request for quarterly board compliance &amp; FEMA advisory.</span>
                  </div>
                  <button
                    onClick={() => setProfessionalSubTab('INBOX')}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded-xl font-bold"
                  >
                    Respond
                  </button>
                </div>
              </div>
            </div>
          )}

          {professionalSubTab === 'COMMUNITY_QA' && <CommunityQuestions />}
          {professionalSubTab === 'TOPICS' && <TopicChannels />}
          {professionalSubTab === 'INBOX' && <CentralInbox scope="JOBS" />}
        </div>
      )}

      {/* -------------------------------------------------------------
          WORKSPACE 4: COMPANY BUYER (ACQUISITION)
      ------------------------------------------------------------- */}
      {activeWorkspace === 'COMPANY_BUYER' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="bg-white rounded-2xl p-1.5 border border-slate-200 shadow-2xs flex items-center space-x-2 overflow-x-auto no-scrollbar touch-pan-x flex-1">
              <button
                onClick={() => setBuyerSubTab('ALL_COMPANIES')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                  buyerSubTab === 'ALL_COMPANIES' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                All Companies for Sale ({companies.length})
              </button>

              <button
                onClick={() => setBuyerSubTab('ENQUIRIES')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                  buyerSubTab === 'ENQUIRIES' ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                My Enquiries &amp; Bids ({myEnquiries.length})
              </button>

              <button
                onClick={() => setBuyerSubTab('SAVED_COMPANIES')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                  buyerSubTab === 'SAVED_COMPANIES' ? 'bg-blue-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Saved ({savedCompanies.length})
              </button>

              <button
                onClick={() => setBuyerSubTab('BUY_MANDATES')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 touch-manipulation ${
                  buyerSubTab === 'BUY_MANDATES' ? 'bg-blue-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                My Mandates ({myBuyRequests.length})
              </button>

              <button
                onClick={() => setBuyerSubTab('INBOX')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  buyerSubTab === 'INBOX' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Seller Inbox
              </button>
            </div>

            <button
              onClick={() => setIsBuyRequestOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs flex items-center justify-center space-x-1.5 shadow-sm shrink-0 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Post Buy Mandate</span>
            </button>
          </div>

          {buyerSubTab === 'ALL_COMPANIES' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">All Companies Available for Acquisition</h3>
                  <p className="text-xs text-slate-500">Click any listing to inspect full company details, compliance status, financials, NDA vault &amp; LOI builder</p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={companySearch}
                    onChange={e => setCompanySearch(e.target.value)}
                    placeholder="Filter industry, city, or entity..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-base sm:text-xs font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDashboardCompanies.map(comp => (
                  <CompanyCard
                    key={comp.id}
                    company={comp}
                    onSelect={setSelectedCompany}
                    onEnquire={setEnquiryCompany}
                  />
                ))}
              </div>
            </div>
          )}

          {buyerSubTab === 'ENQUIRIES' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900">My Acquisition Enquiries &amp; Document Access Requests</h3>
              <div className="space-y-3">
                {myEnquiries.map(enq => (
                  <div key={enq.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                    <div>
                      <span className="font-extrabold text-slate-900 text-sm block">{enq.companyTitle}</span>
                      <span className="text-slate-500">Proposed Price: {enq.proposedPrice || 'Market Asking'} • Submitted {enq.submittedAt}</span>
                      <p className="text-slate-600 mt-1 italic">"{enq.message}"</p>
                    </div>
                    <span className="px-3 py-1 rounded-full font-bold bg-amber-100 text-amber-900">
                      Status: {enq.status}
                    </span>
                  </div>
                ))}
              </div>

              {/* M&A Term Sheets Section */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center space-x-1.5">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>Submitted Non-Binding LOI Term Sheets ({myTermSheets.length})</span>
                </h4>
                {myTermSheets.map(loi => (
                  <div key={loi.id} className="p-4 bg-white text-slate-900 rounded-2xl border border-slate-200 border-t-4 border-t-amber-500 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs shadow-2xs">
                    <div>
                      <span className="font-extrabold text-slate-900 text-sm block">{loi.companyTitle}</span>
                      <span className="text-slate-700">Valuation Offer: <strong className="text-amber-700">{loi.proposedValuationDisplay}</strong> • Due Diligence: {loi.dueDiligenceDays} Days</span>
                      <p className="text-slate-600 mt-1">Escrow: {loi.escrowPercent}% • Earnout: {loi.earnoutStructure}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-900 border border-amber-200">
                      {loi.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {buyerSubTab === 'SAVED_COMPANIES' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900">Saved Companies for Sale</h3>
              {savedCompanies.map(c => (
                <div key={c.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                  <div>
                    <span className="font-extrabold text-slate-900 text-sm block">{c.listingTitle}</span>
                    <span className="text-slate-500">{c.registeredCity} • {c.askingPriceDisplay}</span>
                  </div>
                  <button
                    onClick={() => setSelectedCompany(c)}
                    className="px-3.5 py-1.5 bg-blue-900 hover:bg-blue-800 text-white rounded-xl font-bold"
                  >
                    View Company Details
                  </button>
                </div>
              ))}
            </div>
          )}

          {buyerSubTab === 'BUY_MANDATES' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900">My Published Acquisition Mandates</h3>
              {myBuyRequests.map(req => (
                <div key={req.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1">
                  <span className="font-bold text-slate-900 text-sm block">{req.preferredIndustry} Company Wanted</span>
                  <span className="text-slate-500">Budget Range: {req.budgetDisplay} | Preferred City: {req.preferredLocation}</span>
                  <p className="text-slate-600 italic">"{req.specificRequirements}"</p>
                </div>
              ))}
            </div>
          )}

          {buyerSubTab === 'INBOX' && <CentralInbox scope="COMPANIES" />}
        </div>
      )}

      {/* -------------------------------------------------------------
          WORKSPACE 5: COMPANY SELLER
      ------------------------------------------------------------- */}
      {activeWorkspace === 'COMPANY_SELLER' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="bg-white rounded-2xl p-1.5 border border-slate-200 shadow-2xs flex items-center space-x-2 overflow-x-auto no-scrollbar flex-1">
              <button
                onClick={() => setSellerSubTab('MY_LISTINGS')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  sellerSubTab === 'MY_LISTINGS' ? 'bg-rose-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                My Entities for Sale ({mySellerCompanies.length})
              </button>

              <button
                onClick={() => setSellerSubTab('BUYER_REQUIREMENTS')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  sellerSubTab === 'BUYER_REQUIREMENTS' ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                All Buyer Requirements ({buyRequests.length})
              </button>

              <button
                onClick={() => setSellerSubTab('BUYER_BIDS')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  sellerSubTab === 'BUYER_BIDS' ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Buyer Bids &amp; NDA ({sellerInboundEnquiries.length})
              </button>

              <button
                onClick={() => setSellerSubTab('ADMIN_VERIFICATION')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  sellerSubTab === 'ADMIN_VERIFICATION' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                ROC Verification
              </button>

              <button
                onClick={() => setSellerSubTab('INBOX')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  sellerSubTab === 'INBOX' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Buyer Inbox
              </button>
            </div>

            <button
              onClick={() => setIsSellWizardOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs flex items-center justify-center space-x-1.5 shadow-sm shrink-0 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Post My Company</span>
            </button>
          </div>

          {sellerSubTab === 'MY_LISTINGS' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">My Listed Entities for Sale</h3>
                  <p className="text-xs text-slate-500">Manage your company sale listings or post a new registered entity</p>
                </div>
                <button
                  onClick={() => setIsSellWizardOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs flex items-center space-x-1 self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>List Company for Sale</span>
                </button>
              </div>
              <div className="space-y-3">
                {mySellerCompanies.map(comp => (
                  <div key={comp.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                    <div>
                      <span className="font-extrabold text-slate-900 text-sm block">{comp.listingTitle}</span>
                      <span className="text-slate-500">Asking Price: {comp.askingPriceDisplay} • {comp.registeredCity} • {comp.enquiriesCount} Buyer Bids</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="px-3 py-1 rounded-full font-bold bg-blue-100 text-blue-800">
                        {comp.isVerified ? 'ROC Verified' : 'Pending Review'}
                      </span>
                      <button
                        onClick={() => setSelectedCompany(comp)}
                        className="px-3 py-1 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Preview of Active Buyer Requirements */}
              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-blue-50/70 p-4 rounded-2xl border border-blue-200">
                <div>
                  <span className="text-xs font-extrabold text-blue-950 block">
                    {buyRequests.length} Active Buyer Acquisition Requirements Available
                  </span>
                  <span className="text-[11px] text-blue-700">
                    Inspect buyer budgets, preferred sectors, and target locations directly.
                  </span>
                </div>
                <button
                  onClick={() => setSellerSubTab('BUYER_REQUIREMENTS')}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shrink-0"
                >
                  View All Buyer Requirements →
                </button>
              </div>
            </div>
          )}

          {sellerSubTab === 'BUYER_REQUIREMENTS' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Active Buyer Acquisition Requirements (Companies Wanted)</h3>
                  <p className="text-xs text-slate-500">Discover buyers actively searching for companies matching your entity profile and budget</p>
                </div>
                <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 self-start sm:self-auto">
                  {buyRequests.length} Active Mandates
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {buyRequests.map(req => (
                  <div key={req.id} className="p-5 bg-white text-slate-900 rounded-2xl border border-slate-200 border-t-4 border-t-amber-500 space-y-3 text-xs shadow-2xs">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          Company Wanted
                        </span>
                        <h4 className="text-sm font-extrabold text-slate-900 mt-1.5">{req.preferredIndustry} Entity</h4>
                      </div>
                      <span className="text-xs font-extrabold text-amber-900 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 shrink-0">
                        Budget: {req.budgetDisplay}
                      </span>
                    </div>

                    <div className="space-y-1 text-slate-700">
                      <p><strong className="text-slate-900">Buyer:</strong> {req.buyerName}</p>
                      <p><strong className="text-slate-900">Preferred Location:</strong> {req.preferredLocation} • Min Vintage: {req.minCompanyAgeYears} Years</p>
                      <p className="text-slate-700 italic bg-amber-50/40 p-3 rounded-xl border border-amber-100 mt-1.5">
                        "{req.specificRequirements}"
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">Posted {req.postedAt}</span>
                      <button
                        onClick={() => setSellerSubTab('INBOX')}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center space-x-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Respond via Platform</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {sellerSubTab === 'BUYER_BIDS' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900">Inbound Buyer Bids & Document Vault Requests</h3>
              <div className="space-y-3">
                {sellerInboundEnquiries.map(enq => (
                  <div key={enq.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                    <div>
                      <span className="font-extrabold text-slate-900 block">{enq.buyerName} ({enq.buyerPhone})</span>
                      <span className="text-slate-500">Proposed Price: {enq.proposedPrice} for "{enq.companyTitle}"</span>
                      <p className="text-slate-600 mt-1 italic">"{enq.message}"</p>
                    </div>

                    <div className="flex items-center space-x-2">
                      {enq.status === 'DOCUMENT_ACCESS_GRANTED' ? (
                        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-extrabold">
                          ✓ NDA Vault Access Granted
                        </span>
                      ) : (
                        <button
                          onClick={() => approveNdaAccess(enq.companyId)}
                          className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
                        >
                          Grant Confidential Vault Access
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {sellerSubTab === 'ADMIN_VERIFICATION' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-amber-600" />
                <h3 className="text-sm font-extrabold text-slate-900">My Entity ROC &amp; GST Verification Status</h3>
              </div>
              {mySellerCompanies.map(comp => (
                <div key={comp.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">{comp.listingTitle}</span>
                    <span className="text-slate-500">CIN: U72900TG2019PTC134012 | GSTIN: 36AAACX1234F1Z9</span>
                  </div>
                  {comp.isVerified ? (
                    <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-bold">
                      ✓ Verified
                    </span>
                  ) : (
                    <button
                      onClick={() => verifyListing(comp.id, 'COMPANY')}
                      className="px-4 py-1.5 rounded-xl bg-blue-600 text-white font-bold"
                    >
                      Approve Verification
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {sellerSubTab === 'INBOX' && <CentralInbox scope="COMPANIES" />}
        </div>
      )}

      {/* Floating Compare Banner */}
      {comparedCompanies.length > 0 && (
        <div className="fixed bottom-16 sm:bottom-6 left-1/2 transform -translate-x-1/2 z-40 bg-blue-900 text-white px-6 py-3 rounded-2xl shadow-2xl border border-blue-700 flex items-center space-x-4">
          <span className="text-xs font-bold text-sky-300">{comparedCompanies.length} Companies Selected</span>
          <button
            onClick={() => setIsCompareModalOpen(true)}
            className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
          >
            Compare Now
          </button>
          <button onClick={clearComparedCompanies} className="text-slate-400 hover:text-white text-xs">Clear</button>
        </div>
      )}

      {/* Role Action & Detail Modals */}
      <JobDetailsModal job={selectedJob} onClose={() => setSelectedJob(null)} />
      <PostJobModal isOpen={isPostJobOpen} onClose={() => setIsPostJobOpen(false)} />
      <MiniCvModal profile={selectedProfile} onClose={() => setSelectedProfile(null)} onInviteToJob={handleInviteCandidate} />
      <CompanyDetailsModal company={selectedCompany} onClose={() => setSelectedCompany(null)} onEnquire={setEnquiryCompany} />
      <CompanyEnquiryModal company={enquiryCompany} onClose={() => setEnquiryCompany(null)} />
      <CompanyCompareModal companies={comparedCompanies} isOpen={isCompareModalOpen} onClose={() => setIsCompareModalOpen(false)} />
      <SellCompanyWizard isOpen={isSellWizardOpen} onClose={() => setIsSellWizardOpen(false)} />
      <BuyRequestModal isOpen={isBuyRequestOpen} onClose={() => setIsBuyRequestOpen(false)} />

    </div>
  );
}
