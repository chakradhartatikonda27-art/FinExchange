'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  Calendar,
  Lock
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
    iconBg: 'bg-[#C9ECE3]',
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
    iconBg: 'bg-[#FBEBC2]',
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
    iconBg: 'bg-[#C9ECE3]',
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
    iconBg: 'bg-[#FBEBC2]',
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
  const router = useRouter();
  const {
    isAuthenticated,
    jobs,
    companies,
    professionals,
    serviceRequirements,
    comparedCompanyIds,
    clearComparedCompanies
  } = useApp();

  const goToLogin = (next: string, role?: string) => {
    router.push(`/login?next=${encodeURIComponent(next)}${role ? `&role=${encodeURIComponent(role)}` : ''}`);
  };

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
    if (!isAuthenticated) {
      goToLogin('/jobs', 'CANDIDATE');
      return;
    }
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

  const featuredCompany = companies[0];
  const primaryJob1 = jobs[0];
  const primaryJob2 = jobs[1];
  const virtualCfoJob = jobs.find(j => j.title.toLowerCase().includes('virtual cfo')) || jobs[2];
  const virtualCfoMandate = serviceRequirements[0];

  const formatPayParts = (display: string): [string, string] => {
    if (display.includes('30,000')) return ['₹30,000–35,000', 'a month'];
    if (display.includes('14.0')) return ['₹14–18 lakh', 'a year'];
    if (display.toLowerCase().includes('month')) return ['₹1.2 lakh', 'a month'];
    return [display, ''];
  };

  return (
    <div className="w-full">
      {/* ==========================================
          1. HERO BAND (Soft Lavender #F4F1FE)
         ========================================== */}
      <section className="bg-[#F4F1FE] pt-7 pb-10 sm:pt-12 sm:pb-16">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 text-left sm:text-center space-y-5 sm:space-y-6">
          <div className="space-y-3 sm:space-y-3.5">
            <h1 className="text-[28px] sm:text-[42px] font-extrabold text-[#170D45] tracking-tight leading-[1.15]">
              One stop Destination for <br className="hidden sm:inline" />
              <span className="text-[#532BE2]">Talent &amp; Corporate Acquisitions</span>
            </h1>

            <p className="text-base sm:text-xl font-bold text-[#170D45] tracking-tight leading-snug">
              Jobs, Professionals &amp; Companies — All in One Place
            </p>

            <p className="text-[13px] sm:text-[15px] font-semibold text-[#3F3B57] max-w-lg sm:mx-auto leading-snug">
              A professional marketplace built for CA, CS, CMA, finance professionals, investors &amp; deal advisors, merchant bankers.
            </p>

            <p className="hidden sm:block text-xs text-[#5D5B76] max-w-xl mx-auto leading-relaxed">
              Find relevant jobs, discover qualified professionals, explore companies available for acquisition, or turn your WhatsApp opportunities into structured listings — all from one simple platform.
            </p>
          </div>

          {/* Interactive Pill Search Bar matching PDF & Mobile App */}
          <form
            onSubmit={handleHeroSearchSubmit}
            className="max-w-[440px] sm:mx-auto bg-white rounded-xl sm:rounded-full p-1.5 pl-3.5 sm:pl-4 border-[1.5px] border-[#3F318C] shadow-xs flex items-center gap-2 focus-within:ring-2 focus-within:ring-[#532BE2]/20 transition-all"
          >
            <Search className="hidden sm:block w-4 h-4 text-[#5D5B76] shrink-0" />
            <input
              type="text"
              value={heroSearchInput}
              onChange={(e) => setHeroSearchInput(e.target.value)}
              placeholder="Role, skill or city"
              className="w-full min-h-[40px] sm:min-h-0 text-base sm:text-[13px] font-medium text-[#170D45] placeholder:text-[#7A7792] bg-transparent focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="w-10 h-10 sm:w-auto sm:h-auto sm:px-5 sm:py-2 rounded-lg sm:rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shrink-0 flex items-center justify-center transition-colors touch-manipulation"
            >
              <Search className="w-4 h-4 sm:hidden" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>

          {/* 3 Illustrated Cards Row (3-col on both mobile & desktop) */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-5 pt-1 sm:pt-2 text-center sm:text-left">
            <Link
              href={isAuthenticated ? '/jobs' : '/login?next=/jobs&role=CANDIDATE'}
              className="bg-white rounded-xl sm:rounded-2xl border border-[#E5E2F2] overflow-hidden shadow-card hover:shadow-card-hover hover:border-[#C4B5F7] transition-all group touch-manipulation"
            >
              <div className="h-20 sm:h-36 w-full overflow-hidden">
                <FindJobsIllustration />
              </div>
              <div className="px-2 py-2 sm:px-4 sm:py-3.5">
                <h2 className="text-[12px] sm:text-[13px] font-extrabold text-[#170D45] group-hover:text-[#532BE2] transition-colors">
                  <span className="sm:hidden">Jobs</span>
                  <span className="hidden sm:inline">Find jobs</span>
                </h2>
                <p className="hidden sm:block text-[11px] text-[#5D5B76] mt-0.5">
                  Roles, articleships and contract work
                </p>
              </div>
            </Link>

            <Link
              href={isAuthenticated ? '/directory' : '/login?next=/directory&role=CUSTOMER'}
              className="bg-white rounded-xl sm:rounded-2xl border border-[#E5E2F2] overflow-hidden shadow-card hover:shadow-card-hover hover:border-[#C4B5F7] transition-all group touch-manipulation"
            >
              <div className="h-20 sm:h-36 w-full overflow-hidden">
                <DiscoverProfessionalsIllustration />
              </div>
              <div className="px-2 py-2 sm:px-4 sm:py-3.5">
                <h2 className="text-[12px] sm:text-[13px] font-extrabold text-[#170D45] group-hover:text-[#532BE2] transition-colors">
                  <span className="sm:hidden">Professionals</span>
                  <span className="hidden sm:inline">Discover professionals</span>
                </h2>
                <p className="hidden sm:block text-[11px] text-[#5D5B76] mt-0.5">
                  CA, CS, CMA and finance experts
                </p>
              </div>
            </Link>

            <Link
              href={isAuthenticated ? '/companies' : '/login?next=/companies&role=COMPANY_BUYER'}
              className="bg-white rounded-xl sm:rounded-2xl border border-[#E5E2F2] overflow-hidden shadow-card hover:shadow-card-hover hover:border-[#C4B5F7] transition-all group touch-manipulation"
            >
              <div className="h-20 sm:h-36 w-full overflow-hidden">
                <ExploreCompaniesIllustration />
              </div>
              <div className="px-2 py-2 sm:px-4 sm:py-3.5">
                <h2 className="text-[12px] sm:text-[13px] font-extrabold text-[#170D45] group-hover:text-[#532BE2] transition-colors">
                  <span className="sm:hidden">Companies</span>
                  <span className="hidden sm:inline">Explore companies</span>
                </h2>
                <p className="hidden sm:block text-[11px] text-[#5D5B76] mt-0.5">
                  Registered companies to acquire
                </p>
              </div>
            </Link>
          </div>

          {/* WhatsApp text prompt link */}
          <p className="text-xs font-medium text-[#170D45] pt-1">
            Have an opportunity on WhatsApp?{' '}
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  goToLogin('/recruiter');
                  return;
                }
                setIsQuickPostOpen(true);
              }}
              className="font-bold text-[#532BE2] underline underline-offset-2 hover:text-[#431EC9] transition-colors"
            >
              Turn it into a listing
            </button>
          </p>
        </div>
      </section>

      {/* ==========================================
          2. FIND A PROFESSIONAL BY SERVICE (White)
         ========================================== */}
      <section className="bg-white py-14 sm:py-16">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 space-y-6">
          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#170D45] tracking-tight">
            Find a professional by service
          </h2>

          {/* 8 Service Category Tiles (4x2 on mobile & desktop) */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {SERVICE_CATEGORIES.map((service) => {
              const Icon = service.icon;
              const isSelected = service.id === selectedServiceId;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setSelectedServiceId(service.id)}
                  className={`rounded-xl p-2 sm:p-3 flex flex-col sm:flex-row items-center sm:space-x-3 text-center sm:text-left transition-all touch-manipulation ${
                    isSelected
                      ? 'bg-[#F6F4FE] sm:bg-white border-[1.5px] border-[#532BE2] shadow-xs'
                      : 'bg-white border border-[#E7E5F2] hover:border-[#C4B5F7]'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg ${service.iconBg} ${service.iconColor} flex items-center justify-center shrink-0 mb-1 sm:mb-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] sm:text-xs font-bold text-[#170D45] leading-tight line-clamp-2 sm:truncate">
                    {service.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Filtered Professionals List Card (Locked until Sign In) */}
          <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden shadow-card">
            <div className="px-5 py-3 border-b border-[#F0EEF8] flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-[#170D45]">{activeService.label}</span>
                {isAuthenticated ? (
                  <span className="text-[#5D5B76]">
                    {displayServicePros.length} {displayServicePros.length === 1 ? 'professional' : 'professionals'}
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-1 text-[#532BE2] font-bold">
                    <Lock className="w-3 h-3" />
                    <span>Sign in required</span>
                  </span>
                )}
              </div>
            </div>

            {!isAuthenticated ? (
              <div className="p-6 sm:p-8 text-center space-y-4 bg-[#FAF9FE]">
                <div className="w-10 h-10 rounded-xl bg-[#EFEAFE] text-[#532BE2] flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="space-y-1 max-w-md mx-auto">
                  <p className="text-sm font-extrabold text-[#170D45]">
                    Sign in to view verified {activeService.label} professionals
                  </p>
                  <p className="text-xs text-[#5D5B76]">
                    Customer and Professional details, fee quotes, and service profiles are only visible after sign in.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <Link
                    href="/login?next=/directory&role=CUSTOMER"
                    className="px-4 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs transition-colors"
                  >
                    Sign in as Customer
                  </Link>
                  <Link
                    href="/login?next=/professional&role=PROFESSIONAL"
                    className="px-4 py-2 rounded-lg border border-[#DCD7F3] bg-white hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                  >
                    Sign in as Professional
                  </Link>
                </div>
              </div>
            ) : (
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
                        <div className="w-9 h-9 rounded-lg bg-[#EFEAFE] text-[#532BE2] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {getInitials(prof.name)}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-[13px] font-extrabold text-[#170D45]">
                              {prof.name.replace(/^(CA|CS|CMA)\s+/i, '')}
                            </span>
                            {prof.isVerified && (
                              <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#0E9F6E] text-white shrink-0">
                                <ShieldCheck className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#5D5B76]">
                            {cleanTitle}, {shortCity}
                          </p>
                          <p className="text-[11px] font-bold text-[#170D45]">
                            {specialtyText}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedProfile(prof)}
                        className="self-start sm:self-center px-3.5 py-2 sm:py-1.5 min-h-[38px] sm:min-h-0 rounded-lg sm:rounded-md border border-[#DCD7F3] text-[#532BE2] hover:bg-[#F6F4FE] font-bold text-xs sm:text-[11px] transition-colors shrink-0 touch-manipulation"
                      >
                        View profile
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==========================================
          3. FRESH ON THE MARKETPLACE (White)
         ========================================== */}
      <section className="bg-white pb-16 pt-2">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#170D45] tracking-tight">
              <span className="sm:hidden">Latest listings</span>
              <span className="hidden sm:inline">Fresh on the marketplace</span>
            </h2>

            <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 sm:space-x-2 p-1 sm:p-0 bg-[#F3F1FA] sm:bg-transparent rounded-xl sm:rounded-none w-full sm:w-auto">
              {(['JOBS', 'COMPANIES', 'PROFESSIONALS'] as const).map((tab) => {
                const isActive = marketplaceTab === tab;
                const label = tab === 'JOBS' ? 'Jobs' : tab === 'COMPANIES' ? 'Companies' : 'Professionals';
                return (
                  <button
                    key={tab}
                    onClick={() => setMarketplaceTab(tab)}
                    className={`px-3 sm:px-4 py-2 sm:py-1.5 rounded-lg sm:rounded-full text-xs font-bold transition-all touch-manipulation ${
                      isActive
                        ? 'bg-white sm:bg-[#170D45] text-[#170D45] sm:text-white shadow-xs sm:shadow-none'
                        : 'text-[#5D5B76] hover:text-[#170D45] sm:bg-[#F3F1FA]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3-Column Fresh Marketplace Grid */}
          {!isAuthenticated ? (
            <div className="bg-[#FAF9FE] rounded-2xl border border-[#E7E5F2] p-6 sm:p-8 text-center space-y-4">
              <div className="w-10 h-10 rounded-xl bg-[#EFEAFE] text-[#532BE2] flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1 max-w-lg mx-auto">
                <h3 className="text-sm font-extrabold text-[#170D45]">
                  {marketplaceTab === 'JOBS'
                    ? 'Sign in to view verified finance & CA/CS/CMA job openings'
                    : marketplaceTab === 'COMPANIES'
                    ? 'Sign in to view company profiles, valuations & buyer mandates'
                    : 'Sign in to view verified CA, CS & CMA professionals'}
                </h3>
                <p className="text-xs text-[#5D5B76]">
                  Live listings, salaries, company financials, and direct profiles are protected and accessible only after account sign in.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {marketplaceTab === 'JOBS' && (
                  <>
                    <Link
                      href="/login?next=/jobs&role=CANDIDATE"
                      className="px-4 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs transition-colors"
                    >
                      Sign in as Job Seeker
                    </Link>
                    <Link
                      href="/login?next=/recruiter&role=RECRUITER"
                      className="px-4 py-2 rounded-lg border border-[#DCD7F3] bg-white hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                    >
                      Sign in as Recruiter
                    </Link>
                  </>
                )}
                {marketplaceTab === 'COMPANIES' && (
                  <>
                    <Link
                      href="/login?next=/companies&role=COMPANY_BUYER"
                      className="px-4 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs transition-colors"
                    >
                      Sign in as Company Buyer
                    </Link>
                    <Link
                      href="/login?next=/seller&role=COMPANY_SELLER"
                      className="px-4 py-2 rounded-lg border border-[#DCD7F3] bg-white hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                    >
                      Sign in as Company Seller
                    </Link>
                  </>
                )}
                {marketplaceTab === 'PROFESSIONALS' && (
                  <>
                    <Link
                      href="/login?next=/directory&role=CUSTOMER"
                      className="px-4 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs transition-colors"
                    >
                      Sign in as Customer
                    </Link>
                    <Link
                      href="/login?next=/professional&role=PROFESSIONAL"
                      className="px-4 py-2 rounded-lg border border-[#DCD7F3] bg-white hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                    >
                      Sign in as Professional
                    </Link>
                  </>
                )}
              </div>
            </div>
          ) : (
            <>
              {marketplaceTab === 'JOBS' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Card 1: CMA industrial trainee, FP&A */}
              {primaryJob1 && (() => {
                const [payMain, paySub] = formatPayParts(primaryJob1.salaryDisplay);
                return (
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 flex flex-col justify-between shadow-card hover:shadow-card-hover hover:border-[#C4B5F7] transition-all">
                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 rounded-lg bg-[#EFEAFE] flex items-center justify-center shrink-0 relative">
                          <BarChart3 className="w-5 h-5 text-[#532BE2]" />
                          <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#F6B519] text-[#170D45] text-[9px] font-extrabold flex items-center justify-center">
                            ₹
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h3
                            onClick={() => {
                              if (!isAuthenticated) {
                                goToLogin('/jobs', 'CANDIDATE');
                                return;
                              }
                              setSelectedJob(primaryJob1);
                            }}
                            className="text-[13px] font-extrabold text-[#170D45] hover:text-[#532BE2] cursor-pointer leading-snug"
                          >
                            CMA industrial trainee, FP&amp;A
                          </h3>
                          <p className="text-[11px] text-[#5D5B76] mt-0.5 truncate">{primaryJob1.companyName}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 text-[11px] text-[#5D5B76]">
                        <span className="flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-[#7A7792]" />
                          <span>{primaryJob1.location.split('(')[0].trim()}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Briefcase className="w-3.5 h-3.5 text-[#7A7792]" />
                          <span>Fresher</span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-[#F0EEF8] flex items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-[#170D45] leading-tight">
                        <span className="block">{payMain}</span>
                        {paySub && <span className="block">{paySub}</span>}
                      </div>

                      <button
                        onClick={() => {
                          if (!isAuthenticated) {
                            goToLogin('/jobs', 'CANDIDATE');
                            return;
                          }
                          setSelectedJob(primaryJob1);
                        }}
                        className="px-4 py-1.5 rounded-md bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-[11px] transition-colors shrink-0"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Card 2: Senior tax manager */}
              {primaryJob2 && (() => {
                const [payMain, paySub] = formatPayParts(primaryJob2.salaryDisplay);
                return (
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 flex flex-col justify-between shadow-card hover:shadow-card-hover hover:border-[#C4B5F7] transition-all">
                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 rounded-lg bg-[#DFECFD] flex items-center justify-center shrink-0">
                          <Calculator className="w-5 h-5 text-[#2E74D8]" />
                        </div>
                        <div className="min-w-0">
                          <h3
                            onClick={() => {
                              if (!isAuthenticated) {
                                goToLogin('/jobs', 'CANDIDATE');
                                return;
                              }
                              setSelectedJob(primaryJob2);
                            }}
                            className="text-[13px] font-extrabold text-[#170D45] hover:text-[#532BE2] cursor-pointer leading-snug"
                          >
                            Senior tax manager
                          </h3>
                          <p className="text-[11px] text-[#5D5B76] mt-0.5 leading-snug">{primaryJob2.companyName}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 text-[11px] text-[#5D5B76]">
                        <span className="flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-[#7A7792]" />
                          <span>{primaryJob2.location.split('(')[0].trim()}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Briefcase className="w-3.5 h-3.5 text-[#7A7792]" />
                          <span>{primaryJob2.minExperienceYears}+ years</span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-[#F0EEF8] flex items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-[#170D45] leading-tight">
                        <span className="block">{payMain}</span>
                        {paySub && <span className="block">{paySub}</span>}
                      </div>

                      <button
                        onClick={() => {
                          if (!isAuthenticated) {
                            goToLogin('/jobs', 'CANDIDATE');
                            return;
                          }
                          setSelectedJob(primaryJob2);
                        }}
                        className="px-4 py-1.5 rounded-md bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-[11px] transition-colors shrink-0"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Card 3: Virtual CFO Contract */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 flex flex-col justify-between shadow-card hover:shadow-card-hover hover:border-[#C4B5F7] transition-all">
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-[#1E144F] flex items-center justify-center shrink-0">
                      <TrendingUp className="w-5 h-5 text-[#F6B519]" />
                    </div>
                    <div className="min-w-0">
                      <h3
                        onClick={() => {
                          if (!isAuthenticated) {
                            goToLogin('/jobs', 'PROFESSIONAL');
                            return;
                          }
                          virtualCfoJob && setSelectedJob(virtualCfoJob);
                        }}
                        className="text-[13px] font-extrabold text-[#170D45] hover:text-[#532BE2] cursor-pointer leading-snug"
                      >
                        Virtual CFO
                      </h3>
                      <p className="text-[11px] text-[#5D5B76] mt-0.5 leading-snug">
                        Qualified CA, monthly engagement
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 text-[11px] text-[#5D5B76]">
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-[#7A7792]" />
                      <span>{virtualCfoMandate ? virtualCfoMandate.location.split('/')[0].trim() : 'Hyderabad'}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Briefcase className="w-3.5 h-3.5 text-[#7A7792]" />
                      <span>Contract</span>
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-[#F0EEF8] flex items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-[#170D45] leading-tight">
                    <span className="block">₹1.2 lakh</span>
                    <span className="block">a month</span>
                  </div>

                  <button
                    onClick={() => {
                      if (!isAuthenticated) {
                        goToLogin('/jobs', 'PROFESSIONAL');
                        return;
                      }
                      virtualCfoJob && setSelectedJob(virtualCfoJob);
                    }}
                    className="px-4 py-1.5 rounded-md bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-[11px] transition-colors shrink-0"
                  >
                    Respond
                  </button>
                </div>
              </div>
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
                            onClick={() => {
                              if (!isAuthenticated) {
                                goToLogin('/companies', 'COMPANY_BUYER');
                                return;
                              }
                              setSelectedCompany(company);
                            }}
                            className="text-[13px] font-extrabold text-[#170D45] hover:text-[#532BE2] cursor-pointer leading-snug line-clamp-2"
                          >
                            {company.listingTitle}
                          </h3>
                          <p className="text-[11px] text-[#5D5B76] mt-0.5 truncate">
                            {company.companyType} • {company.industry}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 text-[11px] text-[#5D5B76]">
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
                        onClick={() => {
                          if (!isAuthenticated) {
                            goToLogin('/companies', 'COMPANY_BUYER');
                            return;
                          }
                          setEnquiryCompany(company);
                        }}
                        className="px-4 py-1.5 rounded-md bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-[11px] transition-colors shrink-0"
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
                            onClick={() => {
                              if (!isAuthenticated) {
                                goToLogin('/directory', 'CUSTOMER');
                                return;
                              }
                              setSelectedProfile(prof);
                            }}
                            className="text-[13px] font-extrabold text-[#170D45] hover:text-[#532BE2] cursor-pointer truncate"
                          >
                            {prof.name}
                          </h3>
                          {prof.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-[#0E9F6E] shrink-0" />}
                        </div>
                        <p className="text-[11px] text-[#5D5B76] mt-0.5 truncate">{prof.title}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 text-[11px] text-[#5D5B76]">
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
                      onClick={() => {
                        if (!isAuthenticated) {
                          goToLogin('/directory', 'CUSTOMER');
                          return;
                        }
                        setSelectedProfile(prof);
                      }}
                      className="px-4 py-1.5 rounded-md bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-[11px] transition-colors shrink-0"
                    >
                      View profile
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
            </>
          )}

          <div className="md:hidden pt-1">
            <Link
              href={
                !isAuthenticated
                  ? marketplaceTab === 'JOBS'
                    ? '/login?next=/jobs&role=CANDIDATE'
                    : marketplaceTab === 'COMPANIES'
                    ? '/login?next=/companies&role=COMPANY_BUYER'
                    : '/login?next=/directory&role=CUSTOMER'
                  : marketplaceTab === 'JOBS'
                  ? '/jobs'
                  : marketplaceTab === 'COMPANIES'
                  ? '/companies'
                  : '/directory'
              }
              className="w-full py-2.5 min-h-[44px] rounded-xl border border-[#DCD7F3] bg-white text-[#170D45] font-bold text-xs flex items-center justify-center hover:bg-[#F6F4FE] transition-colors touch-manipulation"
            >
              See all
            </Link>
          </div>
        </div>
      </section>

      {/* ==========================================
          4. LOOK INSIDE A COMPANY BEFORE YOU BUY IT (#F4F1FE)
         ========================================== */}
      <section className="bg-[#F4F1FE] py-16">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 items-center gap-10">
          {/* Isometric Layered Stack */}
          <div className="flex items-center justify-center">
            <CompanyLayersIllustration activeFloor={activeCompanyFloor} priceLabel="₹25 lakh" />
          </div>

          {/* Transparent Floors Explanation & Actions */}
          <div className="space-y-6">
            <div className="space-y-2.5">
              <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#170D45] leading-tight">
                Look inside a company <br />before you buy it
              </h2>
              <p className="text-xs sm:text-[13px] text-[#5D5B76] leading-relaxed">
                Every company for sale opens up floor by floor. See what is verified, what is stated and what stays locked.
              </p>
            </div>

            <div className="space-y-3">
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
                  onClick={() => {
                    if (!isAuthenticated) {
                      goToLogin('/companies', 'COMPANY_BUYER');
                      return;
                    }
                    featuredCompany && setSelectedCompany(featuredCompany);
                  }}
                  className={`w-full text-left flex items-start space-x-3 p-1.5 -ml-1.5 rounded-xl transition-colors ${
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
                href={isAuthenticated ? '/companies' : '/login?next=/companies&role=COMPANY_BUYER'}
                className="px-5 py-2.5 rounded-md bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-xs transition-colors"
              >
                Browse companies
              </Link>
              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    goToLogin('/seller', 'COMPANY_SELLER');
                    return;
                  }
                  setIsSellWizardOpen(true);
                }}
                className="px-5 py-2.5 rounded-md border-[1.5px] border-[#170D45] bg-white hover:bg-[#FAF9FE] text-[#170D45] font-bold text-xs transition-colors"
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
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#170D45] leading-tight">
              Drop in a WhatsApp <br />post, get a proper listing
            </h2>
            <p className="text-xs text-[#5D5B76]">
              Select a detail to see which words it came from.
            </p>
          </div>

          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-center gap-4">
            {/* Left WhatsApp Group Post Card */}
            <div className="flex-1 bg-[#D5EFE2] rounded-2xl p-4 sm:p-5">
              <div className="bg-white rounded-xl p-5 space-y-3 shadow-2xs">
                <span className="block text-[11px] font-extrabold text-[#0E7A56]">
                  Example post in a CA group
                </span>
                <p className="text-xs sm:text-[13px] text-[#170D45] leading-relaxed">
                  Dear members, urgent req for{' '}
                  <button
                    type="button"
                    onClick={() => setActiveWhatsappToken('ROLE')}
                    className={`px-1.5 py-0.5 rounded transition-colors ${
                      activeWhatsappToken === 'ROLE'
                        ? 'bg-[#532BE2] text-white font-bold'
                        : 'bg-[#ECE7FD] text-[#170D45] hover:bg-[#DDD6FB]'
                    }`}
                  >
                    GST consultant
                  </button>{' '}
                  .{' '}
                  <button
                    type="button"
                    onClick={() => setActiveWhatsappToken('WHO')}
                    className={`px-1.5 py-0.5 rounded transition-colors ${
                      activeWhatsappToken === 'WHO'
                        ? 'bg-[#532BE2] text-white font-bold'
                        : 'bg-[#ECE7FD] text-[#170D45] hover:bg-[#DDD6FB]'
                    }`}
                  >
                    Practising CA / tax specialist
                  </button>{' '}
                  for monthly work,{' '}
                  <button
                    type="button"
                    onClick={() => setActiveWhatsappToken('CITY')}
                    className={`px-1.5 py-0.5 rounded transition-colors ${
                      activeWhatsappToken === 'CITY'
                        ? 'bg-[#532BE2] text-white font-bold'
                        : 'bg-[#ECE7FD] text-[#170D45] hover:bg-[#DDD6FB]'
                    }`}
                  >
                    Hyderabad based
                  </button>{' '}
                  . Budget{' '}
                  <button
                    type="button"
                    onClick={() => setActiveWhatsappToken('PAY')}
                    className={`px-1.5 py-0.5 rounded transition-colors ${
                      activeWhatsappToken === 'PAY'
                        ? 'bg-[#532BE2] text-white font-bold'
                        : 'bg-[#ECE7FD] text-[#170D45] hover:bg-[#DDD6FB]'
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
              <div className="w-8 h-8 rounded-full bg-[#EFEAFE] text-[#532BE2] flex items-center justify-center shrink-0 rotate-90 md:rotate-0">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>

            {/* Right Extracted Listing Card */}
            <div className="flex-1 bg-white rounded-2xl border-[1.5px] border-[#532BE2] p-5 sm:p-6 shadow-card space-y-4">
              <h3 className="text-xs font-extrabold text-[#170D45]">Your listing</h3>

              <div className="space-y-1 text-xs">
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
                        isActive ? 'bg-[#EBE5FC]' : 'hover:bg-[#FAF9FE]'
                      }`}
                    >
                      <span className="w-12 text-[11px] font-medium text-[#5D5B76] shrink-0">
                        {row.label}
                      </span>
                      <span className="font-bold text-[#170D45]">{row.value}</span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    goToLogin('/recruiter');
                    return;
                  }
                  setIsQuickPostOpen(true);
                }}
                className="w-full py-2.5 rounded-md bg-[#F6B519] hover:bg-[#E4A510] text-[#170D45] font-extrabold text-xs transition-colors shadow-2xs"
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
      <section id="verification" className="bg-white pb-16 pt-6">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#170D45] leading-tight">
              A green shield <br />means we checked it
            </h2>
            <p className="text-xs text-[#5D5B76] max-w-xs leading-relaxed">
              Anything without the shield is shown as stated by the person who posted it.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-6">
            <div className="space-y-2 sm:space-y-3 text-center sm:text-left">
              <div className="h-20 sm:h-36 rounded-xl overflow-hidden">
                <VerifyProfessionalsIllustration />
              </div>
              <div>
                <h3 className="text-[12px] sm:text-[13px] font-extrabold text-[#170D45]">Professionals</h3>
                <p className="hidden sm:block text-[11px] text-[#5D5B76] mt-1 leading-relaxed">
                  Membership number and status, checked against ICAI, ICSI &amp; ICMAI.
                </p>
              </div>
            </div>

            <div className="space-y-2 sm:space-y-3 text-center sm:text-left">
              <div className="h-20 sm:h-36 rounded-xl overflow-hidden">
                <VerifyEmployersIllustration />
              </div>
              <div>
                <h3 className="text-[12px] sm:text-[13px] font-extrabold text-[#170D45]">Employers</h3>
                <p className="hidden sm:block text-[11px] text-[#5D5B76] mt-1 leading-relaxed">
                  Firm or company registration, checked against MCA &amp; GSTIN records.
                </p>
              </div>
            </div>

            <div className="space-y-2 sm:space-y-3 text-center sm:text-left">
              <div className="h-20 sm:h-36 rounded-xl overflow-hidden">
                <VerifyCompaniesIllustration />
              </div>
              <div>
                <h3 className="text-[12px] sm:text-[13px] font-extrabold text-[#170D45]">
                  <span className="sm:hidden">Companies</span>
                  <span className="hidden sm:inline">Companies for sale</span>
                </h3>
                <p className="hidden sm:block text-[11px] text-[#5D5B76] mt-1 leading-relaxed">
                  ROC filings and GST registration, checked against MCA portal filings.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Compare Banner */}
      {isAuthenticated && comparedCompanies.length > 0 && (
        <div className="fixed bottom-16 sm:bottom-6 left-1/2 transform -translate-x-1/2 z-50 bg-[#170D45] text-white px-6 py-3 rounded-2xl shadow-2xl border border-[#532BE2] flex items-center space-x-4 animate-in fade-in slide-in-from-bottom-4">
          <span className="text-xs font-bold text-[#DDD6FB]">{comparedCompanies.length} Companies Selected for Comparison</span>
          <button
            type="button"
            onClick={() => setIsCompareModalOpen(true)}
            className="px-4 py-1.5 rounded-xl bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-xs cursor-pointer"
          >
            Compare Now
          </button>
          <button
            type="button"
            onClick={clearComparedCompanies}
            className="text-[#9E97C2] hover:text-white text-xs cursor-pointer"
          >
            Clear
          </button>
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
