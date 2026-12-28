'use client';

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RolePortalGuard } from '../../components/RolePortalGuard';
import { ProfessionalProfile } from '../../types';
import {
  Search,
  ArrowLeft,
  BadgeCheck,
  Check,
  FileSpreadsheet,
  SearchCheck,
  BarChart3,
  BookOpen,
  Landmark,
  TrendingUp,
  Handshake,
  Award,
  Briefcase
} from 'lucide-react';

interface ServiceGroup {
  categoryId: string;
  categoryLabel: string;
  items: Array<{ name: string; price: string }>;
}

const SERVICE_TILES = [
  { id: 'ALL', label: 'All services', bg: 'bg-[#EDE9FE]', color: 'text-[#6D28D9]' },
  { id: 'taxation', label: 'Taxation', bg: 'bg-[#EDE9FE]', color: 'text-[#6D28D9]' },
  { id: 'auditing', label: 'Auditing', bg: 'bg-[#DCFCE7]', color: 'text-[#059669]' },
  { id: 'mis', label: 'MIS and reporting', bg: 'bg-[#DBEAFE]', color: 'text-[#2563EB]' },
  { id: 'accounting', label: 'Accounting', bg: 'bg-[#FEF3C7]', color: 'text-[#D97706]' },
  { id: 'company-law', label: 'Company law', bg: 'bg-[#EDE9FE]', color: 'text-[#6D28D9]' },
  { id: 'virtual-cfo', label: 'Virtual CFO', bg: 'bg-[#DBEAFE]', color: 'text-[#2563EB]' },
  { id: 'mergers', label: 'Mergers and FDI', bg: 'bg-[#DCFCE7]', color: 'text-[#059669]' },
  { id: 'registrations', label: 'Registrations', bg: 'bg-[#FEF3C7]', color: 'text-[#D97706]' }
] as const;

const GRID_TILES = SERVICE_TILES.filter((t) => t.id !== 'ALL');

const PROFILE_SERVICE_GROUPS: Record<string, ServiceGroup[]> = {
  'prof-01': [
    {
      categoryId: 'auditing',
      categoryLabel: 'Auditing',
      items: [
        { name: 'Statutory audit', price: 'On request' },
        { name: 'Internal audit', price: 'On request' },
        { name: 'Tax audit (Section 44AB)', price: '₹35,000 a project' }
      ]
    },
    {
      categoryId: 'taxation',
      categoryLabel: 'Taxation',
      items: [
        { name: 'Monthly GST filings & reconciliation', price: '₹15,000 a month' },
        { name: 'Corporate tax planning & ITR', price: '₹25,000 a project' }
      ]
    },
    {
      categoryId: 'virtual-cfo',
      categoryLabel: 'Virtual CFO',
      items: [
        { name: 'Retainer Virtual CFO', price: '₹75,000 a month' },
        { name: 'Bank CMA data & projections', price: '₹18,000 a project' }
      ]
    }
  ],
  'prof-02': [
    {
      categoryId: 'auditing',
      categoryLabel: 'Auditing',
      items: [{ name: 'Secretarial audit', price: '₹75,000 a project' }]
    },
    {
      categoryId: 'company-law',
      categoryLabel: 'Company law',
      items: [
        { name: 'Annual ROC filings', price: '₹15,000 a project' },
        { name: 'SEBI compliance', price: '₹40,000 a month' },
        { name: 'Board meetings and minutes', price: '₹20,000 a month' }
      ]
    },
    {
      categoryId: 'mergers',
      categoryLabel: 'Mergers and FDI',
      items: [
        { name: 'NCLT merger petitions', price: 'On request' },
        { name: 'FDI reporting', price: '₹25,000 a project' }
      ]
    }
  ],
  'prof-03': [
    {
      categoryId: 'auditing',
      categoryLabel: 'Auditing',
      items: [
        { name: 'Cost audit', price: 'On request' },
        { name: 'Plant variance & cost audit', price: '₹45,000 a project' }
      ]
    },
    {
      categoryId: 'mis',
      categoryLabel: 'MIS and reporting',
      items: [
        { name: 'Monthly MIS reports', price: '₹30,000 a month' },
        { name: 'SAP ERP cost center setup', price: '₹65,000 a project' }
      ]
    },
    {
      categoryId: 'accounting',
      categoryLabel: 'Accounting',
      items: [{ name: 'Budgeting & standard costing', price: '₹35,000 a month' }]
    }
  ]
};

