'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { CompanyListing } from '../types';
import { CompanyIndustryArtwork } from './Illustrations';
import {
  MANDATORY_ACQUISITION_DOCS,
  OPTIONAL_ACQUISITION_DOCS,
  buildAcquisitionDocuments
} from '../lib/acquisitionDocs';
import {
  Building2,
  Users,
  SearchCheck,
  Mail,
  Plus,
  Check,
  Upload,
  FileText,
  X,
  Menu
} from 'lucide-react';

type SellerNavTab = 'MY_COMPANIES' | 'ENQUIRIES' | 'BUYERS' | 'MESSAGES' | 'LIST_COMPANY';

type SellerEnquiryStatus = 'NEW' | 'OFFER_RECEIVED' | 'WAITING_NDA' | 'OFFER_ACCEPTED' | 'DECLINED';

interface SellerEnquiryItem {
  id: string;
  companyId: string;
  initials: string;
  buyerName: string;
  buyingForLabel: string;
  companyTitle: string;
  yourPriceDisplay: string;
  message: string;
  status: SellerEnquiryStatus;
  offerAmount?: string;
}

const ENTITY_TYPES: Array<{ label: string; value: CompanyListing['companyType'] }> = [
  { label: 'Private limited', value: 'Private Limited' },
  { label: 'LLP', value: 'LLP' },
  { label: 'One person company', value: 'Private Limited' },
  { label: 'Public limited', value: 'Public Limited' }
];

const INDUSTRY_OPTIONS: Array<{
  label: string;
  mapped: CompanyListing['industry'];
  titlePrefix: string;
}> = [
  { label: 'IT and software', mapped: 'IT & Software', titlePrefix: 'IT services' },
  { label: 'Manufacturing', mapped: 'Manufacturing', titlePrefix: 'Precision manufacturing' },
  { label: 'Pharmaceuticals', mapped: 'Pharmaceuticals', titlePrefix: 'Pharma and healthcare' },
  { label: 'Healthcare', mapped: 'Healthcare', titlePrefix: 'Healthcare services' },
  { label: 'Financial services', mapped: 'Financial Services', titlePrefix: 'Financial services' },
  { label: 'Logistics', mapped: 'Logistics', titlePrefix: 'Logistics and transport' },
  { label: 'Trading and distribution', mapped: 'Trading & Distribution', titlePrefix: 'Trading and distribution' },
  { label: 'Consulting', mapped: 'Consulting', titlePrefix: 'Consulting advisory' }
];

const CITY_OPTIONS = ['Hyderabad', 'Bengaluru', 'Mumbai', 'Pune', 'Chennai', 'Delhi NCR', 'Ahmedabad', 'Visakhapatnam'];

const CITY_STATE_MAP: Record<string, string> = {
  Hyderabad: 'Telangana',
  Bengaluru: 'Karnataka',
  Mumbai: 'Maharashtra',
  Pune: 'Maharashtra',
  Chennai: 'Tamil Nadu',
  'Delhi NCR': 'Delhi',
  Ahmedabad: 'Gujarat',
  Visakhapatnam: 'Andhra Pradesh'
};

const formatInrShort = (amount: number): string => {
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    return `₹${Number.isInteger(cr) ? cr : cr.toFixed(1)} crore`;
  }
  const lakh = Math.round(amount / 100000);
  return `₹${lakh} lakh`;
};

const getShortCompanyTitle = (listing: CompanyListing): string => {
  if (listing.id === 'comp-sale-01') return 'IT services company';
  if (listing.id === 'comp-sale-02') return 'Pharma and healthcare company';
  if (listing.id === 'comp-sale-03') return 'Logistics and transport LLP';
  return listing.listingTitle;
};

const getTypeLabel = (type: string): string => {
  if (type === 'Private Limited') return 'Private limited';
  if (type === 'Public Limited') return 'Public limited';
  return type;
};

