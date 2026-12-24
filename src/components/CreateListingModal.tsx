'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { parseRawWhatsappPost } from '../lib/aiParser';
import { CompanyListing, JobListing, ListingCategory } from '../types';
import {
  Sparkles,
  Briefcase,
  Tag,
  Search,
  ClipboardList,
  Users,
  X,
  Check,
  ArrowLeft
} from 'lucide-react';

export type ListingOptionType =
  | 'JOB'
  | 'SELL_COMPANY'
  | 'BUY_COMPANY'
  | 'PROFESSIONAL_SERVICE'
  | 'WHATSAPP_AI'
  | 'SERVICE_REQUIREMENT';

interface CreateListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOption: (option: ListingOptionType) => void;
}

interface ParsedSummary {
  category: ListingCategory;
  mappedOption: Exclude<ListingOptionType, 'WHATSAPP_AI'>;
  headlineLabel: string;
  field1Label: string;
  field1Value: string;
  field2Label: string;
  field2Value: string;
  field3Label: string;
  field3Value: string;
  field4Label: string;
  field4Value: string;
  title: string;
  companyName: string;
  salaryOrBudget: string;
}

export const CreateListingModal: React.FC<CreateListingModalProps> = ({
  isOpen,
  onClose,
  onSelectOption
}) => {
  const { addJob, addCompany, addBuyRequest, addServiceRequirement } = useApp();

  const [selectedOption, setSelectedOption] = useState<Exclude<ListingOptionType, 'WHATSAPP_AI'> | null>(
    null
  );
  const [whatsappText, setWhatsappText] = useState('');
  const [parsedSummary, setParsedSummary] = useState<ParsedSummary | null>(null);
  const [isReviewingForm, setIsReviewingForm] = useState(false);
  const [publishedBanner, setPublishedBanner] = useState<string | null>(null);

  // Editable pre-filled fields for "Continue to the form"
  const [formTitle, setFormTitle] = useState('');
  const [formSubEntity, setFormSubEntity] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formExtra, setFormExtra] = useState('');
  const [formPayOrBudget, setFormPayOrBudget] = useState('');

  if (!isOpen) return null;

  const resetAndClose = () => {
    setSelectedOption(null);
    setWhatsappText('');
    setParsedSummary(null);
    setIsReviewingForm(false);
    setPublishedBanner(null);
    onClose();
  };

  const handleFillInForMe = () => {
    const input =
      whatsappText.trim() ||
      'Need CA with 2 to 4 years audit experience in Hyderabad, salary 12 LPA';
    const result = parseRawWhatsappPost(input);
    const ef = result.extractedFields;

    let mappedOption: Exclude<ListingOptionType, 'WHATSAPP_AI'> = 'JOB';
    let headlineLabel = 'job opening';
    let summary: ParsedSummary;

    if (result.category === 'COMPANY_FOR_SALE') {
      mappedOption = 'SELL_COMPANY';
      headlineLabel = 'company for sale';
      summary = {
        category: result.category,
        mappedOption,
        headlineLabel,
        field1Label: 'Type',
        field1Value: ef.companyType || 'Private limited',
        field2Label: 'Industry',
        field2Value: ef.department || 'IT & Software',
        field3Label: 'City',
        field3Value:
          ef.location && ef.location !== 'Location not specified' ? ef.location : 'Hyderabad',
        field4Label: 'Asking price',
        field4Value:
          ef.askingPrice && ef.askingPrice !== 'Asking price not specified'
            ? ef.askingPrice
            : '₹25 lakh',
        title: `${ef.companyType || 'Private Limited'} company in ${
          ef.location && ef.location !== 'Location not specified' ? ef.location : 'Hyderabad'
        }`,
        companyName: ef.incorporationYear || '2019',
        salaryOrBudget: ef.askingPrice || '₹25 lakh'
      };
    } else if (result.category === 'COMPANY_WANTED') {
      mappedOption = 'BUY_COMPANY';
      headlineLabel = 'buyer requirement';
      summary = {
        category: result.category,
        mappedOption,
        headlineLabel,
        field1Label: 'Type',
        field1Value: 'Company wanted',
        field2Label: 'Industry',
        field2Value: ef.department || 'IT & Software',
        field3Label: 'City',
        field3Value:
          ef.location && ef.location !== 'Location not specified' ? ef.location : 'Hyderabad',
        field4Label: 'Budget',
        field4Value:
          ef.askingPrice && ef.askingPrice !== 'Asking price not specified'
            ? ef.askingPrice
            : 'Up to ₹50 lakh',
        title: 'Company acquisition requirement',
        companyName: ef.department || 'IT & Software',
        salaryOrBudget: ef.askingPrice || '₹50 lakh'
      };
    } else if (result.category === 'PROFESSIONAL_SERVICE') {
      const lower = input.toLowerCase();
      const isOffering =
        lower.includes('offering') ||
        lower.includes('available for') ||
        lower.includes('practising') ||
        lower.includes('practicing');
      mappedOption = isOffering ? 'PROFESSIONAL_SERVICE' : 'SERVICE_REQUIREMENT';
      headlineLabel = isOffering ? 'service offer' : 'professional service request';
      summary = {
        category: result.category,
        mappedOption,
        headlineLabel,
        field1Label: 'Type',
        field1Value: isOffering ? 'Offer your services' : 'Need a professional',
        field2Label: 'Service',
        field2Value: ef.department || 'GST & Tax advisory',
        field3Label: 'City',
        field3Value:
          ef.location && ef.location !== 'Location not specified' ? ef.location : 'Hyderabad',
        field4Label: 'Budget',
        field4Value:
          ef.salary && ef.salary !== 'Salary not specified' ? ef.salary : '₹60,000 a month',
        title: ef.title || 'GST & Tax Advisory',
        companyName: ef.companyName || 'Advisory mandate',
        salaryOrBudget: ef.salary || '₹60,000 a month'
      };
    } else {
      mappedOption = 'JOB';
      headlineLabel =
        result.category === 'INTERNSHIP' ? 'articleship / internship opening' : 'job opening';
      const qualText = Array.isArray(ef.qualification)
        ? ef.qualification.join(', ')
        : ef.qualification || 'CA';
      const expText =
        ef.experience && ef.experience !== 'Experience not specified'
          ? ef.experience
          : '2 to 4 years';
      const cityText =
        ef.location && ef.location !== 'Location not specified' ? ef.location : 'Hyderabad';

      summary = {
        category: result.category,
        mappedOption,
        headlineLabel,
        field1Label: 'Type',
        field1Value: result.category === 'INTERNSHIP' ? 'Articleship opening' : 'Job opening',
        field2Label: 'Qualification',
        field2Value: qualText,
        field3Label: 'City',
        field3Value: cityText,
        field4Label: 'Experience',
        field4Value: expText,
        title: ef.title || 'Chartered Accountant',
        companyName:
          ef.companyName && ef.companyName !== 'Company name not specified'
            ? ef.companyName
            : 'Hiring Firm',
        salaryOrBudget:
          ef.salary && ef.salary !== 'Salary not specified' ? ef.salary : 'Salary Negotiable'
      };
    }

    setParsedSummary(summary);
    setSelectedOption(summary.mappedOption);
    setFormTitle(summary.title);
    setFormSubEntity(summary.field2Value);
    setFormCity(summary.field3Value);
    setFormExtra(summary.field4Value);
    setFormPayOrBudget(summary.salaryOrBudget);
  };

  const handlePublishReviewedForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedSummary) return;

    if (parsedSummary.mappedOption === 'JOB') {
      addJob({
        title: formTitle || parsedSummary.title,
        companyName: parsedSummary.companyName,
        category: parsedSummary.category === 'INTERNSHIP' ? 'INTERNSHIP' : 'JOB',
        qualification: (formSubEntity
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean) || ['CA']) as JobListing['qualification'],
        location: formCity || 'Hyderabad',
        salaryDisplay: formPayOrBudget || 'Salary Negotiable',
        description: whatsappText || `${formTitle} in ${formCity}`,
        rawWhatsappSource: whatsappText,
        isAiGenerated: true
      });
    } else if (parsedSummary.mappedOption === 'SELL_COMPANY') {
      addCompany({
        listingTitle: formTitle || parsedSummary.title,
        companyType: (parsedSummary.field1Value === 'LLP'
          ? 'LLP'
          : 'Private Limited') as CompanyListing['companyType'],
        registeredCity: formCity || 'Hyderabad',
        askingPriceDisplay: formPayOrBudget || '₹25 lakh',
        description: whatsappText || formTitle,
        rawWhatsappSource: whatsappText
      });
    } else if (parsedSummary.mappedOption === 'BUY_COMPANY') {
      addBuyRequest({
        preferredIndustry: formSubEntity || 'IT & Software',
        preferredLocation: formCity || 'Hyderabad',
        budgetDisplay: formPayOrBudget || 'Up to ₹50 lakh',
        specificRequirements: whatsappText || formTitle
      });
    } else {
      addServiceRequirement({
        serviceType: 'GST Consultant',
        industry: formSubEntity || 'Taxation',
        location: formCity || 'Hyderabad',
        budgetDisplay: formPayOrBudget || 'Negotiable',
        description: whatsappText || formTitle
      });
    }

    setPublishedBanner(`Published "${formTitle || parsedSummary.title}" to Tax Destinations.`);
    setTimeout(() => {
      resetAndClose();
    }, 1200);
  };

  const handleContinueSelection = () => {
    if (!selectedOption) return;
    const option = selectedOption;
    resetAndClose();
    onSelectOption(option);
  };

  const renderRadioCircle = (isSelected: boolean) => (
    <span
      className={`w-5 h-5 rounded-full border-[1.75px] flex items-center justify-center shrink-0 transition-colors ${
        isSelected ? 'border-[#6D28D9] bg-[#6D28D9]' : 'border-slate-300 bg-white'
      }`}
    >
      {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
    </span>
  );

  const renderOptionCard = (
    optionKey: Exclude<ListingOptionType, 'WHATSAPP_AI'>,
    title: string,
    description: string,
    icon: React.ReactNode
  ) => {
    const isSelected = selectedOption === optionKey;
    return (
      <button
        type="button"
        onClick={() => setSelectedOption(optionKey)}
        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3.5 cursor-pointer touch-manipulation ${
          isSelected
            ? 'border-[1.5px] border-[#6D28D9] bg-white shadow-xs'
            : 'border-slate-200/90 bg-white hover:border-[#C4B5F7]'
        }`}
      >
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isSelected ? 'bg-[#6D28D9] text-white' : 'bg-[#F3EEFF] text-[#6D28D9]'
            }`}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <p className="text-[14px] font-extrabold text-[#150B42] leading-snug">{title}</p>
            <p className="text-xs text-slate-500 mt-0.5 leading-snug">{description}</p>
          </div>
        </div>
        {renderRadioCircle(isSelected)}
      </button>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#150B42]/60 backdrop-blur-xs p-0 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-listing-title"
    >
      <div className="bg-white text-[#150B42] rounded-none sm:rounded-3xl shadow-2xl w-full sm:max-w-[700px] border-0 sm:border sm:border-slate-200/80 h-full sm:h-auto sm:max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Scrollable Sheet Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 pt-5 sm:p-7 space-y-5">
          {/* Top Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="post-listing-title"
                className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#150B42]"
              >
                Post a listing
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">What do you want to post?</p>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Close Post a listing modal"
              className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-[#150B42] flex items-center justify-center shrink-0 transition-colors cursor-pointer touch-manipulation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {publishedBanner ? (
            <div className="p-5 rounded-2xl bg-[#ECFDF5] border border-emerald-200 text-[#065F46] text-sm font-bold flex items-center gap-2.5">
              <Check className="w-5 h-5 shrink-0" />
              <span>{publishedBanner}</span>
            </div>
          ) : isReviewingForm && parsedSummary ? (
            /* Pre-filled Editable Verification Step triggered by "Continue to the form" */
            <form id="review-parsed-form" onSubmit={handlePublishReviewedForm} className="space-y-4">
              <button
                type="button"
                onClick={() => setIsReviewingForm(false)}
                className="inline-flex items-center gap-1.5 text-sm sm:text-xs font-bold text-[#6D28D9] hover:underline min-h-[40px] cursor-pointer touch-manipulation"
              >
                <ArrowLeft className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                Back to Post a listing
              </button>

              <div className="bg-[#F6F4FE] rounded-2xl p-4 sm:p-5 space-y-4 border border-[#E7E5F2]">
                <p className="text-sm font-bold text-[#0F766E] flex items-center gap-1.5">
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  Check your {parsedSummary.headlineLabel} details before publishing
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#150B42] mb-1">Title</label>
                    <input
                      type="text"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#150B42] mb-1">
                      {parsedSummary.field2Label}
                    </label>
                    <input
                      type="text"
                      value={formSubEntity}
                      onChange={(e) => setFormSubEntity(e.target.value)}
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#150B42] mb-1">City</label>
                    <input
                      type="text"
                      value={formCity}
                      onChange={(e) => setFormCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#150B42] mb-1">
                      {parsedSummary.field4Label}
                    </label>
                    <input
                      type="text"
                      value={formExtra}
                      onChange={(e) => setFormExtra(e.target.value)}
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#150B42] mb-1">
                      Pay / Budget
                    </label>
                    <input
                      type="text"
                      value={formPayOrBudget}
                      onChange={(e) => setFormPayOrBudget(e.target.value)}
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <>
              {/* Top Soft Lavender AI WhatsApp Box */}
              <div className="bg-[#F6F4FE] rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-extrabold text-[#150B42]">
                      Paste a WhatsApp post
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      We fill in the form for you. You check it before it goes live.
                    </p>
                  </div>
                </div>

                {parsedSummary ? (
                  /* Parsed AI Detection Preview Card */
                  <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-4">
                    <p className="text-sm font-bold text-[#0F766E] flex items-center gap-1.5">
                      <Check className="w-4 h-4 stroke-[2.5]" />
                      This looks like a {parsedSummary.headlineLabel}
                    </p>

                    <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-xs sm:text-sm">
                      <div>
                        <p className="text-xs text-slate-500">{parsedSummary.field1Label}</p>
                        <p className="font-bold text-[#150B42] mt-0.5">{parsedSummary.field1Value}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">{parsedSummary.field2Label}</p>
                        <p className="font-bold text-[#150B42] mt-0.5">{parsedSummary.field2Value}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">{parsedSummary.field3Label}</p>
                        <p className="font-bold text-[#150B42] mt-0.5">{parsedSummary.field3Value}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">{parsedSummary.field4Label}</p>
                        <p className="font-bold text-[#150B42] mt-0.5">{parsedSummary.field4Value}</p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsReviewingForm(true)}
                        className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold transition-colors cursor-pointer touch-manipulation"
                      >
                        Continue to the form
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setParsedSummary(null);
                          setSelectedOption(null);
                        }}
                        className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#150B42] text-sm font-bold transition-colors cursor-pointer touch-manipulation"
                      >
                        Choose another type
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Empty / Input State */
                  <div className="space-y-3">
                    <textarea
                      rows={3}
                      value={whatsappText}
                      onChange={(e) => setWhatsappText(e.target.value)}
                      placeholder="Paste the message here"
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />

                    <button
                      type="button"
                      onClick={handleFillInForMe}
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold transition-colors cursor-pointer touch-manipulation"
                    >
                      <Sparkles className="w-4 h-4" />
                      Fill in for me
                    </button>
                  </div>
                )}
              </div>

              {/* Divider */}
              <div className="relative flex items-center justify-center py-0.5">
                <div className="border-t border-slate-200 w-full" />
                <span className="bg-white px-3 text-xs font-semibold text-slate-500 shrink-0 relative">
                  Or choose what to post
                </span>
                <div className="border-t border-slate-200 w-full" />
              </div>

              {/* Categorized Option Cards */}
              <div className="space-y-4">
                {/* Group 1: Jobs */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-600">Jobs</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {renderOptionCard(
                      'JOB',
                      'Job or articleship opening',
                      'Hire CAs, CSs, CMAs or finance interns',
                      <Briefcase className="w-4 h-4" />
                    )}
                  </div>
                </div>

                {/* Group 2: Companies */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-600">Companies</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {renderOptionCard(
                      'SELL_COMPANY',
                      'Company for sale',
                      'List a private limited company or LLP',
                      <Tag className="w-4 h-4" />
                    )}
                    {renderOptionCard(
                      'BUY_COMPANY',
                      'Company you want to buy',
                      'Your budget, industry and cities',
                      <Search className="w-4 h-4" />
                    )}
                  </div>
                </div>

                {/* Group 3: Professional services */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-600">Professional services</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {renderOptionCard(
                      'SERVICE_REQUIREMENT',
                      'Need a professional',
                      'Hire a Virtual CFO, GST expert or auditor',
                      <ClipboardList className="w-4 h-4" />
                    )}
                    {renderOptionCard(
                      'PROFESSIONAL_SERVICE',
                      'Offer your services',
                      'Audit, GST, CFO or company law work',
                      <Users className="w-4 h-4" />
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Mobile Footer Bar / Clean Desktop Footer */}
        {!publishedBanner && (
          <div className="shrink-0 border-t border-slate-200 sm:border-t-0 bg-white px-4 py-3 sm:px-7 sm:pb-6 sm:pt-0 pb-safe flex items-center sm:justify-end gap-3">
            <button
              type="button"
              onClick={resetAndClose}
              className="px-4 py-2.5 min-h-[46px] sm:min-h-[44px] text-sm font-bold text-[#150B42] hover:text-[#6D28D9] transition-colors cursor-pointer touch-manipulation"
            >
              Cancel
            </button>

            {isReviewingForm && parsedSummary ? (
              <button
                type="submit"
                form="review-parsed-form"
                className="flex-1 sm:flex-initial sm:min-w-[160px] px-6 py-2.5 min-h-[46px] sm:min-h-[44px] rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold transition-colors cursor-pointer shadow-xs touch-manipulation"
              >
                Publish listing
              </button>
            ) : (
              <button
                type="button"
                disabled={!selectedOption}
                onClick={handleContinueSelection}
                className={`flex-1 sm:flex-initial sm:min-w-[152px] px-6 py-2.5 min-h-[46px] sm:min-h-[44px] rounded-xl text-sm font-bold transition-colors touch-manipulation ${
                  selectedOption
                    ? 'bg-[#6D28D9] hover:bg-[#5B21B6] text-white cursor-pointer shadow-xs'
                    : 'bg-[#736B92] text-white/95 cursor-not-allowed'
                }`}
              >
                {selectedOption ? 'Continue' : 'Choose a type'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
