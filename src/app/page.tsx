'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '../context/AppContext';
import { JobDetailsModal } from '../components/JobDetailsModal';
import { CompanyDetailsModal } from '../components/CompanyDetailsModal';
import { CompanyEnquiryModal } from '../components/CompanyEnquiryModal';
import { SellCompanyWizard } from '../components/SellCompanyWizard';
import { BuyRequestModal } from '../components/BuyRequestModal';
import { MiniCvModal } from '../components/MiniCvModal';
import { CompanyCompareModal } from '../components/CompanyCompareModal';
import { SmartSearchModal } from '../components/SmartSearchModal';
import { QuickPostModal } from '../components/QuickPostModal';
import {
  FindJobsIllustration,
  DiscoverProfessionalsIllustration,
  ExploreCompaniesIllustration,
  CompanyLayersIllustration,
  VerifyProfessionalsIllustration,
  VerifyEmployersIllustration,
  VerifyCompaniesIllustration
} from '../components/Illustrations';
import { JobListing, CompanyListing, ProfessionalProfile } from '../types';
import {
  Search,
  MapPin,
  Briefcase,
  Building2,
  ShieldCheck,
  ArrowRight,
  Receipt,
  FileSearch,
  BarChart3,
  BookOpen,
  Landmark,
  TrendingUp,
  Handshake,
  BadgeCheck,
  Calculator,
  PieChart,
  Calendar,
  LogIn,
  UserCheck,
  PlusCircle
} from 'lucide-react';

type ServiceCategory = {
  id: string;
  label: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  keywords: string[];
  specialtyFallback: Record<string, string>;
};

const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'taxation',
    label: 'Taxation',
    icon: Receipt,
    iconBg: 'bg-[#EFEAFE]',
    iconColor: 'text-[#532BE2]',
    keywords: ['tax', 'gst', 'litigation', 'transfer pricing'],
    specialtyFallback: {
      'prof-01': 'Direct Tax, GST Litigation & Transfer Pricing',
      'prof-02': 'Corporate Tax & Secretarial Filings',
      'prof-03': 'Indirect Tax Costing & Reconciliation'
    }
  },
  {
    id: 'auditing',
    label: 'Auditing',
    icon: FileSearch,
    iconBg: 'bg-[#DDF5EC]',
    iconColor: 'text-[#0E8875]',
    keywords: ['audit', 'statutory', 'secretarial', 'cost audit'],
    specialtyFallback: {
      'prof-01': 'Statutory audit, Internal audit',
      'prof-02': 'Secretarial audit',
      'prof-03': 'Cost audit'
    }
  },
  {
    id: 'mis',
    label: 'MIS and reporting',
    icon: BarChart3,
    iconBg: 'bg-[#DFECFD]',
    iconColor: 'text-[#2E74D8]',
    keywords: ['mis', 'fp&a', 'reporting', 'sap'],
    specialtyFallback: {
      'prof-01': 'Ind AS Financial Reporting & Audit MIS',
      'prof-02': 'Board Reporting & Regulatory Disclosures',
      'prof-03': 'FP&A, SAP CO Module & Plant Budgeting'
    }
  },
  {
    id: 'accounting',
    label: 'Accounting',
    icon: BookOpen,
    iconBg: 'bg-[#FBECC5]',
    iconColor: 'text-[#B47B08]',
    keywords: ['accounting', 'costing', 'ind as', 'book'],
    specialtyFallback: {
      'prof-01': 'Ind AS Advisory & Finalization of Accounts',
      'prof-02': 'Corporate Governance & Statutory Books',
      'prof-03': 'Cost Accounting & Product Valuation'
    }
  },
  {
    id: 'company-law',
    label: 'Company law',
    icon: Landmark,
    iconBg: 'bg-[#EFEAFE]',
    iconColor: 'text-[#532BE2]',
    keywords: ['roc', 'companies act', 'sebi', 'board', 'nclt'],
    specialtyFallback: {
      'prof-01': 'Corporate Restructuring & Compliance',
      'prof-02': 'ROC Filings, Companies Act 2013 & SEBI Compliance',
      'prof-03': 'Statutory Cost Record Compliance'
    }
  },
  {
    id: 'vcfo',
    label: 'Virtual CFO',
    icon: TrendingUp,
    iconBg: 'bg-[#DFECFD]',
    iconColor: 'text-[#2E74D8]',
    keywords: ['cfo', 'budgeting', 'fp&a', 'advisory'],
    specialtyFallback: {
      'prof-01': 'Strategic Tax Structuring & CFO Advisory',
      'prof-02': 'Board Governance & Investor Readiness',
      'prof-03': 'Strategic CFO Advisory & Plant Cost Optimization'
    }
  },
  {
    id: 'mergers',
    label: 'Mergers and FDI',
    icon: Handshake,
    iconBg: 'bg-[#DDF5EC]',
    iconColor: 'text-[#0E8875]',
    keywords: ['merger', 'nclt', 'fdi', 'restructuring'],
    specialtyFallback: {
      'prof-01': 'Corporate Restructuring & M&A Tax Due Diligence',
      'prof-02': 'NCLT Merger Petitions & FDI Reporting',
      'prof-03': 'Valuation Modeling & Integration Costing'
    }
  },
  {
    id: 'registrations',
    label: 'Registrations',
    icon: BadgeCheck,
    iconBg: 'bg-[#FBECC5]',
    iconColor: 'text-[#B47B08]',
    keywords: ['gst', 'roc', 'icai', 'icsi', 'incorporation'],
    specialtyFallback: {
      'prof-01': 'GST, MSME & Income Tax Registrations',
      'prof-02': 'Company Incorporation, LLP & ROC Registrations',
      'prof-03': 'Factory & Manufacturing Compliance Setup'
    }
  }
];

