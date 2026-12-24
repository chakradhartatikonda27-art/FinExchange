'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { CompanyListing } from '../types';
import { CompanyIndustryArtwork } from './Illustrations';
import { MANDATORY_ACQUISITION_DOCS, OPTIONAL_ACQUISITION_DOCS } from '../lib/acquisitionDocs';
import {
  Building2,
  ShoppingCart,
  Star,
  SearchCheck,
  Mail,
  Plus,
  Search,
  ShieldCheck,
  Lock,
  ArrowLeft,
  Check,
  X,
  FileText
} from 'lucide-react';

type BuyerNavTab = 'COMPANIES' | 'ENQUIRIES' | 'SAVED' | 'MY_NEEDS' | 'MESSAGES';

const BUYER_CITY_OPTIONS = ['Hyderabad', 'Bengaluru', 'Mumbai', 'Pune', 'Chennai', 'Delhi NCR', 'Ahmedabad', 'Visakhapatnam'];

const BUYER_SECTOR_OPTIONS = [
  'IT & Software',
  'Manufacturing',
  'Pharmaceuticals',
  'Healthcare',
  'Financial Services',
  'Logistics',
  'Trading & Distribution',
  'Consulting'
];

export const BuyerPortal: React.FC = () => {
  const router = useRouter();
  const {
    currentUser,
    logout,
    companies,
    buyRequests,
    addBuyRequest,
    savedCompanyIds,
    toggleSaveCompany,
    comparedCompanyIds,
    toggleCompareCompany,
    clearComparedCompanies,
    pausedCompanyIds,
    sharedDealEnquiries,
    submitDealEnquiry,
    buyerSignDealNda,
    buyerSubmitDealOffer,
    sharedPortalMessages,
    sendPortalMessage
  } = useApp();

  const [activeTab, setActiveTab] = useState<BuyerNavTab>('COMPANIES');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Filters for Companies for sale
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('ALL');
  const [cityFilter, setCityFilter] = useState('ALL');
  const [budgetFilter, setBudgetFilter] = useState('ALL');

  // Inline sub-views within Companies / Saved
  const [detailCompany, setDetailCompany] = useState<CompanyListing | null>(null);
  const [isCompareView, setIsCompareView] = useState(false);

  // Detail enquiry form
  const [buyingFor, setBuyingFor] = useState<'Myself' | 'A client'>('Myself');
  const [enquiryMsg, setEnquiryMsg] = useState('');
  const [enquirySentIds, setEnquirySentIds] = useState<string[]>([]);
  const [requestMandatoryPack, setRequestMandatoryPack] = useState<boolean>(true);
  const [requestedOptionalIds, setRequestedOptionalIds] = useState<string[]>([]);

  // My enquiries (connected two-way NDA flow via AppContext)
  const enquiryItems = sharedDealEnquiries.filter(
    e => !e.declined && (e.buyerId === currentUser.id || e.id === 'deal-enq-1')
  );
  const [selectedEnquiryId, setSelectedEnquiryId] = useState(enquiryItems[0]?.id || 'deal-enq-1');
  const [ndaNameInput, setNdaNameInput] = useState('');
  const [offerAmountInput, setOfferAmountInput] = useState('');
  const [isNdaTextOpen, setIsNdaTextOpen] = useState(false);

  // My needs (What I need / What do you want to buy?)
  const [isAddingNeed, setIsAddingNeed] = useState(false);
  const [removedNeedIds, setRemovedNeedIds] = useState<string[]>([]);
  const [reqIndustry, setReqIndustry] = useState('IT and software');
  const [reqAge, setReqAge] = useState('Any age');
  const [reqBudgetMin, setReqBudgetMin] = useState('');
  const [reqBudgetMax, setReqBudgetMax] = useState('');
  const [reqCities, setReqCities] = useState<string[]>(['Hyderabad']);
  const [reqNotes, setReqNotes] = useState('');
  const [reqAllMandatoryDocs, setReqAllMandatoryDocs] = useState<boolean>(true);
  const [reqOptionalDocIds, setReqOptionalDocIds] = useState<string[]>([]);

  // Messages (connected to sharedPortalMessages)
  const [readChannelKeys, setReadChannelKeys] = useState<string[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState('deal:comp-sale-01');
  const [msgInput, setMsgInput] = useState('');

  const buyerDealChannels = Array.from(
    new Set([
      'deal:comp-sale-01',
      ...sharedPortalMessages
        .filter(m => m.channelKey.startsWith('deal:') && !m.channelKey.startsWith('deal:offer:'))
        .map(m => m.channelKey)
    ])
  );

  const threads = buyerDealChannels.map(ch => {
    const msgs = sharedPortalMessages.filter(m => m.channelKey === ch);
    const matchedDeal = sharedDealEnquiries.find(d => `deal:${d.companyId}` === ch);
    return {
      id: ch,
      badge: matchedDeal?.industry.slice(0, 2).toUpperCase() || 'IT',
      title: `Seller, ${matchedDeal?.title || 'IT services company'}`,
      subtitle: matchedDeal ? `${matchedDeal.title}, ${matchedDeal.summaryLine.split(', ').pop() || 'Hyderabad'}` : 'IT services company, Hyderabad',
      unread: !readChannelKeys.includes(ch) && msgs.some(m => m.senderRole === 'SELLER'),
      messages: msgs.map(m => ({ fromMe: m.senderRole === 'BUYER', text: m.text }))
    };
  });

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const getShortTitle = (comp: CompanyListing) => {
    if (comp.id === 'comp-sale-01') return 'IT services company';
    if (comp.id === 'comp-sale-02') return 'Pharma and healthcare company';
    if (comp.id === 'comp-sale-03') return 'Logistics and transport LLP';
    return comp.listingTitle;
  };

  const formatLakhPrice = (price: number, fallback: string) => {
    if (!price) return fallback;
    const lakhs = price / 100000;
    return Number.isInteger(lakhs) ? `₹${lakhs} lakh` : `₹${lakhs.toFixed(1)} lakh`;
  };

  const filteredCompanies = companies.filter(company => {
    if (pausedCompanyIds.includes(company.id)) return false;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      company.listingTitle.toLowerCase().includes(q) ||
      getShortTitle(company).toLowerCase().includes(q) ||
      company.registeredCity.toLowerCase().includes(q) ||
      company.industry.toLowerCase().includes(q) ||
      String(company.incorporationYear).includes(q);

    const matchesIndustry = industryFilter === 'ALL' || company.industry === industryFilter;
    const matchesCity = cityFilter === 'ALL' || company.registeredCity === cityFilter;
    const matchesBudget =
      budgetFilter === 'ALL' ||
      (budgetFilter === 'UNDER_20' && company.askingPrice < 2000000) ||
      (budgetFilter === '20_50' && company.askingPrice >= 2000000 && company.askingPrice <= 5000000) ||
      (budgetFilter === 'OVER_50' && company.askingPrice > 5000000);

    return matchesSearch && matchesIndustry && matchesCity && matchesBudget;
  });

  const savedCompaniesList = companies.filter(c => savedCompanyIds.includes(c.id));
  const comparedList = companies.filter(c => comparedCompanyIds.includes(c.id));
  const displayCompareList = comparedList.length > 0 ? comparedList : companies.slice(0, 3);

  const selectedEnquiryItem =
    enquiryItems.find(e => e.id === selectedEnquiryId) || enquiryItems[0];
  const visibleNeeds = buyRequests.filter(r => !removedNeedIds.includes(r.id));
  const activeThread = threads.find(t => t.id === selectedThreadId) || threads[0];

  const handleDetailEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailCompany) return;
    const optionalLabels = OPTIONAL_ACQUISITION_DOCS.filter(d => requestedOptionalIds.includes(d.id)).map(d => d.title);
    const docSummary = [
      requestMandatoryPack ? 'All 10 Mandatory Docs' : 'Selected Mandatory Docs',
      ...(optionalLabels.length > 0 ? [`Optional: ${optionalLabels.join(', ')}`] : [])
    ].join(' | ');
    const text = `[Buying for: ${buyingFor}] ${enquiryMsg.trim() || 'Interested in compliance details and NDA review.'} (Requested: ${docSummary})`;
    const created = submitDealEnquiry({
      companyId: detailCompany.id,
      title: getShortTitle(detailCompany),
      industry: detailCompany.industry,
      subtitle: `${detailCompany.companyType === 'Private Limited' ? 'Private limited' : detailCompany.companyType}, registered ${detailCompany.incorporationYear}, ${detailCompany.registeredCity}`,
      summaryLine: `${formatLakhPrice(detailCompany.askingPrice, detailCompany.askingPriceDisplay)}, ${detailCompany.registeredCity}`,
      buyingForLabel: buyingFor === 'A client' ? 'Buying for a client' : 'Direct buyer',
      yourPriceDisplay: formatLakhPrice(detailCompany.askingPrice, detailCompany.askingPriceDisplay),
      message: text
    });
    setEnquirySentIds(prev => [...prev, detailCompany.id]);
    setSelectedEnquiryId(created.id);
    setEnquiryMsg('');
    setRequestedOptionalIds([]);
    showToast(`Enquiry sent for ${getShortTitle(detailCompany)}`);
  };

  const handleSignNda = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiryItem || !ndaNameInput.trim()) return;
    buyerSignDealNda(selectedEnquiryItem.id, ndaNameInput.trim());
    setNdaNameInput('');
    showToast(`NDA signed for ${selectedEnquiryItem.title}`);
  };

  const handleSendOffer = () => {
    if (!selectedEnquiryItem) return;
    const bidAmount = offerAmountInput.trim() || selectedEnquiryItem.yourPriceDisplay || '₹24.5 lakh';
    buyerSubmitDealOffer(selectedEnquiryItem.id, bidAmount);
    setOfferAmountInput('');
    showToast(`Acquisition offer submitted for ${selectedEnquiryItem.title}`);
  };

  const handlePostNeed = (e: React.FormEvent) => {
    e.preventDefault();
    const minL = Number(reqBudgetMin) || 20;
    const maxL = Number(reqBudgetMax) || 50;
    const minAge = reqAge.includes('5') ? 5 : reqAge.includes('3') ? 3 : 1;

    const selectedOptTitles = OPTIONAL_ACQUISITION_DOCS.filter(d => reqOptionalDocIds.includes(d.id)).map(d => d.title);

    addBuyRequest({
      preferredIndustry: reqIndustry === 'IT and software' ? 'IT & Software' : reqIndustry,
      preferredLocation: reqCities.join(' or ') || 'Hyderabad',
      budgetMin: minL * 100000,
      budgetMax: maxL * 100000,
      budgetDisplay: `₹${minL} lakh to ₹${maxL} lakh`,
      minCompanyAgeYears: minAge,
      specificRequirements: reqNotes.trim() || 'Clean compliance track record with active GST.',
      requiredDocuments: reqAllMandatoryDocs ? MANDATORY_ACQUISITION_DOCS.map(d => d.title) : [],
      optionalDocuments: selectedOptTitles
    });

    setIsAddingNeed(false);
    setReqBudgetMin('');
    setReqBudgetMax('');
    setReqNotes('');
    setReqOptionalDocIds([]);
    showToast('Requirement posted cleanly');
  };

  const handleSendChatMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim() || !activeThread) return;
    const text = msgInput.trim();
    sendPortalMessage(
      activeThread.id,
      currentUser.fullName === 'Guest Visitor' ? 'Anand Varma' : currentUser.fullName,
      'BUYER',
      text
    );
    setReadChannelKeys(prev => [...prev, activeThread.id]);
    setMsgInput('');
  };

  const pendingNdaCount = enquiryItems.filter(e => e.sellerAccepted && !e.ndaSigned).length;
  const unreadMessagesCount = threads.filter(t => t.unread).length;

  const navItems: { id: BuyerNavTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'COMPANIES', label: 'Companies', icon: Building2 },
    { id: 'ENQUIRIES', label: 'Enquiries', icon: ShoppingCart, badge: pendingNdaCount > 0 ? pendingNdaCount : undefined },
    { id: 'SAVED', label: 'Saved', icon: Star },
    { id: 'MY_NEEDS', label: 'My needs', icon: SearchCheck },
    { id: 'MESSAGES', label: 'Messages', icon: Mail, badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined }
  ];

  const renderCompanyCard = (company: CompanyListing) => {
    const isSaved = savedCompanyIds.includes(company.id);
    const isCompared = comparedCompanyIds.includes(company.id);
    const shortTitle = getShortTitle(company);
    const shortType = company.companyType === 'Private Limited' ? 'Private limited' : company.companyType;

    return (
      <div
        key={company.id}
        className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between"
      >
        <div>
          <div className="relative h-40 overflow-hidden">
            <CompanyIndustryArtwork industry={company.industry} />

            {/* Top-left Save / Saved pill */}
            <button
              type="button"
              onClick={() => toggleSaveCompany(company.id)}
              className={`absolute top-3 left-3 px-3 py-1 rounded-lg text-[11px] font-bold shadow-2xs border transition-colors ${
                isSaved
                  ? 'bg-[#170D45] border-[#170D45] text-white'
                  : 'bg-white border-[#E5E2F2] text-[#170D45] hover:bg-[#F6F4FE]'
              }`}
            >
              {isSaved ? 'Saved' : 'Save'}
            </button>

            {/* Top-right Compare pill */}
            <button
              type="button"
              onClick={() => toggleCompareCompany(company.id)}
              className={`absolute top-3 right-3 px-3 py-1 rounded-lg text-[11px] font-bold shadow-2xs border transition-colors ${
                isCompared
                  ? 'bg-[#532BE2] border-[#532BE2] text-white'
                  : 'bg-white border-[#E5E2F2] text-[#170D45] hover:bg-[#F6F4FE]'
              }`}
            >
              {isCompared ? 'Comparing' : 'Compare'}
            </button>
          </div>

          <div className="p-5 space-y-3">
            <div>
              <h3
                onClick={() => setDetailCompany(company)}
                className="text-sm font-extrabold text-[#170D45] hover:text-[#532BE2] cursor-pointer leading-snug"
              >
                {shortTitle}
              </h3>
              <p className="text-[11px] text-[#5D5B76] mt-0.5 leading-snug">
                {company.industry} • {shortType}, {company.incorporationYear}, {company.registeredCity}
              </p>
            </div>

            <div className="text-xl font-extrabold text-[#170D45]">
              {formatLakhPrice(company.askingPrice, company.askingPriceDisplay)}
            </div>

            <div className="divide-y divide-[#F0EEF8] text-xs border-t border-[#F0EEF8]">
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#5D5B76]">Turnover</span>
                <span className="font-bold text-[#170D45]">
                  {company.annualTurnover || company.businessStatus}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#5D5B76]">ROC and GST</span>
                {company.verifications?.rocVerified !== false && company.verifications?.gstVerified !== false ? (
                  <span className="inline-flex items-center space-x-1 text-[#0E7A56] font-bold">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0E9F6E]" />
                    <span>Verified</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-1 text-[#B45309] font-bold">
                    <span>Pending review</span>
                  </span>
                )}
              </div>
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#5D5B76]">Documents</span>
                <span className="inline-flex items-center space-x-1 font-bold text-[#170D45]">
                  <Lock className="w-3 h-3 text-[#7A7792]" />
                  <span>{company.documentsCount} files, locked</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 pb-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setDetailCompany(company)}
            className="py-2 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
          >
            View details
          </button>
          <button
            type="button"
            onClick={() => setDetailCompany(company)}
            className="py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
          >
            Send enquiry
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* ===================================================
          LEFT SIDEBAR (#150B42 Midnight Indigo)
         =================================================== */}
      <aside className="hidden md:flex md:w-[220px] shrink-0 bg-[#150B42] text-white flex-col justify-between p-4 sticky top-0 h-screen">
        <div className="space-y-5">
          {/* Logo + Buyer portal subtitle */}
          <div className="space-y-2 px-1 pt-1">
            <Link href="/" className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-full overflow-hidden ring-1 ring-white/20 shrink-0">
                <img src="/logo.jpg" alt="Tax Destinations" className="w-full h-full object-cover scale-105" />
              </div>
              <span className="text-sm font-extrabold tracking-tight text-white">Tax Destinations</span>
            </Link>
            <p className="text-xs font-extrabold text-white/90">Buyer portal</p>
          </div>

          {/* Primary White CTA Button */}
          <button
            type="button"
            onClick={() => {
              setDetailCompany(null);
              setIsCompareView(false);
              setIsAddingNeed(true);
              setActiveTab('MY_NEEDS');
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-[#F6F4FE] text-[#170D45] font-extrabold text-xs flex items-center justify-center space-x-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Post what I need</span>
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
                  onClick={() => {
                    setActiveTab(item.id);
                    setDetailCompany(null);
                    setIsCompareView(false);
                    if (item.id === 'MY_NEEDS') setIsAddingNeed(false);
                  }}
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

        {/* Bottom Identity */}
        <div className="border-t border-white/15 pt-4 px-1 space-y-2">
          <p className="text-xs font-extrabold text-white truncate">{currentUser.fullName}</p>
          <div className="flex items-center space-x-3 text-[11px] font-semibold text-[#C8C2E6]">
            <Link href="/login" className="hover:text-white transition-colors">
              Switch portal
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
          MOBILE TOP BAR
         =================================================== */}
      <div className="md:hidden bg-[#150B42] text-white px-4 py-3 space-y-3 sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-full overflow-hidden ring-1 ring-white/20">
              <img src="/logo.jpg" alt="Tax Destinations" className="w-full h-full object-cover scale-105" />
            </div>
            <div>
              <span className="text-sm font-extrabold block leading-none">Tax Destinations</span>
              <span className="text-[10px] text-[#C8C2E6]">Buyer portal</span>
            </div>
          </Link>
          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => {
                setDetailCompany(null);
                setIsCompareView(false);
                setIsAddingNeed(true);
                setActiveTab('MY_NEEDS');
              }}
              className="px-3 py-1.5 rounded-lg bg-white text-[#170D45] font-extrabold text-[11px]"
            >
              + Post need
            </button>
            <Link href="/login" className="text-[11px] font-semibold text-[#C8C2E6]">
              Switch
            </Link>
          </div>
        </div>

        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setDetailCompany(null);
                  setIsCompareView(false);
                  if (item.id === 'MY_NEEDS') setIsAddingNeed(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap flex items-center space-x-1.5 ${
                  isActive ? 'bg-[#2C2066] text-white' : 'text-[#C8C2E6] bg-white/5'
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="px-1.5 py-0.5 rounded bg-[#F6B519] text-[#170D45] text-[9px] font-extrabold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================================================
          MAIN CANVAS
         =================================================== */}
      <div className="flex-1 bg-white p-5 sm:p-8 lg:p-10 overflow-x-hidden">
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
              INLINE COMPARE VIEW (SCREEN 6)
             ------------------------------------------------- */}
          {isCompareView && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsCompareView(false)}
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#532BE2] hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>All companies</span>
                </button>
                {comparedList.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearComparedCompanies();
                      setIsCompareView(false);
                    }}
                    className="text-xs font-bold text-[#5D5B76] hover:text-[#170D45]"
                  >
                    Clear selection
                  </button>
                )}
              </div>

              <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">
                Compare companies
              </h1>

              <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden shadow-card">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#F0EEF8] align-top">
                        <th className="w-36 p-4" />
                        {displayCompareList.map(comp => (
                          <th key={comp.id} className="min-w-[190px] border-l border-[#F0EEF8] p-0 text-left font-normal">
                            <div className="h-32 overflow-hidden">
                              <CompanyIndustryArtwork industry={comp.industry} />
                            </div>
                            <div className="p-4">
                              <span className="text-xs font-extrabold text-[#170D45] block">
                                {getShortTitle(comp)}
                              </span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EEF8]">
                      <tr>
                        <td className="p-4 text-[#5D5B76] font-medium">Asking price</td>
                        {displayCompareList.map(comp => (
                          <td key={comp.id} className="p-4 border-l border-[#F0EEF8] text-base font-extrabold text-[#170D45]">
                            {formatLakhPrice(comp.askingPrice, comp.askingPriceDisplay)}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-4 text-[#5D5B76] font-medium">Type</td>
                        {displayCompareList.map(comp => (
                          <td key={comp.id} className="p-4 border-l border-[#F0EEF8] font-bold text-[#170D45]">
                            {comp.companyType === 'Private Limited' ? 'Private limited' : comp.companyType}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-4 text-[#5D5B76] font-medium">Industry</td>
                        {displayCompareList.map(comp => (
                          <td key={comp.id} className="p-4 border-l border-[#F0EEF8] font-bold text-[#170D45]">
                            {comp.industry === 'IT & Software' ? 'IT and software' : comp.industry}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-4 text-[#5D5B76] font-medium">Registered</td>
                        {displayCompareList.map(comp => (
                          <td key={comp.id} className="p-4 border-l border-[#F0EEF8] font-bold text-[#170D45]">
                            {comp.incorporationYear}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-4 text-[#5D5B76] font-medium">City</td>
                        {displayCompareList.map(comp => (
                          <td key={comp.id} className="p-4 border-l border-[#F0EEF8] font-bold text-[#170D45]">
                            {comp.registeredCity}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-4 text-[#5D5B76] font-medium">ROC and GST</td>
                        {displayCompareList.map(comp => (
                          <td key={comp.id} className="p-4 border-l border-[#F0EEF8]">
                            <span className="inline-flex items-center space-x-1 text-[#0E7A56] font-bold">
                              <ShieldCheck className="w-3.5 h-3.5 text-[#0E9F6E]" />
                              <span>Verified</span>
                            </span>
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-4 text-[#5D5B76] font-medium">Documents</td>
                        {displayCompareList.map(comp => (
                          <td key={comp.id} className="p-4 border-l border-[#F0EEF8] font-bold text-[#170D45]">
                            {comp.documentsCount} files, locked
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-4" />
                        {displayCompareList.map(comp => (
                          <td key={comp.id} className="p-4 border-l border-[#F0EEF8]">
                            <button
                              type="button"
                              onClick={() => {
                                setIsCompareView(false);
                                setDetailCompany(comp);
                              }}
                              className="px-4 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs transition-colors"
                            >
                              View details
                            </button>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              INLINE COMPANY DETAIL VIEW (SCREEN 7)
             ------------------------------------------------- */}
          {!isCompareView && detailCompany && (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => setDetailCompany(null)}
                className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#532BE2] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All companies</span>
              </button>

              {/* Hero Card */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden shadow-card">
                <div className="bg-[#EFEAFE] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 sm:gap-10">
                  <div className="w-48 h-32 rounded-xl overflow-hidden shrink-0">
                    <CompanyIndustryArtwork industry={detailCompany.industry} />
                  </div>
                  <div className="space-y-2 text-center sm:text-left">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[#170D45]">
                      {getShortTitle(detailCompany)}
                    </h1>
                    <p className="text-xs text-[#5D5B76]">
                      {detailCompany.companyType === 'Private Limited'
                        ? 'Private limited'
                        : detailCompany.companyType}
                      , registered {detailCompany.incorporationYear}, {detailCompany.registeredCity}
                    </p>
                    <div className="pt-1">
                      <span className="text-2xl sm:text-3xl font-extrabold text-[#170D45] block">
                        {formatLakhPrice(detailCompany.askingPrice, detailCompany.askingPriceDisplay)}
                      </span>
                      <span className="text-[11px] text-[#5D5B76]">Asking price</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#F0EEF8] text-xs">
                  <div className="p-4">
                    <span className="block text-[11px] text-[#5D5B76]">Type</span>
                    <span className="font-extrabold text-[#170D45] block mt-0.5">
                      {detailCompany.companyType === 'Private Limited' ? 'Private limited' : detailCompany.companyType}
                    </span>
                  </div>
                  <div className="p-4">
                    <span className="block text-[11px] text-[#5D5B76]">Industry</span>
                    <span className="font-extrabold text-[#170D45] block mt-0.5">
                      {detailCompany.industry === 'IT & Software' ? 'IT and software' : detailCompany.industry}
                    </span>
                  </div>
                  <div className="p-4">
                    <span className="block text-[11px] text-[#5D5B76]">Registered</span>
                    <span className="font-extrabold text-[#170D45] block mt-0.5">
                      {detailCompany.incorporationYear}
                    </span>
                  </div>
                  <div className="p-4">
                    <span className="block text-[11px] text-[#5D5B76]">City</span>
                    <span className="font-extrabold text-[#170D45] block mt-0.5">
                      {detailCompany.registeredCity}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2-Column Body */}
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 items-start">
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
                    <h2 className="text-sm font-extrabold text-[#170D45]">Company details</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                      <div className="bg-[#F6F4FE] rounded-xl p-3">
                        <span className="block text-[11px] text-[#5D5B76]">Operating status</span>
                        <span className="font-extrabold text-[#170D45] block mt-0.5">{detailCompany.businessStatus}</span>
                      </div>
                      <div className="bg-[#F6F4FE] rounded-xl p-3">
                        <span className="block text-[11px] text-[#5D5B76]">Annual turnover</span>
                        <span className="font-extrabold text-[#170D45] block mt-0.5">{detailCompany.annualTurnover || 'Disclosed under NDA'}</span>
                      </div>
                      <div className="bg-[#F6F4FE] rounded-xl p-3">
                        <span className="block text-[11px] text-[#5D5B76]">Team size</span>
                        <span className="font-extrabold text-[#170D45] block mt-0.5">{detailCompany.employeeCount || 'Not specified'}</span>
                      </div>
                      <div className="bg-[#F6F4FE] rounded-xl p-3">
                        <span className="block text-[11px] text-[#5D5B76]">Registered state</span>
                        <span className="font-extrabold text-[#170D45] block mt-0.5">{detailCompany.registeredState || 'India'}</span>
                      </div>
                      <div className="bg-[#F6F4FE] rounded-xl p-3">
                        <span className="block text-[11px] text-[#5D5B76]">Debt / liabilities</span>
                        <span className="font-extrabold text-[#170D45] block mt-0.5">{detailCompany.debtStatus || 'Zero Debt / Clean'}</span>
                      </div>
                      <div className="bg-[#F6F4FE] rounded-xl p-3">
                        <span className="block text-[11px] text-[#5D5B76]">Seller identity</span>
                        <span className="font-extrabold text-[#532BE2] block mt-0.5">Protected under NDA</span>
                      </div>
                    </div>
                    <p className="text-xs text-[#4B4A62] leading-relaxed pt-1">
                      {detailCompany.description}
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
                    <h2 className="text-sm font-extrabold text-[#170D45]">What we checked</h2>
                    <div className="divide-y divide-[#F0EEF8] text-xs">
                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-[#5D5B76]">ROC filings</span>
                        <span className={`inline-flex items-center space-x-1 font-bold ${detailCompany.verifications?.rocVerified !== false ? 'text-[#0E7A56]' : 'text-[#B45309]'}`}>
                          <ShieldCheck className={`w-3.5 h-3.5 ${detailCompany.verifications?.rocVerified !== false ? 'text-[#0E9F6E]' : 'text-[#D97706]'}`} />
                          <span>{detailCompany.verifications?.rocVerified !== false ? 'Verified' : 'Pending review'}</span>
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-[#5D5B76]">GST registration</span>
                        <span className={`inline-flex items-center space-x-1 font-bold ${detailCompany.verifications?.gstVerified !== false ? 'text-[#0E7A56]' : 'text-[#B45309]'}`}>
                          <ShieldCheck className={`w-3.5 h-3.5 ${detailCompany.verifications?.gstVerified !== false ? 'text-[#0E9F6E]' : 'text-[#D97706]'}`} />
                          <span>{detailCompany.verifications?.gstVerified !== false ? 'Verified' : 'Pending / Not active'}</span>
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-[#5D5B76]">Company profile completeness</span>
                        <span className={`inline-flex items-center space-x-1 font-bold ${detailCompany.verifications?.companyDetailsVerified !== false ? 'text-[#0E7A56]' : 'text-[#B45309]'}`}>
                          <ShieldCheck className={`w-3.5 h-3.5 ${detailCompany.verifications?.companyDetailsVerified !== false ? 'text-[#0E9F6E]' : 'text-[#D97706]'}`} />
                          <span>{detailCompany.verifications?.companyDetailsVerified !== false ? 'All details filled' : 'Incomplete details'}</span>
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-[#5D5B76]">Documents status</span>
                        <span className={`inline-flex items-center space-x-1 font-bold ${detailCompany.verifications?.documentsVerified !== false ? 'text-[#0E7A56]' : 'text-[#B45309]'}`}>
                          <ShieldCheck className={`w-3.5 h-3.5 ${detailCompany.verifications?.documentsVerified !== false ? 'text-[#0E9F6E]' : 'text-[#D97706]'}`} />
                          <span>{detailCompany.verifications?.documentsVerified !== false ? 'Verified & uploaded' : 'Partial records'}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-4 shadow-card">
                    {(() => {
                      const companyDocs = detailCompany.documents || [];
                      const mandatoryDocs = companyDocs.filter(d => d.isMandatory !== false);
                      const attachedMandatoryTitles = new Set(
                        mandatoryDocs.map(d => d.title.toLowerCase())
                      );
                      const optionalDocs = companyDocs.filter(d => d.isMandatory === false);
                      const mandatoryUploadedCount = MANDATORY_ACQUISITION_DOCS.filter(
                        m => attachedMandatoryTitles.has(m.title.toLowerCase()) ||
                          mandatoryDocs.some(d => d.title.toLowerCase().includes(m.title.slice(0, 10).toLowerCase()))
                      ).length;

                      return (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h2 className="text-sm font-extrabold text-[#170D45]">
                                Company Acquisition – Mandatory Documents
                              </h2>
                              <p className="text-xs text-[#5D5B76] mt-0.5">
                                Confidential records unlock after NDA approval.
                              </p>
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                                mandatoryUploadedCount === 10
                                  ? 'bg-[#D9F3E9] text-[#0E7A56]'
                                  : 'bg-[#FEF3C7] text-[#92400E]'
                              }`}
                            >
                              {mandatoryUploadedCount} / 10 uploaded
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {MANDATORY_ACQUISITION_DOCS.map((mDoc) => {
                              const isPresent =
                                attachedMandatoryTitles.has(mDoc.title.toLowerCase()) ||
                                companyDocs.some(d => d.title.toLowerCase().includes(mDoc.title.slice(0, 10).toLowerCase()));
                              return (
                                <div
                                  key={mDoc.id}
                                  className={`rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold ${
                                    isPresent ? 'bg-[#F6F4FE] text-[#170D45]' : 'bg-[#FFFBEB] text-[#92400E]'
                                  }`}
                                >
                                  <span className="flex items-center space-x-2 min-w-0">
                                    <Lock className="w-3.5 h-3.5 text-[#7A7792] shrink-0" />
                                    <span className="truncate">
                                      {mDoc.order}. {mDoc.title}
                                    </span>
                                  </span>
                                  <span className="text-[10px] font-bold shrink-0">
                                    {isPresent ? 'NDA locked' : 'Pending'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          <div className="pt-3 border-t border-[#F0EEF8] space-y-2">
                            <div className="flex items-center justify-between">
                              <h3 className="text-xs font-extrabold text-[#170D45]">
                                Optional Supporting Documents
                              </h3>
                              <span className="text-[11px] font-bold text-[#5D5B76]">
                                {optionalDocs.length} attached
                              </span>
                            </div>
                            {optionalDocs.length === 0 ? (
                              <p className="text-xs text-[#5D5B76]">
                                Optional documents can be requested in your enquiry form.
                              </p>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {optionalDocs.map((doc) => (
                                  <div
                                    key={doc.id}
                                    className="bg-[#FAF9FE] border border-[#E7E5F2] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold text-[#170D45]"
                                  >
                                    <span className="flex items-center space-x-2 min-w-0">
                                      <FileText className="w-3.5 h-3.5 text-[#532BE2] shrink-0" />
                                      <span className="truncate">{doc.title}</span>
                                    </span>
                                    <span className="text-[10px] text-[#5D5B76] shrink-0">Optional</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-4 shadow-card">
                  <h2 className="text-sm font-extrabold text-[#170D45]">Send enquiry</h2>

                  {enquirySentIds.includes(detailCompany.id) ? (
                    <div className="bg-[#D9F3E9] text-[#0E7A56] rounded-xl p-4 text-xs space-y-2">
                      <p className="font-extrabold">✓ Enquiry sent to seller</p>
                      <button
                        type="button"
                        onClick={() => {
                          setDetailCompany(null);
                          setActiveTab('ENQUIRIES');
                        }}
                        className="font-bold underline"
                      >
                        Track in My enquiries →
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleDetailEnquirySubmit} className="space-y-3.5 text-xs">
                      <div>
                        <label className="block text-[11px] font-bold text-[#170D45] mb-1.5">
                          You are buying for
                        </label>
                        <div className="flex items-center space-x-2">
                          {(['Myself', 'A client'] as const).map(opt => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setBuyingFor(opt)}
                              className={`px-3.5 py-1.5 rounded-lg font-bold text-[11px] border transition-colors ${
                                buyingFor === opt
                                  ? 'bg-[#170D45] border-[#170D45] text-white'
                                  : 'bg-white border-[#D9D4F0] text-[#170D45] hover:bg-[#F6F4FE]'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#170D45] mb-1.5">
                          Documents to request under NDA
                        </label>
                        <button
                          type="button"
                          onClick={() => setRequestMandatoryPack(prev => !prev)}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-[11px] font-bold flex items-center justify-between mb-2 transition-colors ${
                            requestMandatoryPack
                              ? 'bg-[#ECFDF5] border-[#0D9488]/40 text-[#065F46]'
                              : 'bg-white border-[#D9D4F0] text-[#170D45]'
                          }`}
                        >
                          <span>Mandatory Acquisition Pack (10 Docs)</span>
                          <span>{requestMandatoryPack ? 'Included ✓' : 'Include'}</span>
                        </button>
                        <div className="flex flex-wrap gap-1.5">
                          {OPTIONAL_ACQUISITION_DOCS.map((opt) => {
                            const selected = requestedOptionalIds.includes(opt.id);
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  setRequestedOptionalIds(prev =>
                                    selected ? prev.filter(id => id !== opt.id) : [...prev, opt.id]
                                  )
                                }
                                className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-colors ${
                                  selected
                                    ? 'bg-[#EFEAFE] border-[#532BE2] text-[#532BE2]'
                                    : 'bg-white border-[#D9D4F0] text-[#5D5B76]'
                                }`}
                              >
                                {selected ? '✓ ' : '+ '}
                                {opt.title.split('&')[0].trim()}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                          Message to the seller
                        </label>
                        <textarea
                          rows={3}
                          value={enquiryMsg}
                          onChange={e => setEnquiryMsg(e.target.value)}
                          placeholder="Why you are interested and when you want to buy"
                          className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                      >
                        Send enquiry
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 2: COMPANIES FOR SALE (MAIN TAB)
             ------------------------------------------------- */}
          {!isCompareView && !detailCompany && activeTab === 'COMPANIES' && (
            <div className="space-y-5">
              <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">
                Companies for sale
              </h1>

              {/* Filters Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs text-[#170D45]">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#7A7792] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Industry, city or year"
                    className="w-full pl-8 pr-3 py-2.5 rounded-lg border border-[#D9D4F0] bg-white font-medium text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                  />
                </div>

                <select
                  value={industryFilter}
                  onChange={e => setIndustryFilter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#D9D4F0] bg-white font-semibold text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                >
                  <option value="ALL">All sectors</option>
                  {BUYER_SECTOR_OPTIONS.map(sector => (
                    <option key={sector} value={sector}>
                      {sector}
                    </option>
                  ))}
                </select>

                <select
                  value={cityFilter}
                  onChange={e => setCityFilter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#D9D4F0] bg-white font-semibold text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                >
                  <option value="ALL">All locations</option>
                  {Array.from(
                    new Set(companies.filter(c => !pausedCompanyIds.includes(c.id)).map(c => c.registeredCity))
                  ).map(city => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>

                <select
                  value={budgetFilter}
                  onChange={e => setBudgetFilter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#D9D4F0] bg-white font-semibold text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                >
                  <option value="ALL">Any budget</option>
                  <option value="UNDER_20">Under ₹20 lakh</option>
                  <option value="20_50">₹20 lakh to ₹50 lakh</option>
                  <option value="OVER_50">Over ₹50 lakh</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#170D45]">
                  {filteredCompanies.length} {filteredCompanies.length === 1 ? 'company' : 'companies'}
                </span>

                {comparedList.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsCompareView(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                  >
                    Compare ({comparedList.length}) →
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {filteredCompanies.map(renderCompanyCard)}
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 5: MY ENQUIRIES (NDA PIPELINE)
             ------------------------------------------------- */}
          {!isCompareView && !detailCompany && activeTab === 'ENQUIRIES' && (
            <div className="space-y-5">
              <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">My enquiries</h1>

              <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
                <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden divide-y divide-[#F0EEF8] shadow-card">
                  {enquiryItems.map(item => {
                    const isSelected = selectedEnquiryItem?.id === item.id;
                    const pillLabel = item.offerSent
                      ? 'Offer sent'
                      : item.ndaSigned
                      ? 'NDA signed'
                      : item.sellerAccepted
                      ? 'Sign the NDA'
                      : 'Waiting for seller';
                    const pillClass = item.ndaSigned
                      ? 'bg-[#D9F3E9] text-[#0E7A56]'
                      : item.sellerAccepted
                      ? 'bg-[#EFEAFE] text-[#532BE2]'
                      : 'bg-[#FEF3C7] text-[#92400E]';

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedEnquiryId(item.id)}
                        className={`w-full text-left p-4 flex items-start space-x-3 transition-colors ${
                          isSelected ? 'bg-[#EFEAFE]/70' : 'hover:bg-[#FAF9FE]'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                          <CompanyIndustryArtwork industry={item.industry} />
                        </div>
                        <div className="space-y-1.5 min-w-0">
                          <div>
                            <h3 className="text-xs font-extrabold text-[#170D45] truncate">
                              {item.title}
                            </h3>
                            <p className="text-[11px] text-[#5D5B76]">{item.summaryLine}</p>
                          </div>
                          <span className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold ${pillClass}`}>
                            {pillLabel}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedEnquiryItem && (
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-6 space-y-5 shadow-card">
                    <div className="flex items-center space-x-3.5 border-b border-[#F0EEF8] pb-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                        <CompanyIndustryArtwork industry={selectedEnquiryItem.industry} />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-[#170D45]">
                          {selectedEnquiryItem.title}
                        </h2>
                        <p className="text-xs text-[#5D5B76]">{selectedEnquiryItem.subtitle}</p>
                      </div>
                    </div>

                    <div className="space-y-3 text-xs border-b border-[#F0EEF8] pb-5">
                      <div className="flex items-center space-x-3">
                        <span className="w-5 h-5 rounded-full bg-[#0E9F6E] text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                        <span className="font-bold text-[#170D45]">Enquiry sent</span>
                      </div>

                      <div className="flex items-center space-x-3">
                        {selectedEnquiryItem.sellerAccepted ? (
                          <span className="w-5 h-5 rounded-full bg-[#0E9F6E] text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="w-5 h-5 rounded-full border-2 border-[#D9D4F0] shrink-0" />
                        )}
                        <span className={selectedEnquiryItem.sellerAccepted ? 'font-bold text-[#170D45]' : 'text-[#5D5B76]'}>
                          Seller accepted
                        </span>
                      </div>

                      <div className="flex items-center space-x-3">
                        {selectedEnquiryItem.ndaSigned ? (
                          <span className="w-5 h-5 rounded-full bg-[#0E9F6E] text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        ) : (
                          <span
                            className={`w-5 h-5 rounded-full border-2 shrink-0 ${
                              selectedEnquiryItem.sellerAccepted ? 'border-[#532BE2]' : 'border-[#D9D4F0]'
                            }`}
                          />
                        )}
                        <span className="font-bold text-[#170D45]">
                          NDA signed, documents open
                        </span>
                      </div>

                      <div className="flex items-center space-x-3">
                        {selectedEnquiryItem.offerSent ? (
                          <span className="w-5 h-5 rounded-full bg-[#0E9F6E] text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="w-5 h-5 rounded-full border-2 border-[#D9D4F0] shrink-0" />
                        )}
                        <span className={selectedEnquiryItem.offerSent ? 'font-bold text-[#170D45]' : 'text-[#5D5B76]'}>
                          Offer sent
                        </span>
                      </div>
                    </div>

                    {!selectedEnquiryItem.sellerAccepted ? (
                      <div className="bg-[#FEF3C7] text-[#92400E] text-xs font-semibold p-4 rounded-xl">
                        Waiting for the seller to accept your enquiry before NDA signing opens.
                      </div>
                    ) : !selectedEnquiryItem.ndaSigned ? (
                      <form onSubmit={handleSignNda} className="space-y-3 text-xs">
                        <div>
                          <h3 className="text-sm font-extrabold text-[#170D45]">Sign the NDA</h3>
                          <p className="text-[#5D5B76] mt-0.5">
                            You agree to keep this company&apos;s documents private.
                          </p>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                            Type your full name to sign
                          </label>
                          <input
                            type="text"
                            required
                            value={ndaNameInput}
                            onChange={e => setNdaNameInput(e.target.value)}
                            placeholder={currentUser.fullName}
                            className="w-full px-3 py-2.5 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center space-x-2.5 pt-1">
                          <button
                            type="submit"
                            className="px-5 py-2.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                          >
                            Sign NDA
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsNdaTextOpen(true)}
                            className="px-4 py-2.5 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                          >
                            Read the NDA
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-4 text-xs">
                        <div className="bg-[#D9F3E9] text-[#0E7A56] rounded-xl p-3.5 font-bold">
                          NDA signed by {selectedEnquiryItem.ndaSignerName}. Vault documents unlocked.
                        </div>
                        <div className="space-y-2.5">
                          {(() => {
                            const vaultComp = companies.find(c => c.id === selectedEnquiryItem.companyId);
                            const allDocs = vaultComp?.documents || [];
                            const mandatoryDocs =
                              allDocs.filter(d => d.isMandatory !== false).length > 0
                                ? allDocs.filter(d => d.isMandatory !== false)
                                : MANDATORY_ACQUISITION_DOCS.map(m => ({ id: m.id, title: m.title, isMandatory: true }));
                            const optionalDocs = allDocs.filter(d => d.isMandatory === false);

                            return (
                              <>
                                <h4 className="font-extrabold text-[#170D45]">
                                  Unlocked Mandatory Documents ({mandatoryDocs.length})
                                </h4>
                                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                                  {mandatoryDocs.map((doc) => (
                                    <div key={doc.id} className="bg-[#F6F4FE] px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-2">
                                      <span className="flex items-center space-x-2 font-bold text-[#170D45] min-w-0">
                                        <FileText className="w-3.5 h-3.5 text-[#532BE2] shrink-0" />
                                        <span className="truncate">{doc.title}</span>
                                      </span>
                                      <span className="text-[11px] font-bold text-[#0E7A56] shrink-0">Open</span>
                                    </div>
                                  ))}
                                </div>
                                {optionalDocs.length > 0 && (
                                  <div className="pt-2 space-y-1.5">
                                    <h4 className="font-extrabold text-[#170D45]">
                                      Unlocked Optional Documents ({optionalDocs.length})
                                    </h4>
                                    {optionalDocs.map((doc) => (
                                      <div key={doc.id} className="bg-[#FAF9FE] border border-[#E7E5F2] px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-2">
                                        <span className="flex items-center space-x-2 font-bold text-[#170D45] min-w-0">
                                          <FileText className="w-3.5 h-3.5 text-[#532BE2] shrink-0" />
                                          <span className="truncate">{doc.title}</span>
                                        </span>
                                        <span className="text-[11px] font-bold text-[#0E7A56] shrink-0">Open</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                        {!selectedEnquiryItem.offerSent && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={offerAmountInput}
                              onChange={e => setOfferAmountInput(e.target.value)}
                              placeholder={`Offer amount (${selectedEnquiryItem.yourPriceDisplay || '₹25 lakh'})`}
                              className="px-3 py-2 rounded-lg border border-[#D9D4F0] text-xs text-[#170D45] min-w-[190px] focus:border-[#532BE2] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={handleSendOffer}
                              className="px-5 py-2.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs"
                            >
                              Send Acquisition Offer
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SAVED COMPANIES TAB
             ------------------------------------------------- */}
          {!isCompareView && !detailCompany && activeTab === 'SAVED' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">
                  Saved companies
                </h1>
                {comparedList.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsCompareView(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs"
                  >
                    Compare ({comparedList.length}) →
                  </button>
                )}
              </div>

              {savedCompaniesList.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E7E5F2] p-10 text-center space-y-3 shadow-card">
                  <p className="text-xs text-[#5D5B76]">You have not saved any companies yet.</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('COMPANIES')}
                    className="px-5 py-2 rounded-lg bg-[#532BE2] text-white text-xs font-bold"
                  >
                    Browse companies for sale
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {savedCompaniesList.map(renderCompanyCard)}
                </div>
              )}
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 3 & 4: MY NEEDS (WHAT I NEED / FORM)
             ------------------------------------------------- */}
          {!isCompareView && !detailCompany && activeTab === 'MY_NEEDS' && !isAddingNeed && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">What I need</h1>
                <button
                  type="button"
                  onClick={() => setIsAddingNeed(true)}
                  className="px-4 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                >
                  Add requirement
                </button>
              </div>

              <div className="space-y-4">
                {visibleNeeds.map(req => {
                  const matchedCompanies = companies.filter(
                    c =>
                      !pausedCompanyIds.includes(c.id) &&
                      c.industry.toLowerCase().includes(req.preferredIndustry.toLowerCase().split(' ')[0])
                  );

                  return (
                    <div
                      key={req.id}
                      className="bg-white rounded-2xl border border-[#E7E5F2] p-6 space-y-4 shadow-card"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-[#F0EEF8] pb-3.5">
                        <div>
                          <h2 className="text-sm font-extrabold text-[#170D45]">
                            {req.preferredIndustry === 'IT & Software'
                              ? 'IT services company'
                              : `${req.preferredIndustry} company`}
                          </h2>
                          <p className="text-xs text-[#5D5B76] mt-0.5">
                            {req.preferredLocation}, {req.minCompanyAgeYears} years or older
                          </p>
                          {(req.requiredDocuments?.length || req.optionalDocuments?.length) ? (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {req.requiredDocuments && req.requiredDocuments.length > 0 && (
                                <span className="px-2 py-0.5 rounded-md bg-[#D9F3E9] text-[#0E7A56] text-[10px] font-bold">
                                  {req.requiredDocuments.length} Mandatory Docs Required
                                </span>
                              )}
                              {req.optionalDocuments?.map(opt => (
                                <span key={opt} className="px-2 py-0.5 rounded-md bg-[#EFEAFE] text-[#532BE2] text-[10px] font-bold">
                                  + {opt}
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </div>
                        <span className="text-xs font-extrabold text-[#170D45]">
                          {req.budgetDisplay
                            .replace('₹20L – ₹50L', '₹20 lakh to ₹50 lakh')
                            .replace('₹50L – ₹1.5 Cr', '₹50 lakh to 1.5 crore')}
                        </span>
                      </div>

                      <div className="space-y-3">
                        <h3 className="text-xs font-extrabold text-[#170D45]">
                          {matchedCompanies.length} matching {matchedCompanies.length === 1 ? 'company' : 'companies'}
                        </h3>

                        {matchedCompanies.map(comp => (
                          <div
                            key={comp.id}
                            className="flex items-center justify-between gap-3 py-1"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                                <CompanyIndustryArtwork industry={comp.industry} />
                              </div>
                              <div>
                                <span className="text-xs font-extrabold text-[#170D45] block">
                                  {getShortTitle(comp)}
                                </span>
                                <span className="text-[11px] text-[#5D5B76]">
                                  {formatLakhPrice(comp.askingPrice, comp.askingPriceDisplay)}, {comp.registeredCity}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => setDetailCompany(comp)}
                              className="px-4 py-1.5 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                            >
                              View
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-[#F0EEF8]">
                        <button
                          type="button"
                          onClick={() => setRemovedNeedIds(prev => [...prev, req.id])}
                          className="text-xs font-bold text-[#170D45] hover:text-rose-600 transition-colors"
                        >
                          Remove requirement
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SCREEN 4: WHAT DO YOU WANT TO BUY? */}
          {!isCompareView && !detailCompany && activeTab === 'MY_NEEDS' && isAddingNeed && (
            <div className="max-w-[560px] space-y-5">
              <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">
                What do you want to buy?
              </h1>

              <form
                onSubmit={handlePostNeed}
                className="bg-white rounded-2xl border border-[#E7E5F2] p-6 space-y-4 shadow-card text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#170D45] mb-1">Industry</label>
                    <select
                      value={reqIndustry}
                      onChange={e => setReqIndustry(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45]"
                    >
                      <option value="IT & Software">IT &amp; Software</option>
                      <option value="Manufacturing">Manufacturing</option>
                      <option value="Pharmaceuticals">Pharmaceuticals</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Financial Services / NBFC">Financial Services / NBFC</option>
                      <option value="Logistics">Logistics</option>
                      <option value="Trading & Distribution">Trading &amp; Distribution</option>
                      <option value="Consulting">Consulting</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#170D45] mb-1">Company age</label>
                    <select
                      value={reqAge}
                      onChange={e => setReqAge(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45]"
                    >
                      <option value="Any age">Any age</option>
                      <option value="3 years or older">3 years or older</option>
                      <option value="5 years or older">5 years or older</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                      Budget from, in lakh ₹
                    </label>
                    <input
                      type="number"
                      value={reqBudgetMin}
                      onChange={e => setReqBudgetMin(e.target.value)}
                      placeholder="For example, 20"
                      className="w-full px-3 py-2.5 rounded-lg border border-[#D9D4F0] text-[#170D45]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                      Budget up to, in lakh ₹
                    </label>
                    <input
                      type="number"
                      value={reqBudgetMax}
                      onChange={e => setReqBudgetMax(e.target.value)}
                      placeholder="For example, 50"
                      className="w-full px-3 py-2.5 rounded-lg border border-[#D9D4F0] text-[#170D45]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-[#170D45]">Cities</label>
                  <div className="flex flex-wrap gap-2">
                    {BUYER_CITY_OPTIONS.map(city => {
                      const active = reqCities.includes(city);
                      return (
                        <button
                          type="button"
                          key={city}
                          onClick={() =>
                            setReqCities(prev =>
                              active ? prev.filter(c => c !== city) : [...prev, city]
                            )
                          }
                          className={`px-3 py-1.5 rounded-lg font-bold text-[11px] border transition-colors ${
                            active
                              ? 'bg-[#170D45] border-[#170D45] text-white'
                              : 'bg-white border-[#D9D4F0] text-[#170D45] hover:bg-[#F6F4FE]'
                          }`}
                        >
                          {city}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold text-[#170D45]">
                      Required Due Diligence Documents
                    </label>
                    <button
                      type="button"
                      onClick={() => setReqAllMandatoryDocs(prev => !prev)}
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold border ${
                        reqAllMandatoryDocs
                          ? 'bg-[#ECFDF5] border-[#0D9488]/40 text-[#065F46]'
                          : 'bg-white border-[#D9D4F0] text-[#5D5B76]'
                      }`}
                    >
                      {reqAllMandatoryDocs ? 'All 10 Mandatory Docs Required ✓' : 'Require All 10 Mandatory Docs'}
                    </button>
                  </div>
                  <p className="text-[11px] text-[#5D5B76]">
                    Optional supporting documents you also prefer:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {OPTIONAL_ACQUISITION_DOCS.map((opt) => {
                      const active = reqOptionalDocIds.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setReqOptionalDocIds(prev =>
                              active ? prev.filter(id => id !== opt.id) : [...prev, opt.id]
                            )
                          }
                          className={`text-left px-3 py-2 rounded-lg border text-[11px] font-bold transition-colors ${
                            active
                              ? 'bg-[#EFEAFE] border-[#532BE2] text-[#170D45]'
                              : 'bg-white border-[#D9D4F0] text-[#5D5B76]'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {opt.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                    Anything else (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={reqNotes}
                    onChange={e => setReqNotes(e.target.value)}
                    placeholder="For example, active GST and no tax disputes"
                    className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45]"
                  />
                </div>

                <div className="flex items-center space-x-3 pt-1">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                  >
                    Post requirement
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingNeed(false)}
                    className="px-3 py-2 text-xs font-bold text-[#170D45] hover:text-[#532BE2]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 1: MESSAGES
             ------------------------------------------------- */}
          {!isCompareView && !detailCompany && activeTab === 'MESSAGES' && (
            <div className="space-y-5">
              <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">Messages</h1>

              <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
                <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden divide-y divide-[#F0EEF8] shadow-card">
                  {threads.map(thr => {
                    const lastMsg = thr.messages[thr.messages.length - 1];
                    const isSelected = activeThread?.id === thr.id;
                    return (
                      <button
                        key={thr.id}
                        type="button"
                        onClick={() => {
                          setSelectedThreadId(thr.id);
                          setReadChannelKeys(prev => (prev.includes(thr.id) ? prev : [...prev, thr.id]));
                        }}
                        className={`w-full text-left p-4 flex items-center space-x-3 transition-colors ${
                          isSelected ? 'bg-[#EFEAFE]/70' : 'hover:bg-[#FAF9FE]'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-lg bg-[#EFEAFE] text-[#532BE2] font-extrabold text-xs flex items-center justify-center shrink-0">
                          {thr.badge}
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-extrabold text-[#170D45] block truncate">
                            {thr.title}
                          </span>
                          <p className="text-[11px] text-[#5D5B76] line-clamp-1">{lastMsg?.text}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeThread && (
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-6 space-y-5 shadow-card">
                    <div className="border-b border-[#F0EEF8] pb-3.5">
                      <h2 className="text-base font-extrabold text-[#170D45]">{activeThread.title}</h2>
                      <p className="text-xs text-[#5D5B76]">{activeThread.subtitle}</p>
                    </div>

                    <div className="space-y-3 min-h-[120px]">
                      {activeThread.messages.map((m, i) => (
                        <div key={i} className={`flex ${m.fromMe ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-md px-4 py-2.5 rounded-xl text-xs leading-relaxed ${
                              m.fromMe
                                ? 'bg-[#532BE2] text-white'
                                : 'bg-[#EFEAFE] text-[#170D45]'
                            }`}
                          >
                            {m.text}
                          </div>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleSendChatMsg} className="flex items-center space-x-2.5 pt-2">
                      <input
                        type="text"
                        value={msgInput}
                        onChange={e => setMsgInput(e.target.value)}
                        placeholder="Write a message"
                        className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#D9D4F0] text-xs text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                      >
                        Send
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* NDA Agreement Dialog */}
      {isNdaTextOpen && (
        <div className="fixed inset-0 z-50 bg-[#150B42]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#E7E5F2]">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#170D45] flex items-center space-x-2">
                <Lock className="w-4 h-4 text-[#532BE2]" />
                <span>Standard Mutual Non-Disclosure Agreement</span>
              </h3>
              <button onClick={() => setIsNdaTextOpen(false)} className="text-[#5D5B76] hover:text-[#170D45]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#4B4A62] leading-relaxed">
              By signing this NDA, you undertake to treat all ROC filings, GST returns, audited financials, and corporate records disclosed in the Tax Destinations Deal Vault strictly confidential and solely for evaluating a potential acquisition.
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => setIsNdaTextOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#532BE2] text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
