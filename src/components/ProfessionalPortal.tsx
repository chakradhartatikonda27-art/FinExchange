'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import {
  Layers,
  Briefcase,
  MessageSquareText,
  Mail,
  User as UserIcon,
  Plus,
  Pencil,
  ShieldCheck,
  Search,
  X,
  Check,
  Upload,
  Receipt,
  FileSearch,
  BarChart3,
  BookOpen,
  Landmark,
  TrendingUp,
  Handshake,
  BadgeCheck
} from 'lucide-react';

type ProfNavTab = 'SERVICES' | 'WORK' | 'QUESTIONS' | 'MESSAGES' | 'PROFILE';
type WorkSubTab = 'OPEN_WORK' | 'INVITATIONS' | 'RESPONDED';
type ChargeModel = 'Fixed fee' | 'Monthly' | 'Hourly' | 'On request';

interface ServiceItem {
  id: string;
  areaId: string;
  name: string;
  chargeType: ChargeModel;
  feeAmount: string;
  timeNeeded: string;
  included: string;
  shown: boolean;
}

interface AreaCatalog {
  id: string;
  label: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  panelTint: string;
  services: string[];
}

const SERVICE_CATALOG: AreaCatalog[] = [
  {
    id: 'taxation',
    label: 'Taxation',
    icon: Receipt,
    iconBg: 'bg-[#EFEAFE]',
    iconColor: 'text-[#532BE2]',
    panelTint: 'bg-[#F5F2FE]',
    services: [
      'GST returns',
      'GST audit & reconciliation',
      'Income tax filing',
      'TDS compliance',
      'Transfer pricing',
      'Tax litigation & appeals',
      'International taxation'
    ]
  },
  {
    id: 'auditing',
    label: 'Auditing',
    icon: FileSearch,
    iconBg: 'bg-[#C9ECE3]',
    iconColor: 'text-[#0E8875]',
    panelTint: 'bg-[#EDF9F5]',
    services: [
      'Secretarial audit',
      'Statutory audit',
      'Internal audit',
      'Tax audit (44AB)',
      'Cost audit',
      'Concurrent bank audit'
    ]
  },
  {
    id: 'mis',
    label: 'MIS and reporting',
    icon: BarChart3,
    iconBg: 'bg-[#DFECFD]',
    iconColor: 'text-[#2E74D8]',
    panelTint: 'bg-[#EFF5FE]',
    services: [
      'Monthly MIS reports',
      'Management dashboards',
      'Budgets and forecasts',
      'Cash flow reports',
      'Cost and margin reports',
      'Investor reports'
    ]
  },
  {
    id: 'accounting',
    label: 'Accounting',
    icon: BookOpen,
    iconBg: 'bg-[#FBEBC2]',
    iconColor: 'text-[#B47B08]',
    panelTint: 'bg-[#FDF8EA]',
    services: [
      'Monthly bookkeeping',
      'Ind AS financial statements',
      'Inventory & cost accounting',
      'Fixed asset register',
      'Year-end finalization'
    ]
  },
  {
    id: 'company-law',
    label: 'Company law',
    icon: Landmark,
    iconBg: 'bg-[#EFEAFE]',
    iconColor: 'text-[#532BE2]',
    panelTint: 'bg-[#F5F2FE]',
    services: [
      'Annual ROC filings',
      'SEBI compliance',
      'Board meetings and minutes',
      'Share allotment & ESOPs',
      'Charge creation & satisfaction'
    ]
  },
  {
    id: 'vcfo',
    label: 'Virtual CFO',
    icon: TrendingUp,
    iconBg: 'bg-[#DFECFD]',
    iconColor: 'text-[#2E74D8]',
    panelTint: 'bg-[#EFF5FE]',
    services: [
      'Monthly Virtual CFO retainer',
      'Fundraising readiness',
      'Working capital optimization',
      'Board deck advisory'
    ]
  },
  {
    id: 'mergers',
    label: 'Mergers and FDI',
    icon: Handshake,
    iconBg: 'bg-[#C9ECE3]',
    iconColor: 'text-[#0E8875]',
    panelTint: 'bg-[#EDF9F5]',
    services: [
      'NCLT merger petitions',
      'FDI reporting',
      'FEMA FC-GPR filings',
      'Due diligence support'
    ]
  },
  {
    id: 'registrations',
    label: 'Registrations',
    icon: BadgeCheck,
    iconBg: 'bg-[#FBEBC2]',
    iconColor: 'text-[#B47B08]',
    panelTint: 'bg-[#FDF8EA]',
    services: [
      'Pvt Ltd incorporation',
      'LLP incorporation',
      'GST registration',
      'MSME & IEC registration',
      'Section 8 NGO setup'
    ]
  }
];

const INITIAL_PROF_SERVICES: ServiceItem[] = [
  {
    id: 'ps-1',
    areaId: 'auditing',
    name: 'Secretarial audit',
    chargeType: 'Fixed fee',
    feeAmount: '75,000',
    timeNeeded: '3 weeks',
    included: 'Audit of company records, with a signed report.',
    shown: true
  },
  {
    id: 'ps-2',
    areaId: 'company-law',
    name: 'Annual ROC filings',
    chargeType: 'Fixed fee',
    feeAmount: '15,000',
    timeNeeded: '1 week',
    included: 'MGT-7, AOC-4 and DIR-3 KYC annual compliance filings.',
    shown: true
  },
  {
    id: 'ps-3',
    areaId: 'company-law',
    name: 'SEBI compliance',
    chargeType: 'Monthly',
    feeAmount: '40,000',
    timeNeeded: 'Ongoing',
    included: 'LODR quarterly disclosures and stock exchange filings.',
    shown: true
  },
  {
    id: 'ps-4',
    areaId: 'company-law',
    name: 'Board meetings and minutes',
    chargeType: 'Monthly',
    feeAmount: '20,000',
    timeNeeded: 'Ongoing',
    included: 'Agenda circulation, resolutions drafting, and statutory registers.',
    shown: true
  },
  {
    id: 'ps-5',
    areaId: 'mergers',
    name: 'NCLT merger petitions',
    chargeType: 'On request',
    feeAmount: '',
    timeNeeded: '',
    included: 'End-to-end NCLT scheme filing and regulatory representation.',
    shown: true
  },
  {
    id: 'ps-6',
    areaId: 'mergers',
    name: 'FDI reporting',
    chargeType: 'Fixed fee',
    feeAmount: '25,000',
    timeNeeded: '1 week',
    included: 'RBI FIRMS portal FC-GPR / FC-TRS filings.',
    shown: true
  }
];

interface WorkItem {
  id: string;
  title: string;
  clientName: string;
  feeShort: string;
  feeFull: string;
  workType: string;
  needsQual: string;
  subtitle: string;
  location: string;
  description: string;
  isInvitation?: boolean;
}