type HighlightToken = 'ROLE' | 'WHO' | 'CITY' | 'PAY';

export default function HomePage() {
  const {
    isAuthenticated,
    currentUser,
    jobs,
    companies,
    professionals,
    comparedCompanyIds,
    clearComparedCompanies
  } = useApp();

  const [heroSearchInput, setHeroSearchInput] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('auditing');
  const [marketplaceTab, setMarketplaceTab] = useState<'JOBS' | 'COMPANIES' | 'PROFESSIONALS'>('JOBS');
  const [activeCompanyFloor, setActiveCompanyFloor] = useState<number>(-1);
  const [activeWhatsappToken, setActiveWhatsappToken] = useState<HighlightToken>('PAY');

  // Modals state
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<CompanyListing | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<ProfessionalProfile | null>(null);
  const [enquiryCompany, setEnquiryCompany] = useState<CompanyListing | null>(null);
  const [isSellWizardOpen, setIsSellWizardOpen] = useState(false);
  const [isBuyRequestOpen, setIsBuyRequestOpen] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isQuickPostOpen, setIsQuickPostOpen] = useState(false);

  const comparedCompanies = companies.filter(c => comparedCompanyIds.includes(c.id));
  const activeService = SERVICE_CATEGORIES.find(s => s.id === selectedServiceId) || SERVICE_CATEGORIES[1];

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchModalOpen(true);
  };

  // Match professionals dynamically by service keywords (with clean fallback so every tile showcases matching specialists)
  const matchingServicePros = professionals.filter(p => {
    const haystack = [...(p.skills || []), ...(p.servicesOffered || []), p.title, p.bio].join(' ').toLowerCase();
    return activeService.keywords.some(kw => haystack.includes(kw));
  });
  const displayServicePros = matchingServicePros.length > 0 ? matchingServicePros : professionals;

  const getInitials = (name: string) => {
    const cleaned = name.replace(/^(CA|CS|CMA)\s+/i, '');
    return cleaned
      .split(' ')
      .map(n => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  // Featured company for the interactive floor-by-floor buyer diagram
  const featuredCompany = companies[0];

  return (
    <div className="w-full">
      {/* ==========================================
          1. HERO BAND (Soft Lavender #F6F4FE)
         ========================================== */}
      <section className="bg-[#F6F4FE] pt-10 pb-14 sm:pt-14 sm:pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <div className="space-y-3.5">
            <p className="text-xs font-bold text-[#532BE2]">
              One stop Destination for Talent &amp; Corporate Acquisitions
            </p>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#170D45] tracking-tight leading-[1.15]">
              Jobs, Professionals &amp; Companies — <br className="hidden sm:inline" />
              All in One Place
            </h1>

            <p className="text-sm sm:text-base font-bold text-[#170D45] max-w-xl mx-auto leading-snug">
              A professional marketplace built for CA, CS, CMA, finance professionals, investors &amp; deal advisors, merchant bankers.
            </p>

            <p className="text-xs sm:text-[13px] text-[#5D5B76] max-w-xl mx-auto leading-relaxed">
              Find relevant jobs, discover qualified professionals, explore companies available for acquisition, or turn your WhatsApp opportunities into structured listings — all from one simple platform.
            </p>
          </div>

          {/* Interactive Pill Search Bar matching Page 1 */}
          <form
            onSubmit={handleHeroSearchSubmit}
            className="max-w-md sm:max-w-lg mx-auto bg-white rounded-full p-1.5 pl-4 border-[1.5px] border-[#3F318C] shadow-xs flex items-center gap-2 focus-within:ring-2 focus-within:ring-[#532BE2]/20 transition-all"
          >
            <Search className="w-4 h-4 text-[#5D5B76] shrink-0" />
            <input
              type="text"
              value={heroSearchInput}
              onChange={(e) => setHeroSearchInput(e.target.value)}
              placeholder="Role, skill or city"
              className="w-full text-xs sm:text-sm font-medium text-[#170D45] placeholder:text-[#7A7792] bg-transparent focus:outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shrink-0 transition-colors"
            >
              Search
            </button>
          </form>

          {/* 3 Illustrated Cards Row matching Page 1 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 text-left">
            <Link
              href="/jobs"
              className="bg-white rounded-2xl border border-[#E5E2F2] overflow-hidden shadow-card hover:shadow-card-hover hover:border-[#C4B5F7] transition-all group"
            >
              <div className="h-32 w-full overflow-hidden">
                <FindJobsIllustration />
              </div>
              <div className="p-4">
                <h2 className="text-sm font-extrabold text-[#170D45] group-hover:text-[#532BE2] transition-colors">
                  Find jobs
                </h2>
                <p className="text-xs text-[#5D5B76] mt-0.5">
                  Roles, articleships and contract work
                </p>
              </div>
            </Link>

            <Link
              href="/directory"
              className="bg-white rounded-2xl border border-[#E5E2F2] overflow-hidden shadow-card hover:shadow-card-hover hover:border-[#C4B5F7] transition-all group"
            >
              <div className="h-32 w-full overflow-hidden">
                <DiscoverProfessionalsIllustration />
              </div>
              <div className="p-4">
                <h2 className="text-sm font-extrabold text-[#170D45] group-hover:text-[#532BE2] transition-colors">
                  Discover professionals
                </h2>
                <p className="text-xs text-[#5D5B76] mt-0.5">
                  CA, CS, CMA and finance experts
                </p>
              </div>
            </Link>

            <Link
              href="/companies"
              className="bg-white rounded-2xl border border-[#E5E2F2] overflow-hidden shadow-card hover:shadow-card-hover hover:border-[#C4B5F7] transition-all group"
            >
              <div className="h-32 w-full overflow-hidden">
                <ExploreCompaniesIllustration />
              </div>
              <div className="p-4">
                <h2 className="text-sm font-extrabold text-[#170D45] group-hover:text-[#532BE2] transition-colors">
                  Explore companies
                </h2>
                <p className="text-xs text-[#5D5B76] mt-0.5">
                  Registered companies to acquire
                </p>
              </div>
            </Link>
          </div>

          {/* WhatsApp text prompt link */}
          <p className="text-xs font-medium text-[#170D45] pt-1">
            Have an opportunity on WhatsApp?{' '}
            <button
              onClick={() => setIsQuickPostOpen(true)}
              className="font-bold text-[#532BE2] underline underline-offset-2 hover:text-[#431EC9] transition-colors"
            >
              Turn it into a listing
            </button>
          </p>

          {/* Subtle 5-Role Workspace Access Bar (Preserves role-isolated sign-in entry cleanly) */}
          <div className="pt-2">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-white/85 backdrop-blur-xs border border-[#E5E2F2] rounded-2xl px-4 py-2.5 shadow-2xs">
              <span className="text-[11px] font-bold text-[#5D5B76] flex items-center space-x-1 mr-1">
                <LogIn className="w-3.5 h-3.5 text-[#532BE2]" />
                <span>{isAuthenticated ? `Signed in (${currentUser.activeWorkspace.replace('_', ' ')}):` : 'Role Logins:'}</span>
              </span>
              {[
                { role: 'CANDIDATE', label: 'Job Seeker', icon: Briefcase },
                { role: 'RECRUITER', label: 'Recruiter', icon: PlusCircle },
                { role: 'PROFESSIONAL', label: 'Professional', icon: UserCheck },
                { role: 'COMPANY_BUYER', label: 'Company Buyer', icon: Building2 },
                { role: 'COMPANY_SELLER', label: 'Company Seller', icon: TrendingUp },
              ].map((item) => {
                const Icon = item.icon;
                const isCurrent = isAuthenticated && currentUser.activeWorkspace === item.role;
                return (
                  <Link
                    key={item.role}
                    href={isCurrent ? '/dashboard' : `/login?role=${item.role}`}
                    className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                      isCurrent
                        ? 'bg-[#532BE2] text-white shadow-2xs'
                        : 'bg-[#F6F4FE] text-[#170D45] hover:bg-[#EDE9FD] hover:text-[#532BE2]'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          2. FIND A PROFESSIONAL BY SERVICE (White)
         ========================================== */}
      <section className="bg-white py-14 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#170D45] tracking-tight">
              Find a professional by service
            </h2>
            <Link href="/directory" className="text-xs font-bold text-[#532BE2] hover:underline">
              View all professionals →
            </Link>
          </div>

          {/* 8 Service Category Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SERVICE_CATEGORIES.map((service) => {
              const Icon = service.icon;
              const isSelected = service.id === selectedServiceId;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setSelectedServiceId(service.id)}
                  className={`bg-white rounded-xl p-3 flex items-center space-x-3 text-left transition-all ${
                    isSelected
                      ? 'border-[1.5px] border-[#532BE2] shadow-xs ring-1 ring-[#532BE2]/15'
                      : 'border border-[#E7E5F2] hover:border-[#C4B5F7]'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg ${service.iconBg} ${service.iconColor} flex items-center justify-center shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-[13px] font-bold text-[#170D45] truncate">
                    {service.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Filtered Professionals List Card */}
          <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden shadow-card">
            <div className="px-5 py-3.5 border-b border-[#F0EEF8] flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-[#170D45]">{activeService.label}</span>
                <span className="text-[#5D5B76]">{displayServicePros.length} professionals</span>
              </div>
              <span className="text-[11px] font-semibold text-[#0E9F6E] flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Registry Verified</span>
              </span>
            </div>

            <div className="divide-y divide-[#F0EEF8]">
              {displayServicePros.map((prof) => {
                const specialtyText =
                  activeService.specialtyFallback[prof.id] || prof.skills.slice(0, 2).join(', ');
                const shortCity = prof.location.split(',')[0];
                const cleanTitle = prof.title.split('|')[0].trim();

                return (
                  <div
                    key={prof.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF9FE] transition-colors"
                  >
                    <div className="flex items-start space-x-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#EFEAFE] text-[#532BE2] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {getInitials(prof.name)}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-sm font-extrabold text-[#170D45]">
                            {prof.name.replace(/^(CA|CS|CMA)\s+/i, '')}
                          </span>
                          {prof.isVerified && (
                            <ShieldCheck className="w-3.5 h-3.5 text-[#0E9F6E] shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-[#5D5B76]">
                          {cleanTitle}, {shortCity}
                        </p>
                        <p className="text-xs font-bold text-[#170D45]">
                          {specialtyText}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedProfile(prof)}
                      className="self-start sm:self-center px-4 py-1.5 rounded-lg border border-[#DCD7F3] text-[#532BE2] hover:bg-[#F6F4FE] font-bold text-xs transition-colors shrink-0"
                    >
                      View profile
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          3. FRESH ON THE MARKETPLACE (White)
         ========================================== */}
      <section className="bg-white pb-16 pt-2">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#170D45] tracking-tight">
              Fresh on the marketplace
            </h2>

            <div className="inline-flex items-center space-x-2 self-start sm:self-auto">
              {(['JOBS', 'COMPANIES', 'PROFESSIONALS'] as const).map((tab) => {
                const isActive = marketplaceTab === tab;
                const label = tab === 'JOBS' ? 'Jobs' : tab === 'COMPANIES' ? 'Companies' : 'Professionals';
                return (
                  <button
                    key={tab}
                    onClick={() => setMarketplaceTab(tab)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-[#170D45] text-white shadow-2xs'
                        : 'bg-[#F3F1FA] text-[#5D5B76] hover:text-[#170D45]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3-Column Fresh Marketplace Grid */}
          {marketplaceTab === 'JOBS' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {jobs.slice(0, 3).map((job, idx) => {
                const iconStyles = [
                  { bg: 'bg-[#EFEAFE]', color: 'text-[#532BE2]', Icon: BarChart3 },
                  { bg: 'bg-[#DFECFD]', color: 'text-[#2E74D8]', Icon: Calculator },
                  { bg: 'bg-[#FBECC5]', color: 'text-[#B47B08]', Icon: PieChart },
                ];
                const { bg, color, Icon } = iconStyles[idx % iconStyles.length];
                const city = job.location.split('(')[0].trim();
                const exp = job.minExperienceYears === 0 ? 'Fresher' : `${job.minExperienceYears}+ years`;
                const isContract = job.title.toLowerCase().includes('virtual cfo');

                return (
                  <div
                    key={job.id}
                    className="bg-white rounded-2xl border border-[#E7E5F2] p-5 flex flex-col justify-between shadow-card hover:shadow-card-hover hover:border-[#C4B5F7] transition-all"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <div className={`w-10 h-10 rounded-lg ${bg} ${color} flex items-center justify-center shrink-0`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3
                            onClick={() => setSelectedJob(job)}
                            className="text-sm font-extrabold text-[#170D45] hover:text-[#532BE2] cursor-pointer leading-snug line-clamp-2"
                          >
                            {job.title}
                          </h3>
                          <p className="text-xs text-[#5D5B76] mt-0.5 truncate">{job.companyName}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 text-xs text-[#5D5B76]">
                        <span className="flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-[#7A7792]" />
                          <span>{city}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Briefcase className="w-3.5 h-3.5 text-[#7A7792]" />
                          <span>{exp}</span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-[#F0EEF8] flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-extrabold text-[#170D45] block leading-tight">
                          {job.salaryDisplay}
                        </span>
                        <span className="text-[11px] text-[#5D5B76]">{job.jobType}</span>
                      </div>

                      <button
                        onClick={() => setSelectedJob(job)}
                        className="px-4 py-1.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs transition-colors shrink-0"
                      >
                        {isContract ? 'Respond' : 'Apply'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {marketplaceTab === 'COMPANIES' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {companies.slice(0, 3).map((company, idx) => {
                const bgs = ['bg-[#CBECE2] text-[#0E8875]', 'bg-[#DFECFD] text-[#2E74D8]', 'bg-[#EFEAFE] text-[#532BE2]'];
                return (
                  <div
                    key={company.id}
                    className="bg-white rounded-2xl border border-[#E7E5F2] p-5 flex flex-col justify-between shadow-card hover:shadow-card-hover hover:border-[#C4B5F7] transition-all"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <div className={`w-10 h-10 rounded-lg ${bgs[idx % bgs.length]} flex items-center justify-center shrink-0`}>
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3
                            onClick={() => setSelectedCompany(company)}
                            className="text-sm font-extrabold text-[#170D45] hover:text-[#532BE2] cursor-pointer leading-snug line-clamp-2"
                          >
                            {company.listingTitle}
                          </h3>
                          <p className="text-xs text-[#5D5B76] mt-0.5 truncate">
                            {company.companyType} • {company.industry}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 text-xs text-[#5D5B76]">
                        <span className="flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-[#7A7792]" />
                          <span>{company.registeredCity}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Calendar className="w-3.5 h-3.5 text-[#7A7792]" />
                          <span>Inc: {company.incorporationYear}</span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-[#F0EEF8] flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-extrabold text-[#170D45] block leading-tight">
                          {company.askingPriceDisplay}
                        </span>
                        <span className="text-[11px] text-[#0E9F6E] font-semibold flex items-center space-x-1">
                          <ShieldCheck className="w-3 h-3" />
                          <span>ROC &amp; GST verified</span>
                        </span>
                      </div>

                      <button
                        onClick={() => setEnquiryCompany(company)}
                        className="px-4 py-1.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs transition-colors shrink-0"
                      >
                        Enquire
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {marketplaceTab === 'PROFESSIONALS' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {professionals.slice(0, 3).map((prof) => (
                <div
                  key={prof.id}
                  className="bg-white rounded-2xl border border-[#E7E5F2] p-5 flex flex-col justify-between shadow-card hover:shadow-card-hover hover:border-[#C4B5F7] transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-[#EFEAFE] text-[#532BE2] font-extrabold text-xs flex items-center justify-center shrink-0">
                        {getInitials(prof.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center space-x-1">
                          <h3
                            onClick={() => setSelectedProfile(prof)}
                            className="text-sm font-extrabold text-[#170D45] hover:text-[#532BE2] cursor-pointer truncate"
                          >
                            {prof.name}
                          </h3>
                          {prof.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-[#0E9F6E] shrink-0" />}
                        </div>
                        <p className="text-xs text-[#5D5B76] mt-0.5 truncate">{prof.title}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 text-xs text-[#5D5B76]">
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-3.5 h-3.5 text-[#7A7792]" />
                        <span>{prof.location.split(',')[0]}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Briefcase className="w-3.5 h-3.5 text-[#7A7792]" />
                        <span>{prof.totalExperienceYears}+ years</span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#F0EEF8] flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-extrabold text-[#170D45] block leading-tight">
                        {prof.expectedSalaryDisplay || 'Retainership'}
                      </span>
                      <span className="text-[11px] text-[#5D5B76]">{prof.primaryQualification} Verified</span>
                    </div>

                    <button
                      onClick={() => setSelectedProfile(prof)}
                      className="px-4 py-1.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs transition-colors shrink-0"
                    >
                      Respond
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end">
            <Link
              href={marketplaceTab === 'JOBS' ? '/jobs' : marketplaceTab === 'COMPANIES' ? '/companies' : '/directory'}
              className="text-xs font-bold text-[#532BE2] hover:underline"
            >
              Browse all {marketplaceTab.toLowerCase()} →
            </Link>
          </div>
        </div>
      </section>

      {/* ==========================================
          4. LOOK INSIDE A COMPANY BEFORE YOU BUY IT (#F6F4FE)
         ========================================== */}
      <section className="bg-[#F6F4FE] py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 items-center gap-10">
          {/* Isometric Layered Stack */}
          <div className="flex items-center justify-center">
            <CompanyLayersIllustration activeFloor={activeCompanyFloor} priceLabel="₹25 lakh" />
          </div>

          {/* Transparent Floors Explanation & Actions */}
          <div className="space-y-6">
            <div className="space-y-2.5">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#170D45] leading-tight">
                Look inside a company <br />before you buy it
              </h2>
              <p className="text-xs sm:text-sm text-[#5D5B76] leading-relaxed">
                Every company for sale opens up floor by floor. See what is verified, what is stated and what stays locked.
              </p>
            </div>

            <div className="space-y-3.5">
              {[
                {
                  idx: 0,
                  dot: 'bg-[#532BE2]',
                  title: 'Price',
                  desc: 'Set by the seller, shown up front',
                },
                {
                  idx: 1,
                  dot: 'bg-[#9D85F0]',
                  title: 'ROC filings',
                  desc: 'Verified for this company',
                },
                {
                  idx: 2,
                  dot: 'bg-[#59A2EA]',
                  title: 'Documents',
                  desc: '3 files, locked until the NDA is signed',
                },
                {
                  idx: 3,
                  dot: 'bg-[#1EA896]',
                  title: 'Registration',
                  desc: 'Hyderabad, 2019. GST verified',
                }
              ].map((layer) => (
                <button
                  key={layer.title}
                  type="button"
                  onMouseEnter={() => setActiveCompanyFloor(layer.idx)}
                  onMouseLeave={() => setActiveCompanyFloor(-1)}
                  onClick={() => featuredCompany && setSelectedCompany(featuredCompany)}
                  className={`w-full text-left flex items-start space-x-3 p-2 -ml-2 rounded-xl transition-colors ${
                    activeCompanyFloor === layer.idx ? 'bg-white/80' : 'hover:bg-white/50'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-[3px] ${layer.dot} shrink-0 mt-1.5`} />
                  <div>
                    <span className="block text-xs font-extrabold text-[#170D45]">{layer.title}</span>
                    <span className="block text-xs text-[#5D5B76]">{layer.desc}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/companies"
                className="px-5 py-2.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-xs transition-colors"
              >
                Browse companies
              </Link>
              <button
                onClick={() => setIsSellWizardOpen(true)}
                className="px-5 py-2.5 rounded-lg border-[1.5px] border-[#170D45] bg-white hover:bg-[#FAF9FE] text-[#170D45] font-bold text-xs transition-colors"
              >
                List your company
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          5. DROP IN A WHATSAPP POST, GET A PROPER LISTING (White)
         ========================================== */}
      <section className="bg-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#170D45]">
              Drop in a WhatsApp post, <br className="sm:hidden" />get a proper listing
            </h2>
            <p className="text-xs text-[#5D5B76]">
              Select a detail to see which words it came from.
            </p>
          </div>

          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-center gap-4 lg:gap-6">
            {/* Left WhatsApp Group Post Card */}
            <div className="flex-1 bg-[#DFF2E7] rounded-2xl p-4 sm:p-5">
              <div className="bg-white rounded-xl p-5 space-y-3 shadow-2xs">
                <span className="block text-[11px] font-extrabold text-[#0E7A56]">
                  Example post in a CA group
                </span>
                <p className="text-xs sm:text-[13px] text-[#170D45] leading-relaxed">
                  Dear members, urgent req for{' '}
                  <button
                    type="button"
                    onClick={() => setActiveWhatsappToken('ROLE')}
                    className={`px-1.5 py-0.5 rounded font-semibold transition-colors ${
                      activeWhatsappToken === 'ROLE'
                        ? 'bg-[#532BE2] text-white'
                        : 'bg-[#EDE9FD] text-[#170D45] hover:bg-[#DDD6FB]'
                    }`}
                  >
                    GST consultant
                  </button>{' '}
                  .{' '}
                  <button
                    type="button"
                    onClick={() => setActiveWhatsappToken('WHO')}
                    className={`px-1.5 py-0.5 rounded font-semibold transition-colors ${
                      activeWhatsappToken === 'WHO'
                        ? 'bg-[#532BE2] text-white'
                        : 'bg-[#EDE9FD] text-[#170D45] hover:bg-[#DDD6FB]'
                    }`}
                  >
                    Practising CA / tax specialist
                  </button>{' '}
                  for monthly work,{' '}
                  <button
                    type="button"
                    onClick={() => setActiveWhatsappToken('CITY')}
                    className={`px-1.5 py-0.5 rounded font-semibold transition-colors ${
                      activeWhatsappToken === 'CITY'
                        ? 'bg-[#532BE2] text-white'
                        : 'bg-[#EDE9FD] text-[#170D45] hover:bg-[#DDD6FB]'
                    }`}
                  >
                    Hyderabad based
                  </button>{' '}
                  . Budget{' '}
                  <button
                    type="button"
                    onClick={() => setActiveWhatsappToken('PAY')}
                    className={`px-1.5 py-0.5 rounded font-semibold transition-colors ${
                      activeWhatsappToken === 'PAY'
                        ? 'bg-[#532BE2] text-white'
                        : 'bg-[#EDE9FD] text-[#170D45] hover:bg-[#DDD6FB]'
                    }`}
                  >
                    60k per month
                  </button>{' '}
                  . Pls DM profile.
                </p>
              </div>
            </div>

            {/* Center Arrow */}
            <div className="flex justify-center">
              <div className="w-9 h-9 rounded-full bg-[#EFEAFE] text-[#532BE2] flex items-center justify-center shrink-0 rotate-90 md:rotate-0">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>

            {/* Right Extracted Listing Card */}
            <div className="flex-1 bg-white rounded-2xl border-[1.5px] border-[#532BE2] p-5 sm:p-6 shadow-card space-y-4">
              <h3 className="text-sm font-extrabold text-[#170D45]">Your listing</h3>

              <div className="space-y-1.5 text-xs">
                {[
                  { token: 'ROLE' as HighlightToken, label: 'Role', value: 'GST consultant' },
                  { token: 'WHO' as HighlightToken, label: 'Who', value: 'Practising CA or tax specialist' },
                  { token: 'CITY' as HighlightToken, label: 'City', value: 'Hyderabad' },
                  { token: 'PAY' as HighlightToken, label: 'Pay', value: '₹60,000 a month' }
                ].map((row) => {
                  const isActive = activeWhatsappToken === row.token;
                  return (
                    <button
                      key={row.token}
                      type="button"
                      onClick={() => setActiveWhatsappToken(row.token)}
                      className={`w-full text-left flex items-center px-3 py-2 rounded-lg transition-colors ${
                        isActive ? 'bg-[#EFEAFE]' : 'hover:bg-[#FAF9FE]'
                      }`}
                    >
                      <span className="w-14 text-[11px] font-medium text-[#5D5B76] shrink-0">
                        {row.label}
                      </span>
                      <span className="font-bold text-[#170D45]">{row.value}</span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setIsQuickPostOpen(true)}
                className="w-full py-2.5 rounded-lg bg-[#F6B519] hover:bg-[#E4A510] text-[#170D45] font-extrabold text-xs transition-colors shadow-2xs"
              >
                Check and publish
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          6. A GREEN SHIELD MEANS WE CHECKED IT (White)
         ========================================== */}
      <section id="verification" className="bg-white py-14 sm:py-16 border-t border-[#F0EEF8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#170D45] leading-tight">
              A green shield <br className="hidden sm:inline" />means we checked it
            </h2>
            <p className="text-xs text-[#5D5B76] max-w-xs leading-relaxed">
              Anything without the shield is shown as stated by the person who posted it.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <div className="h-36 rounded-xl overflow-hidden border border-[#E7E5F2]">
                <VerifyProfessionalsIllustration />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#170D45]">Professionals</h3>
                <p className="text-xs text-[#5D5B76] mt-1 leading-relaxed">
                  Membership number and status, checked against ICAI, ICSI &amp; ICMAI registries.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="h-36 rounded-xl overflow-hidden border border-[#E7E5F2]">
                <VerifyEmployersIllustration />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#170D45]">Employers</h3>
                <p className="text-xs text-[#5D5B76] mt-1 leading-relaxed">
                  Firm or company registration, checked against MCA &amp; GSTIN corporate records.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="h-36 rounded-xl overflow-hidden border border-[#E7E5F2]">
                <VerifyCompaniesIllustration />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#170D45]">Companies for sale</h3>
                <p className="text-xs text-[#5D5B76] mt-1 leading-relaxed">
                  ROC filings and GST registration, checked against official MCA filings.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Compare Banner */}
      {comparedCompanies.length > 0 && (
        <div className="fixed bottom-16 sm:bottom-6 left-1/2 transform -translate-x-1/2 z-40 bg-[#170D45] text-white px-6 py-3 rounded-2xl shadow-2xl border border-[#532BE2] flex items-center space-x-4 animate-in fade-in slide-in-from-bottom-4">
          <span className="text-xs font-bold text-[#DDD6FB]">{comparedCompanies.length} Companies Selected for Comparison</span>
          <button
            onClick={() => setIsCompareModalOpen(true)}
            className="px-4 py-1.5 rounded-xl bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-xs"
          >
            Compare Now
          </button>
          <button onClick={clearComparedCompanies} className="text-[#9E97C2] hover:text-white text-xs">Clear</button>
        </div>
      )}

      {/* MODALS */}
      <JobDetailsModal job={selectedJob} onClose={() => setSelectedJob(null)} />
      <CompanyDetailsModal company={selectedCompany} onClose={() => setSelectedCompany(null)} onEnquire={setEnquiryCompany} />
      <CompanyEnquiryModal company={enquiryCompany} onClose={() => setEnquiryCompany(null)} />
      <MiniCvModal profile={selectedProfile} onClose={() => setSelectedProfile(null)} onInviteToJob={() => setSelectedProfile(null)} />
      <CompanyCompareModal companies={comparedCompanies} isOpen={isCompareModalOpen} onClose={() => setIsCompareModalOpen(false)} />
      <SellCompanyWizard isOpen={isSellWizardOpen} onClose={() => setIsSellWizardOpen(false)} />
      <BuyRequestModal isOpen={isBuyRequestOpen} onClose={() => setIsBuyRequestOpen(false)} />
      <SmartSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        initialQuery={heroSearchInput}
      />
      <QuickPostModal isOpen={isQuickPostOpen} onClose={() => setIsQuickPostOpen(false)} />
    </div>
  );
}
