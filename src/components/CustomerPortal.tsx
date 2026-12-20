'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import {
  Briefcase,
  Mail,
  Star,
  User as UserIcon,
  Plus,
  Check,
  X,
  Menu,
  BadgeCheck,
  FileSpreadsheet,
  SearchCheck,
  BarChart3,
  BookOpen,
  Landmark,
  TrendingUp,
  Handshake,
  Award
} from 'lucide-react';

type CustomerNavTab = 'REQUESTS' | 'MESSAGES' | 'SAVED' | 'ACCOUNT' | 'NEW_REQUEST';
type RequestTabFilter = 'OPEN' | 'IN_PROGRESS' | 'CLOSED';

interface CustomerProposal {
  id: string;
  initials: string;
  professionalName: string;
  qualificationLine: string;
  priceDisplay: string;
  note: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
}

interface CustomerRequestItem {
  id: string;
  title: string;
  categoryId: string;
  subtitle: string;
  statusTab: RequestTabFilter;
  badgeText: string;
  badgeTone: 'lavender' | 'amber' | 'green' | 'slate';
  budget: string;
  city: string;
  details: string;
  assignedProfessional?: string;
  proposals: CustomerProposal[];
}

interface SavedProfessionalItem {
  id: string;
  initials: string;
  name: string;
  roleCityLine: string;
  skillsLine: string;
}

const SERVICE_CATEGORIES: Array<{
  id: string;
  label: string;
  bg: string;
  color: string;
  services: string[];
}> = [
  {
    id: 'taxation',
    label: 'Taxation',
    bg: 'bg-[#EDE9FE]',
    color: 'text-[#6D28D9]',
    services: ['GST returns', 'Income tax filing', 'TDS compliance', 'Tax notice & assessment']
  },
  {
    id: 'auditing',
    label: 'Auditing',
    bg: 'bg-[#DCFCE7]',
    color: 'text-[#059669]',
    services: ['Secretarial audit', 'Statutory audit', 'Internal audit', 'Tax audit 44AB']
  },
  {
    id: 'mis',
    label: 'MIS and reporting',
    bg: 'bg-[#DBEAFE]',
    color: 'text-[#2563EB]',
    services: ['Monthly MIS reports', 'Board deck & KPIs', 'Cash flow forecasting']
  },
  {
    id: 'accounting',
    label: 'Accounting',
    bg: 'bg-[#FEF3C7]',
    color: 'text-[#D97706]',
    services: ['Monthly bookkeeping', 'Year-end closure', 'Payroll & PF/ESI']
  },
  {
    id: 'company-law',
    label: 'Company law',
    bg: 'bg-[#EDE9FE]',
    color: 'text-[#6D28D9]',
    services: ['Annual ROC filings', 'Board & EGM compliance', 'Director KYC & changes']
  },
  {
    id: 'virtual-cfo',
    label: 'Virtual CFO',
    bg: 'bg-[#DBEAFE]',
    color: 'text-[#2563EB]',
    services: ['Retainer Virtual CFO', 'Fundraising readiness', 'Budgeting & unit economics']
  },
  {
    id: 'mergers',
    label: 'Mergers and FDI',
    bg: 'bg-[#DCFCE7]',
    color: 'text-[#059669]',
    services: ['FEMA & FDI reporting', 'M&A due diligence', 'Business valuation']
  },
  {
    id: 'registrations',
    label: 'Registrations',
    bg: 'bg-[#FEF3C7]',
    color: 'text-[#D97706]',
    services: ['Private limited incorporation', 'GST & MSME registration', 'LLP registration']
  }
];

const renderCategoryIcon = (categoryId: string, sizeClass = 'w-4 h-4') => {
  switch (categoryId) {
    case 'taxation':
      return <FileSpreadsheet className={sizeClass} />;
    case 'auditing':
      return <SearchCheck className={sizeClass} />;
    case 'mis':
      return <BarChart3 className={sizeClass} />;
    case 'accounting':
      return <BookOpen className={sizeClass} />;
    case 'company-law':
      return <Landmark className={sizeClass} />;
    case 'virtual-cfo':
      return <TrendingUp className={sizeClass} />;
    case 'mergers':
      return <Handshake className={sizeClass} />;
    case 'registrations':
      return <Award className={sizeClass} />;
    default:
      return <Briefcase className={sizeClass} />;
  }
};

