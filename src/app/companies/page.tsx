'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../../context/AppContext';
import { SellCompanyWizard } from '../../components/SellCompanyWizard';
import { BuyRequestModal } from '../../components/BuyRequestModal';
import { CompanyIndustryArtwork, ITBuildingIllustration } from '../../components/Illustrations';
import { MANDATORY_ACQUISITION_DOCS } from '../../lib/acquisitionDocs';
import { CompanyListing } from '../../types';
import {
  Search,
  ShieldCheck,
  Lock,
  ArrowLeft,
  Check,
  Building2
} from 'lucide-react';

export default function CompaniesPage() {
  const router = useRouter();
  const {
    currentUser,
    isAuthenticated,
    isAuthReady,
    activeWorkspace,
    switchWorkspace,
    companies,
    buyRequests,
    comparedCompanyIds,
    toggleCompareCompany,
    clearComparedCompanies,
    submitCompanyEnquiry,
    pausedCompanyIds
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('ALL');
  const [cityFilter, setCityFilter] = useState('ALL');
  const [budgetFilter, setBudgetFilter] = useState('ALL');

  const [detailCompany, setDetailCompany] = useState<CompanyListing | null>(null);
  const [isCompareView, setIsCompareView] = useState(false);

  // Detail View Send Enquiry states
  const [buyingFor, setBuyingFor] = useState<'Myself' | 'A client'>('Myself');
  const [enquiryMsg, setEnquiryMsg] = useState('');
  const [enquirySuccessId, setEnquirySuccessId] = useState<string | null>(null);

  const [isSellWizardOpen, setIsSellWizardOpen] = useState(false);
  const [isBuyRequestOpen, setIsBuyRequestOpen] = useState(false);

  const hasBuyerAccess =
    isAuthenticated &&
    (activeWorkspace === 'COMPANY_BUYER' || currentUser.availableWorkspaces.includes('COMPANY_BUYER'));
  const hasSellerAccess =
    isAuthenticated &&
    (activeWorkspace === 'COMPANY_SELLER' || currentUser.availableWorkspaces.includes('COMPANY_SELLER'));

  const requireBuyerAuth = (nextUrl: string): boolean => {
    if (!hasBuyerAccess) {
      router.push(`/login?next=${encodeURIComponent(nextUrl)}&role=COMPANY_BUYER`);
      return false;
    }
    if (activeWorkspace !== 'COMPANY_BUYER') {
      switchWorkspace('COMPANY_BUYER');
    }
    return true;
  };

  const requireSellerAuth = (nextUrl: string): boolean => {
    if (!hasSellerAccess) {
      router.push(`/login?next=${encodeURIComponent(nextUrl)}&role=COMPANY_SELLER`);
      return false;
    }
    if (activeWorkspace !== 'COMPANY_SELLER') {
      switchWorkspace('COMPANY_SELLER');
    }
    return true;
  };

  useEffect(() => {
    if (!isAuthReady || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    const id = params.get('id');

    if (action === 'sell') {
      if (!hasSellerAccess) {
        router.replace(`/login?next=${encodeURIComponent('/companies?action=sell')}&role=COMPANY_SELLER`);
        return;
      }
      if (activeWorkspace !== 'COMPANY_SELLER') switchWorkspace('COMPANY_SELLER');
      setIsSellWizardOpen(true);
    }

    if (action === 'buy') {
      if (!hasBuyerAccess) {
        router.replace(`/login?next=${encodeURIComponent('/companies?action=buy')}&role=COMPANY_BUYER`);
        return;
      }
      if (activeWorkspace !== 'COMPANY_BUYER') switchWorkspace('COMPANY_BUYER');
      setIsBuyRequestOpen(true);
    }

    if (id) {
      if (!hasBuyerAccess) {
        router.replace(`/login?next=${encodeURIComponent(`/companies?id=${id}`)}&role=COMPANY_BUYER`);
        return;
      }
      if (activeWorkspace !== 'COMPANY_BUYER') switchWorkspace('COMPANY_BUYER');
      const found = companies.find(c => c.id === id);
      if (found) setDetailCompany(found);
    }
  }, [companies, isAuthReady, hasBuyerAccess, hasSellerAccess, activeWorkspace, switchWorkspace, router]);

  const formatLakhPrice = (price: number, fallback: string) => {
    if (!price) return fallback;
    const lakhs = price / 100000;
    return Number.isInteger(lakhs) ? `₹${lakhs} lakh` : `₹${lakhs.toFixed(1)} lakh`;
  };

  const getShortTitle = (comp: CompanyListing) => {
    if (comp.id === 'comp-sale-01') return 'IT services company';
    if (comp.id === 'comp-sale-02') return 'Pharma and healthcare company';
    if (comp.id === 'comp-sale-03') return 'Logistics and transport LLP';
    return comp.listingTitle;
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

  const comparedList = companies.filter(c => comparedCompanyIds.includes(c.id));
  const displayCompareList = comparedList.length > 0 ? comparedList : companies.slice(0, 3);

  const handleDetailEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailCompany) return;
    if (!requireBuyerAuth(`/companies?id=${detailCompany.id}`)) return;
    const text = `[Buying for: ${buyingFor}] ${enquiryMsg.trim() || 'Interested in reviewing compliance filings and acquiring this entity.'}`;
    submitCompanyEnquiry(detailCompany.id, text, detailCompany.askingPriceDisplay);
    setEnquirySuccessId(detailCompany.id);
    setEnquiryMsg('');
  };

  // ==============================================================
  // SCREEN 7: COMPARE COMPANIES TABLE VIEW (Requires Buyer Login)
  // ==============================================================
  if (isCompareView && hasBuyerAccess) {
    return (
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-5 pb-20">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIsCompareView(false)}
            className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#532BE2] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All companies</span>
          </button>
          {comparedList.length > 0 && (
            <button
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

        <h1 className="text-2xl font-extrabold text-[#170D45] tracking-tight">Compare companies</h1>

        <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#F0EEF8] align-top">
                  <th className="w-40 p-4" />
                  {displayCompareList.map(comp => (
                    <th key={comp.id} className="min-w-[200px] border-l border-[#F0EEF8] p-0 text-left font-normal">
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
    );
  }

  // ==============================================================
  // SCREEN 9: COMPANY DETAIL VIEW ("← All companies", Requires Buyer Login)
  // ==============================================================
  if (detailCompany && hasBuyerAccess) {
    const shortTitle = getShortTitle(detailCompany);
    const shortType = detailCompany.companyType === 'Private Limited' ? 'Private limited' : detailCompany.companyType;
    const docCount = detailCompany.documentsCount || 3;
    const sent = enquirySuccessId === detailCompany.id;

    return (
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 space-y-5 pb-20">
        <button
          onClick={() => setDetailCompany(null)}
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#532BE2] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All companies</span>
        </button>

        {/* Hero Summary Card */}
        <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden shadow-card">
          <div className="bg-[#EFEAFE] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 sm:gap-10">
            <div className="w-48 h-32 rounded-xl overflow-hidden shrink-0">
              <CompanyIndustryArtwork industry={detailCompany.industry} />
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#170D45]">{shortTitle}</h1>
              <p className="text-xs text-[#5D5B76]">
                {shortType}, registered {detailCompany.incorporationYear}, {detailCompany.registeredCity}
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
              <span className="font-extrabold text-[#170D45] block mt-0.5">{shortType}</span>
            </div>
            <div className="p-4">
              <span className="block text-[11px] text-[#5D5B76]">Industry</span>
              <span className="font-extrabold text-[#170D45] block mt-0.5">
                {detailCompany.industry === 'IT & Software' ? 'IT and software' : detailCompany.industry}
              </span>
            </div>
            <div className="p-4">
              <span className="block text-[11px] text-[#5D5B76]">Registered</span>
              <span className="font-extrabold text-[#170D45] block mt-0.5">{detailCompany.incorporationYear}</span>
            </div>
            <div className="p-4">
              <span className="block text-[11px] text-[#5D5B76]">City</span>
              <span className="font-extrabold text-[#170D45] block mt-0.5">{detailCompany.registeredCity}</span>
            </div>
          </div>
        </div>

        {/* 2-Column Body: What we checked + Documents | Send enquiry */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5 items-start">
          <div className="space-y-4">
            {/* What we checked & company details */}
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
              </div>
              <p className="text-xs text-[#4B4A62] leading-relaxed">{detailCompany.description}</p>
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
              </div>
            </div>

            {/* Locked Documents: Mandatory (10) & Optional */}
            <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-4 shadow-card">
              {(() => {
                const companyDocs = detailCompany.documents || [];
                const optionalDocs = companyDocs.filter(d => d.isMandatory === false);
                return (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-extrabold text-[#170D45]">
                          Company Acquisition – Mandatory Documents
                        </h2>
                        <p className="text-xs text-[#5D5B76] mt-0.5">
                          Unlock after signing the NDA inside your Company Buyer portal.
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-md bg-[#EFEAFE] text-[#532BE2] text-[11px] font-bold">
                        {MANDATORY_ACQUISITION_DOCS.filter(m =>
                          companyDocs.some(d => d.isMandatory !== false && d.title.toLowerCase().includes(m.title.slice(0, 10).toLowerCase()))
                        ).length} / 10 uploaded
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {MANDATORY_ACQUISITION_DOCS.map((mDoc) => {
                        const isPresent = companyDocs.some(
                          d => d.title.toLowerCase().includes(mDoc.title.slice(0, 10).toLowerCase())
                        );
                        return (
                          <div
                            key={mDoc.id}
                            className={`rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold ${
                              isPresent ? 'bg-[#F6F4FE] text-[#170D45]' : 'bg-[#FFFBEB] text-[#92400E]'
                            }`}
                          >
                            <span className="flex items-center space-x-2 min-w-0">
                              <Lock className="w-3.5 h-3.5 text-[#7A7792] shrink-0" />
                              <span className="truncate">{mDoc.order}. {mDoc.title}</span>
                            </span>
                            <span className="text-[10px] shrink-0">{isPresent ? 'NDA locked' : 'Pending'}</span>
                          </div>
                        );
                      })}
                    </div>
                    {optionalDocs.length > 0 && (
                      <div className="pt-3 border-t border-[#F0EEF8] space-y-2">
                        <h3 className="text-xs font-extrabold text-[#170D45]">
                          Optional Supporting Documents ({optionalDocs.length})
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {optionalDocs.map((doc) => (
                            <div
                              key={doc.id}
                              className="bg-[#FAF9FE] border border-[#E7E5F2] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold text-[#170D45]"
                            >
                              <span className="truncate">{doc.title}</span>
                              <span className="text-[10px] text-[#5D5B76] shrink-0">Optional</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>

          {/* Right Send Enquiry Form */}
          <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-4 shadow-card">
            <h2 className="text-sm font-extrabold text-[#170D45]">Send enquiry</h2>

            {sent ? (
              <div className="bg-[#D9F3E9] text-[#0E7A56] rounded-xl p-4 text-xs space-y-1.5">
                <p className="font-extrabold flex items-center space-x-1.5">
                  <Check className="w-4 h-4" />
                  <span>Enquiry sent to seller</span>
                </p>
                <p>Seller contact remains protected. Sign the NDA inside your Company Buyer portal to unlock vault documents.</p>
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
    );
  }

  // ==============================================================
  // SCREEN 8: PUBLIC COMPANIES MARKETPLACE
  // ==============================================================
  return (
    <div className="w-full pb-20">
      {/* Dark #150B42 Hero Search Band */}
      <section className="bg-[#150B42] text-white py-10">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Buy or sell a company
              </h1>
              <p className="text-xs text-[#C8C2E6] mt-1">
                Registered private limited companies and LLPs
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => {
                  if (requireBuyerAuth('/companies?action=buy')) {
                    setIsBuyRequestOpen(true);
                  }
                }}
                className="px-4 py-2 rounded-lg border border-white/25 hover:border-white/50 text-white font-bold text-xs hover:bg-white/5 transition-colors"
              >
                Post what you need
              </button>
              <button
                onClick={() => {
                  if (requireSellerAuth('/companies?action=sell')) {
                    setIsSellWizardOpen(true);
                  }
                }}
                className="px-4 py-2 rounded-lg bg-[#F6B519] hover:bg-[#E4A510] text-[#170D45] font-extrabold text-xs shadow-sm transition-colors"
              >
                List your company
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs text-[#170D45]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#7A7792] absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Industry, city or year"
                className="w-full pl-8 pr-3 py-2.5 rounded-lg bg-white text-xs font-medium text-[#170D45] focus:outline-none"
              />
            </div>

            <select
              value={industryFilter}
              onChange={e => setIndustryFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-white font-semibold text-[#170D45] focus:outline-none"
            >
              <option value="ALL">All sectors</option>
              <option value="IT & Software">IT &amp; Software</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Pharmaceuticals">Pharmaceuticals</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Financial Services">Financial Services</option>
              <option value="Logistics">Logistics</option>
              <option value="Trading & Distribution">Trading &amp; Distribution</option>
              <option value="Consulting">Consulting</option>
            </select>

            <select
              value={cityFilter}
              onChange={e => setCityFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-white font-semibold text-[#170D45] focus:outline-none"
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
              className="w-full px-3 py-2.5 rounded-lg bg-white font-semibold text-[#170D45] focus:outline-none"
            >
              <option value="ALL">Any budget</option>
              <option value="UNDER_20">Under ₹20 lakh</option>
              <option value="20_50">₹20 lakh to ₹50 lakh</option>
              <option value="OVER_50">Over ₹50 lakh</option>
            </select>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 pt-8 space-y-10">
        {!hasBuyerAccess && (
          <div className="rounded-2xl border border-[#DDD6FB] bg-[#F6F4FE] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <span className="font-bold text-[#170D45] flex items-center space-x-2">
              <Lock className="w-3.5 h-3.5 text-[#532BE2] shrink-0" />
              <span>
                You can browse the public companies list below. Sign in as a Company Buyer to view full company details or send enquiries, or sign in as a Company Seller to list a company.
              </span>
            </span>
            <div className="flex items-center space-x-2 shrink-0">
              <Link
                href="/login?next=/companies&role=COMPANY_BUYER"
                className="px-3.5 py-1.5 rounded-full bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold"
              >
                Buyer sign in
              </Link>
              <Link
                href="/login?next=/seller&role=COMPANY_SELLER"
                className="px-3.5 py-1.5 rounded-full border border-[#D9D4F0] bg-white hover:bg-[#FAF9FE] text-[#170D45] font-bold"
              >
                Seller sign in
              </Link>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#170D45]">
              {filteredCompanies.length} {filteredCompanies.length === 1 ? 'company' : 'companies'} for sale
            </h2>

            {hasBuyerAccess && comparedList.length > 0 && (
              <button
                onClick={() => setIsCompareView(true)}
                className="px-3.5 py-1.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
              >
                Compare ({comparedList.length}) →
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredCompanies.map(company => {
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
                      <button
                        type="button"
                        onClick={() => {
                          if (requireBuyerAuth(`/companies?id=${company.id}`)) {
                            toggleCompareCompany(company.id);
                          }
                        }}
                        className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-2xs border transition-colors ${
                          isCompared
                            ? 'bg-[#532BE2] border-[#532BE2] text-white'
                            : 'bg-white border-[#E5E2F2] text-[#170D45] hover:bg-[#F6F4FE]'
                        }`}
                      >
                        {isCompared ? '✓ Comparing' : 'Compare'}
                      </button>
                    </div>

                    <div className="p-5 space-y-3">
                      <div>
                        <h3
                          onClick={() => {
                            if (requireBuyerAuth(`/companies?id=${company.id}`)) {
                              setDetailCompany(company);
                            }
                          }}
                          className="text-sm font-extrabold text-[#170D45] hover:text-[#532BE2] cursor-pointer"
                        >
                          {shortTitle}
                        </h3>
                        <p className="text-[11px] text-[#5D5B76] mt-0.5">
                          {shortType}, registered {company.incorporationYear}, {company.registeredCity}
                        </p>
                      </div>

                      <div className="text-xl font-extrabold text-[#170D45]">
                        {formatLakhPrice(company.askingPrice, company.askingPriceDisplay)}
                      </div>

                      <div className="divide-y divide-[#F0EEF8] text-xs border-t border-[#F0EEF8]">
                        <div className="py-2 flex items-center justify-between">
                          <span className="text-[#5D5B76]">ROC and GST</span>
                          <span className="inline-flex items-center space-x-1 text-[#0E7A56] font-bold">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#0E9F6E]" />
                            <span>Verified</span>
                          </span>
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
                      onClick={() => {
                        if (requireBuyerAuth(`/companies?id=${company.id}`)) {
                          setDetailCompany(company);
                        }
                      }}
                      className="py-2 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                    >
                      View details
                    </button>
                    <button
                      onClick={() => {
                        if (requireBuyerAuth(`/companies?id=${company.id}`)) {
                          setEnquirySuccessId(null);
                          setDetailCompany(company);
                        }
                      }}
                      className="py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                    >
                      Send enquiry
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Buyers are looking for */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#170D45]">Buyers are looking for</h2>
            <button
              onClick={() => {
                if (requireBuyerAuth('/companies?action=buy')) {
                  setIsBuyRequestOpen(true);
                }
              }}
              className="text-xs font-bold text-[#532BE2] hover:underline"
            >
              Post what you need
            </button>
          </div>

          <div className="space-y-3">
            {buyRequests.map((req, idx) => (
              <div
                key={req.id}
                className="bg-white rounded-2xl border border-[#E7E5F2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-card"
              >
                <div className="flex items-start space-x-3.5">
                  <div className={`w-11 h-11 rounded-xl overflow-hidden shrink-0 ${idx % 2 === 0 ? 'bg-[#EFEAFE]' : 'bg-[#DFECFD]'}`}>
                    {idx % 2 === 0 ? (
                      <ITBuildingIllustration />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#2E74D8]">
                        <Building2 className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-0.5 text-xs">
                    <h3 className="text-sm font-extrabold text-[#170D45]">
                      {req.preferredIndustry === 'IT & Software'
                        ? 'IT services company'
                        : req.preferredIndustry.includes('Financial')
                        ? 'Financial services company'
                        : `${req.preferredIndustry} company`}
                    </h3>
                    <p className="text-[#5D5B76]">
                      {req.preferredLocation}, {req.minCompanyAgeYears} years or older
                    </p>
                    <p className="text-[#4B4A62] pt-0.5">{req.specificRequirements}</p>
                  </div>
                </div>

                <div className="sm:text-right space-y-2 shrink-0">
                  <span className="text-xs font-extrabold text-[#170D45] block">
                    {req.budgetDisplay.replace('₹20L – ₹50L', '₹20 lakh to ₹50 lakh').replace('₹50L – ₹1.5 Cr', '₹50 lakh to 1.5 crore')}
                  </span>
                  <button
                    onClick={() => {
                      if (requireSellerAuth('/companies?action=sell')) {
                        setIsSellWizardOpen(true);
                      }
                    }}
                    className="px-4 py-1.5 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                  >
                    Offer my company
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modals for Post/Sell */}
      <SellCompanyWizard isOpen={isSellWizardOpen} onClose={() => setIsSellWizardOpen(false)} />
      <BuyRequestModal isOpen={isBuyRequestOpen} onClose={() => setIsBuyRequestOpen(false)} />
    </div>
  );
}