export const SellerPortal: React.FC = () => {
  const router = useRouter();
  const {
    currentUser,
    logout,
    companies,
    addCompany,
    buyRequests,
    pausedCompanyIds,
    togglePauseCompanyListing,
    sharedDealEnquiries,
    sellerAcceptDealEnquiry,
    sellerDeclineDealEnquiry,
    sellerDecideDealOffer,
    sharedPortalMessages,
    sendPortalMessage
  } = useApp();

  const [activeTab, setActiveTab] = useState<SellerNavTab>('MY_COMPANIES');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  // ---------------- MY COMPANIES STATE ----------------
  const myInitialCompanies = companies.filter(
    (c) => c.sellerId === currentUser.id || c.id === 'comp-sale-01'
  );
  const myCompanyList = myInitialCompanies.length > 0 ? myInitialCompanies : [companies[0]].filter(Boolean);

  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(
    myCompanyList[0]?.id || 'comp-sale-01'
  );
  const [maskedNameMap, setMaskedNameMap] = useState<Record<string, boolean>>({
    'comp-sale-01': true
  });

  // ---------------- ENQUIRIES STATE (connected via sharedDealEnquiries) ----------------
  const sellerCompanyIds = new Set(myCompanyList.map(c => c.id));
  const enquiriesList: SellerEnquiryItem[] = sharedDealEnquiries
    .filter(
      d =>
        sellerCompanyIds.has(d.companyId) ||
        d.companyId === 'comp-sale-01' ||
        d.buyerId === 'usr-008' ||
        d.createdAt === 'Just now'
    )
    .map(d => {
      let status: SellerEnquiryStatus = 'NEW';
      if (d.declined) status = 'DECLINED';
      else if (d.offerAccepted) status = 'OFFER_ACCEPTED';
      else if (d.offerSent) status = 'OFFER_RECEIVED';
      else if (d.sellerAccepted) status = 'WAITING_NDA';
      return {
        id: d.id,
        companyId: d.companyId,
        initials: d.buyerInitials,
        buyerName: d.buyerName,
        buyingForLabel: d.buyingForLabel,
        companyTitle: d.title,
        yourPriceDisplay: d.yourPriceDisplay,
        message: d.message,
        status,
        offerAmount: d.offerAmount
      };
    });
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string>('deal-enq-2');

  // ---------------- BUYERS LOOKING STATE (persisted in localStorage) ----------------
  const [offeredBuyerIds, setOfferedBuyerIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem('taxdestinations_seller_offers_v1');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // ---------------- MESSAGES STATE (connected via sharedPortalMessages) ----------------
  const [readSellerChannels, setReadSellerChannels] = useState<string[]>([]);
  const sellerChannelKeys = Array.from(
    new Set([
      'deal:offer:farah',
      ...sharedPortalMessages
        .filter(m => m.channelKey.startsWith('deal:'))
        .map(m => m.channelKey)
    ])
  );
  const threads = sellerChannelKeys.map(ch => {
    const msgs = sharedPortalMessages.filter(m => m.channelKey === ch);
    const firstBuyer = msgs.find(m => m.senderRole === 'BUYER')?.senderName || (ch === 'deal:offer:farah' ? 'Farah Khan' : 'Anand Varma');
    const initials = firstBuyer
      .split(' ')
      .map(p => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    return {
      id: ch,
      initials,
      buyerName: firstBuyer,
      subtitle: 'IT services company, Hyderabad',
      unread: !readSellerChannels.includes(ch) && msgs.some(m => m.senderRole === 'BUYER'),
      messages: msgs.map(m => ({ fromMe: m.senderRole === 'SELLER', text: m.text }))
    };
  });
  const [selectedThreadId, setSelectedThreadId] = useState<string>('deal:offer:farah');
  const [msgInput, setMsgInput] = useState('');

  // ---------------- LIST A COMPANY FORM STATE ----------------
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [formTypeLabel, setFormTypeLabel] = useState<string>('Private limited');
  const [formIndustry, setFormIndustry] = useState<string>('IT and software');
  const [formCity, setFormCity] = useState<string>('Hyderabad');
  const [formYear, setFormYear] = useState<string>('');
  const [formPriceLakh, setFormPriceLakh] = useState<string>('');
  const [formBusinessStatus, setFormBusinessStatus] = useState<CompanyListing['businessStatus']>('Active Business');
  const [formTurnover, setFormTurnover] = useState<string>('');
  const [formEmployees, setFormEmployees] = useState<string>('');
  const [formDebtStatus, setFormDebtStatus] = useState<string>('Zero active loans, clean litigation record');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formRocUpToDate, setFormRocUpToDate] = useState<boolean>(true);
  const [formGstActive, setFormGstActive] = useState<boolean>(true);
  const [formHideNameUntilNda, setFormHideNameUntilNda] = useState<boolean>(true);
  const [checkedDocIds, setCheckedDocIds] = useState<string[]>([]);
  const [checkedOptionalIds, setCheckedOptionalIds] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [formValidationError, setFormValidationError] = useState<string | null>(null);

  const selectedCompany =
    myCompanyList.find((c) => c.id === selectedCompanyId) || myCompanyList[0];

  const selectedEnquiry =
    enquiriesList.find((e) => e.id === selectedEnquiryId) || enquiriesList[0];

  const selectedThread =
    threads.find((t) => t.id === selectedThreadId) || threads[0];

  const actionableEnquiryCount = enquiriesList.filter(
    (e) => e.status === 'NEW' || e.status === 'OFFER_RECEIVED'
  ).length;
  const unreadMessagesCount = threads.filter((t) => t.unread).length;

  const openChatWithBuyer = (buyerName: string, _subtitle: string, initialPrompt?: string) => {
    const matchedThread = threads.find(t => t.buyerName === buyerName);
    const channelKey = matchedThread?.id || 'deal:comp-sale-01';
    if (initialPrompt) {
      sendPortalMessage(
        channelKey,
        currentUser.fullName === 'Guest Visitor' ? 'Vikram Desai' : currentUser.fullName,
        'SELLER',
        initialPrompt
      );
    }
    setReadSellerChannels(prev => (prev.includes(channelKey) ? prev : [...prev, channelKey]));
    setSelectedThreadId(channelKey);
    setActiveTab('MESSAGES');
  };

  const handleEnquiryStatusChange = (id: string, nextStatus: SellerEnquiryStatus, toastText: string) => {
    if (nextStatus === 'WAITING_NDA') {
      sellerAcceptDealEnquiry(id);
    } else if (nextStatus === 'OFFER_ACCEPTED') {
      sellerDecideDealOffer(id, true);
    } else if (nextStatus === 'DECLINED') {
      const target = enquiriesList.find(e => e.id === id);
      if (target?.status === 'OFFER_RECEIVED') {
        sellerDecideDealOffer(id, false);
      } else {
        sellerDeclineDealEnquiry(id);
      }
    }
    showToast(toastText);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim() || !selectedThread) return;
    const text = msgInput.trim();
    sendPortalMessage(
      selectedThread.id,
      currentUser.fullName === 'Guest Visitor' ? 'Vikram Desai' : currentUser.fullName,
      'SELLER',
      text
    );
    setReadSellerChannels(prev => (prev.includes(selectedThread.id) ? prev : [...prev, selectedThread.id]));
    setMsgInput('');
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const names = Array.from(files).map((f) => f.name);
    setUploadedFiles((prev) => [...prev, ...names]);
    showToast(`${names.length} document${names.length > 1 ? 's' : ''} attached.`);
    e.target.value = '';
  };

  const selectedIndustryMeta =
    INDUSTRY_OPTIONS.find((opt) => opt.label === formIndustry) || INDUSTRY_OPTIONS[0];

  const handleSubmitNewCompany = (e: React.FormEvent) => {
    e.preventDefault();
    const missingMandatory = MANDATORY_ACQUISITION_DOCS.filter(d => !checkedDocIds.includes(d.id));
    if (missingMandatory.length > 0) {
      setFormValidationError(
        `Mandatory documents required: please confirm all 10 Company Acquisition – Mandatory Documents before publishing (${missingMandatory.length} remaining).`
      );
      return;
    }
    if (!formYear.trim() || !formPriceLakh.trim() || !formTurnover.trim()) {
      setFormValidationError(
        'Mandatory company details required: please fill Year registered, Asking price (lakh ₹), and Annual turnover.'
      );
      return;
    }
    setFormValidationError(null);

    const yearNum = Number(formYear) || 2019;
    const priceLakhNum = Number(formPriceLakh) || 25;
    const priceInr = priceLakhNum * 100000;
    const typeMeta = ENTITY_TYPES.find((t) => t.label === formTypeLabel) || ENTITY_TYPES[0];
    const generatedTitle = `${selectedIndustryMeta.titlePrefix} ${
      typeMeta.value === 'LLP' ? 'LLP' : 'company'
    }`;

    const finalDocs = buildAcquisitionDocuments(
      `sel-${Date.now()}`,
      checkedDocIds,
      checkedOptionalIds,
      uploadedFiles
    );
    const detailsComplete = Boolean(formYear.trim() && formPriceLakh.trim() && formTurnover.trim());
    const docsComplete = checkedDocIds.length === MANDATORY_ACQUISITION_DOCS.length;

    const created = addCompany({
      listingTitle: generatedTitle,
      companyType: typeMeta.value,
      industry: selectedIndustryMeta.mapped,
      incorporationYear: yearNum,
      registeredCity: formCity,
      registeredState: CITY_STATE_MAP[formCity] || 'India',
      askingPrice: priceInr,
      askingPriceDisplay: `₹${priceLakhNum} lakh`,
      businessStatus: formBusinessStatus,
      annualTurnover: formTurnover.trim() || 'Disclosed under NDA',
      employeeCount: formEmployees.trim() || '5–15 Staff',
      debtStatus: formDebtStatus.trim() || 'Zero Debt / Clean',
      description:
        formDescription.trim() ||
        `${formBusinessStatus} ${selectedIndustryMeta.mapped} ${typeMeta.value} incorporated in ${yearNum} at ${formCity}.`,
      gstRegistered: formGstActive,
      complianceStatus: formRocUpToDate && formGstActive ? 'Up-to-Date (ROC & GST)' : 'Pending Filings',
      documents: finalDocs,
      documentsCount: finalDocs.length,
      verifications: {
        identityVerified: true,
        companyDetailsVerified: detailsComplete,
        rocVerified: formRocUpToDate,
        gstVerified: formGstActive,
        documentsVerified: docsComplete
      },
      sellerContactVisibility: 'PLATFORM_ONLY'
    });

    setMaskedNameMap((prev) => ({ ...prev, [created.id]: formHideNameUntilNda }));
    setSelectedCompanyId(created.id);
    setActiveTab('MY_COMPANIES');
    setFormYear('');
    setFormPriceLakh('');
    setFormTurnover('');
    setFormEmployees('');
    setFormDescription('');
    setCheckedDocIds([]);
    setCheckedOptionalIds([]);
    setUploadedFiles([]);
    showToast('Company published with all 10 mandatory acquisition documents.');
  };

  const buyerMandates = buyRequests.map((req) => ({
    id: req.id,
    title: `${req.preferredIndustry} company`,
    industry: req.preferredIndustry,
    subtitle: `${req.preferredLocation}, ${req.minCompanyAgeYears} years or older`,
    notes: req.specificRequirements,
    budgetLabel: req.budgetDisplay,
    requiredCount: req.requiredDocuments?.length || 10,
    optionalDocs: req.optionalDocuments || [],
    matchesCompany: myCompanyList.find(
      (c) =>
        !pausedCompanyIds.includes(c.id) &&
        c.industry.toLowerCase().includes(req.preferredIndustry.toLowerCase().split(' ')[0])
    )
  }));

  const getStatusBadgeStyle = (status: SellerEnquiryStatus) => {
    switch (status) {
      case 'NEW':
        return { label: 'New', classes: 'bg-[#EDE9FE] text-[#5B21B6]' };
      case 'OFFER_RECEIVED':
        return { label: 'Offer received', classes: 'bg-[#DCFCE7] text-[#065F46]' };
      case 'WAITING_NDA':
        return { label: 'Waiting for NDA', classes: 'bg-[#FEF3C7] text-[#92400E]' };
      case 'OFFER_ACCEPTED':
        return { label: 'Offer accepted', classes: 'bg-[#DCFCE7] text-[#065F46]' };
      case 'DECLINED':
        return { label: 'Declined', classes: 'bg-slate-100 text-slate-600' };
    }
  };

  const navItems: Array<{
    key: SellerNavTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { key: 'MY_COMPANIES', label: 'My companies', icon: <Building2 className="w-4 h-4" /> },
    {
      key: 'ENQUIRIES',
      label: 'Enquiries',
      icon: <Users className="w-4 h-4" />,
      badge: actionableEnquiryCount > 0 ? actionableEnquiryCount : undefined
    },
    { key: 'BUYERS', label: 'Buyers', icon: <SearchCheck className="w-4 h-4" /> },
    {
      key: 'MESSAGES',
      label: 'Messages',
      icon: <Mail className="w-4 h-4" />,
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined
    }
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#FAFAFF] text-[#150B42] font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-[240px] lg:w-[252px] md:fixed md:inset-y-0 md:left-0 bg-[#150B42] text-white flex-col justify-between p-5 z-30">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#2563EB] via-[#38BDF8] to-[#818CF8] flex items-center justify-center font-black text-sm tracking-tight text-white shadow-inner">
              TD
            </span>
            <span className="text-[17px] font-bold tracking-tight text-white">Tax Destinations</span>
          </Link>
          <p className="text-[13px] font-medium text-white/80 mt-3 mb-5">Seller portal</p>

          <button
            type="button"
            onClick={() => setActiveTab('LIST_COMPANY')}
            className="w-full py-2.5 px-4 rounded-xl bg-white text-[#150B42] font-semibold text-sm flex items-center justify-center gap-1.5 hover:bg-slate-100 transition-colors shadow-sm cursor-pointer mb-6"
          >
            <Plus className="w-4 h-4 stroke-[2.4]" />
            List a company
          </button>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive =
                activeTab === item.key ||
                (activeTab === 'LIST_COMPANY' && item.key === 'MY_COMPANIES');
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#2C2066] text-white font-semibold'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span className="min-w-[22px] h-[22px] px-1.5 rounded-md bg-[#FBBF24] text-[#150B42] text-xs font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-white/15">
          <p className="text-sm font-bold text-white truncate">{currentUser.fullName}</p>
          <div className="flex items-center gap-4 mt-2.5 text-xs text-white/75">
            <Link href="/login" className="hover:text-white transition-colors">
              Switch portal
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push('/');
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-30 bg-[#150B42] text-white px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#2563EB] via-[#38BDF8] to-[#818CF8] flex items-center justify-center font-black text-xs text-white">
              TD
            </span>
            <div>
              <div className="text-sm font-bold leading-tight">Tax Destinations</div>
              <div className="text-[11px] text-white/75 leading-tight">Seller portal</div>
            </div>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('LIST_COMPANY')}
            className="px-3 py-1.5 rounded-lg bg-white text-[#150B42] text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            List
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="p-2 rounded-lg bg-white/10 text-white cursor-pointer"
            aria-label="Toggle seller navigation"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Nav Pills / Drawer */}
      <div className="md:hidden bg-[#1D1254] text-white px-3 py-2 flex items-center gap-1.5 overflow-x-auto border-b border-white/10">
        {navItems.map((item) => {
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setActiveTab(item.key);
                setMobileMenuOpen(false);
              }}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isActive ? 'bg-[#6D28D9] text-white' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              {item.label}
              {item.badge !== undefined && (
                <span className="px-1.5 py-0.2 rounded bg-[#FBBF24] text-[#150B42] text-[10px] font-bold">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-[#150B42] text-white px-4 py-3 border-b border-white/15 flex items-center justify-between text-xs">
          <span className="font-semibold">{currentUser.fullName}</span>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-white/80 hover:text-white">
              Switch portal
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push('/');
              }}
              className="text-white/80 hover:text-white cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ml-[240px] lg:ml-[252px] p-5 sm:p-8 lg:px-10 lg:py-8 max-w-[1180px]">
        {toastMsg && (
          <div className="mb-5 px-4 py-2.5 rounded-xl bg-[#150B42] text-white text-sm font-medium flex items-center justify-between shadow-md">
            <span>{toastMsg}</span>
            <button
              type="button"
              onClick={() => setToastMsg(null)}
              className="text-white/75 hover:text-white ml-4 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ==================== 1. MY COMPANIES ==================== */}
        {activeTab === 'MY_COMPANIES' && (
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#150B42] mb-6">
              My companies
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Listing List */}
              <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-3 space-y-2.5 shadow-xs">
                {myCompanyList.map((comp) => {
                  const isSelected = selectedCompany?.id === comp.id;
                  const isPaused = pausedCompanyIds.includes(comp.id);
                  const title = getShortCompanyTitle(comp);
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => setSelectedCompanyId(comp.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                        isSelected
                          ? 'bg-[#F3EEFF] border-[#DDD6FE]'
                          : 'bg-white border-transparent hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-[#EFEAFF] flex items-center justify-center">
                        <CompanyIndustryArtwork industry={comp.industry} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-[15px] text-[#150B42] leading-snug truncate">
                          {title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {formatInrShort(comp.askingPrice)}, {comp.registeredCity}
                        </p>
                        <span
                          className={`inline-block mt-2 px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                            isPaused
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#D1FAE5] text-[#065F46]'
                          }`}
                        >
                          {isPaused ? 'Paused' : 'Live'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Selected Company Card */}
              {selectedCompany && (
                <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
                  <div className="flex items-start gap-4 pb-5 border-b border-slate-100">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 bg-[#EFEAFF] flex items-center justify-center">
                      <CompanyIndustryArtwork industry={selectedCompany.industry} />
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold text-[#150B42] leading-tight">
                        {getShortCompanyTitle(selectedCompany)}
                      </h2>
                      <p className="text-sm text-slate-500 mt-1">
                        {getTypeLabel(selectedCompany.companyType)}, registered {selectedCompany.incorporationYear},{' '}
                        {selectedCompany.registeredCity}
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 text-sm mt-1">
                    <div className="py-3.5 flex items-center gap-6">
                      <span className="w-32 shrink-0 text-slate-500">Asking price</span>
                      <span className="font-bold text-[#150B42]">
                        {formatInrShort(selectedCompany.askingPrice)}
                      </span>
                    </div>
                    <div className="py-3.5 flex items-center gap-6">
                      <span className="w-32 shrink-0 text-slate-500">Type</span>
                      <span className="font-bold text-[#150B42]">
                        {getTypeLabel(selectedCompany.companyType)}
                      </span>
                    </div>
                    <div className="py-3.5 flex items-center gap-6">
                      <span className="w-32 shrink-0 text-slate-500">Sector</span>
                      <span className="font-bold text-[#150B42]">{selectedCompany.industry}</span>
                    </div>
                    <div className="py-3.5 flex items-center gap-6">
                      <span className="w-32 shrink-0 text-slate-500">Turnover &amp; team</span>
                      <span className="font-bold text-[#150B42]">
                        {selectedCompany.annualTurnover || 'Disclosed under NDA'}
                        {selectedCompany.employeeCount ? ` • ${selectedCompany.employeeCount}` : ''}
                      </span>
                    </div>
                    <div className="py-3.5 flex items-center gap-6">
                      <span className="w-32 shrink-0 text-slate-500">ROC &amp; GST</span>
                      <span className="font-bold text-[#150B42]">
                        {selectedCompany.verifications?.rocVerified !== false ? 'ROC verified' : 'ROC pending'} •{' '}
                        {selectedCompany.verifications?.gstVerified !== false ? 'GST active' : 'GST pending'}
                      </span>
                    </div>
                    <div className="py-3.5 flex items-start gap-6">
                      <span className="w-32 shrink-0 text-slate-500">Documents</span>
                      <div className="space-y-2 flex-1 min-w-0">
                        {(() => {
                          const allDocs = selectedCompany.documents || [];
                          const mandatoryDocs = allDocs.filter(d => d.isMandatory !== false);
                          const optionalDocs = allDocs.filter(d => d.isMandatory === false);
                          return (
                            <>
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                                    mandatoryDocs.length >= 10
                                      ? 'bg-[#DCFCE7] text-[#065F46]'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  Mandatory: {Math.min(mandatoryDocs.length, 10)} / 10
                                </span>
                                <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                                  Optional: {optionalDocs.length} attached
                                </span>
                              </div>
                              {allDocs.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-0.5">
                                  {allDocs.map(doc => (
                                    <span
                                      key={doc.id}
                                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                        doc.isMandatory === false
                                          ? 'bg-slate-100 text-slate-700'
                                          : 'bg-[#F3EEFF] text-[#4C1D95]'
                                      }`}
                                    >
                                      {doc.title}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="py-3.5 flex items-center gap-6">
                      <span className="w-32 shrink-0 text-slate-500">Company name</span>
                      <span className="font-bold text-[#150B42]">
                        {maskedNameMap[selectedCompany.id] === false
                          ? selectedCompany.listingTitle
                          : 'Hidden until the NDA is signed'}
                      </span>
                    </div>
                    <div className="py-3.5 flex items-center gap-6">
                      <span className="w-32 shrink-0 text-slate-500">Enquiries</span>
                      <span className="font-bold text-[#150B42]">
                        {
                          enquiriesList.filter((e) => e.companyId === selectedCompany.id).length
                        }
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 mt-5 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('ENQUIRIES')}
                      className="px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      See enquiries
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const currentlyPaused = pausedCompanyIds.includes(selectedCompany.id);
                        togglePauseCompanyListing(selectedCompany.id);
                        showToast(
                          currentlyPaused
                            ? 'Listing is live again.'
                            : 'Listing paused. Buyers will not see it until resumed.'
                        );
                      }}
                      className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#150B42] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {pausedCompanyIds.includes(selectedCompany.id) ? 'Resume listing' : 'Pause listing'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== 2. ENQUIRIES ==================== */}
        {activeTab === 'ENQUIRIES' && (
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#150B42] mb-6">
              Enquiries
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Enquiry Cards */}
              <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-3 space-y-2 shadow-xs">
                {enquiriesList.map((enq) => {
                  const isSelected = selectedEnquiry?.id === enq.id;
                  const badge = getStatusBadgeStyle(enq.status);
                  return (
                    <button
                      key={enq.id}
                      type="button"
                      onClick={() => setSelectedEnquiryId(enq.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                        isSelected
                          ? 'bg-[#F3EEFF] border-[#DDD6FE]'
                          : 'bg-white border-transparent hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#EDE9FE] text-[#4C1D95] font-bold text-sm flex items-center justify-center shrink-0">
                        {enq.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-[15px] text-[#150B42] leading-snug">
                          {enq.buyerName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">{enq.companyTitle}</p>
                        <span
                          className={`inline-block mt-2 px-2.5 py-0.5 rounded-md text-[11px] font-semibold ${badge.classes}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Selected Enquiry Detail */}
              {selectedEnquiry && (
                <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
                  <div className="flex items-start gap-4 pb-5 border-b border-slate-100">
                    <div className="w-13 h-13 w-[52px] h-[52px] rounded-xl bg-[#EDE9FE] text-[#4C1D95] font-extrabold text-base flex items-center justify-center shrink-0">
                      {selectedEnquiry.initials}
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold text-[#150B42] leading-tight">
                        {selectedEnquiry.buyerName}
                      </h2>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {selectedEnquiry.buyingForLabel}
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 text-sm">
                    <div className="py-3.5 flex items-center gap-6">
                      <span className="w-28 shrink-0 text-slate-500">Company</span>
                      <span className="font-bold text-[#150B42]">{selectedEnquiry.companyTitle}</span>
                    </div>
                    <div className="py-3.5 flex items-center gap-6">
                      <span className="w-28 shrink-0 text-slate-500">Your price</span>
                      <span className="font-bold text-[#150B42]">
                        {selectedEnquiry.yourPriceDisplay}
                      </span>
                    </div>
                  </div>

                  <p className="text-[14px] text-[#150B42] mt-4 leading-relaxed">
                    {selectedEnquiry.message}
                  </p>

                  {/* NEW enquiry actions */}
                  {selectedEnquiry.status === 'NEW' && (
                    <div className="flex flex-wrap items-center gap-3 mt-6">
                      <button
                        type="button"
                        onClick={() =>
                          handleEnquiryStatusChange(
                            selectedEnquiry.id,
                            'WAITING_NDA',
                            `Enquiry from ${selectedEnquiry.buyerName} accepted. NDA sent to buyer.`
                          )
                        }
                        className="px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Accept enquiry
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleEnquiryStatusChange(
                            selectedEnquiry.id,
                            'DECLINED',
                            `Enquiry from ${selectedEnquiry.buyerName} declined.`
                          )
                        }
                        className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#150B42] text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Decline
                      </button>
                    </div>
                  )}

                  {/* OFFER RECEIVED highlight card */}
                  {selectedEnquiry.status === 'OFFER_RECEIVED' && (
                    <div className="mt-5 p-5 rounded-2xl bg-[#F3EEFF]">
                      <p className="text-xs font-semibold text-slate-600">Offer</p>
                      <p className="text-2xl font-extrabold text-[#150B42] mt-0.5">
                        {selectedEnquiry.offerAmount || '₹22 lakh'}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-4">
                        <button
                          type="button"
                          onClick={() =>
                            handleEnquiryStatusChange(
                              selectedEnquiry.id,
                              'OFFER_ACCEPTED',
                              `Offer from ${selectedEnquiry.buyerName} accepted.`
                            )
                          }
                          className="px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          Accept offer
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleEnquiryStatusChange(
                              selectedEnquiry.id,
                              'DECLINED',
                              `Offer from ${selectedEnquiry.buyerName} declined.`
                            )
                          }
                          className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#150B42] text-sm font-semibold transition-colors cursor-pointer"
                        >
                          Decline offer
                        </button>
                      </div>
                    </div>
                  )}

                  {/* WAITING FOR NDA / ACCEPTED / DECLINED states */}
                  {selectedEnquiry.status === 'WAITING_NDA' && (
                    <div className="mt-5 p-4 rounded-xl bg-[#FFFBEB] border border-amber-200 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm font-medium text-amber-900">
                        Enquiry accepted. Waiting for {selectedEnquiry.buyerName} to sign the NDA.
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          openChatWithBuyer(
                            selectedEnquiry.buyerName,
                            `${selectedEnquiry.companyTitle}, Hyderabad`
                          )
                        }
                        className="px-4 py-2 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                      >
                        Message buyer
                      </button>
                    </div>
                  )}

                  {selectedEnquiry.status === 'OFFER_ACCEPTED' && (
                    <div className="mt-5 p-4 rounded-xl bg-[#ECFDF5] border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-emerald-900 flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-700" />
                        Offer of {selectedEnquiry.offerAmount || '₹22 lakh'} accepted.
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          openChatWithBuyer(
                            selectedEnquiry.buyerName,
                            `${selectedEnquiry.companyTitle}, Hyderabad`,
                            `I have accepted your offer of ${selectedEnquiry.offerAmount || '₹22 lakh'}. Let's coordinate the next transfer steps.`
                          )
                        }
                        className="px-4 py-2 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                      >
                        Message buyer
                      </button>
                    </div>
                  )}

                  {selectedEnquiry.status === 'DECLINED' && (
                    <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
                      This enquiry has been declined.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== 3. BUYERS LOOKING ==================== */}
        {activeTab === 'BUYERS' && (
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#150B42] mb-6">
              Buyers looking for a company
            </h1>

            <div className="space-y-4">
              {buyerMandates.map((req) => {
                const isOffered = offeredBuyerIds.includes(req.id);
                const matchedTitle = req.matchesCompany
                  ? getShortCompanyTitle(req.matchesCompany)
                  : null;
                return (
                  <div
                    key={req.id}
                    className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-[#EFEAFF] flex items-center justify-center">
                        <CompanyIndustryArtwork industry={req.industry} />
                      </div>
                      <div>
                        <h2 className="text-[17px] font-extrabold text-[#150B42] leading-snug">
                          {req.title}
                        </h2>
                        <p className="text-sm text-slate-500 mt-0.5">{req.subtitle}</p>
                        <p className="text-sm text-[#150B42] mt-2 leading-relaxed">{req.notes}</p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          <span className="px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#065F46] text-[11px] font-bold">
                            {req.requiredCount} Mandatory Docs Required
                          </span>
                          {req.optionalDocs.map((opt) => (
                            <span key={opt} className="px-2 py-0.5 rounded-md bg-[#F3EEFF] text-[#4C1D95] text-[11px] font-semibold">
                              + {opt}
                            </span>
                          ))}
                        </div>
                        {matchedTitle && (
                          <p className="text-[13px] font-semibold text-[#0F766E] mt-2.5 flex items-center gap-1.5">
                            <Check className="w-4 h-4 stroke-[2.5]" />
                            Matches your {matchedTitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="sm:text-right shrink-0 flex flex-row sm:flex-col items-center sm:items-end justify-between gap-3">
                      <p className="text-[15px] font-extrabold text-[#150B42] whitespace-nowrap">
                        {req.budgetLabel}
                      </p>
                      {matchedTitle && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!isOffered) {
                              setOfferedBuyerIds((prev) => {
                                const next = [...prev, req.id];
                                try {
                                  localStorage.setItem('taxdestinations_seller_offers_v1', JSON.stringify(next));
                                } catch {
                                  // ignore
                                }
                                return next;
                              });
                              showToast(`Offered ${matchedTitle} to matching buyer.`);
                            }
                          }}
                          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            isOffered
                              ? 'bg-[#DCFCE7] text-[#065F46]'
                              : 'bg-[#6D28D9] hover:bg-[#5B21B6] text-white'
                          }`}
                        >
                          {isOffered ? 'Company offered' : 'Offer my company'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 4. MESSAGES ==================== */}
        {activeTab === 'MESSAGES' && (
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#150B42] mb-6">
              Messages
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Thread List */}
              <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-3 space-y-2 shadow-xs">
                {threads.map((thr) => {
                  const isSelected = selectedThread?.id === thr.id;
                  const latestText =
                    thr.messages[thr.messages.length - 1]?.text || 'No messages yet';
                  return (
                    <button
                      key={thr.id}
                      type="button"
                      onClick={() => {
                        setSelectedThreadId(thr.id);
                        setReadSellerChannels(prev => (prev.includes(thr.id) ? prev : [...prev, thr.id]));
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                        isSelected
                          ? 'bg-[#F3EEFF] border-[#DDD6FE]'
                          : 'bg-white border-transparent hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#EDE9FE] text-[#4C1D95] font-bold text-sm flex items-center justify-center shrink-0">
                        {thr.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-[15px] text-[#150B42] truncate">
                          {thr.buyerName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">{latestText}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Chat Window */}
              {selectedThread && (
                <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs flex flex-col">
                  <div className="pb-4 border-b border-slate-100">
                    <h2 className="text-lg font-extrabold text-[#150B42]">
                      {selectedThread.buyerName}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">{selectedThread.subtitle}</p>
                  </div>

                  <div className="py-5 space-y-3 min-h-[140px]">
                    {selectedThread.messages.map((m, idx) => (
                      <div
                        key={idx}
                        className={`flex ${m.fromMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[82%] px-4 py-2.5 rounded-xl text-sm leading-relaxed ${
                            m.fromMe
                              ? 'bg-[#6D28D9] text-white'
                              : 'bg-[#F3EEFF] text-[#150B42]'
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendMessage} className="flex items-center gap-2.5 pt-2">
                    <input
                      type="text"
                      value={msgInput}
                      onChange={(e) => setMsgInput(e.target.value)}
                      placeholder="Write a message"
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Send
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== 5. LIST A COMPANY FOR SALE ==================== */}
        {activeTab === 'LIST_COMPANY' && (
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#150B42] mb-6">
              List a company for sale
            </h1>

            <form
              onSubmit={handleSubmitNewCompany}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Left Form Stack */}
              <div className="lg:col-span-8 space-y-5">
                {/* Company Card */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-4">
                  <h2 className="text-[16px] font-extrabold text-[#150B42]">Company</h2>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-2">Type</label>
                    <div className="flex flex-wrap gap-2">
                      {ENTITY_TYPES.map((t) => {
                        const active = formTypeLabel === t.label;
                        return (
                          <button
                            key={t.label}
                            type="button"
                            onClick={() => setFormTypeLabel(t.label)}
                            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#150B42] text-white border-[#150B42]'
                                : 'bg-white text-[#150B42] border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {t.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Industry
                      </label>
                      <select
                        value={formIndustry}
                        onChange={(e) => setFormIndustry(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                      >
                        {INDUSTRY_OPTIONS.map((opt) => (
                          <option key={opt.label} value={opt.label}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        City
                      </label>
                      <select
                        value={formCity}
                        onChange={(e) => setFormCity(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                      >
                        {CITY_OPTIONS.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Year registered
                      </label>
                      <input
                        type="number"
                        min={1950}
                        max={2026}
                        value={formYear}
                        onChange={(e) => setFormYear(e.target.value)}
                        placeholder="For example, 2019"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Asking price in lakh ₹
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={formPriceLakh}
                        onChange={(e) => setFormPriceLakh(e.target.value)}
                        placeholder="For example, 25"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Operating status
                      </label>
                      <select
                        value={formBusinessStatus}
                        onChange={(e) => setFormBusinessStatus(e.target.value as CompanyListing['businessStatus'])}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                      >
                        <option value="Active Business">Active Business</option>
                        <option value="Clean Track Record">Clean Track Record</option>
                        <option value="Dormant Company">Dormant Company</option>
                        <option value="Shell Entity">Shell Entity</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Annual turnover
                      </label>
                      <input
                        type="text"
                        value={formTurnover}
                        onChange={(e) => setFormTurnover(e.target.value)}
                        placeholder="e.g. ₹85 Lakhs"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Team size
                      </label>
                      <input
                        type="text"
                        value={formEmployees}
                        onChange={(e) => setFormEmployees(e.target.value)}
                        placeholder="e.g. 12 Staff"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Business highlights &amp; compliance notes
                    </label>
                    <textarea
                      rows={3}
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      placeholder="Key licenses, zero liabilities, client contracts, or bank account status"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>
                </div>

                {/* Records Card */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-4">
                  <h2 className="text-[16px] font-extrabold text-[#150B42]">Records</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-2">
                        Are ROC filings up to date?
                      </label>
                      <div className="flex gap-2">
                        {[true, false].map((val) => {
                          const active = formRocUpToDate === val;
                          return (
                            <button
                              key={String(val)}
                              type="button"
                              onClick={() => setFormRocUpToDate(val)}
                              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#150B42] text-white border-[#150B42]'
                                  : 'bg-white text-[#150B42] border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              {val ? 'Yes' : 'No'}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-2">
                        Is GST active?
                      </label>
                      <div className="flex gap-2">
                        {[true, false].map((val) => {
                          const active = formGstActive === val;
                          return (
                            <button
                              key={String(val)}
                              type="button"
                              onClick={() => setFormGstActive(val)}
                              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#150B42] text-white border-[#150B42]'
                                  : 'bg-white text-[#150B42] border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              {val ? 'Yes' : 'No'}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Loans, liabilities &amp; legal cases status (Mandatory #10)
                    </label>
                    <input
                      type="text"
                      value={formDebtStatus}
                      onChange={(e) => setFormDebtStatus(e.target.value)}
                      placeholder="e.g. Zero active loans, no pending litigation or tax disputes"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>
                </div>

                {/* Documents Card: 10 Mandatory + Optional */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-5">
                  {/* Mandatory 10 */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-[16px] font-extrabold text-[#150B42]">
                          Company Acquisition – Mandatory Documents
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          All 10 mandatory documents must be confirmed before publishing.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const allIds = MANDATORY_ACQUISITION_DOCS.map(d => d.id);
                            setCheckedDocIds(
                              checkedDocIds.length === allIds.length ? [] : allIds
                            );
                            setFormValidationError(null);
                          }}
                          className="text-xs font-bold text-[#6D28D9] hover:underline cursor-pointer"
                        >
                          {checkedDocIds.length === MANDATORY_ACQUISITION_DOCS.length
                            ? 'Clear all'
                            : 'Confirm all 10 mandatory'}
                        </button>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                            checkedDocIds.length === MANDATORY_ACQUISITION_DOCS.length
                              ? 'bg-[#DCFCE7] text-[#065F46]'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {checkedDocIds.length} / 10 mandatory
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {MANDATORY_ACQUISITION_DOCS.map((docItem) => {
                        const checked = checkedDocIds.includes(docItem.id);
                        return (
                          <button
                            key={docItem.id}
                            type="button"
                            onClick={() => {
                              setFormValidationError(null);
                              setCheckedDocIds((prev) =>
                                checked ? prev.filter((id) => id !== docItem.id) : [...prev, docItem.id]
                              );
                            }}
                            className={`text-left px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                              checked
                                ? 'border-[#0D9488]/40 bg-[#ECFDF5] text-[#065F46]'
                                : 'border-amber-200/80 bg-[#FFFBEB]/40 text-[#150B42] hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                                checked ? 'bg-[#0D9488] text-white' : 'border border-slate-300 bg-white'
                              }`}
                            >
                              {checked && <Check className="w-3 h-3" />}
                            </span>
                            <span className="truncate">
                              {docItem.order}. {docItem.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Documents */}
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-extrabold text-[#150B42]">
                          Optional Supporting Documents
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Add extra contracts, board approvals, or licenses to speed up due diligence.
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                        {checkedOptionalIds.length + uploadedFiles.length} optional
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {OPTIONAL_ACQUISITION_DOCS.map((optDoc) => {
                        const checked = checkedOptionalIds.includes(optDoc.id);
                        return (
                          <button
                            key={optDoc.id}
                            type="button"
                            onClick={() =>
                              setCheckedOptionalIds((prev) =>
                                checked ? prev.filter((id) => id !== optDoc.id) : [...prev, optDoc.id]
                              )
                            }
                            className={`text-left px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                              checked
                                ? 'border-[#6D28D9]/40 bg-[#F3EEFF] text-[#4C1D95]'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                                checked ? 'bg-[#6D28D9] text-white' : 'border border-slate-300 bg-white'
                              }`}
                            >
                              {checked && <Check className="w-3 h-3" />}
                            </span>
                            <span className="truncate">{optDoc.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.png,.jpg"
                    onChange={handleFilePick}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-3.5 px-4 rounded-xl border border-dashed border-[#A78BFA] bg-[#FAFAFF] hover:bg-[#F3EEFF] text-[#5B21B6] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    Upload document
                  </button>

                  {uploadedFiles.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {uploadedFiles.map((fileName, idx) => (
                        <div
                          key={`${fileName}-${idx}`}
                          className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#150B42]"
                        >
                          <span className="flex items-center gap-2 truncate">
                            <FileText className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
                            <span className="truncate">{fileName}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setUploadedFiles((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-slate-400 hover:text-slate-700 ml-2 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-slate-500">
                    Buyers see these only after they sign the NDA.
                  </p>
                </div>

                {/* Privacy Card */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-3">
                  <h2 className="text-[16px] font-extrabold text-[#150B42]">Privacy</h2>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-medium text-[#150B42]">
                      Hide the company name until the NDA is signed
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={formHideNameUntilNda}
                      onClick={() => setFormHideNameUntilNda((prev) => !prev)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        formHideNameUntilNda ? 'bg-[#0D9488]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          formHideNameUntilNda ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Validation Alert if Mandatory Items Missing */}
                {formValidationError && (
                  <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-xl px-4 py-3 text-xs font-semibold">
                    {formValidationError}
                  </div>
                )}

                {/* Submit Row */}
                <div className="flex items-center gap-4 pt-1">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors cursor-pointer shadow-xs"
                  >
                    Send for checking
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('MY_COMPANIES')}
                    className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:text-[#150B42] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>

              {/* Right Live Buyer Preview */}
              <div className="lg:col-span-4 lg:sticky lg:top-8">
                <p className="text-sm font-bold text-[#150B42] mb-2.5">How buyers see it</p>
                <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
                  <div className="h-44 bg-[#EDE9FE]/80 flex items-center justify-center p-4">
                    <CompanyIndustryArtwork
                      industry={selectedIndustryMeta.mapped}
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-[16px] font-extrabold text-[#150B42]">
                      {selectedIndustryMeta.titlePrefix}{' '}
                      {formTypeLabel === 'LLP' ? 'LLP' : 'company'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {formTypeLabel}, {formCity}
                      {formYear ? `, ${formYear}` : ''}
                    </p>
                    <p className="text-xl font-extrabold text-[#150B42] mt-3">
                      {formPriceLakh ? `₹${formPriceLakh} lakh` : 'Asking price'}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Details filled</span>
                        <span className={`font-bold ${formYear.trim() && formPriceLakh.trim() && formTurnover.trim() ? 'text-[#065F46]' : 'text-amber-700'}`}>
                          {formYear.trim() && formPriceLakh.trim() && formTurnover.trim() ? 'Complete' : 'Missing fields'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Mandatory docs</span>
                        <span className={`font-bold ${checkedDocIds.length === 10 ? 'text-[#065F46]' : 'text-amber-700'}`}>
                          {checkedDocIds.length} / 10 ready
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Optional docs</span>
                        <span className="font-bold text-[#150B42]">
                          {checkedOptionalIds.length + uploadedFiles.length} files
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">ROC &amp; GST</span>
                        <span className="font-bold text-[#150B42]">
                          {formRocUpToDate ? 'ROC ok' : 'ROC pending'} • {formGstActive ? 'GST active' : 'GST pending'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