export const CustomerPortal: React.FC = () => {
  const router = useRouter();
  const { currentUser, logout, addServiceRequirement } = useApp();

  const [activeTab, setActiveTab] = useState<CustomerNavTab>('REQUESTS');
  const [requestFilterTab, setRequestFilterTab] = useState<RequestTabFilter>('OPEN');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  // ---------------- REQUESTS STATE ----------------
  const [requests, setRequests] = useState<CustomerRequestItem[]>([
    {
      id: 'cust-req-1',
      title: 'GST returns',
      categoryId: 'taxation',
      subtitle: 'Sent to all matching professionals',
      statusTab: 'OPEN',
      badgeText: '1 new',
      badgeTone: 'lavender',
      budget: '₹60,000 a month',
      city: 'Hyderabad',
      details: 'A CA or tax specialist for monthly GST work.',
      proposals: [
        {
          id: 'prop-1',
          initials: 'RS',
          professionalName: 'Rajesh Sharma',
          qualificationLine: 'Chartered Accountant, Hyderabad',
          priceDisplay: '₹55,000 a month',
          note: 'I can take this up from next month and handle filing and reconciliation.',
          status: 'PENDING'
        }
      ]
    },
    {
      id: 'cust-req-2',
      title: 'Secretarial audit',
      categoryId: 'auditing',
      subtitle: 'Invited Priya Venkatesh',
      statusTab: 'OPEN',
      badgeText: 'Waiting',
      badgeTone: 'amber',
      budget: '₹40,000 for the project',
      city: 'Hyderabad',
      details: 'Annual secretarial audit and ROC compliance certificate for FY25.',
      proposals: []
    },
    {
      id: 'cust-req-3',
      title: 'Monthly MIS reports',
      categoryId: 'mis',
      subtitle: 'With Vikramaditya Rao',
      statusTab: 'IN_PROGRESS',
      badgeText: 'Accepted',
      badgeTone: 'green',
      budget: 'Not added',
      city: 'Hyderabad',
      details: 'Monthly reports for the management team.',
      assignedProfessional: 'Vikramaditya Rao',
      proposals: []
    }
  ]);

  const [selectedRequestId, setSelectedRequestId] = useState<string>('cust-req-1');

  // ---------------- MESSAGES STATE ----------------
  const [threads, setThreads] = useState([
    {
      id: 'cust-thr-1',
      initials: 'VR',
      name: 'Vikramaditya Rao',
      subtitle: 'Monthly MIS reports',
      unread: true,
      messages: [
        { fromMe: true, text: 'Thank you for accepting. When can you start?' },
        { fromMe: false, text: "I can start on Monday. Please share last month's reports." }
      ]
    }
  ]);
  const [selectedThreadId, setSelectedThreadId] = useState<string>('cust-thr-1');
  const [msgInput, setMsgInput] = useState('');

  // ---------------- SAVED PROFESSIONALS STATE ----------------
  const [savedPros, setSavedPros] = useState<SavedProfessionalItem[]>([
    {
      id: 'saved-pv',
      initials: 'PV',
      name: 'Priya Venkatesh',
      roleCityLine: 'Practising Company Secretary, FCS, Chennai',
      skillsLine: 'Auditing, Company law, Mergers and FDI'
    },
    {
      id: 'saved-rs',
      initials: 'RS',
      name: 'Rajesh Sharma',
      roleCityLine: 'Chartered Accountant, Hyderabad',
      skillsLine: 'Taxation, Auditing, Accounting, Virtual CFO, Registrations'
    }
  ]);

  // ---------------- ACCOUNT STATE ----------------
  const [accountName, setAccountName] = useState(
    currentUser.fullName === 'Guest Visitor' ? 'Meera Iyer' : currentUser.fullName || 'Meera Iyer'
  );
  const [accountPhone, setAccountPhone] = useState(currentUser.phone || '+91 90000 00000');
  const [accountEmail, setAccountEmail] = useState(
    currentUser.email === 'customer@taxdestinations.in'
      ? 'meera@example.com'
      : currentUser.email || 'meera@example.com'
  );
  const [accountCity, setAccountCity] = useState('Hyderabad');
  const [accountCompany, setAccountCompany] = useState(
    currentUser.companyName || 'Solenis GSS India Pvt Ltd'
  );
  const [accountGst, setAccountGst] = useState('');
  const [notifyPrefs, setNotifyPrefs] = useState<Record<string, boolean>>({
    'A professional responds': true,
    'I get a message': true,
    'An invitation is declined': false
  });

  // ---------------- NEW REQUEST FORM STATE ----------------
  const [newCatId, setNewCatId] = useState<string>('taxation');
  const [newService, setNewService] = useState<string>('GST returns');
  const [newBudget, setNewBudget] = useState<string>('');
  const [newDetails, setNewDetails] = useState<string>('');
  const [inviteTargetName, setInviteTargetName] = useState<string>('Rajesh Sharma');
  const [sendToMode, setSendToMode] = useState<'ALL' | 'SPECIFIC'>('ALL');

  const filteredRequests = requests.filter((r) => r.statusTab === requestFilterTab);
  const selectedRequest =
    filteredRequests.find((r) => r.id === selectedRequestId) || filteredRequests[0];

  const openCount = requests.filter((r) => r.statusTab === 'OPEN').length;
  const inProgressCount = requests.filter((r) => r.statusTab === 'IN_PROGRESS').length;
  const closedCount = requests.filter((r) => r.statusTab === 'CLOSED').length;

  const newResponsesCount = requests.reduce(
    (sum, r) =>
      sum +
      (r.statusTab === 'OPEN'
        ? r.proposals.filter((p) => p.status === 'PENDING').length
        : 0),
    0
  );
  const unreadMessagesCount = threads.filter((t) => t.unread).length;

  const activeCategoryMeta =
    SERVICE_CATEGORIES.find((c) => c.id === newCatId) || SERVICE_CATEGORIES[0];

  const openMessagesWith = (name: string, subtitle: string, initialMsg?: string) => {
    const initials = name
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const existing = threads.find((t) => t.name === name);
    if (existing) {
      if (initialMsg) {
        setThreads((prev) =>
          prev.map((t) =>
            t.id === existing.id
              ? { ...t, unread: false, messages: [...t.messages, { fromMe: true, text: initialMsg }] }
              : t
          )
        );
      }
      setSelectedThreadId(existing.id);
    } else {
      const newId = `cust-thr-${Date.now()}`;
      setThreads((prev) => [
        {
          id: newId,
          initials,
          name,
          subtitle,
          unread: false,
          messages: initialMsg ? [{ fromMe: true, text: initialMsg }] : []
        },
        ...prev
      ]);
      setSelectedThreadId(newId);
    }
    setActiveTab('MESSAGES');
  };

  const handleAcceptProposal = (requestId: string, proposal: CustomerProposal) => {
    setRequests((prev) =>
      prev.map((req) =>
        req.id === requestId
          ? {
              ...req,
              statusTab: 'IN_PROGRESS',
              subtitle: `With ${proposal.professionalName}`,
              badgeText: 'Accepted',
              badgeTone: 'green',
              assignedProfessional: proposal.professionalName,
              proposals: req.proposals.map((p) =>
                p.id === proposal.id ? { ...p, status: 'ACCEPTED' } : p
              )
            }
          : req
      )
    );
    setRequestFilterTab('IN_PROGRESS');
    setSelectedRequestId(requestId);
    showToast(`Accepted ${proposal.professionalName}'s proposal. Moved to In progress.`);
  };

  const handleDeclineProposal = (requestId: string, proposalId: string) => {
    setRequests((prev) =>
      prev.map((req) =>
        req.id === requestId
          ? {
              ...req,
              badgeText: 'Waiting',
              badgeTone: 'amber',
              proposals: req.proposals.map((p) =>
                p.id === proposalId ? { ...p, status: 'DECLINED' } : p
              )
            }
          : req
      )
    );
    showToast('Response declined.');
  };

  const handleMoveStatus = (
    requestId: string,
    nextTab: RequestTabFilter,
    badgeText: string,
    badgeTone: CustomerRequestItem['badgeTone'],
    toastText: string
  ) => {
    setRequests((prev) =>
      prev.map((req) =>
        req.id === requestId ? { ...req, statusTab: nextTab, badgeText, badgeTone } : req
      )
    );
    setRequestFilterTab(nextTab);
    setSelectedRequestId(requestId);
    showToast(toastText);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const activeThr = threads.find((t) => t.id === selectedThreadId) || threads[0];
    if (!msgInput.trim() || !activeThr) return;
    const text = msgInput.trim();
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThr.id
          ? { ...t, unread: false, messages: [...t.messages, { fromMe: true, text }] }
          : t
      )
    );
    setMsgInput('');
  };

  const handleSubmitNewRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `cust-req-${Date.now()}`;
    const targetSubtitle =
      sendToMode === 'SPECIFIC'
        ? `Invited ${inviteTargetName}`
        : 'Sent to all matching professionals';

    const createdReq: CustomerRequestItem = {
      id: newId,
      title: newService,
      categoryId: newCatId,
      subtitle: targetSubtitle,
      statusTab: 'OPEN',
      badgeText: 'Waiting',
      badgeTone: 'amber',
      budget: newBudget.trim() || 'Not added',
      city: accountCity || 'Hyderabad',
      details:
        newDetails.trim() ||
        `Looking for a verified ${activeCategoryMeta.label.toLowerCase()} professional for ${newService.toLowerCase()}.`,
      proposals: []
    };

    const mappedServiceType =
      newCatId === 'virtual-cfo'
        ? 'Virtual CFO'
        : newCatId === 'auditing'
        ? 'Internal Auditor'
        : newCatId === 'company-law' || newCatId === 'mergers'
        ? 'ROC Compliance Specialist'
        : newCatId === 'taxation'
        ? 'GST Consultant'
        : 'Taxation Advisor';

    setRequests((prev) => [createdReq, ...prev]);
    addServiceRequirement({
      serviceType: mappedServiceType,
      industry: activeCategoryMeta.label,
      location: accountCity || 'Hyderabad',
      budgetDisplay: newBudget.trim() || 'Negotiable',
      description: `${newService}: ${createdReq.details}`
    });

    setActiveTab('REQUESTS');
    setRequestFilterTab('OPEN');
    setSelectedRequestId(newId);
    setNewBudget('');
    setNewDetails('');
    setSendToMode('ALL');
    showToast(`Request "${newService}" sent.`);
  };

  const getBadgeClasses = (tone: CustomerRequestItem['badgeTone']) => {
    switch (tone) {
      case 'lavender':
        return 'bg-[#EDE9FE] text-[#5B21B6]';
      case 'amber':
        return 'bg-[#FEF3C7] text-[#92400E]';
      case 'green':
        return 'bg-[#DCFCE7] text-[#065F46]';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  const navItems: Array<{
    key: CustomerNavTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      key: 'REQUESTS',
      label: 'Requests',
      icon: <Briefcase className="w-4 h-4" />,
      badge: newResponsesCount > 0 ? newResponsesCount : undefined
    },
    {
      key: 'MESSAGES',
      label: 'Messages',
      icon: <Mail className="w-4 h-4" />,
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined
    },
    { key: 'SAVED', label: 'Saved', icon: <Star className="w-4 h-4" /> },
    { key: 'ACCOUNT', label: 'Account', icon: <UserIcon className="w-4 h-4" /> }
  ];

  const selectedThread = threads.find((t) => t.id === selectedThreadId) || threads[0];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#FAFAFF] text-[#150B42] font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-[240px] lg:w-[252px] md:fixed md:inset-y-0 md:left-0 bg-[#150B42] text-white flex-col justify-between p-5 z-30">
        <div>
          <Link href="/" className="flex items-center gap-2.5 mb-6">
            <span className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#2563EB] via-[#38BDF8] to-[#818CF8] flex items-center justify-center font-black text-sm tracking-tight text-white shadow-inner">
              TD
            </span>
            <span className="text-[17px] font-bold tracking-tight text-white">Tax Destinations</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setSendToMode('ALL');
              setActiveTab('NEW_REQUEST');
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-white text-[#150B42] font-semibold text-sm flex items-center justify-center gap-1.5 hover:bg-slate-100 transition-colors shadow-sm cursor-pointer mb-6"
          >
            <Plus className="w-4 h-4 stroke-[2.4]" />
            New request
          </button>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive =
                activeTab === item.key ||
                (activeTab === 'NEW_REQUEST' && item.key === 'REQUESTS');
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
          <p className="text-sm font-bold text-white truncate">{accountName}</p>
          <p className="text-xs text-white/75 truncate mt-0.5">{accountCompany}</p>
          <div className="flex items-center gap-4 mt-3 text-xs text-white/75">
            <Link href="/login" className="hover:text-white transition-colors">
              Switch role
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
        <Link href="/" className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#2563EB] via-[#38BDF8] to-[#818CF8] flex items-center justify-center font-black text-xs text-white">
            TD
          </span>
          <span className="text-sm font-bold leading-tight">Tax Destinations</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSendToMode('ALL');
              setActiveTab('NEW_REQUEST');
            }}
            className="px-3 py-1.5 rounded-lg bg-white text-[#150B42] text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="p-2 rounded-lg bg-white/10 text-white cursor-pointer"
            aria-label="Toggle customer navigation"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Nav Strip */}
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
                <span className="px-1.5 rounded bg-[#FBBF24] text-[#150B42] text-[10px] font-bold">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-[#150B42] text-white px-4 py-3 border-b border-white/15 flex items-center justify-between text-xs">
          <div>
            <p className="font-semibold">{accountName}</p>
            <p className="text-white/70">{accountCompany}</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-white/80 hover:text-white">
              Switch role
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

      {/* Main Workspace */}
      <main className="flex-1 md:ml-[240px] lg:ml-[252px] p-5 sm:p-8 lg:px-10 lg:py-8 max-w-[1160px]">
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

        {/* ==================== 1. MY REQUESTS ==================== */}
        {activeTab === 'REQUESTS' && (
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#150B42] mb-5">
              My requests
            </h1>

            {/* Underline Status Tabs */}
            <div className="flex items-center gap-6 border-b border-slate-200 mb-6">
              {(
                [
                  { key: 'OPEN', label: openCount > 0 ? `Open ${openCount}` : 'Open' },
                  {
                    key: 'IN_PROGRESS',
                    label: inProgressCount > 0 ? `In progress ${inProgressCount}` : 'In progress'
                  },
                  { key: 'CLOSED', label: closedCount > 0 ? `Closed ${closedCount}` : 'Closed' }
                ] as Array<{ key: RequestTabFilter; label: string }>
              ).map((tab) => {
                const active = requestFilterTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setRequestFilterTab(tab.key);
                      const first = requests.find((r) => r.statusTab === tab.key);
                      if (first) setSelectedRequestId(first.id);
                    }}
                    className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#6D28D9] text-[#150B42]'
                        : 'border-transparent text-slate-500 hover:text-[#150B42]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {filteredRequests.length === 0 ? (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center">
                <p className="text-sm font-semibold text-[#150B42]">
                  No requests in this section yet.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSendToMode('ALL');
                    setActiveTab('NEW_REQUEST');
                  }}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold cursor-pointer"
                >
                  Create a new request
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Requests List */}
                <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-3 space-y-2 shadow-xs">
                  {filteredRequests.map((req) => {
                    const isSelected = selectedRequest?.id === req.id;
                    const cat =
                      SERVICE_CATEGORIES.find((c) => c.id === req.categoryId) ||
                      SERVICE_CATEGORIES[0];
                    return (
                      <button
                        key={req.id}
                        type="button"
                        onClick={() => setSelectedRequestId(req.id)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-[#F3EEFF] border-[#DDD6FE]'
                            : 'bg-white border-transparent hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl ${cat.bg} ${cat.color} flex items-center justify-center shrink-0`}
                          >
                            {renderCategoryIcon(cat.id, 'w-5 h-5')}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-[14px] text-[#150B42] truncate">
                              {req.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 truncate">{req.subtitle}</p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 px-2.5 py-1 rounded-md text-[11px] font-semibold ${getBadgeClasses(
                            req.badgeTone
                          )}`}
                        >
                          {req.badgeText}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Selected Request Details */}
                {selectedRequest && (
                  <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
                    {(() => {
                      const cat =
                        SERVICE_CATEGORIES.find((c) => c.id === selectedRequest.categoryId) ||
                        SERVICE_CATEGORIES[0];
                      const activeProposals = selectedRequest.proposals.filter(
                        (p) => p.status !== 'DECLINED'
                      );
                      const firstName = selectedRequest.assignedProfessional?.split(' ')[0] || 'Professional';

                      return (
                        <>
                          <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100">
                            <div className="flex items-start gap-3.5">
                              <div
                                className={`w-12 h-12 rounded-xl ${cat.bg} ${cat.color} flex items-center justify-center shrink-0`}
                              >
                                {renderCategoryIcon(cat.id, 'w-5 h-5')}
                              </div>
                              <div>
                                <h2 className="text-xl font-extrabold text-[#150B42] leading-tight">
                                  {selectedRequest.title}
                                </h2>
                                <p className="text-sm text-slate-500 mt-0.5">
                                  {selectedRequest.subtitle}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`shrink-0 px-2.5 py-1 rounded-md text-xs font-semibold ${getBadgeClasses(
                                selectedRequest.badgeTone
                              )}`}
                            >
                              {selectedRequest.badgeText}
                            </span>
                          </div>

                          <div className="divide-y divide-slate-100 text-sm">
                            <div className="py-3.5 flex items-start gap-6">
                              <span className="w-28 shrink-0 text-slate-500">Budget</span>
                              <span className="font-bold text-[#150B42]">
                                {selectedRequest.budget}
                              </span>
                            </div>
                            <div className="py-3.5 flex items-start gap-6">
                              <span className="w-28 shrink-0 text-slate-500">City</span>
                              <span className="font-bold text-[#150B42]">
                                {selectedRequest.city}
                              </span>
                            </div>
                            <div className="py-3.5 flex items-start gap-6">
                              <span className="w-28 shrink-0 text-slate-500">What you need</span>
                              <span className="font-bold text-[#150B42]">
                                {selectedRequest.details}
                              </span>
                            </div>
                          </div>

                          {/* OPEN tab proposals */}
                          {selectedRequest.statusTab === 'OPEN' && (
                            <div className="mt-5 pt-4 border-t border-slate-100">
                              <p className="text-sm font-bold text-[#150B42] mb-3">
                                {activeProposals.length > 0
                                  ? `${activeProposals.length} response${
                                      activeProposals.length > 1 ? 's' : ''
                                    }`
                                  : 'Waiting for responses'}
                              </p>

                              {activeProposals.length > 0 ? (
                                <div className="space-y-3">
                                  {activeProposals.map((prop) => (
                                    <div
                                      key={prop.id}
                                      className="p-4 rounded-xl border border-slate-200 bg-white space-y-3"
                                    >
                                      <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                          <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#4C1D95] font-bold text-xs flex items-center justify-center shrink-0">
                                            {prop.initials}
                                          </div>
                                          <div>
                                            <p className="text-sm font-bold text-[#150B42] flex items-center gap-1">
                                              {prop.professionalName}
                                              <BadgeCheck className="w-4 h-4 text-[#0D9488]" />
                                            </p>
                                            <p className="text-xs text-slate-500">
                                              {prop.qualificationLine}
                                            </p>
                                          </div>
                                        </div>
                                        <span className="text-sm font-bold text-[#150B42] whitespace-nowrap">
                                          {prop.priceDisplay}
                                        </span>
                                      </div>

                                      <p className="text-sm text-[#150B42] leading-relaxed">
                                        {prop.note}
                                      </p>

                                      <div className="flex items-center gap-2.5">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleAcceptProposal(selectedRequest.id, prop)
                                          }
                                          className="px-5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors cursor-pointer"
                                        >
                                          Accept
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleDeclineProposal(selectedRequest.id, prop.id)
                                          }
                                          className="px-5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#150B42] text-sm font-semibold transition-colors cursor-pointer"
                                        >
                                          Decline
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-sm text-slate-500">
                                  Verified professionals matching your request will respond here shortly.
                                </p>
                              )}

                              <div className="mt-5 pt-4 border-t border-slate-100">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleMoveStatus(
                                      selectedRequest.id,
                                      'CLOSED',
                                      'Closed',
                                      'slate',
                                      `Request "${selectedRequest.title}" closed.`
                                    )
                                  }
                                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#150B42] cursor-pointer"
                                >
                                  Close request
                                </button>
                              </div>
                            </div>
                          )}

                          {/* IN PROGRESS banner & actions */}
                          {selectedRequest.statusTab === 'IN_PROGRESS' && (
                            <div className="mt-5 space-y-4">
                              <div className="px-4 py-3 rounded-xl bg-[#ECFDF5] text-[#065F46] text-sm font-semibold flex items-center gap-2">
                                <Check className="w-4 h-4 stroke-[2.4]" />
                                {firstName} is working with you on this.
                              </div>

                              <div className="flex flex-wrap items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    openMessagesWith(
                                      selectedRequest.assignedProfessional || 'Vikramaditya Rao',
                                      selectedRequest.title
                                    )
                                  }
                                  className="px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors cursor-pointer"
                                >
                                  Open messages
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleMoveStatus(
                                      selectedRequest.id,
                                      'CLOSED',
                                      'Finished',
                                      'slate',
                                      `Request "${selectedRequest.title}" marked as finished.`
                                    )
                                  }
                                  className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#150B42] text-sm font-semibold transition-colors cursor-pointer"
                                >
                                  Mark as finished
                                </button>
                              </div>
                            </div>
                          )}

                          {/* CLOSED state */}
                          {selectedRequest.statusTab === 'CLOSED' && (
                            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                              <span className="text-sm text-slate-500">
                                This request is closed.
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleMoveStatus(
                                    selectedRequest.id,
                                    'OPEN',
                                    'Waiting',
                                    'amber',
                                    `Request "${selectedRequest.title}" reopened.`
                                  )
                                }
                                className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#150B42] cursor-pointer"
                              >
                                Reopen request
                              </button>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==================== 2. MESSAGES ==================== */}
        {activeTab === 'MESSAGES' && (
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#150B42] mb-6">
              Messages
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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
                        setThreads((prev) =>
                          prev.map((item) =>
                            item.id === thr.id ? { ...item, unread: false } : item
                          )
                        );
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
                        <p className="font-bold text-[15px] text-[#150B42] truncate">{thr.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">{latestText}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedThread && (
                <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs flex flex-col">
                  <div className="pb-4 border-b border-slate-100">
                    <h2 className="text-lg font-extrabold text-[#150B42]">{selectedThread.name}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">{selectedThread.subtitle}</p>
                  </div>

                  <div className="py-5 space-y-3 min-h-[150px]">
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

        {/* ==================== 3. SAVED PROFESSIONALS ==================== */}
        {activeTab === 'SAVED' && (
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#150B42] mb-6">
              Saved professionals
            </h1>

            {savedPros.length === 0 ? (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center">
                <p className="text-sm font-semibold text-[#150B42]">No saved professionals yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {savedPros.map((pro) => (
                  <div
                    key={pro.id}
                    className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#EDE9FE] text-[#4C1D95] font-bold text-sm flex items-center justify-center shrink-0">
                        {pro.initials}
                      </div>
                      <div>
                        <p className="text-[16px] font-extrabold text-[#150B42] flex items-center gap-1.5">
                          {pro.name}
                          <BadgeCheck className="w-4 h-4 text-[#0D9488]" />
                        </p>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                          {pro.roleCityLine}
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-[#150B42] mt-1.5">
                          {pro.skillsLine}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => {
                          setSavedPros((prev) => prev.filter((item) => item.id !== pro.id));
                          showToast(`Removed ${pro.name} from saved professionals.`);
                        }}
                        className="text-sm font-semibold text-slate-600 hover:text-[#150B42] transition-colors cursor-pointer"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setInviteTargetName(pro.name);
                          setSendToMode('SPECIFIC');
                          setActiveTab('NEW_REQUEST');
                        }}
                        className="px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Invite
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== 4. ACCOUNT ==================== */}
        {activeTab === 'ACCOUNT' && (
          <div className="max-w-[780px]">
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#150B42] mb-6">
              Account
            </h1>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                showToast('Account settings saved.');
              }}
              className="space-y-5"
            >
              {/* Your details */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-4">
                <h2 className="text-[16px] font-extrabold text-[#150B42]">Your details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Full name
                    </label>
                    <input
                      type="text"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={accountPhone}
                      onChange={(e) => setAccountPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Email
                    </label>
                    <input
                      type="email"
                      value={accountEmail}
                      onChange={(e) => setAccountEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      City
                    </label>
                    <input
                      type="text"
                      value={accountCity}
                      onChange={(e) => setAccountCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>
                </div>
              </div>

              {/* Company */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-4">
                <h2 className="text-[16px] font-extrabold text-[#150B42]">Company</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Company name
                    </label>
                    <input
                      type="text"
                      value={accountCompany}
                      onChange={(e) => setAccountCompany(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      GST number (optional)
                    </label>
                    <input
                      type="text"
                      value={accountGst}
                      onChange={(e) => setAccountGst(e.target.value)}
                      placeholder="For example, 36AAACX1234F1Z9"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                    />
                  </div>
                </div>
              </div>

              {/* Tell me when */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-3">
                <h2 className="text-[16px] font-extrabold text-[#150B42]">Tell me when</h2>
                <div className="flex flex-wrap gap-2.5">
                  {Object.keys(notifyPrefs).map((label) => {
                    const active = notifyPrefs[label];
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() =>
                          setNotifyPrefs((prev) => ({ ...prev, [label]: !prev[label] }))
                        }
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#150B42] text-white border-[#150B42]'
                            : 'bg-white text-[#150B42] border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors cursor-pointer shadow-xs"
              >
                Save changes
              </button>
            </form>
          </div>
        )}

        {/* ==================== 5. NEW REQUEST ==================== */}
        {activeTab === 'NEW_REQUEST' && (
          <div className="max-w-[780px]">
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#150B42] mb-6">
              New request
            </h1>

            <form
              onSubmit={handleSubmitNewRequest}
              className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-5"
            >
              <div>
                <label className="block text-sm font-bold text-[#150B42] mb-3">
                  What do you need help with?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {SERVICE_CATEGORIES.map((cat) => {
                    const active = newCatId === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setNewCatId(cat.id);
                          setNewService(cat.services[0]);
                        }}
                        className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                          active
                            ? 'border-[#6D28D9] ring-1 ring-[#6D28D9]/30 bg-[#FAFAFF]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg ${cat.bg} ${cat.color} flex items-center justify-center shrink-0`}
                        >
                          {renderCategoryIcon(cat.id, 'w-4 h-4')}
                        </span>
                        <span className="text-xs font-bold text-[#150B42] leading-tight">
                          {cat.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Service
                  </label>
                  <select
                    value={newService}
                    onChange={(e) => setNewService(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#150B42] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                  >
                    {activeCategoryMeta.services.map((srv) => (
                      <option key={srv} value={srv}>
                        {srv}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Budget (optional)
                  </label>
                  <input
                    type="text"
                    value={newBudget}
                    onChange={(e) => setNewBudget(e.target.value)}
                    placeholder="₹ a month or for the project"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Details
                </label>
                <textarea
                  rows={4}
                  value={newDetails}
                  onChange={(e) => setNewDetails(e.target.value)}
                  placeholder="Company size, work needed and any deadline"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-[#150B42] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/25 focus:border-[#6D28D9]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">
                  Send to
                </label>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSendToMode('ALL')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                      sendToMode === 'ALL'
                        ? 'bg-[#150B42] text-white border-[#150B42]'
                        : 'bg-white text-[#150B42] border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    All matching professionals
                  </button>
                  <button
                    type="button"
                    onClick={() => setSendToMode('SPECIFIC')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                      sendToMode === 'SPECIFIC'
                        ? 'bg-[#150B42] text-white border-[#150B42]'
                        : 'bg-white text-[#150B42] border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    Only {inviteTargetName}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4 pt-1">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Send request
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('REQUESTS')}
                  className="px-3 py-2 text-sm font-semibold text-slate-600 hover:text-[#150B42] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
