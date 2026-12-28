'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../../context/AppContext';
import { PostJobModal } from '../../components/PostJobModal';
import { RolePortalGuard } from '../../components/RolePortalGuard';
import { CandidateAvatar } from '../../components/Illustrations';
import { JobListing } from '../../types';
import {
  Search,
  MapPin,
  Briefcase,
  ShieldCheck,
  Check,
  ArrowLeft,
  PlusCircle,
  SlidersHorizontal,
  Users
} from 'lucide-react';

const CITY_OPTIONS = ['Hyderabad', 'Chennai', 'Mumbai', 'Bengaluru'] as const;
const JOB_TYPE_OPTIONS = ['Articleship', 'Full-time'] as const;

export default function JobsPage() {
  const router = useRouter();
  const {
    jobs,
    applications,
    savedJobIds,
    toggleSaveJob,
    applyForJob,
    candidateProfileCompletion,
    isCandidateProfileComplete,
    currentUser,
    isAuthenticated,
    isAuthReady,
    activeWorkspace
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [selectedJobTypes, setSelectedJobTypes] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [detailJob, setDetailJob] = useState<JobListing | null>(null);
  const [isPostJobOpen, setIsPostJobOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{
    type: 'info' | 'success';
    text: string;
    actionHref?: string;
    actionLabel?: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('action') === 'post') {
        setIsPostJobOpen(true);
      }
      const qParam = params.get('q');
      if (qParam) {
        setSearchQuery(qParam);
      }
      const jobIdParam = params.get('id');
      if (jobIdParam) {
        const found = jobs.find(j => j.id === jobIdParam);
        if (found) setDetailJob(found);
      }
    }
  }, [jobs]);

  const toggleJobType = (jt: string) => {
    setSelectedJobTypes(prev => (prev.includes(jt) ? prev.filter(x => x !== jt) : [...prev, jt]));
  };

  const toggleCity = (city: string) => {
    setSelectedCities(prev => (prev.includes(city) ? prev.filter(x => x !== city) : [...prev, city]));
  };

  const formatCompactSalary = (salaryDisplay: string) => {
    return salaryDisplay
      .replace(' – ₹', '–')
      .replace(' – ', '–')
      .replace(' / month', ' a month')
      .replace(' LPA', ' lakh a year')
      .replace('.0', '');
  };

  const openJobs = jobs.filter(j => j.recruiterJobStatus !== 'CLOSED');

  const filteredJobs = openJobs.filter(job => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      job.title.toLowerCase().includes(q) ||
      job.companyName.toLowerCase().includes(q) ||
      job.location.toLowerCase().includes(q) ||
      job.department.toLowerCase().includes(q) ||
      job.skills.some(s => s.toLowerCase().includes(q));

    const c = cityInput.trim().toLowerCase();
    const matchesCityInput = !c || job.location.toLowerCase().includes(c);

    const matchesJobType =
      selectedJobTypes.length === 0 || selectedJobTypes.includes(job.jobType);

    const matchesCityCheck =
      selectedCities.length === 0 ||
      selectedCities.some(city => job.location.toLowerCase().includes(city.toLowerCase()));

    return matchesSearch && matchesCityInput && matchesJobType && matchesCityCheck;
  });

  const isJobApplied = (jobId: string) =>
    isAuthenticated && applications.some(app => app.jobId === jobId && app.applicantId === currentUser.id);

  const handleApplyAction = (job: JobListing) => {
    if (!isAuthenticated) {
      setStatusNotice({
        type: 'info',
        text: 'Sign in and create your profile before applying for jobs.',
        actionHref: '/login?role=CANDIDATE',
        actionLabel: 'Sign in'
      });
      router.push('/login?role=CANDIDATE');
      return;
    }

    if (activeWorkspace === 'CANDIDATE' && !isCandidateProfileComplete) {
      setStatusNotice({
        type: 'info',
        text: 'Create your profile and upload your resume first before applying.',
        actionHref: '/candidate?tab=CREATE_PROFILE',
        actionLabel: 'Create profile'
      });
      router.push('/candidate?tab=CREATE_PROFILE');
      return;
    }

    const ok = applyForJob(job.id);
    if (ok) {
      setStatusNotice({
        type: 'success',
        text: `Applied to "${job.title}". You can inspect the full JD or track it in My applications.`,
        actionHref: '/candidate?tab=APPLICATIONS',
        actionLabel: 'My applications'
      });
    }
  };

  const myRecentApplications = isAuthenticated
    ? applications.filter(app => app.applicantId === currentUser.id).slice(0, 3)
    : [];

  const featuredJobs = openJobs
    .filter(j => j.verificationStatus === 'VERIFIED')
    .slice(0, 3);

  // ==========================================================
  // AUTH & ROLE GATE: Must be logged in with Job Seeker, Recruiter or Professional role
  // ==========================================================
  if (!isAuthReady || !isAuthenticated || !['CANDIDATE', 'RECRUITER', 'PROFESSIONAL'].includes(activeWorkspace)) {
    return (
      <RolePortalGuard
        requiredRole="CANDIDATE"
        allowedRoles={['CANDIDATE', 'RECRUITER', 'PROFESSIONAL']}
        portalName="Jobs Portal"
        nextPathOverride="/jobs"
      >
        {null}
      </RolePortalGuard>
    );
  }

  // ==========================================================
  // SCREEN 3: JOB DETAIL VIEW (Inline with "← All jobs")
  // ==========================================================
  const activeDetailJob = detailJob ? jobs.find(j => j.id === detailJob.id) || detailJob : null;

  if (activeDetailJob) {
    const isSaved = savedJobIds.includes(activeDetailJob.id);
    const isApplied = isJobApplied(activeDetailJob.id);
    const shortCity = activeDetailJob.location.split('(')[0].trim();
    const expLabel = activeDetailJob.minExperienceYears === 0 ? 'Fresher' : `${activeDetailJob.minExperienceYears}+ years`;
    const payLabel = formatCompactSalary(activeDetailJob.salaryDisplay);

    return (
      <div className="max-w-[600px] mx-auto space-y-4 pb-24">
        <button
          onClick={() => setDetailJob(null)}
          className="inline-flex items-center space-x-1.5 text-sm sm:text-xs font-bold text-[#532BE2] hover:underline min-h-[44px] touch-manipulation"
        >
          <ArrowLeft className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          <span>All jobs</span>
        </button>

        {/* Top Summary Card */}
        <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 sm:p-6 space-y-4 shadow-card">
          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">
              {activeDetailJob.title}
            </h1>
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-[#5D5B76]">
              <span>{activeDetailJob.companyName}</span>
              {activeDetailJob.verificationStatus === 'VERIFIED' && (
                <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#0E9F6E] text-white shrink-0">
                  <ShieldCheck className="w-2.5 h-2.5" />
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#5D5B76]">
            <span className="flex items-center space-x-1.5">
              <Briefcase className="w-3.5 h-3.5 text-[#7A7792]" />
              <span>{expLabel}</span>
            </span>
            <span className="font-extrabold text-[#170D45]">{payLabel}</span>
            <span className="flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#7A7792]" />
              <span>{shortCity}</span>
            </span>
            <span className="flex items-center space-x-1.5 font-bold text-[#532BE2]">
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>
                {activeDetailJob.applicationsCount}{' '}
                {activeDetailJob.applicationsCount === 1 ? 'candidate' : 'candidates'} applied
              </span>
            </span>
          </div>

          <div className="pt-4 border-t border-[#F0EEF8] grid grid-cols-2 sm:flex sm:items-center gap-2.5">
            {isApplied ? (
              <span className="inline-flex items-center justify-center space-x-1.5 px-5 py-2.5 min-h-[46px] sm:min-h-0 sm:py-2 rounded-xl sm:rounded-full bg-[#D9F3E9] text-[#0E7A56] text-xs font-extrabold">
                <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                <span>Applied</span>
              </span>
            ) : (
              <button
                onClick={() => handleApplyAction(activeDetailJob)}
                className="px-6 py-2.5 min-h-[46px] sm:min-h-0 sm:py-2 rounded-xl sm:rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white text-sm sm:text-xs font-bold shadow-xs transition-colors touch-manipulation"
              >
                Apply
              </button>
            )}

            <button
              onClick={() => toggleSaveJob(activeDetailJob.id)}
              className={`px-5 py-2.5 min-h-[46px] sm:min-h-0 sm:py-2 rounded-xl sm:rounded-full border text-sm sm:text-xs font-bold transition-colors touch-manipulation ${
                isSaved
                  ? 'border-[#532BE2] text-[#532BE2] bg-[#F6F4FE]'
                  : 'border-[#D9D4F0] text-[#532BE2] hover:bg-[#F6F4FE]'
              }`}
            >
              {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>

          {isApplied && (
            <div className="rounded-xl bg-[#D9F3E9]/60 px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
              <span className="font-bold text-[#0E7A56]">
                You applied to this job — viewing full JD below.
              </span>
              <Link href="/candidate?tab=APPLICATIONS" className="font-bold text-[#532BE2] hover:underline shrink-0">
                My applications
              </Link>
            </div>
          )}
        </div>

        {/* Bottom Description & Spec Card */}
        <div className="bg-white rounded-2xl border border-[#E7E5F2] p-6 space-y-5 shadow-card">
          <div className="space-y-2.5">
            <h2 className="text-sm font-extrabold text-[#170D45]">Job description</h2>
            <p className="text-xs text-[#4B4A62] leading-relaxed">{activeDetailJob.description}</p>

            {activeDetailJob.responsibilities && activeDetailJob.responsibilities.length > 0 && (
              <ul className="list-disc pl-4 space-y-1 text-xs text-[#4B4A62] pt-1">
                {activeDetailJob.responsibilities.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="divide-y divide-[#F0EEF8] text-xs border-t border-[#F0EEF8]">
            <div className="py-2.5 flex items-center">
              <span className="w-32 text-[#5D5B76] shrink-0">Job type</span>
              <span className="font-bold text-[#170D45]">{activeDetailJob.jobType}</span>
            </div>
            <div className="py-2.5 flex items-center">
              <span className="w-32 text-[#5D5B76] shrink-0">Qualification</span>
              <span className="font-bold text-[#170D45]">{activeDetailJob.qualification.join(', ')}</span>
            </div>
            <div className="py-2.5 flex items-center">
              <span className="w-32 text-[#5D5B76] shrink-0">Location</span>
              <span className="font-bold text-[#170D45]">{activeDetailJob.location}</span>
            </div>
            <div className="py-2.5 flex items-center">
              <span className="w-32 text-[#5D5B76] shrink-0">Posted</span>
              <span className="font-bold text-[#170D45]">{activeDetailJob.postedAt}</span>
            </div>
            <div className="py-2.5 flex items-center">
              <span className="w-32 text-[#5D5B76] shrink-0">Applications</span>
              <span className="font-bold text-[#532BE2]">
                {activeDetailJob.applicationsCount}{' '}
                {activeDetailJob.applicationsCount === 1 ? 'candidate' : 'candidates'} applied
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // SCREEN 5: FIND JOBS PORTAL (Search + Sidebar + Clean List)
  // ==========================================================
  return (
    <div className="space-y-8 pb-20">
      {/* Centered Dual Search Bar (Stacked clean on mobile, dual pill on desktop) */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="max-w-[560px] mx-auto bg-white rounded-2xl sm:rounded-full border border-[#D9D4F0] shadow-xs p-2.5 sm:p-1.5 sm:pl-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0"
      >
        <div className="flex items-center space-x-2 flex-1 min-w-0 px-2 sm:px-0 py-1 sm:py-0 border-b sm:border-b-0 border-[#ECEAF4]">
          <Search className="w-4 h-4 text-[#7A7792] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Job, firm or city"
            className="w-full min-h-[40px] sm:min-h-0 text-base sm:text-[13px] text-[#170D45] placeholder:text-[#7A7792] bg-transparent focus:outline-none"
          />
        </div>

        <div className="hidden sm:block h-5 w-px bg-[#ECEAF4] mx-2 shrink-0" />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-1.5 flex-1 sm:w-36 shrink-0 px-2 sm:px-0">
            <MapPin className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#7A7792] shrink-0" />
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="City"
              className="w-full min-h-[40px] sm:min-h-0 text-base sm:text-[13px] text-[#170D45] placeholder:text-[#7A7792] bg-transparent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 sm:py-2 min-h-[42px] sm:min-h-0 rounded-xl sm:rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shrink-0 transition-colors touch-manipulation"
          >
            Search
          </button>
        </div>
      </form>

      {/* Mobile Quick Filters Strip (Keeps job cards above the fold on Android & iOS) */}
      <div className="md:hidden -mx-4 px-4 flex items-center gap-2 overflow-x-auto no-scrollbar touch-pan-x pb-1">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full border text-xs font-bold transition-colors touch-manipulation ${
            mobileFiltersOpen || selectedJobTypes.length + selectedCities.length > 0
              ? 'bg-[#170D45] text-white border-[#170D45]'
              : 'bg-white text-[#170D45] border-[#D9D4F0]'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filters</span>
          {selectedJobTypes.length + selectedCities.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-[#F6B519] text-[#170D45] text-[10px] font-extrabold">
              {selectedJobTypes.length + selectedCities.length}
            </span>
          )}
        </button>

        {JOB_TYPE_OPTIONS.map((jt) => {
          const active = selectedJobTypes.includes(jt);
          return (
            <button
              key={jt}
              type="button"
              onClick={() => toggleJobType(jt)}
              className={`shrink-0 px-3.5 py-2 min-h-[40px] rounded-full border text-xs font-bold transition-colors touch-manipulation ${
                active
                  ? 'bg-[#532BE2] text-white border-[#532BE2]'
                  : 'bg-white text-[#3F3B57] border-[#D9D4F0]'
              }`}
            >
              {jt}
            </button>
          );
        })}

        {CITY_OPTIONS.map((city) => {
          const active = selectedCities.includes(city);
          return (
            <button
              key={city}
              type="button"
              onClick={() => toggleCity(city)}
              className={`shrink-0 px-3.5 py-2 min-h-[40px] rounded-full border text-xs font-bold transition-colors touch-manipulation ${
                active
                  ? 'bg-[#532BE2] text-white border-[#532BE2]'
                  : 'bg-white text-[#3F3B57] border-[#D9D4F0]'
              }`}
            >
              {city}
            </button>
          );
        })}
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-[210px_1fr] gap-6 items-start">
        
        {/* Left Sidebar: Profile Mini Card + Checkbox Filters */}
        <aside className={`${mobileFiltersOpen ? 'block' : 'hidden'} md:block space-y-4`}>
          <div className="bg-white rounded-2xl border border-[#E7E5F2] p-4 flex items-center space-x-3 shadow-card">
            <CandidateAvatar className="w-10 h-10" />
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#170D45] truncate">
                {isAuthenticated ? currentUser.fullName : 'Job Seeker'}
              </p>
              <Link
                href={isAuthenticated ? '/candidate?tab=PROFILE' : '/login?role=CANDIDATE'}
                className="text-[11px] font-bold text-[#532BE2] hover:underline block mt-0.5"
              >
                {isAuthenticated ? 'View profile' : 'Sign in to apply'}
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E7E5F2] p-4 space-y-4 shadow-card text-xs">
            {/* Job type filters */}
            <div className="space-y-2.5">
              <h3 className="font-extrabold text-[#170D45] text-xs">Job type</h3>
              {JOB_TYPE_OPTIONS.map((jt) => {
                const count = openJobs.filter(j => j.jobType === jt).length;
                const checked = selectedJobTypes.includes(jt);
                return (
                  <label
                    key={jt}
                    className="flex items-center justify-between cursor-pointer text-[#3F3B57] hover:text-[#170D45]"
                  >
                    <span className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleJobType(jt)}
                        className="rounded border-[#C8C3E0] text-[#532BE2] focus:ring-[#532BE2]"
                      />
                      <span>{jt}</span>
                    </span>
                    <span className="text-[11px] text-[#7A7792] font-semibold">{count}</span>
                  </label>
                );
              })}
            </div>

            <div className="border-t border-[#F0EEF8] pt-3.5 space-y-2.5">
              <h3 className="font-extrabold text-[#170D45] text-xs">City</h3>
              {CITY_OPTIONS.map((city) => {
                const count = openJobs.filter(j => j.location.toLowerCase().includes(city.toLowerCase())).length;
                const checked = selectedCities.includes(city);
                return (
                  <label
                    key={city}
                    className="flex items-center justify-between cursor-pointer text-[#3F3B57] hover:text-[#170D45]"
                  >
                    <span className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCity(city)}
                        className="rounded border-[#C8C3E0] text-[#532BE2] focus:ring-[#532BE2]"
                      />
                      <span>{city}</span>
                    </span>
                    <span className="text-[11px] text-[#7A7792] font-semibold">{count}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Feed */}
        <div className="space-y-3">
          {statusNotice && (
            <div
              className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-xs ${
                statusNotice.type === 'success'
                  ? 'bg-[#D9F3E9]/70 border-[#A7E6CE] text-[#0E7A56]'
                  : 'bg-[#F6F4FE] border-[#DDD6FB] text-[#170D45]'
              }`}
            >
              <span className="font-bold">{statusNotice.text}</span>
              {statusNotice.actionHref && statusNotice.actionLabel && (
                <Link
                  href={statusNotice.actionHref}
                  className="font-extrabold text-[#532BE2] hover:underline shrink-0"
                >
                  {statusNotice.actionLabel}
                </Link>
              )}
            </div>
          )}

          {isAuthenticated && activeWorkspace === 'CANDIDATE' && !isCandidateProfileComplete && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-center justify-between gap-3 text-xs">
              <span className="font-bold text-amber-900">
                Your profile is {candidateProfileCompletion.percent}% complete (not 100%). Complete mandatory fields &amp; upload resume to apply.
              </span>
              <Link
                href="/candidate?tab=CREATE_PROFILE"
                className="px-3.5 py-1.5 rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold shrink-0"
              >
                Complete profile ({candidateProfileCompletion.percent}%)
              </Link>
            </div>
          )}

          <div className="flex items-center justify-between pb-1">
            <h1 className="text-sm font-extrabold text-[#170D45]">
              {filteredJobs.length} {filteredJobs.length === 1 ? 'job' : 'jobs'} for you
            </h1>

            {isAuthenticated && activeWorkspace === 'RECRUITER' && (
              <button
                onClick={() => setIsPostJobOpen(true)}
                className="px-3.5 py-1.5 rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs flex items-center space-x-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Post Job</span>
              </button>
            )}
          </div>

          {filteredJobs.length > 0 ? (
            <div className="space-y-3">
              {filteredJobs.map(job => {
                const isSaved = savedJobIds.includes(job.id);
                const isApplied = isJobApplied(job.id);
                const shortCity = job.location.split('(')[0].trim();
                const expLabel = job.minExperienceYears === 0 ? 'Fresher' : `${job.minExperienceYears}+ years`;
                const payLabel = formatCompactSalary(job.salaryDisplay);

                return (
                  <div
                    key={job.id}
                    className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-2.5 shadow-card hover:border-[#C4B5F7] transition-all"
                  >
                    <div>
                      <h2
                        onClick={() => setDetailJob(job)}
                        className="text-sm font-extrabold text-[#170D45] hover:text-[#532BE2] cursor-pointer transition-colors"
                      >
                        {job.title}
                      </h2>
                      <div className="flex items-center space-x-1.5 text-xs text-[#5D5B76] mt-0.5">
                        <span>{job.companyName}</span>
                        {job.verificationStatus === 'VERIFIED' && (
                          <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#0E9F6E] text-white shrink-0">
                            <ShieldCheck className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#5D5B76]">
                      <span className="flex items-center space-x-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-[#7A7792]" />
                        <span>{expLabel}</span>
                      </span>
                      <span className="font-extrabold text-[#170D45]">{payLabel}</span>
                      <span className="flex items-center space-x-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#7A7792]" />
                        <span>{shortCity}</span>
                      </span>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-xs">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7A7792]">
                        <span>{job.postedAt}</span>
                        <span>·</span>
                        <span className="inline-flex items-center space-x-1 font-bold text-[#532BE2]">
                          <Users className="w-3 h-3 shrink-0" />
                          <span>
                            {job.applicationsCount} {job.applicationsCount === 1 ? 'candidate' : 'candidates'} applied
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => toggleSaveJob(job.id)}
                          className="font-bold text-[#532BE2] hover:bg-[#F6F4FE] px-3 py-2 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-full text-xs touch-manipulation"
                        >
                          {isSaved ? 'Saved' : 'Save'}
                        </button>

                        {isApplied ? (
                          <div className="flex items-center space-x-2">
                            <span className="inline-flex items-center space-x-1 px-2.5 py-2 min-h-[40px] sm:min-h-0 text-xs font-extrabold text-[#0E9F6E]">
                              <Check className="w-3.5 h-3.5" />
                              <span>Applied</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setDetailJob(job)}
                              className="px-3.5 py-2 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-full border border-[#D9D4F0] text-[#532BE2] hover:bg-[#F6F4FE] font-bold text-xs touch-manipulation"
                            >
                              View JD
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleApplyAction(job)}
                            className="px-5 py-2 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors touch-manipulation"
                          >
                            Apply
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-10 border border-[#E7E5F2] text-center space-y-2">
              <Briefcase className="w-8 h-8 text-[#C4B5F7] mx-auto" />
              <p className="text-xs font-bold text-[#170D45]">No jobs found matching your filters</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCityInput('');
                  setSelectedJobTypes([]);
                  setSelectedCities([]);
                }}
                className="text-xs font-bold text-[#532BE2] hover:underline pt-1"
              >
                Clear filters
              </button>
            </div>
          )}

          {/* Recently Applied Jobs */}
          {myRecentApplications.length > 0 && (
            <div className="pt-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#170D45]">Recently applied</h2>
                <Link href="/candidate?tab=APPLICATIONS" className="text-xs font-bold text-[#532BE2] hover:underline">
                  View all
                </Link>
              </div>
              <div className="bg-white rounded-2xl border border-[#E7E5F2] divide-y divide-[#F0EEF8] shadow-card">
                {myRecentApplications.map(app => {
                  const matchedJob = jobs.find(j => j.id === app.jobId);
                  return (
                    <div key={app.id} className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#170D45] truncate">{app.jobTitle}</p>
                        <p className="text-[11px] text-[#5D5B76] truncate">
                          {app.companyName} · {app.recruiterStatusLabel || 'Applied'}
                        </p>
                      </div>
                      {matchedJob && (
                        <button
                          type="button"
                          onClick={() => setDetailJob(matchedJob)}
                          className="text-xs font-bold text-[#532BE2] hover:underline shrink-0"
                        >
                          View JD
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Featured Jobs */}
          {featuredJobs.length > 0 && (
            <div className="pt-4 space-y-2.5">
              <h2 className="text-sm font-extrabold text-[#170D45]">Featured jobs</h2>
              <div className="bg-white rounded-2xl border border-[#E7E5F2] divide-y divide-[#F0EEF8] shadow-card">
                {featuredJobs.map(job => {
                  const applied = isJobApplied(job.id);
                  return (
                    <div key={job.id} className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p
                          onClick={() => setDetailJob(job)}
                          className="text-xs font-extrabold text-[#170D45] hover:text-[#532BE2] cursor-pointer truncate"
                        >
                          {job.title}
                        </p>
                        <p className="text-[11px] text-[#5D5B76] truncate">
                          {job.companyName} · {job.location.split('(')[0].trim()} · {formatCompactSalary(job.salaryDisplay)}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setDetailJob(job)}
                          className="text-xs font-bold text-[#532BE2] hover:underline"
                        >
                          View JD
                        </button>
                        {!applied && (
                          <button
                            type="button"
                            onClick={() => handleApplyAction(job)}
                            className="px-3.5 py-1.5 rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-[11px]"
                          >
                            Apply
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <PostJobModal
        isOpen={isPostJobOpen}
        onClose={() => setIsPostJobOpen(false)}
      />
    </div>
  );
}
