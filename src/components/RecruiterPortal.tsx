'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { JobListing, ApplicationStage } from '../types';
import { QuickPostModal } from './QuickPostModal';
import {
  Briefcase,
  Users,
  Search,
  Building2,
  Plus,
  ShieldCheck,
  Pencil,
  Copy,
  Trash2,
  X,
  FileText,
  Bookmark,
  Check,
  ArrowLeft
} from 'lucide-react';

type RecruiterNavTab = 'JOBS' | 'APPLICANTS' | 'CANDIDATES' | 'COMPANY' | 'POST_JOBS';
type ApplicantFilterTab = 'ALL' | 'NEW' | 'SHORTLISTED' | 'INTERVIEW' | 'REJECTED';

interface DraftRole {
  uid: string;
  existingJobId?: string;
  title: string;
  jobType: 'Full-time' | 'Articleship' | 'Contract';
  openings: number;
  locations: string[];
  experience: string;
  pay: string;
  qualifications: string[];
  skills: string[];
  description: string;
}

const INITIAL_DRAFT_ROLES: DraftRole[] = [
  {
    uid: 'draft-1',
    title: 'CMA industrial trainee, FP&A',
    jobType: 'Articleship',
    openings: 4,
    locations: ['Hyderabad', 'Chennai'],
    experience: 'Fresher',
    pay: '₹30,000–35,000 a month',
    qualifications: ['CMA'],
    skills: ['FP&A', 'Costing', 'Excel'],
    description: 'FP&A cost department industrial training role.'
  },
  {
    uid: 'draft-2',
    title: 'Accounts executive',
    jobType: 'Full-time',
    openings: 6,
    locations: ['Hyderabad', 'Visakhapatnam', 'Bengaluru'],
    experience: '1 to 3 years',
    pay: '₹4–5 lakh a year',
    qualifications: ['B.Com', 'M.Com'],
    skills: ['Tally', 'GST'],
    description: ''
  }
];

const QUICK_CITIES = ['Chennai', 'Mumbai', 'Delhi', 'Pune', 'Kolkata'];
const QUICK_SKILLS = ['Excel', 'Audit', 'Income tax', 'Costing', 'ROC filing'];
const QUAL_OPTIONS = ['CA', 'CS', 'CMA', 'B.Com', 'M.Com', 'MBA Finance'];

