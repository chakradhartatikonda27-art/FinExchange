'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { CompanyIndustryArtwork } from './Illustrations';
import {
  ShoppingCart,
  Tag,
  SearchCheck,
  Mail,
  Building2,
  Plus,
  Check,
  X,
  Upload,
  FileText,
  Lock
} from 'lucide-react';

type CompanyNavTab = 'BUYING' | 'SELLING' | 'WANTED' | 'MESSAGES' | 'LIST_COMPANY';

const BUYER_CITY_OPTIONS = ['Hyderabad', 'Bengaluru', 'Mumbai', 'Chennai', 'Delhi NCR', 'Visakhapatnam'];

export const CompanyPortal: React.FC = () => {
  const router = useRouter();
  const {
    currentUser,
    activeWorkspace,
    logout,
    companies,
    addCompany,
    buyRequests,
    addBuyRequest,
    submitTermSheet
  } = useApp();

  const [activeTab, setActiveTab] = useState<CompanyNavTab>(
    activeWorkspace === 'COMPANY_SELLER' ? 'SELLING' : 'BUYING'
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // ---------------- BUYING TAB STATE ----------------
  const [buyingItems, setBuyingItems] = useState([
    {
      id: 'buy-item-1',
      companyId: 'comp-sale-01',
      title: 'IT services company',
      industry: 'IT & Software',
      subtitle: 'Private limited, registered 2019, Hyderabad',
      summaryLine: '₹25 lakh, Hyderabad',
      sellerAccepted: true,
      ndaSigned: false,
      ndaSignerName: '',
      offerSent: false,
      offerAmount: '₹24.5 lakh'
    },
    {
      id: 'buy-item-2',
      companyId: 'comp-sale-03',
      title: 'Logistics and transport LLP',
      industry: 'Logistics',
      subtitle: 'LLP, registered 2014, Bengaluru',
      summaryLine: '₹45 lakh, Bengaluru',
      sellerAccepted: false,
      ndaSigned: false,
      ndaSignerName: '',
      offerSent: false,
      offerAmount: ''
    }
  ]);
  const [selectedBuyId, setSelectedBuyId] = useState('buy-item-1');
  const [ndaNameInput, setNdaNameInput] = useState('');
  const [isNdaTextOpen, setIsNdaTextOpen] = useState(false);

  // ---------------- SELLING TAB STATE ----------------
  const [sellerPausedMap, setSellerPausedMap] = useState<Record<string, boolean>>({});
  const [sellerEnquiryDecision, setSellerEnquiryDecision] = useState<Record<string, 'PENDING' | 'ACCEPTED' | 'DECLINED'>>({
    'enq-demo-1': 'PENDING'
  });
  const initialSellerList = companies.filter(c => c.id === 'comp-sale-02' || c.sellerId === currentUser.id);
  const sellerDisplayCompanies = initialSellerList.length > 0 ? initialSellerList : [companies[1] || companies[0]];
  const [selectedSellId, setSelectedSellId] = useState<string>(sellerDisplayCompanies[0]?.id || 'comp-sale-02');

  // ---------------- WANTED TAB STATE ----------------
  const [isAddingWanted, setIsAddingWanted] = useState(false);
  const [removedReqIds, setRemovedReqIds] = useState<string[]>([]);
  const [reqIndustry, setReqIndustry] = useState('IT and software');
  const [reqAge, setReqAge] = useState('Any age');
  const [reqBudgetMin, setReqBudgetMin] = useState('');
  const [reqBudgetMax, setReqBudgetMax] = useState('');
  const [reqCities, setReqCities] = useState<string[]>(['Hyderabad']);
  const [reqNotes, setReqNotes] = useState('');

  // ---------------- MESSAGES TAB STATE ----------------
  const [threads, setThreads] = useState([
    {
      id: 'comp-thr-1',
      badge: 'IT',
      title: 'Seller, IT services company',
      subtitle: 'IT services company, Hyderabad',
      unread: true,
      messages: [
        { fromMe: true, text: 'Is the GST registration active?' },
        { fromMe: false, text: 'Yes. Please sign the NDA and you can see the documents.' }
      ]
    }
  ]);
  const [selectedThreadId, setSelectedThreadId] = useState('comp-thr-1');
  const [msgInput, setMsgInput] = useState('');

  // ---------------- LIST COMPANY FORM STATE ----------------
  const [sellType, setSellType] = useState<'Private limited' | 'LLP' | 'One person company' | 'Public limited'>('Private limited');
  const [sellIndustry, setSellIndustry] = useState('IT and software');
  const [sellCity, setSellCity] = useState('Hyderabad');
  const [sellYear, setSellYear] = useState('');
  const [sellPriceLakhs, setSellPriceLakhs] = useState('');
  const [rocUpToDate, setRocUpToDate] = useState(true);
  const [gstActive, setGstActive] = useState(true);
  const [hideNameUntilNda, setHideNameUntilNda] = useState(true);
  const [uploadedDocs, setUploadedDocs] = useState<string[]>([]);

  const selectedBuyItem = buyingItems.find(b => b.id === selectedBuyId) || buyingItems[0];
  const selectedSellCompany = sellerDisplayCompanies.find(c => c.id === selectedSellId) || sellerDisplayCompanies[0];
  const activeThread = threads.find(t => t.id === selectedThreadId) || threads[0];

  const getShortTitle = (id: string, fallback: string) => {
    if (id === 'comp-sale-01') return 'IT services company';
    if (id === 'comp-sale-02') return 'Pharma and healthcare company';
    if (id === 'comp-sale-03') return 'Logistics and transport LLP';
    return fallback;
  };

  const formatLakhPrice = (price: number, fallback: string) => {
    if (!price) return fallback;
    const lakhs = price / 100000;
    return Number.isInteger(lakhs) ? `₹${lakhs} lakh` : `₹${lakhs.toFixed(1)} lakh`;
  };

  const handleSignNda = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBuyItem || !ndaNameInput.trim()) return;
    setBuyingItems(prev =>
      prev.map(item =>
        item.id === selectedBuyItem.id
          ? { ...item, ndaSigned: true, ndaSignerName: ndaNameInput.trim() }
          : item
      )
    );
    setNdaNameInput('');
    showToast(`NDA signed cleanly for ${selectedBuyItem.title}`);
  };

  const handleSendOffer = () => {
    if (!selectedBuyItem) return;
    submitTermSheet({
      companyId: selectedBuyItem.companyId,
      companyTitle: selectedBuyItem.title,
      proposedValuation: 2450000,
      proposedValuationDisplay: selectedBuyItem.offerAmount || '₹24.5 lakh'
    });
    setBuyingItems(prev =>
      prev.map(item =>
        item.id === selectedBuyItem.id ? { ...item, offerSent: true } : item
      )
    );
    showToast(`Non-binding LOI offer sent to seller of ${selectedBuyItem.title}`);
  };

  const handlePostWantedRequirement = (e: React.FormEvent) => {
    e.preventDefault();
    const minL = Number(reqBudgetMin) || 20;
    const maxL = Number(reqBudgetMax) || 50;
    const minAge = reqAge.includes('5') ? 5 : reqAge.includes('3') ? 3 : 1;

    addBuyRequest({
      preferredIndustry: reqIndustry === 'IT and software' ? 'IT & Software' : reqIndustry,
      preferredLocation: reqCities.join(' or ') || 'Hyderabad',
      budgetMin: minL * 100000,
      budgetMax: maxL * 100000,
      budgetDisplay: `₹${minL} lakh to ₹${maxL} lakh`,
      minCompanyAgeYears: minAge,
      specificRequirements: reqNotes.trim() || 'Clean compliance track record with active GST.'
    });

    setIsAddingWanted(false);
    setReqBudgetMin('');
    setReqBudgetMax('');
    setReqNotes('');
    showToast('Acquisition requirement posted');
  };

  const handleCreateCompanyListing = (e: React.FormEvent) => {
    e.preventDefault();
    const priceLakhNum = Number(sellPriceLakhs) || 25;
    const mappedIndustry =
      sellIndustry === 'IT and software'
        ? 'IT & Software'
        : sellIndustry === 'Pharmaceuticals'
        ? 'Pharmaceuticals'
        : sellIndustry === 'Logistics'
        ? 'Logistics'
        : 'IT & Software';

    const created = addCompany({
      listingTitle: `${sellIndustry} company`,
      companyType:
        sellType === 'Private limited'
          ? 'Private Limited'
          : sellType === 'LLP'
          ? 'LLP'
          : sellType === 'Public limited'
          ? 'Public Limited'
          : 'Proprietorship',
      industry: mappedIndustry,
      incorporationYear: Number(sellYear) || 2019,
      registeredCity: sellCity,
      askingPrice: priceLakhNum * 100000,
      askingPriceDisplay: `₹${priceLakhNum} lakh`,
      gstRegistered: gstActive,
      complianceStatus: rocUpToDate ? 'Up-to-Date (ROC & GST)' : 'Pending Filings',
      documentsCount: uploadedDocs.length || 3,
      sellerContactVisibility: hideNameUntilNda ? 'PLATFORM_ONLY' : 'VERIFIED_BUYERS_ONLY'
    });

    setSelectedSellId(created.id);
    setActiveTab('SELLING');
    setSellYear('');
    setSellPriceLakhs('');
    setUploadedDocs([]);
    showToast(`Submitted ${sellIndustry} company for ROC/GST checking`);
  };

  const handleSendChatMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim() || !activeThread) return;
    const text = msgInput.trim();
    setThreads(prev =>
      prev.map(t =>
        t.id === activeThread.id
          ? { ...t, unread: false, messages: [...t.messages, { fromMe: true, text }] }
          : t
      )
    );
    setMsgInput('');
  };

  const unreadMessagesCount = threads.filter(t => t.unread).length;
  const visibleBuyRequests = buyRequests.filter(r => !removedReqIds.includes(r.id));

  const navItems: { id: CompanyNavTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'BUYING', label: 'Buying', icon: ShoppingCart, badge: buyingItems.filter(b => !b.ndaSigned).length > 0 ? 1 : undefined },
    { id: 'SELLING', label: 'Selling', icon: Tag, badge: sellerDisplayCompanies.length > 0 ? 1 : undefined },
    { id: 'WANTED', label: 'Wanted', icon: SearchCheck },
    { id: 'MESSAGES', label: 'Messages', icon: Mail, badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined }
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
            onClick={() => setActiveTab('LIST_COMPANY')}
            className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-[#F6F4FE] text-[#170D45] font-extrabold text-xs flex items-center justify-center space-x-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>List a company</span>
          </button>

          {/* Navigation */}
          <nav className="space-y-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive =
                activeTab === item.id ||
                (item.id === 'SELLING' && activeTab === 'LIST_COMPANY');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id === 'WANTED') setIsAddingWanted(false);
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

            <Link
              href="/companies"
              className="w-full px-3 py-2.5 rounded-xl flex items-center space-x-2.5 text-xs font-bold text-[#C8C2E6] hover:bg-white/5 hover:text-white transition-colors"
            >
              <Building2 className="w-4 h-4 shrink-0" />
              <span>Browse companies</span>
            </Link>
          </nav>
        </div>

        {/* Bottom Identity */}
        <div className="border-t border-white/15 pt-4 px-1 space-y-2">
          <div>
            <p className="text-xs font-extrabold text-white truncate">{currentUser.fullName}</p>
            <p className="text-[11px] text-[#9E97C2] truncate">
              {activeWorkspace === 'COMPANY_BUYER'
                ? 'Company buyer'
                : activeWorkspace === 'COMPANY_SELLER'
                ? 'Company seller'
                : 'Buyer and seller'}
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
          MOBILE TOP BAR
         =================================================== */}
      <div className="md:hidden bg-[#150B42] text-white px-4 py-3 space-y-3 sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-full overflow-hidden ring-1 ring-white/20">
              <img src="/logo.jpg" alt="Tax Destinations" className="w-full h-full object-cover scale-105" />
            </div>
            <span className="text-sm font-extrabold">Tax Destinations</span>
          </Link>
          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => setActiveTab('LIST_COMPANY')}
              className="px-3 py-1.5 rounded-lg bg-white text-[#170D45] font-extrabold text-[11px]"
            >
              + List company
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
                  if (item.id === 'WANTED') setIsAddingWanted(false);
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
          <Link
            href="/companies"
            className="px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap text-[#C8C2E6] bg-white/5"
          >
            Browse
          </Link>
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
              SCREEN 5: BUYING (COMPANIES I WANT TO BUY)
             ------------------------------------------------- */}
          {activeTab === 'BUYING' && (
            <div className="space-y-5">
              <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">
                Companies I want to buy
              </h1>

              <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
                {/* Left Pane */}
                <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden divide-y divide-[#F0EEF8] shadow-card">
                  {buyingItems.map(item => {
                    const isSelected = selectedBuyItem?.id === item.id;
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
                        onClick={() => setSelectedBuyId(item.id)}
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

                {/* Right Pane */}
                {selectedBuyItem && (
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-6 space-y-5 shadow-card">
                    <div className="flex items-center space-x-3.5 border-b border-[#F0EEF8] pb-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                        <CompanyIndustryArtwork industry={selectedBuyItem.industry} />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-[#170D45]">
                          {selectedBuyItem.title}
                        </h2>
                        <p className="text-xs text-[#5D5B76]">{selectedBuyItem.subtitle}</p>
                      </div>
                    </div>

                    {/* 4-Step Pipeline Tracker */}
                    <div className="space-y-3 text-xs border-b border-[#F0EEF8] pb-5">
                      <div className="flex items-center space-x-3">
                        <span className="w-5 h-5 rounded-full bg-[#0E9F6E] text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                        <span className="font-bold text-[#170D45]">Enquiry sent</span>
                      </div>

                      <div className="flex items-center space-x-3">
                        {selectedBuyItem.sellerAccepted ? (
                          <span className="w-5 h-5 rounded-full bg-[#0E9F6E] text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="w-5 h-5 rounded-full border-2 border-[#D9D4F0] shrink-0" />
                        )}
                        <span className={selectedBuyItem.sellerAccepted ? 'font-bold text-[#170D45]' : 'text-[#5D5B76]'}>
                          Seller accepted
                        </span>
                      </div>

                      <div className="flex items-center space-x-3">
                        {selectedBuyItem.ndaSigned ? (
                          <span className="w-5 h-5 rounded-full bg-[#0E9F6E] text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        ) : (
                          <span
                            className={`w-5 h-5 rounded-full border-2 shrink-0 ${
                              selectedBuyItem.sellerAccepted ? 'border-[#532BE2]' : 'border-[#D9D4F0]'
                            }`}
                          />
                        )}
                        <span className="font-bold text-[#170D45]">
                          NDA signed, documents open
                        </span>
                      </div>

                      <div className="flex items-center space-x-3">
                        {selectedBuyItem.offerSent ? (
                          <span className="w-5 h-5 rounded-full bg-[#0E9F6E] text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="w-5 h-5 rounded-full border-2 border-[#D9D4F0] shrink-0" />
                        )}
                        <span className={selectedBuyItem.offerSent ? 'font-bold text-[#170D45]' : 'text-[#5D5B76]'}>
                          Offer sent
                        </span>
                      </div>
                    </div>

                    {/* Active Step Action */}
                    {!selectedBuyItem.sellerAccepted ? (
                      <div className="bg-[#FEF3C7] text-[#92400E] text-xs font-semibold p-4 rounded-xl">
                        Waiting for the seller to accept your enquiry before NDA &amp; documents open.
                      </div>
                    ) : !selectedBuyItem.ndaSigned ? (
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
                          NDA signed by {selectedBuyItem.ndaSignerName}. Confidential vault unlocked.
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-extrabold text-[#170D45]">Unlocked Documents</h4>
                          {['ROC Certificate of Incorporation.pdf', 'GST REG-06 Certificate.pdf', 'Audited Balance Sheet FY24.pdf'].map(doc => (
                            <div key={doc} className="bg-[#F6F4FE] px-3.5 py-2.5 rounded-lg flex items-center justify-between">
                              <span className="flex items-center space-x-2 font-bold text-[#170D45]">
                                <FileText className="w-3.5 h-3.5 text-[#532BE2]" />
                                <span>{doc}</span>
                              </span>
                              <span className="text-[11px] font-bold text-[#0E7A56]">Open</span>
                            </div>
                          ))}
                        </div>
                        {!selectedBuyItem.offerSent && (
                          <button
                            type="button"
                            onClick={handleSendOffer}
                            className="px-5 py-2.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs"
                          >
                            Submit Acquisition Offer (LOI)
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 3: SELLING (COMPANIES I AM SELLING)
             ------------------------------------------------- */}
          {activeTab === 'SELLING' && (
            <div className="space-y-5">
              <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">
                Companies I am selling
              </h1>

              <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
                {/* Left List */}
                <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden divide-y divide-[#F0EEF8] shadow-card">
                  {sellerDisplayCompanies.map(comp => {
                    const isSelected = selectedSellCompany?.id === comp.id;
                    const isPaused = Boolean(sellerPausedMap[comp.id]);

                    return (
                      <button
                        key={comp.id}
                        type="button"
                        onClick={() => setSelectedSellId(comp.id)}
                        className={`w-full text-left p-4 flex items-start space-x-3 transition-colors ${
                          isSelected ? 'bg-[#EFEAFE]/70' : 'hover:bg-[#FAF9FE]'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                          <CompanyIndustryArtwork industry={comp.industry} />
                        </div>
                        <div className="space-y-1.5 min-w-0">
                          <div>
                            <h3 className="text-xs font-extrabold text-[#170D45] truncate">
                              {getShortTitle(comp.id, comp.listingTitle)}
                            </h3>
                            <p className="text-[11px] text-[#5D5B76]">
                              {formatLakhPrice(comp.askingPrice, comp.askingPriceDisplay)}, {comp.registeredCity}
                            </p>
                          </div>
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                              isPaused
                                ? 'bg-[#FEF3C7] text-[#92400E]'
                                : 'bg-[#D9F3E9] text-[#0E7A56]'
                            }`}
                          >
                            {isPaused ? 'Paused' : 'Live'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Right Detail */}
                {selectedSellCompany && (
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-6 space-y-5 shadow-card">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                        <CompanyIndustryArtwork industry={selectedSellCompany.industry} />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-[#170D45]">
                          {getShortTitle(selectedSellCompany.id, selectedSellCompany.listingTitle)}
                        </h2>
                        <p className="text-xs text-[#5D5B76]">
                          {selectedSellCompany.companyType === 'Private Limited'
                            ? 'Private limited'
                            : selectedSellCompany.companyType}
                          , registered {selectedSellCompany.incorporationYear}, {selectedSellCompany.registeredCity}
                        </p>
                      </div>
                    </div>

                    <div className="divide-y divide-[#F0EEF8] text-xs border-t border-[#F0EEF8]">
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Asking price</span>
                        <span className="font-extrabold text-[#170D45]">
                          {formatLakhPrice(selectedSellCompany.askingPrice, selectedSellCompany.askingPriceDisplay)}
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Type</span>
                        <span className="font-bold text-[#170D45]">
                          {selectedSellCompany.companyType === 'Private Limited'
                            ? 'Private limited'
                            : selectedSellCompany.companyType}
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Documents</span>
                        <span className="font-bold text-[#170D45]">
                          {selectedSellCompany.documentsCount} files
                        </span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-32 text-[#5D5B76] shrink-0">Company name</span>
                        <span className="font-bold text-[#170D45]">
                          Hidden until the NDA is signed
                        </span>
                      </div>
                    </div>

                    {/* 1 enquiry block */}
                    <div className="border-t border-[#F0EEF8] pt-4 space-y-3 text-xs">
                      <h3 className="font-extrabold text-[#170D45]">1 enquiry</h3>

                      <div className="flex items-start space-x-3">
                        <div className="w-9 h-9 rounded-lg bg-[#EFEAFE] text-[#532BE2] font-extrabold text-xs flex items-center justify-center shrink-0">
                          NS
                        </div>
                        <div className="space-y-2 flex-1">
                          <div>
                            <span className="font-extrabold text-[#170D45] block">Nikhil Shah</span>
                            <span className="text-[11px] text-[#5D5B76]">Buying for a client</span>
                          </div>
                          <p className="text-[#170D45]">
                            My client wants a pharma company in Mumbai. Can we see the filings?
                          </p>

                          {sellerEnquiryDecision['enq-demo-1'] === 'ACCEPTED' ? (
                            <span className="inline-block px-3 py-1 rounded-full bg-[#D9F3E9] text-[#0E7A56] font-bold text-[11px]">
                              ✓ Accepted — NDA sent to buyer
                            </span>
                          ) : sellerEnquiryDecision['enq-demo-1'] === 'DECLINED' ? (
                            <span className="inline-block px-3 py-1 rounded-full bg-[#F1F5F9] text-[#64748B] font-bold text-[11px]">
                              Declined
                            </span>
                          ) : (
                            <div className="flex items-center space-x-2 pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setSellerEnquiryDecision(p => ({ ...p, 'enq-demo-1': 'ACCEPTED' }));
                                  showToast('Accepted enquiry from Nikhil Shah');
                                }}
                                className="px-4 py-1.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs"
                              >
                                Accept
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSellerEnquiryDecision(p => ({ ...p, 'enq-demo-1': 'DECLINED' }));
                                  showToast('Declined enquiry');
                                }}
                                className="px-4 py-1.5 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs"
                              >
                                Decline
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-[#F0EEF8] pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          const next = !sellerPausedMap[selectedSellCompany.id];
                          setSellerPausedMap(p => ({ ...p, [selectedSellCompany.id]: next }));
                          showToast(next ? 'Listing paused' : 'Listing resumed');
                        }}
                        className="px-4 py-2 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs"
                      >
                        {sellerPausedMap[selectedSellCompany.id] ? 'Resume listing' : 'Pause listing'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 2 & 4: WANTED (REQUIREMENTS + FORM)
             ------------------------------------------------- */}
          {activeTab === 'WANTED' && !isAddingWanted && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">
                  What I am looking for
                </h1>
                <button
                  type="button"
                  onClick={() => setIsAddingWanted(true)}
                  className="px-4 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                >
                  Add requirement
                </button>
              </div>

              <div className="space-y-4">
                {visibleBuyRequests.slice(0, 3).map(req => {
                  const matchedCompanies = companies.filter(c =>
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
                                  {getShortTitle(comp.id, comp.listingTitle)}
                                </span>
                                <span className="text-[11px] text-[#5D5B76]">
                                  {formatLakhPrice(comp.askingPrice, comp.askingPriceDisplay)}, {comp.registeredCity}
                                </span>
                              </div>
                            </div>

                            <Link
                              href={`/companies?id=${comp.id}`}
                              className="px-4 py-1.5 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                            >
                              View
                            </Link>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-[#F0EEF8]">
                        <button
                          type="button"
                          onClick={() => setRemovedReqIds(prev => [...prev, req.id])}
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
          {activeTab === 'WANTED' && isAddingWanted && (
            <div className="max-w-[560px] space-y-5">
              <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">
                What do you want to buy?
              </h1>

              <form
                onSubmit={handlePostWantedRequirement}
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
                      <option value="IT and software">IT and software</option>
                      <option value="Pharmaceuticals">Pharmaceuticals</option>
                      <option value="Logistics">Logistics</option>
                      <option value="Financial Services / NBFC">Financial Services / NBFC</option>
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
                    onClick={() => setIsAddingWanted(false)}
                    className="px-3 py-2 text-xs font-bold text-[#170D45] hover:text-[#532BE2]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 1: MESSAGES (DEAL ROOM INBOX)
             ------------------------------------------------- */}
          {activeTab === 'MESSAGES' && (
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
                          setThreads(prev =>
                            prev.map(x => (x.id === thr.id ? { ...x, unread: false } : x))
                          );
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

          {/* -------------------------------------------------
              SCREEN 6: LIST A COMPANY FOR SALE (+ LIVE PREVIEW)
             ------------------------------------------------- */}
          {activeTab === 'LIST_COMPANY' && (
            <div className="space-y-5">
              <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">
                List a company for sale
              </h1>

              <div className="grid grid-cols-1 lg:grid-cols-[1fr_270px] gap-6 items-start">
                <form onSubmit={handleCreateCompanyListing} className="space-y-4 text-xs">
                  {/* Company Card */}
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-4 shadow-card">
                    <h2 className="text-xs font-extrabold text-[#170D45]">Company</h2>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-[#170D45]">Type</label>
                      <div className="flex flex-wrap gap-2">
                        {(['Private limited', 'LLP', 'One person company', 'Public limited'] as const).map(t => (
                          <button
                            type="button"
                            key={t}
                            onClick={() => setSellType(t)}
                            className={`px-3.5 py-1.5 rounded-lg font-bold text-[11px] border transition-colors ${
                              sellType === t
                                ? 'bg-[#170D45] border-[#170D45] text-white'
                                : 'bg-white border-[#D9D4F0] text-[#170D45] hover:bg-[#F6F4FE]'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-bold text-[#170D45] mb-1">Industry</label>
                        <select
                          value={sellIndustry}
                          onChange={e => setSellIndustry(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45]"
                        >
                          <option value="IT and software">IT and software</option>
                          <option value="Pharmaceuticals">Pharmaceuticals</option>
                          <option value="Logistics">Logistics</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#170D45] mb-1">City</label>
                        <select
                          value={sellCity}
                          onChange={e => setSellCity(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45]"
                        >
                          <option value="Hyderabad">Hyderabad</option>
                          <option value="Mumbai">Mumbai</option>
                          <option value="Bengaluru">Bengaluru</option>
                          <option value="Chennai">Chennai</option>
                          <option value="Delhi NCR">Delhi NCR</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                          Year registered
                        </label>
                        <input
                          type="number"
                          value={sellYear}
                          onChange={e => setSellYear(e.target.value)}
                          placeholder="For example, 2019"
                          className="w-full px-3 py-2.5 rounded-lg border border-[#D9D4F0] text-[#170D45]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                          Asking price in lakh ₹
                        </label>
                        <input
                          type="number"
                          value={sellPriceLakhs}
                          onChange={e => setSellPriceLakhs(e.target.value)}
                          placeholder="For example, 25"
                          className="w-full px-3 py-2.5 rounded-lg border border-[#D9D4F0] text-[#170D45]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Records Card */}
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3 shadow-card">
                    <h2 className="text-xs font-extrabold text-[#170D45]">Records</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-[#170D45] mb-1.5">
                          Are ROC filings up to date?
                        </label>
                        <div className="flex items-center space-x-2">
                          {[true, false].map(val => (
                            <button
                              type="button"
                              key={String(val)}
                              onClick={() => setRocUpToDate(val)}
                              className={`px-3.5 py-1.5 rounded-lg font-bold text-[11px] border ${
                                rocUpToDate === val
                                  ? 'bg-[#170D45] border-[#170D45] text-white'
                                  : 'bg-white border-[#D9D4F0] text-[#170D45]'
                              }`}
                            >
                              {val ? 'Yes' : 'No'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#170D45] mb-1.5">
                          Is GST active?
                        </label>
                        <div className="flex items-center space-x-2">
                          {[true, false].map(val => (
                            <button
                              type="button"
                              key={String(val)}
                              onClick={() => setGstActive(val)}
                              className={`px-3.5 py-1.5 rounded-lg font-bold text-[11px] border ${
                                gstActive === val
                                  ? 'bg-[#170D45] border-[#170D45] text-white'
                                  : 'bg-white border-[#D9D4F0] text-[#170D45]'
                              }`}
                            >
                              {val ? 'Yes' : 'No'}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Documents Card */}
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-2.5 shadow-card">
                    <h2 className="text-xs font-extrabold text-[#170D45]">Documents</h2>
                    {uploadedDocs.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {uploadedDocs.map(d => (
                          <span key={d} className="bg-[#F6F4FE] text-[#170D45] font-bold px-3 py-1 rounded-lg">
                            {d}
                          </span>
                        ))}
                      </div>
                    )}
                    <label className="w-full py-3 rounded-xl border border-dashed border-[#A894F2] bg-[#FAF9FE] hover:bg-[#F3F0FE] text-xs font-bold text-[#532BE2] flex items-center justify-center space-x-2 cursor-pointer transition-colors">
                      <Upload className="w-4 h-4" />
                      <span>Upload document</span>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg"
                        onChange={e => {
                          const f = e.target.files?.[0];
                          if (f) setUploadedDocs(prev => [...prev, f.name]);
                        }}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[11px] text-[#5D5B76]">
                      Buyers see these only after they sign the NDA.
                    </p>
                  </div>

                  {/* Privacy Card */}
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-2.5 shadow-card">
                    <h2 className="text-xs font-extrabold text-[#170D45]">Privacy</h2>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold text-[#170D45]">
                        Hide the company name until the NDA is signed
                      </span>
                      <button
                        type="button"
                        onClick={() => setHideNameUntilNda(p => !p)}
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                          hideNameUntilNda ? 'bg-[#0E9F6E] justify-end' : 'bg-[#D9D4F0] justify-start'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-2xs" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 pt-1">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                    >
                      Send for checking
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('SELLING')}
                      className="px-3 py-2 text-xs font-bold text-[#170D45] hover:text-[#532BE2]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>

                {/* Right Live Preview Card */}
                <div className="space-y-2.5 sticky top-6">
                  <span className="text-xs font-extrabold text-[#170D45] block">
                    How buyers see it
                  </span>
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden shadow-card">
                    <div className="h-36 overflow-hidden">
                      <CompanyIndustryArtwork industry={sellIndustry} />
                    </div>
                    <div className="p-4 space-y-2">
                      <div>
                        <h3 className="text-xs font-extrabold text-[#170D45]">
                          {sellIndustry} company
                        </h3>
                        <p className="text-[11px] text-[#5D5B76]">
                          {sellType}, {sellCity}
                        </p>
                      </div>
                      <div className="text-base font-extrabold text-[#170D45]">
                        {sellPriceLakhs ? `₹${sellPriceLakhs} lakh` : 'Asking price'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* NDA Agreement Text Modal */}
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