const renderCatIcon = (id: string, cls = 'w-4 h-4') => {
  switch (id) {
    case 'taxation':
      return <FileSpreadsheet className={cls} />;
    case 'auditing':
      return <SearchCheck className={cls} />;
    case 'mis':
      return <BarChart3 className={cls} />;
    case 'accounting':
      return <BookOpen className={cls} />;
    case 'company-law':
      return <Landmark className={cls} />;
    case 'virtual-cfo':
      return <TrendingUp className={cls} />;
    case 'mergers':
      return <Handshake className={cls} />;
    case 'registrations':
      return <Award className={cls} />;
    default:
      return <Briefcase className={cls} />;
  }
};

const getCleanName = (name: string) => name.replace(/^(CA|CS|CMA)\s+/i, '');

const getInitials = (name: string) =>
  getCleanName(name)
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const getGroupsForProfile = (prof: ProfessionalProfile): ServiceGroup[] => {
  if (PROFILE_SERVICE_GROUPS[prof.id]) return PROFILE_SERVICE_GROUPS[prof.id];
  return [
    {
      categoryId: 'auditing',
      categoryLabel: 'Advisory & Compliance',
      items: prof.skills.map((skill) => ({
        name: skill,
        price: prof.expectedSalaryDisplay || 'On request'
      }))
    }
  ];
};