const INITIAL_WORK_ITEMS: WorkItem[] = [
  {
    id: 'wrk-1',
    title: 'Virtual CFO',
    clientName: 'Anand Varma (Angel Investor)',
    feeShort: '₹1.2 lakh',
    feeFull: '₹1.2 lakh a month',
    workType: 'Retainer',
    needsQual: 'CA',
    subtitle: 'Needs CA, retainer',
    location: 'Hyderabad',
    description: 'Seeking a qualified CA for a monthly Virtual CFO engagement covering investor MIS reporting, cash flow modeling, and GST/TDS oversight.'
  },
  {
    id: 'wrk-2',
    title: 'GST consultant',
    clientName: 'Solenis India Pvt Ltd',
    feeShort: '₹60,000',
    feeFull: '₹60,000 a month',
    workType: 'Retainer',
    needsQual: 'CA or Tax Specialist',
    subtitle: 'Needs CA or tax specialist, retainer',
    location: 'Chennai',
    description: 'Monthly GSTR-1 & 3B audit review, ITC reconciliation under Rule 42/43, and departmental notice replies.'
  },
  {
    id: 'inv-1',
    title: 'Secretarial audit & FEMA advisory',
    clientName: 'Solenis GSS India Pvt Ltd',
    feeShort: '₹75,000',
    feeFull: '₹75,000 a project',
    workType: 'Project',
    needsQual: 'CS',
    subtitle: 'Invited by Meera Iyer • Secretarial audit',
    location: 'Chennai',
    description: 'Direct invitation from Meera Iyer (Solenis GSS India Pvt Ltd) for FY25 secretarial audit and quarterly board compliance.',
    isInvitation: true
  }
];

