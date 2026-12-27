'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp, getCandidateProfileCompletion } from '../../context/AppContext';
import { CentralInbox } from '../../components/CentralInbox';
import { CandidateAvatar } from '../../components/Illustrations';
import { RecruiterPortal } from '../../components/RecruiterPortal';
import { ProfessionalPortal } from '../../components/ProfessionalPortal';
import { BuyerPortal } from '../../components/BuyerPortal';
import { SellerPortal } from '../../components/SellerPortal';
import { CustomerPortal } from '../../components/CustomerPortal';
import { PortalAuthGate } from '../../components/PortalAuthGate';
import {
  CheckCircle2,
  AlertCircle,
  FileText,
  Upload
} from 'lucide-react';

export default function DashboardPage() {
  const {
    currentUser,
    isAuthenticated,
    activeWorkspace,
    jobs,
    savedJobIds,
    toggleSaveJob,
    applyForJob,
    applications,
    withdrawApplication,
    candidateProfile,
    candidateProfileCompletion,
    isCandidateProfileComplete,
    updateCandidateProfile
  } = useApp();

  const [candidateSubTab, setCandidateSubTab] = useState<'APPLICATIONS' | 'SAVED' | 'PROFILE' | 'INBOX'>('APPLICATIONS');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(candidateProfile);
  const [profileError, setProfileError] = useState('');
  const [profileSavedNotice, setProfileSavedNotice] = useState('');

  const draftCompletion = getCandidateProfileCompletion(profileDraft);

  useEffect(() => {
    setProfileDraft(candidateProfile);
  }, [candidateProfile]);

  useEffect(() => {
    const syncUrlTab = () => {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const tabParam = (params.get('networkTab') || params.get('tab') || '').toUpperCase();
        if (activeWorkspace === 'CANDIDATE') {
          if (tabParam === 'PROFILE') setCandidateSubTab('PROFILE');
          else if (tabParam === 'SAVED') setCandidateSubTab('SAVED');
          else if (tabParam === 'INBOX') setCandidateSubTab('INBOX');
          else if (tabParam === 'CREATE_PROFILE') {
            setCandidateSubTab('PROFILE');
            setIsEditingProfile(true);
          } else if (tabParam === 'APPLICATIONS') {
            setCandidateSubTab('APPLICATIONS');
          } else if (!isCandidateProfileComplete) {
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
      } else if (detail === 'SAVED') {
        setCandidateSubTab('SAVED');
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

  if (!isAuthenticated) {
    return (
      <PortalAuthGate
        portalName="Your Workspace"
        nextPath="/dashboard"
      />
    );
  }

  // -------------------------------------------------------------
  // WORKSPACE 2: RECRUITER / EMPLOYER — Sidebar Recruiter Portal
  // -------------------------------------------------------------
  if (activeWorkspace === 'RECRUITER') {
    return <RecruiterPortal />;
  }

  // -------------------------------------------------------------
  // WORKSPACE 3: PROFESSIONAL — Sidebar Professionals Portal
  // -------------------------------------------------------------
  if (activeWorkspace === 'PROFESSIONAL') {
    return <ProfessionalPortal />;
  }

  // -------------------------------------------------------------
  // WORKSPACE 4: COMPANY BUYER — Dedicated Sidebar Buyer Portal
  // -------------------------------------------------------------
  if (activeWorkspace === 'COMPANY_BUYER') {
    return <BuyerPortal />;
  }

  // -------------------------------------------------------------
  // WORKSPACE 5: COMPANY SELLER — Dedicated Sidebar Seller Portal
  // -------------------------------------------------------------
  if (activeWorkspace === 'COMPANY_SELLER') {
    return <SellerPortal />;
  }

  // -------------------------------------------------------------
  // WORKSPACE 6: CUSTOMER (CLIENT) — Dedicated Sidebar Customer Portal
  // -------------------------------------------------------------
  if (activeWorkspace === 'CUSTOMER') {
    return <CustomerPortal />;
  }

  // -------------------------------------------------------------
  // WORKSPACE 1: CANDIDATE (JOB SEEKER) — Clean Minimalist Portal
  // -------------------------------------------------------------
  const myApplications = applications.filter(a => a.applicantId === currentUser.id);
  const mySavedJobs = jobs.filter(j => savedJobIds.includes(j.id));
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
    setProfileError('');
    const completion = getCandidateProfileCompletion(profileDraft);
    updateCandidateProfile(profileDraft);
    if (!completion.isComplete) {
      setProfileSavedNotice('');
      setProfileError(
        `Your profile is ${completion.percent}% complete (not 100%). Missing mandatory fields: ${completion.missingFields.join(', ')}.`
      );
      return;
    }
    setIsEditingProfile(false);
    setProfileSavedNotice('100% profile completed! Your profile and resume are saved. You can now apply for jobs.');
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
    <div className="pb-24 pt-1 sm:pt-2">
      {/* Mobile Quick Tab Switcher for Job Seekers (Android & iOS) */}
      <div className="md:hidden max-w-[560px] mx-auto mb-5 flex items-center gap-2 overflow-x-auto no-scrollbar touch-pan-x pb-1">
        {(
          [
            { key: 'APPLICATIONS', label: `Applications (${myApplications.length})` },
            { key: 'SAVED', label: `Saved (${mySavedJobs.length})` },
            { key: 'PROFILE', label: 'My profile' },
            { key: 'INBOX', label: 'Messages' }
          ] as const
        ).map((tab) => {
          const active = candidateSubTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setCandidateSubTab(tab.key);
                if (tab.key !== 'PROFILE') setIsEditingProfile(false);
              }}
              className={`shrink-0 px-4 py-2 min-h-[42px] rounded-full text-xs font-bold border transition-colors touch-manipulation ${
                active
                  ? 'bg-[#170D45] text-white border-[#170D45]'
                  : 'bg-white text-[#5D5B76] border-[#D9D4F0]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SCREEN 1: MY APPLICATIONS */}
      {candidateSubTab === 'APPLICATIONS' && (
        <div className="max-w-[560px] mx-auto space-y-5">
          {!isCandidateProfileComplete && (
            <div className="bg-[#F6F4FE] rounded-2xl border border-[#DDD6FB] p-4 flex items-center justify-between gap-3 text-xs">
              <span className="font-bold text-[#170D45]">
                Create your profile and upload your resume before applying for jobs.
              </span>
              <button
                type="button"
                onClick={() => {
                  setCandidateSubTab('PROFILE');
                  setIsEditingProfile(true);
                }}
                className="px-3.5 py-1.5 rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold shrink-0"
              >
                Create profile
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">My applications</h1>
            <Link href="/jobs" className="text-xs font-bold text-[#532BE2] hover:underline">
              Find jobs
            </Link>
          </div>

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
                    <Link
                      href={`/jobs?id=${app.jobId}`}
                      className="text-sm font-extrabold text-[#170D45] hover:text-[#532BE2] transition-colors"
                    >
                      {app.jobTitle}
                    </Link>
                    <p className="text-xs text-[#5D5B76] mt-0.5">
                      {app.companyName}{app.companyCity ? `, ${app.companyCity}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between pt-1 gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-block px-3 py-1 rounded-full bg-[#D9F3E9] text-[#0E7A56] text-[11px] font-bold">
                        {app.recruiterStatusLabel || 'Applied'}
                      </span>
                      {app.resumeDownloadedByRecruiter ? (
                        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#EFEAFE] text-[#532BE2] text-[11px] font-bold">
                          <FileText className="w-3 h-3 shrink-0" />
                          <span>
                            Resume picked up / downloaded by recruiter
                            {app.resumeDownloadedAt ? ` (${app.resumeDownloadedAt})` : ''}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-[#F6F4FE] text-[#5D5B76] text-[11px] font-semibold">
                          <span>Resume shared</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-3">
                      <Link
                        href={`/jobs?id=${app.jobId}`}
                        className="text-xs font-bold text-[#170D45] hover:text-[#532BE2]"
                      >
                        View JD
                      </Link>
                      <button
                        type="button"
                        onClick={() => withdrawApplication(app.id)}
                        className="text-xs font-bold text-[#532BE2] hover:underline"
                      >
                        Withdraw
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Featured Jobs */}
          <div className="pt-2 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#170D45]">Featured jobs</h2>
              <Link href="/jobs" className="text-xs font-bold text-[#532BE2] hover:underline">
                See all
              </Link>
            </div>
            <div className="bg-white rounded-2xl border border-[#E7E5F2] divide-y divide-[#F0EEF8] shadow-card">
              {jobs
                .filter(j => j.recruiterJobStatus !== 'CLOSED' && j.verificationStatus === 'VERIFIED')
                .slice(0, 3)
                .map(job => {
                  const alreadyApplied = myApplications.some(a => a.jobId === job.id);
                  return (
                    <div key={job.id} className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/jobs?id=${job.id}`}
                          className="text-xs font-extrabold text-[#170D45] hover:text-[#532BE2] truncate block"
                        >
                          {job.title}
                        </Link>
                        <p className="text-[11px] text-[#5D5B76] truncate">
                          {job.companyName} · {job.location.split('(')[0].trim()} · {job.salaryDisplay}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2 shrink-0">
                        <Link
                          href={`/jobs?id=${job.id}`}
                          className="text-xs font-bold text-[#532BE2] hover:underline"
                        >
                          View JD
                        </Link>
                        {!alreadyApplied && isCandidateProfileComplete && (
                          <button
                            type="button"
                            onClick={() => applyForJob(job.id)}
                            className="px-3 py-1.5 rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white text-[11px] font-bold"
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
        </div>
      )}

      {/* SAVED JOBS */}
      {candidateSubTab === 'SAVED' && (
        <div className="max-w-[560px] mx-auto space-y-5">
          <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">Saved jobs</h1>

          {mySavedJobs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-8 text-center space-y-3 shadow-card">
              <p className="text-xs text-[#5D5B76]">You have not saved any jobs yet.</p>
              <Link
                href="/jobs"
                className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white text-xs font-bold touch-manipulation"
              >
                Find jobs
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {mySavedJobs.map(job => {
                const alreadyApplied = applications.some(
                  a => a.jobId === job.id && a.applicantId === currentUser.id
                );
                return (
                  <div
                    key={job.id}
                    className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card"
                  >
                    <div>
                      <Link
                        href={`/jobs?id=${job.id}`}
                        className="text-sm font-extrabold text-[#170D45] hover:text-[#532BE2] transition-colors"
                      >
                        {job.title}
                      </Link>
                      <p className="text-xs text-[#5D5B76] mt-0.5">
                        {job.companyName} · {job.location.split('(')[0].trim()} · {job.salaryDisplay}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => toggleSaveJob(job.id)}
                        className="text-xs font-bold text-[#5D5B76] hover:text-[#170D45] min-h-[40px] px-2 touch-manipulation"
                      >
                        Remove
                      </button>

                      <div className="flex items-center space-x-2.5">
                        <Link
                          href={`/jobs?id=${job.id}`}
                          className="text-xs font-bold text-[#532BE2] hover:underline px-2 py-2 min-h-[40px] inline-flex items-center"
                        >
                          View JD
                        </Link>
                        {alreadyApplied ? (
                          <span className="px-4 py-2 min-h-[40px] rounded-full bg-[#D9F3E9] text-[#0E7A56] text-xs font-extrabold inline-flex items-center">
                            Applied
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (!isCandidateProfileComplete) {
                                setCandidateSubTab('PROFILE');
                                setIsEditingProfile(true);
                                setProfileError('Create your profile and upload your resume before applying.');
                                return;
                              }
                              applyForJob(job.id);
                            }}
                            className="px-5 py-2 min-h-[40px] rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white text-xs font-bold touch-manipulation"
                          >
                            Apply now
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SCREEN 2: MY PROFILE VIEW */}
      {candidateSubTab === 'PROFILE' && !isEditingProfile && (
        <div className="max-w-[560px] mx-auto space-y-4">
          {profileSavedNotice && (
            <div className="bg-[#D9F3E9] rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-xs">
              <span className="font-bold text-[#0E7A56]">{profileSavedNotice}</span>
              <Link
                href="/jobs"
                className="px-4 py-1.5 rounded-full bg-[#532BE2] text-white font-bold shrink-0"
              >
                Browse &amp; apply
              </Link>
            </div>
          )}
          {/* Profile Completion Card */}
          <div
            className={`rounded-2xl border p-4 space-y-2.5 ${
              candidateProfileCompletion.isComplete
                ? 'bg-[#D9F3E9]/60 border-[#A7E6CE]'
                : 'bg-amber-50 border-amber-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center space-x-1.5 text-xs font-extrabold ${
                  candidateProfileCompletion.isComplete ? 'text-[#0E7A56]' : 'text-amber-900'
                }`}
              >
                {candidateProfileCompletion.isComplete ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {candidateProfileCompletion.isComplete
                    ? '100% profile completed'
                    : `Profile completion: ${candidateProfileCompletion.percent}% (not 100%)`}
                </span>
              </span>
              <span
                className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                  candidateProfileCompletion.isComplete
                    ? 'bg-[#0E9F6E] text-white'
                    : 'bg-amber-200/80 text-amber-900'
                }`}
              >
                {candidateProfileCompletion.percent}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/80 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  candidateProfileCompletion.isComplete ? 'bg-[#0E9F6E]' : 'bg-amber-500'
                }`}
                style={{ width: `${candidateProfileCompletion.percent}%` }}
              />
            </div>
            {!candidateProfileCompletion.isComplete && (
              <p className="text-[11px] font-semibold text-amber-900">
                Your profile is not 100% complete yet. Missing mandatory fields:{' '}
                <strong>{candidateProfileCompletion.missingFields.join(', ')}</strong>. Complete your profile to apply for jobs.
              </p>
            )}
          </div>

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
              className="px-4 py-2 min-h-[42px] sm:min-h-0 sm:py-1.5 rounded-full border border-[#532BE2] text-[#532BE2] hover:bg-[#F6F4FE] text-xs font-bold shrink-0 transition-colors touch-manipulation"
            >
              Edit profile
            </button>
          </div>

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

          <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
            <h2 className="text-xs font-extrabold text-[#170D45]">
              Skills <span className="text-rose-600">*</span>
            </h2>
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

          <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
            <h2 className="text-xs font-extrabold text-[#170D45]">
              Resume <span className="text-rose-600">*</span>
            </h2>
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
          <div
            className={`rounded-2xl border p-4 space-y-2.5 ${
              draftCompletion.isComplete
                ? 'bg-[#D9F3E9]/60 border-[#A7E6CE]'
                : 'bg-amber-50 border-amber-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center space-x-1.5 text-xs font-extrabold ${
                  draftCompletion.isComplete ? 'text-[#0E7A56]' : 'text-amber-900'
                }`}
              >
                {draftCompletion.isComplete ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {draftCompletion.isComplete
                    ? '100% profile completed — ready to save & apply'
                    : `Profile completion: ${draftCompletion.percent}% (not 100%)`}
                </span>
              </span>
              <span
                className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                  draftCompletion.isComplete
                    ? 'bg-[#0E9F6E] text-white'
                    : 'bg-amber-200/80 text-amber-900'
                }`}
              >
                {draftCompletion.percent}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/80 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  draftCompletion.isComplete ? 'bg-[#0E9F6E]' : 'bg-amber-500'
                }`}
                style={{ width: `${draftCompletion.percent}%` }}
              />
            </div>
            {!draftCompletion.isComplete && (
              <p className="text-[11px] font-semibold text-amber-900">
                Your profile is not 100%. Missing mandatory fields:{' '}
                <strong>{draftCompletion.missingFields.join(', ')}</strong>.
              </p>
            )}
          </div>

          {profileError && (
            <div className="bg-rose-50 rounded-2xl border border-rose-200 p-4 text-xs font-bold text-rose-700">
              {profileError}
            </div>
          )}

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

          <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3.5 shadow-card">
            <h2 className="text-xs font-extrabold text-[#170D45]">Contact</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                  Full name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={profileDraft.fullName}
                  onChange={e => setProfileDraft({ ...profileDraft, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                  Phone number <span className="text-rose-600">*</span>
                </label>
                <input
                  type="tel"
                  value={profileDraft.phone}
                  onChange={e => setProfileDraft({ ...profileDraft, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                  Email <span className="text-rose-600">*</span>
                </label>
                <input
                  type="email"
                  value={profileDraft.email}
                  onChange={e => setProfileDraft({ ...profileDraft, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                  City <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={profileDraft.city}
                  onChange={e => setProfileDraft({ ...profileDraft, city: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                />
              </div>
            </div>
          </div>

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

          <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3.5 shadow-card">
            <h2 className="text-xs font-extrabold text-[#170D45]">Qualification</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                  Course <span className="text-rose-600">*</span>
                </label>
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
                <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                  Experience <span className="text-rose-600">*</span>
                </label>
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

          <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
            <h2 className="text-xs font-extrabold text-[#170D45]">
              Skills <span className="text-rose-600">*</span>
            </h2>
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

          <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
            <h2 className="text-xs font-extrabold text-[#170D45]">
              Resume <span className="text-rose-600">*</span>
            </h2>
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
            className="w-full py-3 min-h-[48px] rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-sm sm:text-xs shadow-sm transition-colors touch-manipulation"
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