export const RecruiterPortal: React.FC = () => {
  const router = useRouter();
  const {
    currentUser,
    logout,
    jobs,
    addJob,
    updateJob,
    toggleJobStatus,
    duplicateJob,
    applications,
    updateApplicationStage,
    markResumeDownloaded,
    professionals,
    savedCandidateIds,
    toggleSaveCandidate,
    companyLocations,
    addCompanyLocation,
    removeCompanyLocation,
    recruiterEmails,
    addRecruiterEmail,
    removeRecruiterEmail
  } = useApp();

  const [activeTab, setActiveTab] = useState<RecruiterNavTab>('JOBS');
  const [isQuickPostOpen, setIsQuickPostOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileApplicantDetailOpen, setMobileApplicantDetailOpen] = useState(false);
  const [mobileCandidateDetailOpen, setMobileCandidateDetailOpen] = useState(false);

  // Scoped Recruiter Jobs (posted by Meera / Solenis, fallback to top 3 if custom recruiter account)
  const myJobs = jobs.filter(j => j.posterId === currentUser.id || j.companyName.toLowerCase().includes('solenis'));
  const displayRecruiterJobs = myJobs.length > 0 ? myJobs : jobs.slice(0, 3);
  const myJobIds = new Set(displayRecruiterJobs.map(j => j.id));

  // Applicants scoped to recruiter's jobs
  const recruiterApplicants = applications.filter(app => myJobIds.has(app.jobId));

  // Applicants tab states
  const [appFilterTab, setAppFilterTab] = useState<ApplicantFilterTab>('ALL');
  const [appRoleFilter, setAppRoleFilter] = useState<string>('ALL');
  const [selectedApplicantId, setSelectedApplicantId] = useState<string>(
    recruiterApplicants[0]?.id || ''
  );
  const [appMessageInput, setAppMessageInput] = useState('');
  const [sentMessages, setSentMessages] = useState<Record<string, string[]>>({});

  // Candidates search states
  const [candSearch, setCandSearch] = useState('');
  const [candFilterChip, setCandFilterChip] = useState<string>('ALL');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(professionals[0]?.id || '');
  const [candMessageInput, setCandMessageInput] = useState('');

  // Company management inputs
  const [newCityInput, setNewCityInput] = useState('');
  const [newEmailInput, setNewEmailInput] = useState('');

  // Multi-role builder states
  const [draftRoles, setDraftRoles] = useState<DraftRole[]>(INITIAL_DRAFT_ROLES);
  const [expandedDraftUid, setExpandedDraftUid] = useState<string>('draft-2');
  const [cityInputMap, setCityInputMap] = useState<Record<string, string>>({});
  const [skillInputMap, setSkillInputMap] = useState<Record<string, string>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Counts for badges & tabs
  const newApplicantsCount = recruiterApplicants.filter(a => a.stage === 'APPLIED').length;
  const shortlistedCount = recruiterApplicants.filter(a => a.stage === 'SHORTLISTED').length;
  const interviewCount = recruiterApplicants.filter(a => a.stage === 'INTERVIEW').length;
  const openJobsCount = displayRecruiterJobs.filter(j => j.recruiterJobStatus !== 'CLOSED').length;

  const getApplicantStatusBadge = (stage: ApplicationStage) => {
    switch (stage) {
      case 'APPLIED':
        return { label: 'New', classes: 'bg-[#EFEAFE] text-[#532BE2]' };
      case 'SHORTLISTED':
        return { label: 'Shortlisted', classes: 'bg-[#D9F3E9] text-[#0E7A56]' };
      case 'INTERVIEW':
        return { label: 'Interview', classes: 'bg-[#FEF3C7] text-[#B47B08]' };
      case 'SELECTED':
        return { label: 'Selected', classes: 'bg-[#D9F3E9] text-[#0E7A56]' };
      case 'REJECTED':
        return { label: 'Rejected', classes: 'bg-[#F1F5F9] text-[#64748B]' };
    }
  };

  const filteredApplicants = recruiterApplicants.filter(app => {
    const matchesStage =
      appFilterTab === 'ALL' ||
      (appFilterTab === 'NEW' && app.stage === 'APPLIED') ||
      (appFilterTab === 'SHORTLISTED' && app.stage === 'SHORTLISTED') ||
      (appFilterTab === 'INTERVIEW' && app.stage === 'INTERVIEW') ||
      (appFilterTab === 'REJECTED' && app.stage === 'REJECTED');

    const matchesRole = appRoleFilter === 'ALL' || app.jobTitle === appRoleFilter;
    return matchesStage && matchesRole;
  });

  const activeApplicant =
    filteredApplicants.find(a => a.id === selectedApplicantId) || filteredApplicants[0] || null;

  const filteredCandidates = professionals.filter(p => {
    const q = candSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.title.toLowerCase().includes(q) ||
      p.skills.some(s => s.toLowerCase().includes(q)) ||
      p.location.toLowerCase().includes(q);

    const matchesChip =
      candFilterChip === 'ALL' ||
      p.primaryQualification === candFilterChip ||
      p.location.toLowerCase().includes(candFilterChip.toLowerCase());

    return matchesQ && matchesChip;
  });

  const activeCandidate =
    filteredCandidates.find(p => p.id === selectedCandidateId) || filteredCandidates[0] || null;

  const getInitials = (name: string) => {
    const cleaned = name.replace(/^(CA|CS|CMA)\s+/i, '');
    return cleaned
      .split(' ')
      .map(n => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  const handleDownloadResume = (name: string, appId?: string) => {
    if (appId) {
      markResumeDownloaded(appId);
    }
    if (typeof window === 'undefined') return;
    const blob = new Blob([`${name}\nVerified Finance & Tax Candidate Resume\nDownloaded via Tax Destinations Recruiter Portal.`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.replace(/\s+/g, '_')}_Resume.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded resume for ${name}${appId ? ' — shown to candidate' : ''}`);
  };

  const handleSendMessage = (targetId: string, recipientName: string, isCandidateTab = false) => {
    const text = isCandidateTab ? candMessageInput.trim() : appMessageInput.trim();
    if (!text) return;
    setSentMessages(prev => ({
      ...prev,
      [targetId]: [...(prev[targetId] || []), text]
    }));
    if (isCandidateTab) setCandMessageInput('');
    else setAppMessageInput('');
    showToast(`Message sent to ${recipientName}`);
  };

  // Multi-role builder helpers
  const updateDraftRole = (uid: string, patch: Partial<DraftRole>) => {
    setDraftRoles(prev => prev.map(d => (d.uid === uid ? { ...d, ...patch } : d)));
  };

  const handleAddDraftCity = (uid: string, city: string) => {
    const clean = city.trim();
    if (!clean) return;
    setDraftRoles(prev =>
      prev.map(d =>
        d.uid === uid && !d.locations.includes(clean)
          ? { ...d, locations: [...d.locations, clean] }
          : d
      )
    );
    setCityInputMap(prev => ({ ...prev, [uid]: '' }));
  };

  const handleRemoveDraftCity = (uid: string, city: string) => {
    setDraftRoles(prev =>
      prev.map(d => (d.uid === uid ? { ...d, locations: d.locations.filter(c => c !== city) } : d))
    );
  };

  const handleAddDraftSkill = (uid: string, skill: string) => {
    const clean = skill.trim();
    if (!clean) return;
    setDraftRoles(prev =>
      prev.map(d =>
        d.uid === uid && !d.skills.includes(clean)
          ? { ...d, skills: [...d.skills, clean] }
          : d
      )
    );
    setSkillInputMap(prev => ({ ...prev, [uid]: '' }));
  };

  const handleRemoveDraftSkill = (uid: string, skill: string) => {
    setDraftRoles(prev =>
      prev.map(d => (d.uid === uid ? { ...d, skills: d.skills.filter(s => s !== skill) } : d))
    );
  };

  const handleToggleDraftQual = (uid: string, qual: string) => {
    setDraftRoles(prev =>
      prev.map(d => {
        if (d.uid !== uid) return d;
        const exists = d.qualifications.includes(qual);
        return {
          ...d,
          qualifications: exists ? d.qualifications.filter(q => q !== qual) : [...d.qualifications, qual]
        };
      })
    );
  };

  const handleDuplicateDraft = (draft: DraftRole) => {
    const uid = `draft-${Date.now()}`;
    setDraftRoles(prev => [...prev, { ...draft, uid, existingJobId: undefined, title: `${draft.title} (Copy)` }]);
    setExpandedDraftUid(uid);
  };

  const handleDeleteDraft = (uid: string) => {
    if (draftRoles.length <= 1) return;
    const next = draftRoles.filter(d => d.uid !== uid);
    setDraftRoles(next);
    if (expandedDraftUid === uid && next[0]) {
      setExpandedDraftUid(next[0].uid);
    }
  };

  const handleAddAnotherRole = () => {
    const uid = `draft-${Date.now()}`;
    setDraftRoles(prev => [
      ...prev,
      {
        uid,
        title: '',
        jobType: 'Full-time',
        openings: 1,
        locations: ['Hyderabad'],
        experience: '1 to 3 years',
        pay: '₹6–8 lakh a year',
        qualifications: ['CA'],
        skills: ['Audit'],
        description: ''
      }
    ]);
    setExpandedDraftUid(uid);
  };

  const handleEditExistingJob = (job: JobListing) => {
    const uid = `edit-${job.id}`;
    const draft: DraftRole = {
      uid,
      existingJobId: job.id,
      title: job.title,
      jobType: job.jobType === 'Articleship' ? 'Articleship' : job.jobType === 'Contract' ? 'Contract' : 'Full-time',
      openings: job.openings || 1,
      locations: job.locations || job.location.split(',').map(s => s.trim()),
      experience: job.minExperienceYears === 0 ? 'Fresher' : `${job.minExperienceYears} to ${(job.minExperienceYears || 1) + 2} years`,
      pay: job.salaryDisplay,
      qualifications: job.qualification as string[],
      skills: job.skills,
      description: job.description
    };
    setDraftRoles([draft]);
    setExpandedDraftUid(uid);
    setActiveTab('POST_JOBS');
  };

  const handlePublishDrafts = () => {
    let publishedCount = 0;
    draftRoles.forEach(draft => {
      if (!draft.title.trim()) return;
      const locStr = draft.locations.join(', ') || 'Hyderabad';
      const minExp = draft.experience.toLowerCase().includes('fresher')
        ? 0
        : draft.experience.includes('1')
        ? 1
        : draft.experience.includes('3')
        ? 3
        : 5;

      if (draft.existingJobId) {
        updateJob(draft.existingJobId, {
          title: draft.title,
          jobType: draft.jobType,
          category: draft.jobType === 'Articleship' ? 'INTERNSHIP' : 'JOB',
          openings: draft.openings,
          locations: draft.locations,
          location: locStr,
          minExperienceYears: minExp,
          salaryDisplay: draft.pay,
          qualification: (draft.qualifications.length > 0 ? draft.qualifications : ['CA']) as JobListing['qualification'],
          skills: draft.skills,
          description: draft.description || `${draft.title} position at ${currentUser.companyName || 'Solenis GSS India Pvt Ltd'}.`
        });
      } else {
        addJob({
          title: draft.title,
          companyName: currentUser.companyName || 'Solenis GSS India Pvt Ltd',
          jobType: draft.jobType,
          category: draft.jobType === 'Articleship' ? 'INTERNSHIP' : 'JOB',
          openings: draft.openings,
          locations: draft.locations,
          location: locStr,
          minExperienceYears: minExp,
          salaryDisplay: draft.pay,
          qualification: (draft.qualifications.length > 0 ? draft.qualifications : ['CA']) as JobListing['qualification'],
          skills: draft.skills,
          description: draft.description || `${draft.title} position at ${currentUser.companyName || 'Solenis GSS India Pvt Ltd'}.`
        });
      }
      publishedCount++;
    });

    setDraftRoles(INITIAL_DRAFT_ROLES);
    setExpandedDraftUid('draft-2');
    setActiveTab('JOBS');
    showToast(`Published ${publishedCount} role${publishedCount === 1 ? '' : 's'} to Tax Destinations`);
  };

  const uniqueDraftLocationsCount = new Set(draftRoles.flatMap(d => d.locations)).size;
  const totalDraftOpenings = draftRoles.reduce((sum, d) => sum + (d.openings || 1), 0);

  const navItems: { id: RecruiterNavTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'JOBS', label: 'Jobs', icon: Briefcase },
    { id: 'APPLICANTS', label: 'Applicants', icon: Users, badge: newApplicantsCount > 0 ? newApplicantsCount : undefined },
    { id: 'CANDIDATES', label: 'Candidates', icon: Search },
    { id: 'COMPANY', label: 'Company', icon: Building2 }
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* ===================================================
          LEFT SIDEBAR (#150B42 Midnight Indigo)
         =================================================== */}
      <aside className="hidden md:flex md:w-[220px] shrink-0 bg-[#150B42] text-white flex-col justify-between p-4 sticky top-0 h-screen">
        <div className="space-y-5">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2.5 px-1 pt-1">
            <div className="w-7 h-7 rounded-full overflow-hidden ring-1 ring-white/20 shrink-0">
              <img src="/logo.jpg" alt="Tax Destinations" className="w-full h-full object-cover scale-105" />
            </div>
            <span className="text-sm font-extrabold tracking-tight text-white">Tax Destinations</span>
          </Link>

          {/* Primary White CTA Button */}
          <button
            type="button"
            onClick={() => {
              setDraftRoles(INITIAL_DRAFT_ROLES);
              setExpandedDraftUid('draft-2');
              setActiveTab('POST_JOBS');
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-[#F6F4FE] text-[#170D45] font-extrabold text-xs flex items-center justify-center space-x-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Post jobs</span>
          </button>

          {/* Nav Links */}
          <nav className="space-y-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-bold transition-colors ${
                    isActive
                      ? 'bg-[#2C2066] text-white'
                      : 'text-[#C8C2E6] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center space-x-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.5 rounded-md bg-[#F6B519] text-[#170D45] text-[10px] font-extrabold leading-none">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Recruiter Profile */}
        <div className="border-t border-white/15 pt-4 px-1 space-y-2">
          <div>
            <p className="text-xs font-extrabold text-white truncate">{currentUser.fullName}</p>
            <p className="text-[11px] text-[#9E97C2] truncate">
              {currentUser.companyName?.replace(' Pvt Ltd', '') || 'Solenis GSS India'}
            </p>
          </div>
          <div className="flex items-center space-x-3 text-[11px] font-semibold text-[#C8C2E6]">
            <Link href="/login" className="hover:text-white transition-colors">
              Switch role
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push('/');
              }}
              className="hover:text-white transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* ===================================================
          MOBILE TOP BAR (Responsive for Android & iOS)
         =================================================== */}
      <div className="md:hidden bg-[#150B42] text-white px-4 py-3 sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-full overflow-hidden ring-1 ring-white/20">
              <img src="/logo.jpg" alt="Tax Destinations" className="w-full h-full object-cover scale-105" />
            </div>
            <span className="text-sm font-extrabold tracking-tight">Tax Destinations</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="w-9 h-9 rounded-xl bg-[#EFEAFE] text-[#532BE2] font-extrabold text-xs flex items-center justify-center touch-manipulation"
            aria-label="Open recruiter account menu"
          >
            {getInitials(currentUser.fullName)}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="mt-3 pt-3 border-t border-white/15 flex items-center justify-between text-xs">
            <div className="min-w-0 pr-3">
              <p className="font-bold text-white truncate">{currentUser.fullName}</p>
              <p className="text-[11px] text-[#C8C2E6] truncate">
                {currentUser.companyName || 'Solenis GSS India Pvt Ltd'}
              </p>
            </div>
            <div className="flex items-center space-x-3 shrink-0">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 text-white font-semibold"
              >
                Switch role
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                  router.push('/');
                }}
                className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-rose-200 font-semibold"
              >
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================
          MAIN WORKSPACE CANVAS
         =================================================== */}
      <div className="flex-1 bg-white p-4 sm:p-8 lg:p-10 pb-24 md:pb-10 overflow-x-hidden">
        <div className="max-w-[980px] mx-auto space-y-6">
          {toastMsg && (
            <div className="bg-[#150B42] text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between shadow-md">
              <span className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#0E9F6E]" />
                <span>{toastMsg}</span>
              </span>
              <button onClick={() => setToastMsg(null)} className="text-white/70 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 5: JOBS TABLE
             ------------------------------------------------- */}
          {activeTab === 'JOBS' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">Jobs</h1>
                <p className="text-xs text-[#5D5B76] mt-0.5">
                  {openJobsCount} open {openJobsCount === 1 ? 'job' : 'jobs'}, {newApplicantsCount} new{' '}
                  {newApplicantsCount === 1 ? 'applicant' : 'applicants'}
                </p>
              </div>

              {/* Mobile Cards View (< md) matching Android & iOS layout */}
              <div className="md:hidden space-y-3.5">
                {displayRecruiterJobs.map(job => {
                  const isClosed = job.recruiterJobStatus === 'CLOSED';
                  const jobApplicantCount = recruiterApplicants.filter(a => a.jobId === job.id).length;
                  const locDisplay = job.locations ? job.locations.join(', ') : job.location;

                  return (
                    <div
                      key={job.id}
                      className="bg-white rounded-2xl border border-[#E7E5F2] p-4 shadow-card space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="text-sm font-extrabold text-[#170D45] leading-snug">
                            {job.title}
                          </h2>
                          <p className="text-xs text-[#5D5B76] mt-1">{locDisplay}</p>
                          <p className="text-xs text-[#5D5B76] mt-0.5">
                            {job.jobType}, {job.salaryDisplay.replace(' – ₹', '–').replace(' / month', ' a month')}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 px-2.5 py-1 rounded-md text-[11px] font-bold ${
                            isClosed
                              ? 'bg-[#EFEFF5] text-[#5D5B76]'
                              : 'bg-[#D9F3E9] text-[#0E7A56]'
                          }`}
                        >
                          {isClosed ? 'Closed' : 'Open'}
                        </span>
                      </div>

                      <div className="pt-2.5 border-t border-[#F0EEF8] flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setAppRoleFilter(job.title);
                            setAppFilterTab('ALL');
                            setMobileApplicantDetailOpen(false);
                            setActiveTab('APPLICANTS');
                          }}
                          className="font-extrabold text-[#532BE2] hover:underline min-h-[36px] flex items-center touch-manipulation"
                        >
                          {jobApplicantCount} {jobApplicantCount === 1 ? 'applicant' : 'applicants'}
                        </button>

                        <div className="flex items-center space-x-3 text-[#5D5B76]">
                          <button
                            type="button"
                            onClick={() => toggleJobStatus(job.id)}
                            className="text-xs font-bold text-[#532BE2] min-h-[36px] px-1 touch-manipulation"
                          >
                            {isClosed ? 'Reopen' : 'Close'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditExistingJob(job)}
                            className="p-2 hover:text-[#170D45] touch-manipulation"
                            title="Edit job"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              duplicateJob(job.id);
                              showToast(`Duplicated "${job.title}"`);
                            }}
                            className="p-2 hover:text-[#170D45] touch-manipulation"
                            title="Duplicate job"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View (md+) */}
              <div className="hidden md:block bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden shadow-card">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#F0EEF8] text-[11px] font-semibold text-[#5D5B76]">
                        <th className="py-3 px-5">Job role</th>
                        <th className="py-3 px-4">Locations</th>
                        <th className="py-3 px-4">Openings</th>
                        <th className="py-3 px-4">Applicants</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EEF8]">
                      {displayRecruiterJobs.map(job => {
                        const isClosed = job.recruiterJobStatus === 'CLOSED';
                        const jobApplicantCount = recruiterApplicants.filter(a => a.jobId === job.id).length;
                        const locDisplay = job.locations ? job.locations.join(', ') : job.location;

                        return (
                          <tr key={job.id} className="hover:bg-[#FAF9FE] transition-colors">
                            <td className="py-4 px-5">
                              <span className="font-extrabold text-[#170D45] block">{job.title}</span>
                              <span className="text-[11px] text-[#5D5B76]">
                                {job.jobType}, {job.salaryDisplay.replace(' – ₹', '–').replace(' / month', ' a month')}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-[#170D45] max-w-[200px]">{locDisplay}</td>
                            <td className="py-4 px-4 font-semibold text-[#170D45]">{job.openings || 1}</td>
                            <td className="py-4 px-4">
                              <button
                                type="button"
                                onClick={() => {
                                  setAppRoleFilter(job.title);
                                  setAppFilterTab('ALL');
                                  setActiveTab('APPLICANTS');
                                }}
                                className="font-extrabold text-[#532BE2] hover:underline"
                              >
                                {jobApplicantCount}
                              </button>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  isClosed
                                    ? 'bg-[#EFEFF5] text-[#5D5B76]'
                                    : 'bg-[#D9F3E9] text-[#0E7A56]'
                                }`}
                              >
                                {isClosed ? 'Closed' : 'Open'}
                              </span>
                            </td>
                            <td className="py-4 px-5">
                              <div className="flex items-center justify-end space-x-3 text-[#5D5B76]">
                                <button
                                  type="button"
                                  onClick={() => toggleJobStatus(job.id)}
                                  className="text-xs font-bold text-[#532BE2] hover:underline"
                                >
                                  {isClosed ? 'Reopen' : 'Close'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleEditExistingJob(job)}
                                  className="hover:text-[#170D45]"
                                  title="Edit job"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    duplicateJob(job.id);
                                    showToast(`Duplicated "${job.title}"`);
                                  }}
                                  className="hover:text-[#170D45]"
                                  title="Duplicate job"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 1: POST JOBS (MULTI-ROLE BUILDER)
             ------------------------------------------------- */}
          {activeTab === 'POST_JOBS' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">Post jobs</h1>
                  <p className="text-xs text-[#5D5B76] mt-0.5">Add as many roles and locations as you need.</p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsQuickPostOpen(true)}
                  className="px-4 py-2 rounded-lg border border-[#D9D4F0] bg-white hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs self-start sm:self-auto transition-colors"
                >
                  Paste a WhatsApp post
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[1fr_235px] gap-5 items-start">
                {/* Left Role Draft Cards */}
                <div className="space-y-4">
                  {draftRoles.map((draft, idx) => {
                    const isExpanded = expandedDraftUid === draft.uid;

                    if (!isExpanded) {
                      return (
                        <div
                          key={draft.uid}
                          className="bg-white rounded-2xl border border-[#E7E5F2] p-4 flex items-center justify-between gap-3 shadow-card"
                        >
                          <div className="flex items-center space-x-3 min-w-0">
                            <span className="w-6 h-6 rounded-md bg-[#170D45] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <h3 className="text-xs font-extrabold text-[#170D45] truncate">
                                {draft.title || 'Untitled role'}
                              </h3>
                              <p className="text-[11px] text-[#5D5B76] truncate">
                                {draft.locations.join(', ')}, {draft.openings}{' '}
                                {draft.openings === 1 ? 'opening' : 'openings'}, {draft.pay}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2.5 text-[#5D5B76] shrink-0">
                            <button
                              type="button"
                              onClick={() => setExpandedDraftUid(draft.uid)}
                              className="hover:text-[#532BE2]"
                              title="Edit role"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicateDraft(draft)}
                              className="hover:text-[#170D45]"
                              title="Duplicate role"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDraft(draft.uid)}
                              className="hover:text-rose-600"
                              title="Delete role"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={draft.uid}
                        className="bg-white rounded-2xl border-[1.5px] border-[#532BE2] p-5 space-y-4 shadow-card"
                      >
                        <div className="flex items-center justify-between border-b border-[#F0EEF8] pb-3">
                          <div className="flex items-center space-x-2.5">
                            <span className="w-6 h-6 rounded-md bg-[#170D45] text-white text-[11px] font-extrabold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <h3 className="text-sm font-extrabold text-[#170D45]">
                              {draft.title || 'New role'}
                            </h3>
                          </div>
                          <div className="flex items-center space-x-2.5 text-[#5D5B76]">
                            <button
                              type="button"
                              onClick={() => handleDuplicateDraft(draft)}
                              className="hover:text-[#170D45]"
                              title="Duplicate role"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDraft(draft.uid)}
                              className="hover:text-rose-600"
                              title="Delete role"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Row 1: Job role | Job type | Openings */}
                        <div className="grid grid-cols-2 sm:grid-cols-[1fr_140px_130px] gap-3 text-xs">
                          <div className="col-span-2 sm:col-span-1">
                            <label className="block text-[11px] font-bold text-[#170D45] mb-1">Job role</label>
                            <input
                              type="text"
                              value={draft.title}
                              onChange={e => updateDraftRole(draft.uid, { title: e.target.value })}
                              placeholder="e.g. Accounts executive"
                              className="w-full px-3 py-2.5 sm:py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#170D45] mb-1">Job type</label>
                            <select
                              value={draft.jobType}
                              onChange={e =>
                                updateDraftRole(draft.uid, {
                                  jobType: e.target.value as DraftRole['jobType']
                                })
                              }
                              className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                            >
                              <option value="Full-time">Full-time</option>
                              <option value="Articleship">Articleship</option>
                              <option value="Contract">Contract</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#170D45] mb-1">Openings</label>
                            <div className="flex items-center justify-between border border-[#D9D4F0] rounded-lg px-2 py-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraftRole(draft.uid, { openings: Math.max(1, draft.openings - 1) })
                                }
                                className="w-6 h-6 rounded hover:bg-[#F6F4FE] text-[#532BE2] font-bold"
                              >
                                −
                              </button>
                              <span className="font-extrabold text-[#170D45]">{draft.openings}</span>
                              <button
                                type="button"
                                onClick={() => updateDraftRole(draft.uid, { openings: draft.openings + 1 })}
                                className="w-6 h-6 rounded hover:bg-[#F6F4FE] text-[#532BE2] font-bold"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Locations */}
                        <div className="space-y-2 text-xs">
                          <label className="block text-[11px] font-bold text-[#170D45]">Locations</label>
                          <div className="border border-[#D9D4F0] rounded-lg p-1.5 flex flex-wrap items-center gap-1.5">
                            {draft.locations.map(city => (
                              <span
                                key={city}
                                className="inline-flex items-center space-x-1 bg-[#EFEAFE] text-[#170D45] font-bold text-[11px] px-2.5 py-1 rounded-full"
                              >
                                <span>{city}</span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDraftCity(draft.uid, city)}
                                  className="text-[#532BE2] hover:text-[#170D45]"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                            <input
                              type="text"
                              value={cityInputMap[draft.uid] || ''}
                              onChange={e =>
                                setCityInputMap(prev => ({ ...prev, [draft.uid]: e.target.value }))
                              }
                              onKeyDown={e => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddDraftCity(draft.uid, cityInputMap[draft.uid] || '');
                                }
                              }}
                              placeholder="Type a city, press Enter"
                              className="flex-1 min-w-[140px] px-2 py-1 text-xs text-[#170D45] placeholder:text-[#8E8BA6] focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {QUICK_CITIES.filter(c => !draft.locations.includes(c)).map(city => (
                              <button
                                type="button"
                                key={city}
                                onClick={() => handleAddDraftCity(draft.uid, city)}
                                className="px-2.5 py-1 rounded-md border border-dashed border-[#C4B5F7] text-[#532BE2] hover:bg-[#F6F4FE] text-[11px] font-semibold"
                              >
                                + {city}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Experience & Pay */}
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <label className="block text-[11px] font-bold text-[#170D45] mb-1">Experience</label>
                            <select
                              value={draft.experience}
                              onChange={e => updateDraftRole(draft.uid, { experience: e.target.value })}
                              className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                            >
                              <option value="Fresher">Fresher</option>
                              <option value="1 to 3 years">1 to 3 years</option>
                              <option value="3 to 5 years">3 to 5 years</option>
                              <option value="5+ years">5+ years</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#170D45] mb-1">Pay</label>
                            <input
                              type="text"
                              value={draft.pay}
                              onChange={e => updateDraftRole(draft.uid, { pay: e.target.value })}
                              placeholder="e.g. ₹4–5 lakh a year"
                              className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Qualifications */}
                        <div className="space-y-1.5 text-xs">
                          <label className="block text-[11px] font-bold text-[#170D45]">Qualifications</label>
                          <div className="flex flex-wrap gap-2">
                            {QUAL_OPTIONS.map(qual => {
                              const active = draft.qualifications.includes(qual);
                              return (
                                <button
                                  type="button"
                                  key={qual}
                                  onClick={() => handleToggleDraftQual(draft.uid, qual)}
                                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                                    active
                                      ? 'bg-[#532BE2] border-[#532BE2] text-white'
                                      : 'bg-white border-[#D9D4F0] text-[#170D45] hover:bg-[#F6F4FE]'
                                  }`}
                                >
                                  {qual}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Skills */}
                        <div className="space-y-2 text-xs">
                          <label className="block text-[11px] font-bold text-[#170D45]">Skills</label>
                          <div className="border border-[#D9D4F0] rounded-lg p-1.5 flex flex-wrap items-center gap-1.5">
                            {draft.skills.map(skill => (
                              <span
                                key={skill}
                                className="inline-flex items-center space-x-1 bg-[#EFEAFE] text-[#170D45] font-bold text-[11px] px-2.5 py-1 rounded-full"
                              >
                                <span>{skill}</span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDraftSkill(draft.uid, skill)}
                                  className="text-[#532BE2] hover:text-[#170D45]"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                            <input
                              type="text"
                              value={skillInputMap[draft.uid] || ''}
                              onChange={e =>
                                setSkillInputMap(prev => ({ ...prev, [draft.uid]: e.target.value }))
                              }
                              onKeyDown={e => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddDraftSkill(draft.uid, skillInputMap[draft.uid] || '');
                                }
                              }}
                              placeholder="Type a skill, press Enter"
                              className="flex-1 min-w-[140px] px-2 py-1 text-xs text-[#170D45] placeholder:text-[#8E8BA6] focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {QUICK_SKILLS.filter(s => !draft.skills.includes(s)).map(skill => (
                              <button
                                type="button"
                                key={skill}
                                onClick={() => handleAddDraftSkill(draft.uid, skill)}
                                className="px-2.5 py-1 rounded-md border border-dashed border-[#C4B5F7] text-[#532BE2] hover:bg-[#F6F4FE] text-[11px] font-semibold"
                              >
                                + {skill}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Description */}
                        <div className="space-y-1.5 text-xs">
                          <label className="block text-[11px] font-bold text-[#170D45]">
                            Description (optional)
                          </label>
                          <textarea
                            rows={3}
                            value={draft.description}
                            onChange={e => updateDraftRole(draft.uid, { description: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                          />
                        </div>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleAddAnotherRole}
                    className="w-full py-3 rounded-xl border border-dashed border-[#A894F2] text-[#532BE2] hover:bg-[#F6F4FE] font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add another role</span>
                  </button>
                </div>

                {/* Right Ready to publish Box */}
                <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-4 shadow-card sticky top-6">
                  <h2 className="text-xs font-extrabold text-[#170D45]">Ready to publish</h2>

                  <div className="divide-y divide-[#F0EEF8] text-xs">
                    <div className="py-2 flex items-center justify-between">
                      <span className="text-[#5D5B76]">Job roles</span>
                      <span className="font-extrabold text-[#170D45]">{draftRoles.length}</span>
                    </div>
                    <div className="py-2 flex items-center justify-between">
                      <span className="text-[#5D5B76]">Locations</span>
                      <span className="font-extrabold text-[#170D45]">{uniqueDraftLocationsCount}</span>
                    </div>
                    <div className="py-2 flex items-center justify-between">
                      <span className="text-[#5D5B76]">Openings</span>
                      <span className="font-extrabold text-[#170D45]">{totalDraftOpenings}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handlePublishDrafts}
                      className="w-full py-2.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-xs transition-colors"
                    >
                      Publish {draftRoles.length} {draftRoles.length === 1 ? 'job' : 'jobs'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('JOBS')}
                      className="w-full py-1 text-center text-xs font-bold text-[#170D45] hover:text-[#532BE2]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 4: APPLICANTS 2-PANE REVIEW INBOX
             ------------------------------------------------- */}
          {activeTab === 'APPLICANTS' && (
            <div className="space-y-4 sm:space-y-5">
              <div className={`${mobileApplicantDetailOpen ? 'hidden lg:flex' : 'flex'} flex-col sm:flex-row sm:items-center justify-between gap-3`}>
                <div className="space-y-3 min-w-0">
                  <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">Applicants</h1>

                  <select
                    value={appRoleFilter}
                    onChange={e => {
                      setAppRoleFilter(e.target.value);
                      setMobileApplicantDetailOpen(false);
                    }}
                    className="sm:hidden w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#D9D4F0] bg-white text-sm font-semibold text-[#170D45]"
                  >
                    <option value="ALL">All job roles</option>
                    {displayRecruiterJobs.map(j => (
                      <option key={j.id} value={j.title}>
                        {j.title}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center space-x-5 text-xs overflow-x-auto no-scrollbar touch-pan-x">
                    {[
                      { id: 'ALL' as ApplicantFilterTab, label: `All ${recruiterApplicants.length}` },
                      { id: 'NEW' as ApplicantFilterTab, label: `New ${newApplicantsCount}` },
                      { id: 'SHORTLISTED' as ApplicantFilterTab, label: `Shortlisted ${shortlistedCount}` },
                      { id: 'INTERVIEW' as ApplicantFilterTab, label: `Interview ${interviewCount}` },
                      { id: 'REJECTED' as ApplicantFilterTab, label: 'Rejected' }
                    ].map(tab => {
                      const active = appFilterTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setAppFilterTab(tab.id);
                            setMobileApplicantDetailOpen(false);
                          }}
                          className={`pb-2.5 font-bold whitespace-nowrap border-b-2 transition-colors touch-manipulation ${
                            active
                              ? 'border-[#532BE2] text-[#532BE2]'
                              : 'border-transparent text-[#5D5B76] hover:text-[#170D45]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <select
                  value={appRoleFilter}
                  onChange={e => {
                    setAppRoleFilter(e.target.value);
                    setMobileApplicantDetailOpen(false);
                  }}
                  className="hidden sm:block px-3.5 py-2 rounded-lg border border-[#D9D4F0] bg-white text-xs font-semibold text-[#170D45] self-start sm:self-center"
                >
                  <option value="ALL">All job roles</option>
                  {displayRecruiterJobs.map(j => (
                    <option key={j.id} value={j.title}>
                      {j.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
                {/* Left List Pane */}
                <div className={`${mobileApplicantDetailOpen ? 'hidden lg:block' : 'block'} bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden divide-y divide-[#F0EEF8] shadow-card`}>
                  {filteredApplicants.length === 0 ? (
                    <p className="p-6 text-xs text-[#5D5B76] text-center">No applicants in this stage.</p>
                  ) : (
                    filteredApplicants.map(app => {
                      const isSelected = activeApplicant?.id === app.id;
                      const badge = getApplicantStatusBadge(app.stage);
                      return (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => {
                            setSelectedApplicantId(app.id);
                            setMobileApplicantDetailOpen(true);
                          }}
                          className={`w-full text-left p-4 min-h-[64px] flex items-center justify-between gap-2 transition-colors touch-manipulation ${
                            isSelected ? 'lg:bg-[#EFEAFE]/70 bg-white hover:bg-[#FAF9FE]' : 'hover:bg-[#FAF9FE]'
                          }`}
                        >
                          <div className="flex items-center space-x-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-[#EFEAFE] text-[#532BE2] font-extrabold text-xs flex items-center justify-center shrink-0">
                              {getInitials(app.applicantName)}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center space-x-1">
                                <span className="text-xs font-extrabold text-[#170D45] truncate">
                                  {app.applicantName}
                                </span>
                                <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#0E9F6E] text-white shrink-0">
                                  <ShieldCheck className="w-2.5 h-2.5" />
                                </span>
                              </div>
                              <p className="text-[11px] text-[#5D5B76] truncate">{app.jobTitle}</p>
                            </div>
                          </div>

                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${badge.classes}`}>
                            {badge.label}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Right Detail Pane */}
                {activeApplicant && (
                  <div className={`${mobileApplicantDetailOpen ? 'block' : 'hidden lg:block'} bg-white rounded-2xl border border-[#E7E5F2] p-5 sm:p-6 space-y-5 shadow-card`}>
                    <button
                      type="button"
                      onClick={() => setMobileApplicantDetailOpen(false)}
                      className="lg:hidden inline-flex items-center space-x-1.5 text-xs font-bold text-[#532BE2] hover:underline min-h-[36px] touch-manipulation"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to list</span>
                    </button>

                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center space-x-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#EFEAFE] text-[#532BE2] font-extrabold text-sm flex items-center justify-center shrink-0">
                          {getInitials(activeApplicant.applicantName)}
                        </div>
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <h2 className="text-base font-extrabold text-[#170D45]">
                              {activeApplicant.applicantName}
                            </h2>
                            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#0E9F6E] text-white shrink-0">
                              <ShieldCheck className="w-3 h-3" />
                            </span>
                          </div>
                          <p className="text-xs text-[#5D5B76]">
                            Applied for {activeApplicant.jobTitle}
                          </p>
                        </div>
                      </div>

                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${getApplicantStatusBadge(activeApplicant.stage).classes}`}>
                        {getApplicantStatusBadge(activeApplicant.stage).label}
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          const nextStage: ApplicationStage =
                            activeApplicant.stage === 'SHORTLISTED' ? 'INTERVIEW' : 'SHORTLISTED';
                          updateApplicationStage(activeApplicant.id, nextStage);
                          showToast(
                            `${activeApplicant.applicantName} moved to ${
                              nextStage === 'SHORTLISTED' ? 'Shortlisted' : 'Interview'
                            }`
                          );
                        }}
                        className="px-5 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                      >
                        {activeApplicant.stage === 'SHORTLISTED' ? 'Move to Interview' : 'Shortlist'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          updateApplicationStage(activeApplicant.id, 'REJECTED');
                          showToast(`${activeApplicant.applicantName} marked as Rejected`);
                        }}
                        className="px-5 py-2 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                      >
                        Reject
                      </button>
                    </div>

                    {/* Specs Table */}
                    <div className="divide-y divide-[#F0EEF8] text-xs border-t border-[#F0EEF8]">
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Qualification</span>
                        <span className="font-bold text-[#170D45]">{activeApplicant.qualification}</span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Membership</span>
                        <span className="font-bold text-[#170D45]">
                          {activeApplicant.membershipNo || 'ICMAI-INT-77214'}
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Experience</span>
                        <span className="font-bold text-[#170D45]">
                          {activeApplicant.experienceYears === 0
                            ? 'Fresher'
                            : `${activeApplicant.experienceYears} years`}
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Location</span>
                        <span className="font-bold text-[#170D45]">
                          {activeApplicant.location || activeApplicant.companyCity || 'Hyderabad'}
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Expected pay</span>
                        <span className="font-bold text-[#170D45]">
                          {activeApplicant.expectedPay || '₹30,000 a month'}
                        </span>
                      </div>
                    </div>

                    {/* Skills */}
                    <div className="space-y-2">
                      <h3 className="text-xs font-extrabold text-[#170D45]">Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {(activeApplicant.skills || ['GST', 'Costing', 'Excel', 'Tally']).map(s => (
                          <span
                            key={s}
                            className="px-3 py-1 rounded-md bg-[#EFEAFE] text-[#170D45] text-[11px] font-bold"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Resume */}
                    <div className="space-y-2">
                      <h3 className="text-xs font-extrabold text-[#170D45]">Resume</h3>
                      <div className="bg-[#F6F4FE] rounded-xl px-4 py-3 flex items-center justify-between text-xs">
                        <span className="flex items-center space-x-2 font-bold text-[#170D45] truncate">
                          <FileText className="w-4 h-4 text-[#532BE2] shrink-0" />
                          <span className="truncate">{activeApplicant.resumeFileName || 'Resume.pdf'}</span>
                        </span>
                        <div className="flex items-center space-x-2 shrink-0 ml-2">
                          {activeApplicant.resumeDownloadedByRecruiter && (
                            <span className="px-2 py-0.5 rounded-full bg-[#D9F3E9] text-[#0E7A56] text-[10px] font-bold">
                              Picked up
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              handleDownloadResume(
                                activeApplicant.resumeFileName || activeApplicant.applicantName,
                                activeApplicant.id
                              )
                            }
                            className="font-bold text-[#532BE2] hover:underline"
                          >
                            {activeApplicant.resumeDownloadedByRecruiter ? 'Download again' : 'Download'}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Message */}
                    <div className="space-y-2">
                      <h3 className="text-xs font-extrabold text-[#170D45]">Message</h3>
                      {sentMessages[activeApplicant.id]?.map((msg, i) => (
                        <div
                          key={i}
                          className="text-[11px] bg-[#F6F4FE] text-[#170D45] px-3 py-2 rounded-lg border border-[#E5E2F2]"
                        >
                          <strong>You:</strong> {msg}
                        </div>
                      ))}
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={appMessageInput}
                          onChange={e => setAppMessageInput(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSendMessage(activeApplicant.id, activeApplicant.applicantName, false);
                            }
                          }}
                          placeholder="Write a message"
                          className="flex-1 px-3 py-2 rounded-lg border border-[#D9D4F0] text-xs text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleSendMessage(activeApplicant.id, activeApplicant.applicantName, false)
                          }
                          className="px-4 py-2 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 3: CANDIDATES TALENT DIRECTORY
             ------------------------------------------------- */}
          {activeTab === 'CANDIDATES' && (
            <div className="space-y-4 sm:space-y-5">
              <div className={`${mobileCandidateDetailOpen ? 'hidden lg:block' : 'block'} space-y-4`}>
                <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">Candidates</h1>

                {/* Search + Qualification & City Chips */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative w-full sm:flex-1 sm:min-w-[210px] sm:max-w-xs">
                    <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#7A7792] absolute left-3.5 sm:left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={candSearch}
                      onChange={e => setCandSearch(e.target.value)}
                      placeholder="Name or skill"
                      className="w-full pl-9 sm:pl-8 pr-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 rounded-xl sm:rounded-lg border border-[#D9D4F0] text-sm sm:text-xs text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                    />
                  </div>

                  {['CA', 'CS', 'CMA', 'Hyderabad', 'Chennai', 'Bengaluru'].map(chip => {
                    const isActive = candFilterChip === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          setCandFilterChip(isActive ? 'ALL' : chip);
                          setMobileCandidateDetailOpen(false);
                        }}
                        className={`px-3.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg text-xs font-bold border transition-colors touch-manipulation ${
                          isActive
                            ? 'bg-[#EFEAFE] border-[#532BE2] text-[#532BE2]'
                            : 'bg-white border-[#D9D4F0] text-[#170D45] hover:bg-[#F6F4FE]'
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
                {/* Left Professionals List */}
                <div className={`${mobileCandidateDetailOpen ? 'hidden lg:block' : 'block'} bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden divide-y divide-[#F0EEF8] shadow-card`}>
                  {filteredCandidates.map(prof => {
                    const isSelected = activeCandidate?.id === prof.id;
                    const cleanName = prof.name.replace(/^(CA|CS|CMA)\s+/i, '');
                    const cleanTitle = prof.title.split('|')[0].trim();
                    const shortCity = prof.location.split(',')[0];

                    return (
                      <button
                        key={prof.id}
                        type="button"
                        onClick={() => {
                          setSelectedCandidateId(prof.id);
                          setMobileCandidateDetailOpen(true);
                        }}
                        className={`w-full text-left p-4 min-h-[64px] flex items-center space-x-3 transition-colors touch-manipulation ${
                          isSelected ? 'lg:bg-[#EFEAFE]/70 bg-white hover:bg-[#FAF9FE]' : 'hover:bg-[#FAF9FE]'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-lg bg-[#EFEAFE] text-[#532BE2] font-extrabold text-xs flex items-center justify-center shrink-0">
                          {getInitials(prof.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center space-x-1">
                            <span className="text-xs font-extrabold text-[#170D45] truncate">
                              {cleanName}
                            </span>
                            {prof.isVerified && (
                              <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#0E9F6E] text-white shrink-0">
                                <ShieldCheck className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#5D5B76] truncate">
                            {cleanTitle}, {shortCity}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Right Candidate Detail Pane */}
                {activeCandidate && (
                  <div className={`${mobileCandidateDetailOpen ? 'block' : 'hidden lg:block'} bg-white rounded-2xl border border-[#E7E5F2] p-5 sm:p-6 space-y-5 shadow-card`}>
                    <button
                      type="button"
                      onClick={() => setMobileCandidateDetailOpen(false)}
                      className="lg:hidden inline-flex items-center space-x-1.5 text-xs font-bold text-[#532BE2] hover:underline min-h-[36px] touch-manipulation"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to list</span>
                    </button>

                    <div className="flex items-center space-x-3.5">
                      <div className="w-11 h-11 rounded-xl bg-[#EFEAFE] text-[#532BE2] font-extrabold text-sm flex items-center justify-center shrink-0">
                        {getInitials(activeCandidate.name)}
                      </div>
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <h2 className="text-base font-extrabold text-[#170D45]">
                            {activeCandidate.name.replace(/^(CA|CS|CMA)\s+/i, '')}
                          </h2>
                          {activeCandidate.isVerified && (
                            <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#0E9F6E] text-white shrink-0">
                              <ShieldCheck className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#5D5B76]">
                          {activeCandidate.title.split('|')[0].trim()}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSaveCandidate(activeCandidate.id)}
                      className={`px-4 py-2 rounded-lg border text-xs font-bold inline-flex items-center space-x-1.5 transition-colors ${
                        savedCandidateIds.includes(activeCandidate.id)
                          ? 'border-[#532BE2] bg-[#EFEAFE] text-[#532BE2]'
                          : 'border-[#D9D4F0] text-[#170D45] hover:bg-[#F6F4FE]'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>
                        {savedCandidateIds.includes(activeCandidate.id) ? 'Saved candidate' : 'Save candidate'}
                      </span>
                    </button>

                    <div className="divide-y divide-[#F0EEF8] text-xs border-t border-[#F0EEF8]">
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Qualification</span>
                        <span className="font-bold text-[#170D45]">
                          {activeCandidate.primaryQualification === 'CA'
                            ? 'Chartered Accountant'
                            : activeCandidate.primaryQualification === 'CS'
                            ? 'Company Secretary'
                            : 'Cost & Management Accountant'}
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Membership</span>
                        <span className="font-bold text-[#170D45]">
                          {activeCandidate.membershipNumber || 'Verified Member'}
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Experience</span>
                        <span className="font-bold text-[#170D45]">
                          {activeCandidate.totalExperienceYears} years
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Location</span>
                        <span className="font-bold text-[#170D45]">
                          {activeCandidate.location.split(',')[0]}
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Expected pay</span>
                        <span className="font-bold text-[#170D45]">
                          {activeCandidate.expectedSalaryDisplay || 'Retainer'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-extrabold text-[#170D45]">Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {activeCandidate.skills.slice(0, 3).map(skill => (
                          <span
                            key={skill}
                            className="px-3 py-1 rounded-md bg-[#EFEAFE] text-[#170D45] text-[11px] font-bold"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-extrabold text-[#170D45]">Resume</h3>
                      <div className="bg-[#F6F4FE] rounded-xl px-4 py-3 flex items-center justify-between text-xs">
                        <span className="flex items-center space-x-2 font-bold text-[#170D45]">
                          <FileText className="w-4 h-4 text-[#532BE2]" />
                          <span>Resume.pdf</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDownloadResume(activeCandidate.name)}
                          className="font-bold text-[#532BE2] hover:underline"
                        >
                          Download
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-extrabold text-[#170D45]">Message</h3>
                      {sentMessages[activeCandidate.id]?.map((msg, i) => (
                        <div
                          key={i}
                          className="text-[11px] bg-[#F6F4FE] text-[#170D45] px-3 py-2 rounded-lg border border-[#E5E2F2]"
                        >
                          <strong>You:</strong> {msg}
                        </div>
                      ))}
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={candMessageInput}
                          onChange={e => setCandMessageInput(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSendMessage(activeCandidate.id, activeCandidate.name, true);
                            }
                          }}
                          placeholder="Write a message"
                          className="flex-1 px-3 py-2 rounded-lg border border-[#D9D4F0] text-xs text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleSendMessage(activeCandidate.id, activeCandidate.name, true)
                          }
                          className="px-4 py-2 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 2: COMPANY PROFILE & TEAM SETTINGS
             ------------------------------------------------- */}
          {activeTab === 'COMPANY' && (
            <div className="space-y-6">
              <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">Company</h1>

              {/* Top Company Identity Card */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 flex items-center space-x-3.5 shadow-card">
                <div className="w-11 h-11 rounded-xl bg-[#EFEAFE] text-[#532BE2] font-extrabold text-sm flex items-center justify-center shrink-0">
                  SG
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <h2 className="text-sm font-extrabold text-[#170D45]">
                      {currentUser.companyName || 'Solenis GSS India Pvt Ltd'}
                    </h2>
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#0E9F6E] text-white shrink-0">
                      <ShieldCheck className="w-3 h-3" />
                    </span>
                  </div>
                  <p className="text-xs text-[#5D5B76]">Recruiter: {currentUser.fullName}</p>
                </div>
              </div>

              {/* 2-Column Office Locations & Recruiters Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                {/* Office Locations */}
                <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-4 shadow-card">
                  <h3 className="text-sm font-extrabold text-[#170D45]">Office locations</h3>
                  <div className="divide-y divide-[#F0EEF8] text-xs">
                    {companyLocations.map(city => (
                      <div key={city} className="py-2.5 flex items-center justify-between">
                        <span className="font-bold text-[#170D45]">{city}</span>
                        <button
                          type="button"
                          onClick={() => removeCompanyLocation(city)}
                          className="text-[#7A7792] hover:text-[#170D45]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={e => {
                      e.preventDefault();
                      addCompanyLocation(newCityInput);
                      setNewCityInput('');
                    }}
                    className="flex items-center space-x-2"
                  >
                    <input
                      type="text"
                      value={newCityInput}
                      onChange={e => setNewCityInput(e.target.value)}
                      placeholder="Add a city"
                      className="flex-1 px-3 py-2 rounded-lg border border-[#D9D4F0] text-xs text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                    >
                      Add
                    </button>
                  </form>
                </div>

                {/* Recruiters */}
                <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-4 shadow-card">
                  <h3 className="text-sm font-extrabold text-[#170D45]">Recruiters</h3>
                  <div className="divide-y divide-[#F0EEF8] text-xs">
                    {recruiterEmails.map(email => (
                      <div key={email} className="py-2.5 flex items-center justify-between">
                        <span className="font-bold text-[#170D45]">{email}</span>
                        <button
                          type="button"
                          onClick={() => removeRecruiterEmail(email)}
                          className="text-[#7A7792] hover:text-[#170D45]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={e => {
                      e.preventDefault();
                      addRecruiterEmail(newEmailInput);
                      setNewEmailInput('');
                    }}
                    className="flex items-center space-x-2"
                  >
                    <input
                      type="email"
                      value={newEmailInput}
                      onChange={e => setNewEmailInput(e.target.value)}
                      placeholder="Add an email"
                      className="flex-1 px-3 py-2 rounded-lg border border-[#D9D4F0] text-xs text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                    >
                      Add
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <QuickPostModal isOpen={isQuickPostOpen} onClose={() => setIsQuickPostOpen(false)} />

      {/* ===================================================
          MOBILE STICKY BOTTOM NAVIGATION (Android & iOS)
         =================================================== */}
      <nav
        aria-label="Recruiter mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#ECEAF4] shadow-2xl px-2 pt-1 pb-safe"
      >
        <div className="flex items-center justify-around h-14 relative">
          <button
            type="button"
            onClick={() => {
              setActiveTab('JOBS');
              setMobileMenuOpen(false);
            }}
            className={`flex flex-col items-center justify-center py-1.5 px-2 min-w-[58px] min-h-[48px] touch-manipulation text-[10px] ${
              activeTab === 'JOBS' ? 'text-[#532BE2] font-extrabold' : 'text-[#5D5B76] font-medium'
            }`}
          >
            <Briefcase className="w-5 h-5 mb-0.5" />
            <span>Jobs</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('APPLICANTS');
              setMobileApplicantDetailOpen(false);
              setMobileMenuOpen(false);
            }}
            className={`relative flex flex-col items-center justify-center py-1.5 px-2 min-w-[58px] min-h-[48px] touch-manipulation text-[10px] ${
              activeTab === 'APPLICANTS' ? 'text-[#532BE2] font-extrabold' : 'text-[#5D5B76] font-medium'
            }`}
          >
            <Users className="w-5 h-5 mb-0.5" />
            <span>Applicants</span>
            {newApplicantsCount > 0 && (
              <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-[#F6B519]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setDraftRoles(INITIAL_DRAFT_ROLES);
              setExpandedDraftUid('draft-2');
              setActiveTab('POST_JOBS');
              setMobileMenuOpen(false);
            }}
            className="w-12 h-11 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white flex items-center justify-center shadow-lg active:scale-95 transition-transform touch-manipulation"
            aria-label="Post jobs"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('CANDIDATES');
              setMobileCandidateDetailOpen(false);
              setMobileMenuOpen(false);
            }}
            className={`flex flex-col items-center justify-center py-1.5 px-2 min-w-[58px] min-h-[48px] touch-manipulation text-[10px] ${
              activeTab === 'CANDIDATES' ? 'text-[#532BE2] font-extrabold' : 'text-[#5D5B76] font-medium'
            }`}
          >
            <Search className="w-5 h-5 mb-0.5" />
            <span>Candidates</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('COMPANY');
              setMobileMenuOpen(false);
            }}
            className={`flex flex-col items-center justify-center py-1.5 px-2 min-w-[58px] min-h-[48px] touch-manipulation text-[10px] ${
              activeTab === 'COMPANY' ? 'text-[#532BE2] font-extrabold' : 'text-[#5D5B76] font-medium'
            }`}
          >
            <Building2 className="w-5 h-5 mb-0.5" />
            <span>Company</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