export default function DirectoryPage() {
  const {
    isAuthenticated,
    isAuthReady,
    activeWorkspace,
    professionals,
    savedCandidateIds,
    toggleSaveCandidate,
    createCustomerServiceRequest
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [qualFilter, setQualFilter] = useState<'ALL' | 'CA' | 'CS' | 'CMA'>('ALL');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const [activeProfile, setActiveProfile] = useState<ProfessionalProfile | null>(null);
  const [inviteService, setInviteService] = useState<string>('');
  const [inviteDetails, setInviteDetails] = useState<string>('');
  const [inviteBudget, setInviteBudget] = useState<string>('');
  const [sentInviteService, setSentInviteService] = useState<string | null>(null);

  const cities = ['ALL', ...Array.from(new Set(professionals.map((p) => p.location)))];

  const openProfile = (prof: ProfessionalProfile) => {
    const groups = getGroupsForProfile(prof);
    const defaultSrv = groups[0]?.items[0]?.name || prof.skills[0] || 'Consultation';
    setActiveProfile(prof);
    setInviteService(defaultSrv);
    setInviteDetails('');
    setInviteBudget('');
    setSentInviteService(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const activeCategoryMeta = SERVICE_TILES.find((t) => t.id === selectedCategory);

  const filteredProfessionals = professionals.filter((prof) => {
    const q = searchQuery.trim().toLowerCase();
    const groups = getGroupsForProfile(prof);
    const serviceNames = groups.flatMap((g) => g.items.map((i) => i.name.toLowerCase()));

    const matchesSearch =
      !q ||
      prof.name.toLowerCase().includes(q) ||
      prof.title.toLowerCase().includes(q) ||
      prof.location.toLowerCase().includes(q) ||
      prof.bio.toLowerCase().includes(q) ||
      prof.skills.some((s) => s.toLowerCase().includes(q)) ||
      serviceNames.some((s) => s.includes(q));

    const matchesCity = cityFilter === 'ALL' || prof.location === cityFilter;
    const matchesQual =
      qualFilter === 'ALL' ||
      prof.primaryQualification === qualFilter ||
      prof.title.toLowerCase().includes(qualFilter.toLowerCase());
    const matchesAvail = !onlyAvailable || prof.isAvailableForHire;

    const matchesCategory =
      selectedCategory === 'ALL' ||
      groups.some((g) => g.categoryId === selectedCategory) ||
      (selectedCategory === 'auditing' &&
        (prof.skills.some((s) => s.toLowerCase().includes('audit')) ||
          prof.bio.toLowerCase().includes('audit')));

    return matchesSearch && matchesCity && matchesQual && matchesAvail && matchesCategory;
  });

  const handleClearFilters = () => {
    setSearchQuery('');
    setCityFilter('ALL');
    setSelectedCategory('ALL');
    setQualFilter('ALL');
    setOnlyAvailable(false);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    cityFilter !== 'ALL' ||
    selectedCategory !== 'ALL' ||
    qualFilter !== 'ALL' ||
    onlyAvailable;

  // =========================================================================
  // AUTH & ROLE GATE: Must be signed in as Customer, Professional or Recruiter
  // =========================================================================
  if (!isAuthReady || !isAuthenticated || !['CUSTOMER', 'PROFESSIONAL', 'RECRUITER'].includes(activeWorkspace)) {
    return (
      <RolePortalGuard
        requiredRole="CUSTOMER"
        allowedRoles={['CUSTOMER', 'PROFESSIONAL', 'RECRUITER']}
        portalName="Professionals Directory"
        nextPathOverride="/directory"
      >
        {null}
      </RolePortalGuard>
    );
  }

  // =========================================================================
  // VIEW 2: PROFESSIONAL DETAIL & INVITE (Mobile & Desktop)
  // =========================================================================
  if (activeProfile) {
    const cleanName = getCleanName(activeProfile.name);
    const firstName = cleanName.split(' ')[0];
    const groups = getGroupsForProfile(activeProfile);
    const allServiceNames = groups.flatMap((g) => g.items.map((i) => i.name));
    const isSaved = savedCandidateIds.includes(activeProfile.id);

    return (
      <div className="bg-[#FAFAFF] min-h-screen pb-24">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 pt-5 sm:pt-8 space-y-5">
          <button
            type="button"
            onClick={() => setActiveProfile(null)}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6D28D9] hover:text-[#5B21B6] min-h-[40px] touch-manipulation cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            All professionals
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Main Profile Column */}
            <div className="lg:col-span-8 space-y-5">
              {/* Hero Indigo Card */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden shadow-xs">
                <div className="bg-[#150B42] text-white p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-[#EDE9FE] text-[#5B21B6] font-extrabold text-xl flex items-center justify-center shrink-0">
                        {getInitials(activeProfile.name)}
                      </div>
                      <div>
                        <h1 className="text-2xl font-extrabold tracking-tight text-white">
                          {cleanName}
                        </h1>
                        <p className="text-sm text-white/85 mt-0.5 font-medium">
                          {activeProfile.title}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSaveCandidate(activeProfile.id)}
                      className={`self-start sm:self-center px-5 py-2 min-h-[40px] rounded-xl text-sm font-bold transition-colors touch-manipulation cursor-pointer ${
                        isSaved
                          ? 'bg-[#6D28D9] text-white'
                          : 'bg-white text-[#150B42] hover:bg-slate-100'
                      }`}
                    >
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>

                {/* 2x2 / 4-col Meta Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-white text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Membership</p>
                    <p className="font-bold text-[#150B42] mt-0.5 flex items-center gap-1">
                      {activeProfile.membershipNumber || 'Verified Member'}
                      {activeProfile.isVerified && (
                        <BadgeCheck className="w-4 h-4 text-[#0D9488] shrink-0" />
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Experience</p>
                    <p className="font-bold text-[#150B42] mt-0.5">
                      {activeProfile.totalExperienceYears} years
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Works in</p>
                    <p className="font-bold text-[#150B42] mt-0.5">{activeProfile.location}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Status</p>
                    <p
                      className={`font-bold mt-0.5 ${
                        activeProfile.isAvailableForHire ? 'text-[#0D9488]' : 'text-slate-600'
                      }`}
                    >
                      {activeProfile.isAvailableForHire ? 'Open to work' : 'Currently engaged'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Services Card */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] p-6 shadow-xs space-y-5">
                <h2 className="text-lg font-extrabold text-[#150B42]">Services</h2>

                <div className="divide-y divide-slate-100 space-y-5">
                  {groups.map((grp, gIdx) => {
                    const tile =
                      SERVICE_TILES.find((t) => t.id === grp.categoryId) || SERVICE_TILES[0];
                    return (
                      <div key={grp.categoryId} className={gIdx > 0 ? 'pt-5' : ''}>
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl ${tile.bg} ${tile.color} flex items-center justify-center shrink-0 mt-0.5`}
                          >
                            {renderCatIcon(grp.categoryId, 'w-4 h-4')}
                          </div>
                          <div className="flex-1 min-w-0 space-y-2.5">
                            <h3 className="text-sm font-extrabold text-[#150B42]">
                              {grp.categoryLabel}
                            </h3>
                            <div className="space-y-2.5">
                              {grp.items.map((srv) => (
                                <div
                                  key={srv.name}
                                  className="flex items-start justify-between gap-4 text-sm"
                                >
                                  <span className="text-[#150B42] font-medium">{srv.name}</span>
                                  <span className="text-slate-500 text-right shrink-0">
                                    {srv.price}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* About Card */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] p-6 shadow-xs space-y-2.5">
                <h2 className="text-lg font-extrabold text-[#150B42]">About</h2>
                <p className="text-sm text-[#150B42]/90 leading-relaxed">{activeProfile.bio}</p>
              </div>
            </div>

            {/* Right Sticky Invite Card */}
            <div className="lg:col-span-4 lg:sticky lg:top-20">
              <div className="bg-white rounded-2xl border border-[#E7E5F2] p-6 shadow-xs space-y-4">
                <h2 className="text-lg font-extrabold text-[#150B42]">Invite {firstName}</h2>

                {sentInviteService ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-[#ECFDF5] text-[#065F46] text-sm font-semibold flex items-start gap-2.5">
                      <Check className="w-4 h-4 stroke-[2.5] shrink-0 mt-0.5" />
                      <span>
                        Invitation sent to {firstName} for {sentInviteService}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      When {firstName} accepts, you can chat in Messages.
                    </p>

                    <button
                      type="button"
                      onClick={() => setActiveProfile(null)}
                      className="px-5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-bold text-[#150B42] transition-colors touch-manipulation cursor-pointer"
                    >
                      Find more professionals
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      createCustomerServiceRequest({
                        title: inviteService || 'Consultation',
                        categoryId:
                          activeProfile.primaryQualification === 'CS'
                            ? 'company-law'
                            : activeProfile.primaryQualification === 'CFO'
                            ? 'mis'
                            : 'taxation',
                        invitedProfessionalName: cleanName,
                        budget: inviteBudget.trim() || 'Negotiable',
                        city: activeProfile.location,
                        details:
                          inviteDetails.trim() ||
                          `Direct invitation to ${cleanName} for ${inviteService}`
                      });
                      setSentInviteService(inviteService);
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-bold text-[#150B42] mb-1.5">
                        Service
                      </label>
                      <select
                        value={inviteService}
                        onChange={(e) => setInviteService(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                      >
                        {allServiceNames.map((srv) => (
                          <option key={srv} value={srv}>
                            {srv}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#150B42] mb-1.5">
                        What do you need?
                      </label>
                      <textarea
                        rows={4}
                        value={inviteDetails}
                        onChange={(e) => setInviteDetails(e.target.value)}
                        placeholder="Company size, work needed and any deadline"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#150B42] mb-1.5">
                        Your budget (optional)
                      </label>
                      <input
                        type="text"
                        value={inviteBudget}
                        onChange={(e) => setInviteBudget(e.target.value)}
                        placeholder="₹ a month or for the project"
                        className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 text-base sm:text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 min-h-[46px] rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold transition-colors touch-manipulation cursor-pointer"
                    >
                      Send invitation
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 1: FIND A PROFESSIONAL (Full-bleed dark indigo hero + cards)
  // =========================================================================
  return (
    <div className="bg-[#FAFAFF] min-h-screen pb-24">
      {/* Midnight Indigo Search Hero */}
      <section className="bg-[#150B42] text-white py-7 sm:py-10">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 space-y-4">
          <h1 className="text-2xl sm:text-[32px] font-extrabold tracking-tight">
            Find a professional
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_220px] gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Service or name"
                className="w-full pl-10 pr-4 py-3 min-h-[46px] rounded-xl bg-white text-[#150B42] placeholder:text-slate-400 text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
              />
            </div>

            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full px-4 py-3 min-h-[46px] rounded-xl bg-white text-[#150B42] text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c === 'ALL' ? 'All cities' : c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-5">
        {/* 4x2 Category Grid Card */}
        <div className="bg-white rounded-2xl border border-[#E7E5F2] p-3 sm:p-4 shadow-xs">
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {GRID_TILES.map((tile) => {
              const active = selectedCategory === tile.id;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => setSelectedCategory(active ? 'ALL' : tile.id)}
                  className={`p-2 sm:p-3 rounded-xl flex flex-col sm:flex-row items-center sm:gap-2.5 text-center sm:text-left transition-all touch-manipulation cursor-pointer ${
                    active
                      ? 'bg-[#F3EEFF] border-[1.5px] border-[#6D28D9]'
                      : 'bg-white border border-transparent hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl ${tile.bg} ${tile.color} flex items-center justify-center shrink-0 mb-1 sm:mb-0`}
                  >
                    {renderCatIcon(tile.id, 'w-4 h-4')}
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold text-[#150B42] leading-tight">
                    {tile.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Qualification Pills */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#150B42]">Qualification</p>
          <div className="flex flex-wrap items-center gap-2">
            {(['CA', 'CS', 'CMA'] as const).map((qual) => {
              const active = qualFilter === qual;
              return (
                <button
                  key={qual}
                  type="button"
                  onClick={() => setQualFilter(active ? 'ALL' : qual)}
                  className={`px-4 py-2 min-h-[40px] rounded-xl text-xs font-bold border transition-colors touch-manipulation cursor-pointer ${
                    active
                      ? 'bg-[#150B42] text-white border-[#150B42]'
                      : 'bg-white text-[#150B42] border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {qual}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setOnlyAvailable((prev) => !prev)}
              className={`px-4 py-2 min-h-[40px] rounded-xl text-xs font-bold border transition-colors touch-manipulation cursor-pointer ${
                onlyAvailable
                  ? 'bg-[#0D9488] text-white border-[#0D9488]'
                  : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
              }`}
            >
              Open to work only
            </button>
          </div>
        </div>

        {/* Count + Clear Filters Row */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <h2 className="text-sm sm:text-base font-extrabold text-[#150B42]">
            {filteredProfessionals.length}{' '}
            {filteredProfessionals.length === 1 ? 'professional' : 'professionals'}
            {selectedCategory !== 'ALL' && activeCategoryMeta
              ? ` for ${activeCategoryMeta.label}`
              : ''}
          </h2>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-xs sm:text-sm font-bold text-[#6D28D9] hover:text-[#5B21B6] cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Professionals Grid */}
        {filteredProfessionals.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E7E5F2] p-10 text-center space-y-3">
            <p className="text-sm font-bold text-[#150B42]">
              No matching professionals found.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
            >
              Show all professionals
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProfessionals.map((prof) => {
              const cleanName = getCleanName(prof.name);
              const groups = getGroupsForProfile(prof);
              const allServices = groups.flatMap((g) => g.items);
              const previewServices = allServices.slice(0, 2);
              const remainingCount = Math.max(allServices.length - 2, 0);

              return (
                <div
                  key={prof.id}
                  className="bg-white rounded-2xl border border-[#E7E5F2] p-5 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    {/* Profile Header */}
                    <div className="flex items-start gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-[#EDE9FE] text-[#4C1D95] font-extrabold text-sm flex items-center justify-center shrink-0">
                        {getInitials(prof.name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-[#150B42] flex items-center gap-1.5">
                          <span className="truncate">{cleanName}</span>
                          {prof.isVerified && (
                            <BadgeCheck className="w-4 h-4 text-[#0D9488] shrink-0" />
                          )}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                          {prof.title}, {prof.location}, {prof.totalExperienceYears} years
                        </p>
                      </div>
                    </div>

                    {/* Services Preview Table */}
                    <div className="space-y-2 pt-1 text-xs sm:text-sm">
                      {previewServices.map((srv) => (
                        <div
                          key={srv.name}
                          className="flex items-center justify-between gap-3"
                        >
                          <span className="font-bold text-[#150B42] truncate">{srv.name}</span>
                          <span className="text-slate-500 shrink-0">{srv.price}</span>
                        </div>
                      ))}
                      {remainingCount > 0 && (
                        <p className="text-xs text-slate-500 pt-0.5">
                          {remainingCount} more {remainingCount === 1 ? 'service' : 'services'}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => openProfile(prof)}
                      className="py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#150B42] text-sm font-bold transition-colors touch-manipulation cursor-pointer"
                    >
                      View profile
                    </button>
                    <button
                      type="button"
                      onClick={() => openProfile(prof)}
                      className="py-2.5 min-h-[44px] rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold transition-colors touch-manipulation cursor-pointer"
                    >
                      Invite
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