export const ProfessionalPortal: React.FC = () => {
  const router = useRouter();
  const {
    currentUser,
    logout,
    communityQuestions,
    addCommunityQuestion,
    addCommunityAnswer,
    sharedServiceRequests,
    respondToServiceWork,
    sharedPortalMessages,
    sendPortalMessage
  } = useApp();

  const [activeTab, setActiveTab] = useState<ProfNavTab>('SERVICES');
  const [openToWork, setOpenToWork] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [hydratedProfStorage, setHydratedProfStorage] = useState(false);

  // Services + Add Services + Inline Edit states
  const [myServices, setMyServices] = useState<ServiceItem[]>(INITIAL_PROF_SERVICES);
  const [isAddingServices, setIsAddingServices] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [selectedCatalogAreaId, setSelectedCatalogAreaId] = useState<string>('mis');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [stagedServices, setStagedServices] = useState<{ areaId: string; name: string }[]>([
    { areaId: 'taxation', name: 'GST returns' },
    { areaId: 'mis', name: 'Monthly MIS reports' },
    { areaId: 'mis', name: 'Management dashboards' }
  ]);
  const [customServiceInput, setCustomServiceInput] = useState('');

  // Work Tab states
  const [workSubTab, setWorkSubTab] = useState<WorkSubTab>('OPEN_WORK');
  const [selectedWorkId, setSelectedWorkId] = useState<string>('wrk-1');
  const [workResponseFee, setWorkResponseFee] = useState('');
  const [workResponseMsg, setWorkResponseMsg] = useState('');
  const [respondedWork, setRespondedWork] = useState<Record<string, { fee: string; msg: string }>>({});

  // Questions Tab states
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(communityQuestions[1]?.id || communityQuestions[0]?.id || '');
  const [newAnswerText, setNewAnswerText] = useState('');
  const [isAskModalOpen, setIsAskModalOpen] = useState(false);
  const [askTitle, setAskTitle] = useState('');
  const [askCategory, setAskCategory] = useState<'ROC & Companies Act' | 'GST' | 'Income Tax' | 'Audit'>('ROC & Companies Act');
  const [askBody, setAskBody] = useState('');

  // Messages Tab states (connected via sharedPortalMessages)
  const [readProChannels, setReadProChannels] = useState<string[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState('srv:cust-req-3');
  const [replyInput, setReplyInput] = useState('');

  // Profile & Edit Profile states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profData, setProfData] = useState({
    fullName: currentUser.fullName.replace(/^(CA|CS|CMA)\s+/i, '') || 'Priya Venkatesh',
    firmName: currentUser.companyName || 'PV Secretarial Consultants',
    phone: '+91 90000 00000',
    email: 'priya@example.com',
    designationCode: 'CS' as 'CA' | 'CS' | 'CMA' | 'Finance professional',
    title: 'Practising Company Secretary, FCS',
    membershipNo: currentUser.icaiNumber || 'ICSI-F-10294',
    experience: '7 years',
    cities: ['Chennai'],
    openTo: ['Retainer', 'Project'],
    about: 'Practising CS specialising in secretarial audits, NCLT merger petitions, board advisory and foreign direct investment (FDI) reporting.',
    certificates: [] as string[]
  });
  const [cityInput, setCityInput] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem('taxdestinations_prof_portal_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as {
          myServices?: ServiceItem[];
          openToWork?: boolean;
          profData?: typeof profData;
        };
        if (Array.isArray(parsed.myServices)) setMyServices(parsed.myServices);
        if (typeof parsed.openToWork === 'boolean') setOpenToWork(parsed.openToWork);
        if (parsed.profData) setProfData(parsed.profData);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydratedProfStorage(true);
    }
  }, []);

  useEffect(() => {
    if (!hydratedProfStorage) return;
    try {
      localStorage.setItem(
        'taxdestinations_prof_portal_v1',
        JSON.stringify({ myServices, openToWork, profData })
      );
    } catch {
      // ignore storage errors
    }
  }, [myServices, openToWork, profData, hydratedProfStorage]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const formatServiceFee = (s: ServiceItem) => {
    if (s.chargeType === 'On request' || !s.feeAmount.trim()) return 'On request';
    const unit =
      s.chargeType === 'Monthly'
        ? 'a month'
        : s.chargeType === 'Hourly'
        ? 'an hour'
        : 'a project';
    return `₹${s.feeAmount} ${unit}`;
  };

  // Derived Service Groups
  const populatedAreas = SERVICE_CATALOG.filter(area =>
    myServices.some(s => s.areaId === area.id)
  );
  const unpopulatedAreas = SERVICE_CATALOG.filter(
    area => !myServices.some(s => s.areaId === area.id)
  );

  // Derived Work items (merged with cross-portal sharedServiceRequests)
  const cleanProfName = (profData.fullName || currentUser.fullName)
    .replace(/^(CA|CS|CMA)\s+/i, '')
    .trim()
    .toLowerCase();

  const sharedWorkItems: WorkItem[] = sharedServiceRequests
    .filter(req => {
      if (req.statusTab === 'CLOSED') return false;
      if (req.invitedProfessionalName) {
        return req.invitedProfessionalName.toLowerCase() === cleanProfName;
      }
      return true;
    })
    .map(req => {
      const feeFull = req.budget && req.budget !== 'Not added' ? req.budget : 'Negotiable';
      const feeShort = feeFull.split(' ')[0] || feeFull;
      return {
        id: req.id,
        title: req.title,
        clientName: `${req.customerName} (${req.customerCompany})`,
        feeShort,
        feeFull,
        workType: req.categoryId === 'mis' ? 'Retainer' : 'Project',
        needsQual: req.invitedProfessionalName ? 'CS' : 'CA or Specialist',
        subtitle: req.invitedProfessionalName
          ? `Invited by ${req.customerName} • ${req.city}`
          : `${req.subtitle} • ${req.city}`,
        location: req.city,
        description: req.details,
        isInvitation: Boolean(req.invitedProfessionalName)
      };
    });

  const combinedWorkItems: WorkItem[] = [...sharedWorkItems, ...INITIAL_WORK_ITEMS];

  const derivedRespondedWork: Record<string, { fee: string; msg: string }> = { ...respondedWork };
  sharedServiceRequests.forEach(req => {
    const matchedProp = req.proposals.find(
      p => p.professionalId === currentUser.id || p.professionalName.toLowerCase() === cleanProfName
    );
    if (matchedProp && !derivedRespondedWork[req.id]) {
      derivedRespondedWork[req.id] = {
        fee: matchedProp.priceDisplay,
        msg: matchedProp.note
      };
    }
  });

  const openWorkList = combinedWorkItems.filter(w => !w.isInvitation && !derivedRespondedWork[w.id]);
  const invitationsList = combinedWorkItems.filter(w => w.isInvitation && !derivedRespondedWork[w.id]);
  const respondedList = combinedWorkItems.filter(w => Boolean(derivedRespondedWork[w.id]));
  const visibleWorkList =
    workSubTab === 'OPEN_WORK'
      ? openWorkList
      : workSubTab === 'INVITATIONS'
      ? invitationsList
      : respondedList;
  const activeWorkItem =
    visibleWorkList.find(w => w.id === selectedWorkId) || visibleWorkList[0] || null;

  // Derived Questions (normalize order so ROC/BEN-2 appears cleanly like screenshot)
  const orderedQuestions = [...communityQuestions].sort((a, b) =>
    a.id === 'q-102' ? -1 : b.id === 'q-102' ? 1 : 0
  );
  const filteredQuestions = orderedQuestions.filter(q => {
    if (selectedCategory === 'ALL') return true;
    return q.category.toLowerCase().includes(selectedCategory.toLowerCase());
  });
  const activeQuestion =
    filteredQuestions.find(q => q.id === selectedQuestionId) || filteredQuestions[0] || null;

  const serviceChannelKeys = Array.from(
    new Set([
      'srv:cust-req-3',
      ...sharedPortalMessages
        .filter(m => m.channelKey.startsWith('srv:'))
        .map(m => m.channelKey)
    ])
  );
  const threads = serviceChannelKeys.map(ch => {
    const msgs = sharedPortalMessages.filter(m => m.channelKey === ch);
    const reqId = ch.replace('srv:', '');
    const req = sharedServiceRequests.find(r => r.id === reqId);
    const customerMsg = msgs.find(m => m.senderRole === 'CUSTOMER');
    const sender = req?.customerName || customerMsg?.senderName || 'Meera Iyer';
    const company = req ? `${req.customerCompany} • ${req.title}` : 'Solenis GSS India Pvt Ltd';
    return {
      id: ch,
      sender,
      company,
      unread: !readProChannels.includes(ch) && msgs.some(m => m.senderRole === 'CUSTOMER'),
      messages: msgs.map(m => ({ fromThem: m.senderRole === 'CUSTOMER', text: m.text }))
    };
  });

  const unreadMessagesCount = threads.filter(t => t.unread).length;
  const activeThread = threads.find(t => t.id === selectedThreadId) || threads[0];

  const getInitials = (name: string) =>
    name
      .replace(/^(CA|CS|CMA)\s+/i, '')
      .split(' ')
      .map(n => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  const toggleStagedService = (areaId: string, name: string) => {
    setStagedServices(prev => {
      const exists = prev.some(s => s.areaId === areaId && s.name === name);
      if (exists) return prev.filter(s => !(s.areaId === areaId && s.name === name));
      return [...prev, { areaId, name }];
    });
  };

  const handleConfirmAddServices = () => {
    const newItems: ServiceItem[] = [];
    stagedServices.forEach(staged => {
      const alreadyHas = myServices.some(
        existing => existing.areaId === staged.areaId && existing.name.toLowerCase() === staged.name.toLowerCase()
      );
      if (!alreadyHas) {
        newItems.push({
          id: `ps-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          areaId: staged.areaId,
          name: staged.name,
          chargeType: 'Fixed fee',
          feeAmount: '25,000',
          timeNeeded: '2 weeks',
          included: `${staged.name} advisory and statutory deliverables.`,
          shown: true
        });
      }
    });
    if (newItems.length > 0) {
      setMyServices(prev => [...prev, ...newItems]);
      showToast(`Added ${newItems.length} new service${newItems.length === 1 ? '' : 's'}`);
    }
    setIsAddingServices(false);
  };

  const handleSendWorkResponse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkItem) return;
    const feeValue = workResponseFee || activeWorkItem.feeFull;
    const msgValue = workResponseMsg || 'Available to discuss and share a structured proposal.';
    setRespondedWork(prev => ({
      ...prev,
      [activeWorkItem.id]: {
        fee: feeValue,
        msg: msgValue
      }
    }));
    if (sharedServiceRequests.some(r => r.id === activeWorkItem.id)) {
      respondToServiceWork({
        requestId: activeWorkItem.id,
        professionalName: profData.fullName,
        qualificationLine: `${profData.title}, ${profData.cities[0] || 'Chennai'}`,
        feeDisplay: feeValue,
        note: msgValue
      });
    }
    setWorkResponseFee('');
    setWorkResponseMsg('');
    showToast(`Response sent for ${activeWorkItem.title}`);
  };

  const handlePostAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || !newAnswerText.trim()) return;
    addCommunityAnswer(activeQuestion.id, newAnswerText.trim());
    setNewAnswerText('');
    showToast('Answer posted to peer thread');
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!askTitle.trim()) return;
    addCommunityQuestion(askTitle.trim(), askCategory, askBody.trim() || askTitle.trim());
    setAskTitle('');
    setAskBody('');
    setIsAskModalOpen(false);
    showToast('Question posted to network');
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyInput.trim() || !activeThread) return;
    const text = replyInput.trim();
    sendPortalMessage(activeThread.id, profData.fullName, 'PROFESSIONAL', text);
    setReadProChannels(prev => (prev.includes(activeThread.id) ? prev : [...prev, activeThread.id]));
    setReplyInput('');
  };

  const navItems: { id: ProfNavTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'SERVICES', label: 'Services', icon: Layers },
    { id: 'WORK', label: 'Work', icon: Briefcase, badge: invitationsList.length > 0 ? invitationsList.length : undefined },
    { id: 'QUESTIONS', label: 'Questions', icon: MessageSquareText },
    { id: 'MESSAGES', label: 'Messages', icon: Mail, badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined },
    { id: 'PROFILE', label: 'My profile', icon: UserIcon }
  ];

  const activeCatalogArea =
    SERVICE_CATALOG.find(a => a.id === selectedCatalogAreaId) || SERVICE_CATALOG[2];

  const searchedCatalogServices = catalogSearch.trim()
    ? SERVICE_CATALOG.flatMap(area =>
        area.services
          .filter(srv => srv.toLowerCase().includes(catalogSearch.trim().toLowerCase()))
          .map(srv => ({ areaId: area.id, areaLabel: area.label, name: srv }))
      )
    : null;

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

          {/* Open to work toggle */}
          <button
            type="button"
            onClick={() => setOpenToWork(prev => !prev)}
            className="w-full px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-between transition-colors"
          >
            <span className="text-xs font-bold text-white">Open to work</span>
            <span
              className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                openToWork ? 'bg-[#0E9F6E] justify-end' : 'bg-white/25 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
            </span>
          </button>

          {/* Navigation */}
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
                    if (item.id === 'SERVICES') setIsAddingServices(false);
                    if (item.id === 'PROFILE') setIsEditingProfile(false);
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
          <div>
            <p className="text-xs font-extrabold text-white truncate">{profData.fullName}</p>
            <p className="text-[11px] text-[#9E97C2] truncate">{profData.firmName}</p>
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
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setOpenToWork(p => !p)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                openToWork ? 'bg-[#0E9F6E] text-white' : 'bg-white/15 text-[#C8C2E6]'
              }`}
            >
              {openToWork ? 'Open to work ✓' : 'Unavailable'}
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
                  if (item.id === 'SERVICES') setIsAddingServices(false);
                  if (item.id === 'PROFILE') setIsEditingProfile(false);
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
              SCREEN 6 & 8: MY SERVICES (+ INLINE EDITOR)
             ------------------------------------------------- */}
          {activeTab === 'SERVICES' && !isAddingServices && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">My services</h1>
                  <p className="text-xs text-[#5D5B76] mt-0.5">
                    {myServices.length} services in {populatedAreas.length} areas
                  </p>
                </div>

                <div className="flex items-center space-x-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingProfile(false);
                      setActiveTab('PROFILE');
                    }}
                    className="px-4 py-2 rounded-lg border border-[#D9D4F0] bg-white hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs transition-colors"
                  >
                    View profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingServices(true)}
                    className="px-4 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs flex items-center space-x-1 shadow-xs transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add services</span>
                  </button>
                </div>
              </div>

              {/* Grouped Service Cards */}
              <div className="space-y-4">
                {populatedAreas.map(area => {
                  const areaServices = myServices.filter(s => s.areaId === area.id);
                  const AreaIcon = area.icon;

                  return (
                    <div
                      key={area.id}
                      className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden shadow-card flex flex-col md:flex-row"
                    >
                      {/* Left tinted summary panel */}
                      <div className={`${area.panelTint} md:w-44 shrink-0 p-5 flex flex-col justify-between`}>
                        <div className="space-y-2.5">
                          <div className={`w-9 h-9 rounded-lg ${area.iconBg} ${area.iconColor} flex items-center justify-center`}>
                            <AreaIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <h2 className="text-xs font-extrabold text-[#170D45]">{area.label}</h2>
                            <p className="text-[11px] text-[#5D5B76]">
                              {areaServices.length} {areaServices.length === 1 ? 'service' : 'services'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Right service rows + Screen 8 inline editor */}
                      <div className="flex-1 divide-y divide-[#F0EEF8]">
                        {areaServices.map(srv => {
                          const isEditingRow = editingServiceId === srv.id;

                          return (
                            <div key={srv.id} className="p-4 sm:px-5 space-y-4">
                              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                                <span className="font-extrabold text-[#170D45] min-w-[160px] flex-1">
                                  {srv.name}
                                </span>

                                <div className="flex items-center space-x-5">
                                  <span className="font-extrabold text-[#170D45] w-28">
                                    {formatServiceFee(srv)}
                                  </span>
                                  <span className="text-[#5D5B76] w-16 hidden sm:inline">
                                    {srv.timeNeeded}
                                  </span>

                                  {/* Shown toggle */}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setMyServices(prev =>
                                        prev.map(x => (x.id === srv.id ? { ...x, shown: !x.shown } : x))
                                      )
                                    }
                                    className="flex items-center space-x-2"
                                  >
                                    <span
                                      className={`w-8 h-4.5 rounded-full p-0.5 transition-colors flex items-center ${
                                        srv.shown ? 'bg-[#0E9F6E] justify-end' : 'bg-[#D9D4F0] justify-start'
                                      }`}
                                    >
                                      <span className="w-3.5 h-3.5 rounded-full bg-white shadow-2xs" />
                                    </span>
                                    <span className="text-[11px] font-semibold text-[#170D45]">
                                      {srv.shown ? 'Shown' : 'Hidden'}
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditingServiceId(isEditingRow ? null : srv.id)
                                    }
                                    className="text-[#5D5B76] hover:text-[#532BE2]"
                                    title="Edit service pricing"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Screen 8 Inline Edit Panel */}
                              {isEditingRow && (
                                <div className="bg-[#FAF9FE] border border-[#E5E2F2] rounded-xl p-4 space-y-4 text-xs">
                                  <div className="space-y-1.5">
                                    <label className="block text-[11px] font-bold text-[#170D45]">
                                      How you charge
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                      {(['Fixed fee', 'Monthly', 'Hourly', 'On request'] as ChargeModel[]).map(model => (
                                        <button
                                          key={model}
                                          type="button"
                                          onClick={() =>
                                            setMyServices(prev =>
                                              prev.map(x =>
                                                x.id === srv.id ? { ...x, chargeType: model } : x
                                              )
                                            )
                                          }
                                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                                            srv.chargeType === model
                                              ? 'bg-[#170D45] border-[#170D45] text-white'
                                              : 'bg-white border-[#D9D4F0] text-[#170D45] hover:bg-[#F6F4FE]'
                                          }`}
                                        >
                                          {model}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                      <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                                        Fee in ₹
                                      </label>
                                      <input
                                        type="text"
                                        disabled={srv.chargeType === 'On request'}
                                        value={srv.feeAmount}
                                        onChange={e =>
                                          setMyServices(prev =>
                                            prev.map(x =>
                                              x.id === srv.id ? { ...x, feeAmount: e.target.value } : x
                                            )
                                          )
                                        }
                                        placeholder="e.g. 75,000"
                                        className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45] disabled:bg-slate-100 focus:border-[#532BE2] focus:outline-none"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                                        Time needed
                                      </label>
                                      <input
                                        type="text"
                                        value={srv.timeNeeded}
                                        onChange={e =>
                                          setMyServices(prev =>
                                            prev.map(x =>
                                              x.id === srv.id ? { ...x, timeNeeded: e.target.value } : x
                                            )
                                          )
                                        }
                                        placeholder="e.g. 3 weeks"
                                        className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                                      />
                                    </div>
                                  </div>

                                  <div>
                                    <label className="block text-[11px] font-bold text-[#170D45] mb-1">
                                      What is included
                                    </label>
                                    <textarea
                                      rows={2}
                                      value={srv.included}
                                      onChange={e =>
                                        setMyServices(prev =>
                                          prev.map(x =>
                                            x.id === srv.id ? { ...x, included: e.target.value } : x
                                          )
                                        )
                                      }
                                      className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                                    />
                                  </div>

                                  <div className="flex items-center space-x-4 pt-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingServiceId(null);
                                        showToast(`Saved ${srv.name}`);
                                      }}
                                      className="px-4 py-1.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs"
                                    >
                                      Done
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMyServices(prev => prev.filter(x => x.id !== srv.id));
                                        setEditingServiceId(null);
                                        showToast(`Removed ${srv.name}`);
                                      }}
                                      className="text-xs font-bold text-rose-600 hover:underline"
                                    >
                                      Remove service
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add another area strip */}
              {unpopulatedAreas.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-extrabold text-[#170D45]">Add another area</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                    {unpopulatedAreas.map(area => {
                      const AreaIcon = area.icon;
                      return (
                        <button
                          key={area.id}
                          type="button"
                          onClick={() => {
                            setSelectedCatalogAreaId(area.id);
                            setIsAddingServices(true);
                          }}
                          className="bg-white rounded-xl border border-[#E7E5F2] hover:border-[#C4B5F7] p-3 flex items-center space-x-2.5 text-left transition-colors shadow-2xs"
                        >
                          <div className={`w-8 h-8 rounded-lg ${area.iconBg} ${area.iconColor} flex items-center justify-center shrink-0`}>
                            <AreaIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <span className="block text-[11px] font-extrabold text-[#170D45] truncate">
                              {area.label}
                            </span>
                            <span className="block text-[10px] text-[#5D5B76]">
                              {area.services.length} services
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 5: ADD SERVICES CATALOG PICKER
             ------------------------------------------------- */}
          {activeTab === 'SERVICES' && isAddingServices && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">Add services</h1>
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-[#7A7792] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={e => setCatalogSearch(e.target.value)}
                    placeholder="Search all services"
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#D9D4F0] text-xs text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[210px_1fr_230px] gap-5 items-start">
                {/* Left Area Menu */}
                <div className="bg-white rounded-2xl border border-[#E7E5F2] p-2 space-y-1 shadow-card">
                  {SERVICE_CATALOG.map(area => {
                    const Icon = area.icon;
                    const isSelected = selectedCatalogAreaId === area.id && !catalogSearch.trim();
                    const stagedCount = stagedServices.filter(s => s.areaId === area.id).length;

                    return (
                      <button
                        key={area.id}
                        type="button"
                        onClick={() => {
                          setSelectedCatalogAreaId(area.id);
                          setCatalogSearch('');
                        }}
                        className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-left text-xs transition-colors ${
                          isSelected ? 'bg-[#EFEAFE] font-extrabold text-[#170D45]' : 'hover:bg-[#FAF9FE] font-semibold text-[#170D45]'
                        }`}
                      >
                        <span className="flex items-center space-x-2.5 min-w-0">
                          <span className={`w-7 h-7 rounded-lg ${area.iconBg} ${area.iconColor} flex items-center justify-center shrink-0`}>
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span className="truncate">{area.label}</span>
                        </span>

                        {stagedCount > 0 && (
                          <span className="w-5 h-5 rounded-full bg-[#532BE2] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {stagedCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Middle Checkboxes Panel */}
                <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-5 shadow-card">
                  {searchedCatalogServices ? (
                    <div className="space-y-4">
                      <h2 className="text-sm font-extrabold text-[#170D45]">
                        Search results ({searchedCatalogServices.length})
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {searchedCatalogServices.map(item => {
                          const checked = stagedServices.some(
                            s => s.areaId === item.areaId && s.name === item.name
                          );
                          return (
                            <button
                              type="button"
                              key={`${item.areaId}-${item.name}`}
                              onClick={() => toggleStagedService(item.areaId, item.name)}
                              className={`p-3 rounded-xl border text-left flex items-center space-x-2.5 transition-all ${
                                checked
                                  ? 'border-[#532BE2] bg-[#FAF8FF]'
                                  : 'border-[#E7E5F2] hover:border-[#C4B5F7]'
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                  checked
                                    ? 'bg-[#532BE2] border-[#532BE2] text-white'
                                    : 'border-[#C8C3E0] bg-white'
                                }`}
                              >
                                {checked && <Check className="w-3 h-3" />}
                              </span>
                              <div>
                                <span className="text-xs font-bold text-[#170D45] block">{item.name}</span>
                                <span className="text-[10px] text-[#5D5B76]">{item.areaLabel}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center space-x-3">
                        <div className={`w-9 h-9 rounded-lg ${activeCatalogArea.iconBg} ${activeCatalogArea.iconColor} flex items-center justify-center shrink-0`}>
                          <activeCatalogArea.icon className="w-4 h-4" />
                        </div>
                        <div>
                          <h2 className="text-sm font-extrabold text-[#170D45]">{activeCatalogArea.label}</h2>
                          <p className="text-[11px] text-[#5D5B76]">{activeCatalogArea.services.length} services</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeCatalogArea.services.map(srvName => {
                          const checked = stagedServices.some(
                            s => s.areaId === activeCatalogArea.id && s.name === srvName
                          );
                          return (
                            <button
                              type="button"
                              key={srvName}
                              onClick={() => toggleStagedService(activeCatalogArea.id, srvName)}
                              className={`p-3 rounded-xl border text-left flex items-center space-x-2.5 transition-all ${
                                checked
                                  ? 'border-[#532BE2] bg-[#FAF8FF]'
                                  : 'border-[#E7E5F2] hover:border-[#C4B5F7]'
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                  checked
                                    ? 'bg-[#532BE2] border-[#532BE2] text-white'
                                    : 'border-[#C8C3E0] bg-white'
                                }`}
                              >
                                {checked && <Check className="w-3 h-3" />}
                              </span>
                              <span className="text-xs font-bold text-[#170D45] leading-snug">
                                {srvName}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Something else */}
                      <div className="pt-3 border-t border-[#F0EEF8] space-y-2 text-xs">
                        <label className="block text-[11px] font-bold text-[#170D45]">Something else</label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={customServiceInput}
                            onChange={e => setCustomServiceInput(e.target.value)}
                            placeholder="Type your own service"
                            className="flex-1 px-3 py-2 rounded-lg border border-[#D9D4F0] text-xs text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (customServiceInput.trim()) {
                                toggleStagedService(activeCatalogArea.id, customServiceInput.trim());
                                setCustomServiceInput('');
                              }
                            }}
                            className="px-4 py-2 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Right Cart Summary */}
                <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-4 shadow-card sticky top-6">
                  <h3 className="text-xs font-extrabold text-[#170D45]">
                    {stagedServices.length} selected
                  </h3>

                  <div className="divide-y divide-[#F0EEF8] text-xs">
                    {stagedServices.map(s => (
                      <div key={`${s.areaId}-${s.name}`} className="py-2 flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#170D45]">{s.name}</span>
                        <button
                          type="button"
                          onClick={() => toggleStagedService(s.areaId, s.name)}
                          className="text-[#7A7792] hover:text-[#170D45] shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleConfirmAddServices}
                      disabled={stagedServices.length === 0}
                      className="w-full py-2.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] disabled:opacity-50 text-white font-bold text-xs transition-colors"
                    >
                      Add {stagedServices.length} {stagedServices.length === 1 ? 'service' : 'services'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddingServices(false)}
                      className="w-full py-1 text-center text-xs font-bold text-[#170D45] hover:text-[#532BE2]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 3: WORK 2-PANE OPPORTUNITY INBOX
             ------------------------------------------------- */}
          {activeTab === 'WORK' && (
            <div className="space-y-5">
              <div className="space-y-3">
                <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">Work</h1>

                <div className="flex items-center space-x-6 text-xs border-b border-[#F0EEF8]">
                  {[
                    { id: 'OPEN_WORK' as WorkSubTab, label: `Open work ${openWorkList.length}` },
                    { id: 'INVITATIONS' as WorkSubTab, label: `Invitations ${invitationsList.length}` },
                    { id: 'RESPONDED' as WorkSubTab, label: `Responded${respondedList.length > 0 ? ` ${respondedList.length}` : ''}` }
                  ].map(tab => {
                    const active = workSubTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setWorkSubTab(tab.id)}
                        className={`pb-2.5 font-bold whitespace-nowrap border-b-2 transition-colors ${
                          active
                            ? 'border-[#532BE2] text-[#532BE2]'
                            : 'border-transparent text-[#5D5B76] hover:text-[#170D45]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
                {/* Left List */}
                <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden divide-y divide-[#F0EEF8] shadow-card">
                  {visibleWorkList.length === 0 ? (
                    <p className="p-6 text-xs text-[#5D5B76] text-center">No opportunities in this tab.</p>
                  ) : (
                    visibleWorkList.map(item => {
                      const isSelected = activeWorkItem?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedWorkId(item.id)}
                          className={`w-full text-left p-4 flex items-center justify-between gap-3 transition-colors ${
                            isSelected ? 'bg-[#EFEAFE]/70' : 'hover:bg-[#FAF9FE]'
                          }`}
                        >
                          <div className="flex items-center space-x-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-[#DFECFD] text-[#2E74D8] flex items-center justify-center shrink-0">
                              <TrendingUp className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-extrabold text-[#170D45] block truncate">
                                {item.title}
                              </span>
                              <span className="text-[11px] text-[#5D5B76] block truncate">
                                {item.subtitle}
                              </span>
                            </div>
                          </div>
                          <span className="text-xs font-extrabold text-[#170D45] shrink-0">
                            {item.feeShort}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Right Detail */}
                {activeWorkItem && (
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-6 space-y-5 shadow-card">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-11 h-11 rounded-xl bg-[#DFECFD] text-[#2E74D8] flex items-center justify-center shrink-0">
                        <TrendingUp className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-[#170D45]">{activeWorkItem.title}</h2>
                        <p className="text-xs text-[#5D5B76]">{activeWorkItem.clientName}</p>
                      </div>
                    </div>

                    {/* Mismatch Notice Banner when client asks for CA while user is CS */}
                    {activeWorkItem.needsQual !== profData.designationCode && (
                      <div className="bg-[#FEF3C7] text-[#78350F] text-xs font-semibold px-4 py-2.5 rounded-xl">
                        The client asked for a {activeWorkItem.needsQual}. You are a {profData.designationCode}.
                      </div>
                    )}

                    <div className="divide-y divide-[#F0EEF8] text-xs border-t border-[#F0EEF8]">
                      <div className="py-2.5 flex items-center">
                        <span className="w-28 text-[#5D5B76] shrink-0">Fee</span>
                        <span className="font-extrabold text-[#170D45]">{activeWorkItem.feeFull}</span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-28 text-[#5D5B76] shrink-0">Work type</span>
                        <span className="font-bold text-[#170D45]">{activeWorkItem.workType}</span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-28 text-[#5D5B76] shrink-0">Needs</span>
                        <span className="font-bold text-[#170D45]">{activeWorkItem.needsQual}</span>
                      </div>
                      <div className="py-2.5 flex items-center">
                        <span className="w-28 text-[#5D5B76] shrink-0">Location</span>
                        <span className="font-bold text-[#170D45]">{activeWorkItem.location}</span>
                      </div>
                    </div>

                    <p className="text-xs text-[#4B4A62] leading-relaxed">
                      {activeWorkItem.description}
                    </p>

                    {derivedRespondedWork[activeWorkItem.id] ? (
                      <div className="bg-[#D9F3E9] text-[#0E7A56] rounded-xl p-4 text-xs space-y-2">
                        {(() => {
                          const matchedReq = sharedServiceRequests.find(r => r.id === activeWorkItem.id);
                          const isAccepted =
                            matchedReq?.statusTab === 'IN_PROGRESS' &&
                            matchedReq.assignedProfessional?.toLowerCase().includes(cleanProfName);
                          return (
                            <>
                              <p className="font-extrabold">
                                {isAccepted
                                  ? `Accepted by client — In progress (${derivedRespondedWork[activeWorkItem.id].fee})`
                                  : `Response sent (${derivedRespondedWork[activeWorkItem.id].fee})`}
                              </p>
                              <p>{derivedRespondedWork[activeWorkItem.id].msg}</p>
                              {isAccepted && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedThreadId(`srv:${activeWorkItem.id}`);
                                    setActiveTab('MESSAGES');
                                  }}
                                  className="px-3.5 py-1.5 rounded-lg bg-[#0E7A56] text-white font-bold text-[11px] hover:bg-[#0B6346] transition-colors"
                                >
                                  Open messages →
                                </button>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    ) : (
                      <form onSubmit={handleSendWorkResponse} className="space-y-3.5 pt-2 border-t border-[#F0EEF8]">
                        <h3 className="text-xs font-extrabold text-[#170D45]">Send your response</h3>
                        <div>
                          <label className="block text-[11px] font-bold text-[#170D45] mb-1">Your fee</label>
                          <input
                            type="text"
                            value={workResponseFee}
                            onChange={e => setWorkResponseFee(e.target.value)}
                            placeholder="₹ a month or for the project"
                            className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-xs text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#170D45] mb-1">Message</label>
                          <textarea
                            rows={3}
                            value={workResponseMsg}
                            onChange={e => setWorkResponseMsg(e.target.value)}
                            placeholder="How you can help"
                            className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-xs text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          className="px-5 py-2.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                        >
                          Send response
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 2: QUESTIONS PEER Q&A
             ------------------------------------------------- */}
          {activeTab === 'QUESTIONS' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">Questions</h1>
                <button
                  type="button"
                  onClick={() => setIsAskModalOpen(true)}
                  className="px-4 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                >
                  Ask a question
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'ROC', label: 'ROC and Companies Act' },
                  { id: 'GST', label: 'GST' }
                ].map(cat => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(active ? 'ALL' : cat.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        active
                          ? 'bg-[#EFEAFE] border-[#532BE2] text-[#532BE2]'
                          : 'bg-white border-[#D9D4F0] text-[#170D45] hover:bg-[#F6F4FE]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
                {/* Left Thread List */}
                <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden divide-y divide-[#F0EEF8] shadow-card">
                  {filteredQuestions.map(q => {
                    const isSelected = activeQuestion?.id === q.id;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setSelectedQuestionId(q.id)}
                        className={`w-full text-left p-4 space-y-1 transition-colors ${
                          isSelected ? 'bg-[#EFEAFE]/70' : 'hover:bg-[#FAF9FE]'
                        }`}
                      >
                        <h3 className="text-xs font-extrabold text-[#170D45] leading-snug">{q.title}</h3>
                        <p className="text-[11px] text-[#5D5B76]">
                          {q.category}, {q.answersCount} {q.answersCount === 1 ? 'answer' : 'answers'}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Right Question & Answers Pane */}
                {activeQuestion && (
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-6 space-y-5 shadow-card">
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-[#532BE2]">{activeQuestion.category}</span>
                      <h2 className="text-base font-extrabold text-[#170D45] leading-snug">
                        {activeQuestion.title}
                      </h2>
                      <p className="text-xs text-[#5D5B76] leading-relaxed">{activeQuestion.content}</p>
                    </div>

                    <div className="divide-y divide-[#F0EEF8] border-t border-[#F0EEF8]">
                      {activeQuestion.answers.map(ans => (
                        <div key={ans.id} className="py-3.5 space-y-1">
                          <span className="text-xs font-extrabold text-[#170D45] block">
                            {ans.authorName.replace(/^(CA|CS|CMA)\s+/i, '')}
                          </span>
                          <p className="text-xs text-[#4B4A62] leading-relaxed">{ans.content}</p>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handlePostAnswer} className="space-y-3 pt-2 border-t border-[#F0EEF8]">
                      <label className="block text-xs font-extrabold text-[#170D45]">Your answer</label>
                      <textarea
                        rows={3}
                        value={newAnswerText}
                        onChange={e => setNewAnswerText(e.target.value)}
                        placeholder="Share your regulatory or practice guidance..."
                        className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-xs text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-2xs transition-colors"
                      >
                        Post answer
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 1: MESSAGES 2-PANE INBOX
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
                          setReadProChannels(prev => (prev.includes(thr.id) ? prev : [...prev, thr.id]));
                        }}
                        className={`w-full text-left p-4 space-y-1 transition-colors ${
                          isSelected ? 'bg-[#EFEAFE]/70' : 'hover:bg-[#FAF9FE]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#170D45]">{thr.sender}</span>
                          {thr.unread && <span className="w-2 h-2 rounded-full bg-[#532BE2]" />}
                        </div>
                        <p className="text-[11px] text-[#5D5B76] line-clamp-1">{lastMsg?.text}</p>
                      </button>
                    );
                  })}
                </div>

                {activeThread && (
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-6 space-y-5 shadow-card">
                    <div className="border-b border-[#F0EEF8] pb-3.5">
                      <h2 className="text-base font-extrabold text-[#170D45]">{activeThread.sender}</h2>
                      <p className="text-xs text-[#5D5B76]">{activeThread.company}</p>
                    </div>

                    <div className="space-y-3 min-h-[120px]">
                      {activeThread.messages.map((m, idx) => (
                        <div key={idx} className={`flex ${m.fromThem ? 'justify-start' : 'justify-end'}`}>
                          <div
                            className={`max-w-md px-4 py-3 rounded-xl text-xs leading-relaxed ${
                              m.fromThem
                                ? 'bg-[#EFEAFE] text-[#170D45]'
                                : 'bg-[#532BE2] text-white'
                            }`}
                          >
                            {m.text}
                          </div>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleSendReply} className="flex items-center space-x-2.5 pt-2">
                      <input
                        type="text"
                        value={replyInput}
                        onChange={e => setReplyInput(e.target.value)}
                        placeholder="Write a reply"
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
              SCREEN 4: MY PROFILE OVERVIEW
             ------------------------------------------------- */}
          {activeTab === 'PROFILE' && !isEditingProfile && (
            <div className="space-y-5">
              {/* Top Indigo Hero + 4-Col White Strip */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] overflow-hidden shadow-card">
                <div className="bg-[#150B42] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#DDD6FB] text-[#532BE2] font-extrabold text-xl flex items-center justify-center shrink-0">
                      {getInitials(profData.fullName)}
                    </div>
                    <div>
                      <h1 className="text-xl font-extrabold text-white">{profData.fullName}</h1>
                      <p className="text-xs text-[#DDD6FB] mt-0.5">{profData.title}</p>
                      <p className="text-xs text-[#9E97C2]">{profData.firmName}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(true)}
                    className="px-4 py-2 rounded-lg bg-white hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs inline-flex items-center space-x-1.5 self-start sm:self-center shadow-2xs transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit profile</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#F0EEF8] text-xs">
                  <div className="p-4">
                    <span className="block text-[11px] text-[#5D5B76]">Membership</span>
                    <span className="font-extrabold text-[#170D45] mt-0.5 flex items-center space-x-1">
                      <span>{profData.membershipNo}</span>
                      <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#0E9F6E] text-white shrink-0">
                        <ShieldCheck className="w-2.5 h-2.5" />
                      </span>
                    </span>
                  </div>
                  <div className="p-4">
                    <span className="block text-[11px] text-[#5D5B76]">Experience</span>
                    <span className="font-extrabold text-[#170D45] block mt-0.5">{profData.experience}</span>
                  </div>
                  <div className="p-4">
                    <span className="block text-[11px] text-[#5D5B76]">Works in</span>
                    <span className="font-extrabold text-[#170D45] block mt-0.5">
                      {profData.cities.join(', ')}
                    </span>
                  </div>
                  <div className="p-4">
                    <span className="block text-[11px] text-[#5D5B76]">Open to</span>
                    <span className="font-extrabold text-[#170D45] block mt-0.5">
                      {profData.openTo.join(', ')}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2-Column Body */}
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 items-start">
                {/* Left Services Card */}
                <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-4 shadow-card">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-[#170D45]">Services</h2>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingServices(false);
                        setActiveTab('SERVICES');
                      }}
                      className="text-xs font-bold text-[#532BE2] hover:underline"
                    >
                      Manage
                    </button>
                  </div>

                  <div className="divide-y divide-[#F0EEF8]">
                    {populatedAreas.map(area => {
                      const shownServices = myServices.filter(s => s.areaId === area.id && s.shown);
                      if (shownServices.length === 0) return null;
                      const Icon = area.icon;

                      return (
                        <div key={area.id} className="py-4 first:pt-1 last:pb-1 flex items-start space-x-3.5">
                          <div className={`w-8 h-8 rounded-lg ${area.iconBg} ${area.iconColor} flex items-center justify-center shrink-0 mt-0.5`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 space-y-1.5 text-xs">
                            <h3 className="font-extrabold text-[#170D45]">{area.label}</h3>
                            {shownServices.map(srv => (
                              <div key={srv.id} className="flex items-center justify-between gap-2 text-[#4B4A62]">
                                <span>{srv.name}</span>
                                <span className="font-semibold text-[#5D5B76] shrink-0">
                                  {formatServiceFee(srv)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Info Cards */}
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-2 shadow-card">
                    <h2 className="text-sm font-extrabold text-[#170D45]">About</h2>
                    <p className="text-xs text-[#4B4A62] leading-relaxed">{profData.about}</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-2.5 shadow-card">
                    <h2 className="text-sm font-extrabold text-[#170D45]">Contact</h2>
                    <div className="divide-y divide-[#F0EEF8] text-xs">
                      <div className="py-2 flex items-center">
                        <span className="w-16 text-[#5D5B76]">Phone</span>
                        <span className="font-bold text-[#170D45]">{profData.phone}</span>
                      </div>
                      <div className="py-2 flex items-center">
                        <span className="w-16 text-[#5D5B76]">Email</span>
                        <span className="font-bold text-[#170D45]">{profData.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-2 shadow-card">
                    <h2 className="text-sm font-extrabold text-[#170D45]">Certificates</h2>
                    {profData.certificates.length === 0 ? (
                      <p className="text-xs text-[#5D5B76]">No certificates added yet.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {profData.certificates.map(cert => (
                          <div key={cert} className="text-xs font-bold text-[#170D45] bg-[#F6F4FE] px-3 py-2 rounded-lg">
                            {cert}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* -------------------------------------------------
              SCREEN 7: EDIT PROFILE FORM
             ------------------------------------------------- */}
          {activeTab === 'PROFILE' && isEditingProfile && (
            <form
              onSubmit={e => {
                e.preventDefault();
                setIsEditingProfile(false);
                showToast('Profile updated cleanly');
              }}
              className="max-w-[600px] mx-auto space-y-4"
            >
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-extrabold text-[#170D45] tracking-tight">Edit profile</h1>
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="text-xs font-bold text-[#5D5B76] hover:text-[#170D45]"
                >
                  Cancel
                </button>
              </div>

              {/* Basics */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3.5 shadow-card">
                <h2 className="text-xs font-extrabold text-[#170D45]">Basics</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-[#170D45] mb-1">Full name</label>
                    <input
                      type="text"
                      value={profData.fullName}
                      onChange={e => setProfData({ ...profData, fullName: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#170D45] mb-1">Firm name</label>
                    <input
                      type="text"
                      value={profData.firmName}
                      onChange={e => setProfData({ ...profData, firmName: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#170D45] mb-1">Phone</label>
                    <input
                      type="tel"
                      value={profData.phone}
                      onChange={e => setProfData({ ...profData, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#170D45] mb-1">Email</label>
                    <input
                      type="email"
                      value={profData.email}
                      onChange={e => setProfData({ ...profData, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Qualification */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3.5 shadow-card text-xs">
                <h2 className="text-xs font-extrabold text-[#170D45]">Qualification</h2>
                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1.5">You are a</label>
                  <div className="flex flex-wrap gap-2">
                    {(['CA', 'CS', 'CMA', 'Finance professional'] as const).map(code => (
                      <button
                        type="button"
                        key={code}
                        onClick={() => setProfData({ ...profData, designationCode: code })}
                        className={`px-3.5 py-1.5 rounded-lg font-bold text-[11px] border transition-colors ${
                          profData.designationCode === code
                            ? 'bg-[#170D45] border-[#170D45] text-white'
                            : 'bg-white border-[#D9D4F0] text-[#170D45] hover:bg-[#F6F4FE]'
                        }`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#170D45] mb-1">Title</label>
                    <input
                      type="text"
                      value={profData.title}
                      onChange={e => setProfData({ ...profData, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#170D45] mb-1">Membership number</label>
                    <input
                      type="text"
                      value={profData.membershipNo}
                      onChange={e => setProfData({ ...profData, membershipNo: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#170D45] mb-1">Experience</label>
                    <input
                      type="text"
                      value={profData.experience}
                      onChange={e => setProfData({ ...profData, experience: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Services link card */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 flex items-center justify-between shadow-card">
                <div>
                  <h2 className="text-xs font-extrabold text-[#170D45]">Services</h2>
                  <p className="text-[11px] text-[#5D5B76] mt-0.5">
                    {myServices.length} services in {populatedAreas.length} areas
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingProfile(false);
                    setIsAddingServices(false);
                    setActiveTab('SERVICES');
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[#D9D4F0] hover:bg-[#F6F4FE] text-[#170D45] font-bold text-xs"
                >
                  Manage services
                </button>
              </div>

              {/* Where and how you work */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-3.5 shadow-card text-xs">
                <h2 className="text-xs font-extrabold text-[#170D45]">Where and how you work</h2>
                <div className="space-y-2">
                  <label className="block text-[11px] font-bold text-[#170D45]">Cities</label>
                  <div className="border border-[#D9D4F0] rounded-lg p-1.5 flex flex-wrap items-center gap-1.5">
                    {profData.cities.map(city => (
                      <span
                        key={city}
                        className="inline-flex items-center space-x-1 bg-[#EFEAFE] text-[#170D45] font-bold text-[11px] px-2.5 py-1 rounded-full"
                      >
                        <span>{city}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setProfData(prev => ({
                              ...prev,
                              cities: prev.cities.filter(c => c !== city)
                            }))
                          }
                        >
                          <X className="w-3 h-3 text-[#532BE2]" />
                        </button>
                      </span>
                    ))}
                    <input
                      type="text"
                      value={cityInput}
                      onChange={e => setCityInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const clean = cityInput.trim();
                          if (clean && !profData.cities.includes(clean)) {
                            setProfData(prev => ({ ...prev, cities: [...prev.cities, clean] }));
                          }
                          setCityInput('');
                        }
                      }}
                      placeholder="Type a city, press Enter"
                      className="flex-1 min-w-[140px] px-2 py-1 text-xs text-[#170D45] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Hyderabad', 'Bengaluru', 'Mumbai', 'Delhi', 'Pune']
                      .filter(c => !profData.cities.includes(c))
                      .map(city => (
                        <button
                          type="button"
                          key={city}
                          onClick={() =>
                            setProfData(prev => ({ ...prev, cities: [...prev.cities, city] }))
                          }
                          className="px-2.5 py-1 rounded-md border border-dashed border-[#C4B5F7] text-[#532BE2] hover:bg-[#F6F4FE] text-[11px] font-semibold"
                        >
                          + {city}
                        </button>
                      ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#170D45] mb-1.5">Open to</label>
                  <div className="flex flex-wrap gap-2">
                    {['Retainer', 'Project', 'Full-time', 'Part-time'].map(mode => {
                      const active = profData.openTo.includes(mode);
                      return (
                        <button
                          type="button"
                          key={mode}
                          onClick={() =>
                            setProfData(prev => ({
                              ...prev,
                              openTo: active
                                ? prev.openTo.filter(m => m !== mode)
                                : [...prev.openTo, mode]
                            }))
                          }
                          className={`px-3.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                            active
                              ? 'bg-[#170D45] border-[#170D45] text-white'
                              : 'bg-white border-[#D9D4F0] text-[#170D45] hover:bg-[#F6F4FE]'
                          }`}
                        >
                          {mode}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* About */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-2 shadow-card text-xs">
                <h2 className="text-xs font-extrabold text-[#170D45]">About</h2>
                <textarea
                  rows={3}
                  value={profData.about}
                  onChange={e => setProfData({ ...profData, about: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] focus:border-[#532BE2] focus:outline-none"
                />
              </div>

              {/* Certificates */}
              <div className="bg-white rounded-2xl border border-[#E7E5F2] p-5 space-y-2.5 shadow-card text-xs">
                <h2 className="text-xs font-extrabold text-[#170D45]">Certificates</h2>
                {profData.certificates.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {profData.certificates.map(cert => (
                      <span key={cert} className="bg-[#F6F4FE] text-[#170D45] font-bold px-3 py-1 rounded-lg">
                        {cert}
                      </span>
                    ))}
                  </div>
                )}
                <label className="w-full py-3 rounded-xl border border-dashed border-[#A894F2] bg-[#FAF9FE] hover:bg-[#F3F0FE] text-xs font-bold text-[#532BE2] flex items-center justify-center space-x-2 cursor-pointer transition-colors">
                  <Upload className="w-4 h-4" />
                  <span>Upload certificate</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg"
                    onChange={e => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setProfData(prev => ({
                          ...prev,
                          certificates: [...prev.certificates, f.name]
                        }));
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-sm transition-colors"
              >
                Save profile
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Ask a Question Modal */}
      {isAskModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#150B42]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#E7E5F2]">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#170D45]">Ask the professional network</h3>
              <button onClick={() => setIsAskModalOpen(false)} className="text-[#5D5B76] hover:text-[#170D45]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateQuestion} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#170D45] mb-1">Topic area</label>
                <select
                  value={askCategory}
                  onChange={e => setAskCategory(e.target.value as typeof askCategory)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] bg-white text-[#170D45]"
                >
                  <option value="ROC & Companies Act">ROC and Companies Act</option>
                  <option value="GST">GST</option>
                  <option value="Income Tax">Income Tax</option>
                  <option value="Audit">Audit</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#170D45] mb-1">Question title</label>
                <input
                  type="text"
                  required
                  value={askTitle}
                  onChange={e => setAskTitle(e.target.value)}
                  placeholder="e.g. Applicability of Form DIR-12 for nominee directors"
                  className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#170D45] mb-1">Details</label>
                <textarea
                  rows={3}
                  value={askBody}
                  onChange={e => setAskBody(e.target.value)}
                  placeholder="Provide factual context..."
                  className="w-full px-3 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45]"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAskModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D9D4F0] text-[#170D45] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold"
                >
                  Post question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
