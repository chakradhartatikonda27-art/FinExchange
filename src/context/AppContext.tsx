'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, 
  DemoAccount,
  UserRole, 
  WorkspaceRole, 
  SubscriptionTier, 
  JobListing, 
  CompanyListing, 
  ProfessionalProfile, 
  AcquisitionRequest, 
  JobApplication, 
  CompanyEnquiry, 
  NotificationItem, 
  SavedSearch, 
  ApplicationStage, 
  TermSheetLOI,
  CommunityQuestion,
  TopicChannel,
  MarketSignalItem,
  ProfessionalServiceRequirement,
  CandidateProfile,
  SharedDealEnquiry,
  SharedServiceRequest,
  SharedPortalMessage
} from '../types';
import { 
  INITIAL_USER, 
  DEMO_ACCOUNTS,
  SEED_JOBS, 
  SEED_COMPANIES, 
  SEED_BUY_REQUESTS, 
  SEED_PROFESSIONALS,
  SEED_QUESTIONS,
  SEED_TOPICS,
  SEED_MARKET_SIGNALS,
  SEED_SERVICE_REQUIREMENTS
} from '../lib/seedData';
import { sanitizeJobListing, sanitizeCompanyListing } from '../lib/accessControl';

interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  companyName?: string;
  icaiNumber?: string;
  selectedWorkspaces: WorkspaceRole[];
}

interface AppContextType {
  currentUser: User;
  isAuthenticated: boolean;
  isAuthReady: boolean;
  demoAccounts: DemoAccount[];
  activeWorkspace: WorkspaceRole;
  loginWithCredentials: (email: string, password: string) => { success: boolean; error?: string; user?: User };
  loginWithDemoRole: (accountId: string) => User | null;
  registerAccount: (payload: RegisterPayload) => { success: boolean; error?: string; user?: User };
  logout: () => void;
  switchRole: (role: UserRole) => void;
  switchWorkspace: (workspace: WorkspaceRole) => void;
  switchSubscriptionTier: (tier: SubscriptionTier) => void;
  jobs: JobListing[];
  companies: CompanyListing[];
  buyRequests: AcquisitionRequest[];
  professionals: ProfessionalProfile[];
  applications: JobApplication[];
  enquiries: CompanyEnquiry[];
  termSheets: TermSheetLOI[];
  communityQuestions: CommunityQuestion[];
  topics: TopicChannel[];
  marketSignals: MarketSignalItem[];
  serviceRequirements: ProfessionalServiceRequirement[];
  savedJobIds: string[];
  savedCompanyIds: string[];
  comparedCompanyIds: string[];
  savedSearches: SavedSearch[];
  notifications: NotificationItem[];
  addJob: (newJob: Partial<JobListing>) => JobListing;
  updateJob: (jobId: string, updates: Partial<JobListing>) => void;
  toggleJobStatus: (jobId: string) => void;
  duplicateJob: (jobId: string) => void;
  savedCandidateIds: string[];
  toggleSaveCandidate: (profId: string) => void;
  companyLocations: string[];
  addCompanyLocation: (city: string) => void;
  removeCompanyLocation: (city: string) => void;
  recruiterEmails: string[];
  addRecruiterEmail: (email: string) => void;
  removeRecruiterEmail: (email: string) => void;
  addCompany: (newCompany: Partial<CompanyListing>) => CompanyListing;
  addBuyRequest: (req: Partial<AcquisitionRequest>) => AcquisitionRequest;
  addServiceRequirement: (req: Partial<ProfessionalServiceRequirement>) => ProfessionalServiceRequirement;
  addCommunityQuestion: (title: string, category: CommunityQuestion['category'], content: string) => void;
  addCommunityAnswer: (questionId: string, content: string) => void;
  toggleFollowTopic: (topicId: string) => void;
  applyForJob: (jobId: string, coverNote?: string) => boolean;
  withdrawApplication: (appId: string) => void;
  candidateProfile: CandidateProfile;
  candidateProfileCompletion: {
    percent: number;
    missingFields: string[];
    isComplete: boolean;
  };
  isCandidateProfileComplete: boolean;
  hasProfileForUser: (userId: string) => boolean;
  updateCandidateProfile: (updated: CandidateProfile) => void;
  updateApplicationStage: (appId: string, stage: ApplicationStage) => void;
  markResumeDownloaded: (appId: string) => void;
  submitCompanyEnquiry: (companyId: string, message: string, proposedPrice?: string) => boolean;
  submitTermSheet: (data: Partial<TermSheetLOI>) => TermSheetLOI;
  updateTermSheetStatus: (id: string, status: TermSheetLOI['status']) => void;
  requestNdaAccess: (companyId: string) => void;
  approveNdaAccess: (companyId: string) => void;
  toggleSaveJob: (jobId: string) => void;
  toggleSaveCompany: (companyId: string) => void;
  toggleCompareCompany: (companyId: string) => void;
  clearComparedCompanies: () => void;
  createSavedSearch: (title: string, type: 'JOB' | 'COMPANY' | 'PROFESSIONAL', queryText: string) => void;
  verifyListing: (id: string, type: 'JOB' | 'COMPANY') => void;
  markNotificationRead: (id: string) => void;
  pausedCompanyIds: string[];
  togglePauseCompanyListing: (companyId: string) => void;
  sharedDealEnquiries: SharedDealEnquiry[];
  submitDealEnquiry: (payload: {
    companyId: string;
    title: string;
    industry: string;
    subtitle: string;
    summaryLine: string;
    buyingForLabel: string;
    yourPriceDisplay: string;
    message: string;
  }) => SharedDealEnquiry;
  sellerAcceptDealEnquiry: (dealId: string) => void;
  sellerDeclineDealEnquiry: (dealId: string) => void;
  buyerSignDealNda: (dealId: string, signerName: string) => void;
  buyerSubmitDealOffer: (dealId: string, offerAmount: string) => void;
  sellerDecideDealOffer: (dealId: string, accept: boolean) => void;
  sharedServiceRequests: SharedServiceRequest[];
  createCustomerServiceRequest: (payload: {
    title: string;
    categoryId: string;
    invitedProfessionalName?: string;
    budget: string;
    city: string;
    details: string;
  }) => SharedServiceRequest;
  respondToServiceWork: (payload: {
    requestId: string;
    professionalName: string;
    qualificationLine: string;
    feeDisplay: string;
    note: string;
  }) => void;
  customerDecideProposal: (requestId: string, proposalId: string, accept: boolean) => void;
  customerUpdateRequestStatus: (
    requestId: string,
    nextStatusTab: 'OPEN' | 'IN_PROGRESS' | 'CLOSED',
    badgeText: string,
    badgeTone: SharedServiceRequest['badgeTone']
  ) => void;
  sharedPortalMessages: SharedPortalMessage[];
  sendPortalMessage: (
    channelKey: string,
    senderName: string,
    senderRole: SharedPortalMessage['senderRole'],
    text: string
  ) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const AUTH_SESSION_KEY = 'taxdestinations_auth_session_v2';
const REGISTERED_ACCOUNTS_KEY = 'taxdestinations_accounts_v2';
const CANDIDATE_PROFILES_KEY = 'taxdestinations_candidate_profiles_v1';
const JOBS_STORAGE_KEY = 'taxdestinations_jobs_v1';
const APPLICATIONS_STORAGE_KEY = 'taxdestinations_applications_v1';
const SAVED_JOBS_STORAGE_KEY = 'taxdestinations_saved_jobs_v1';
const COMPANIES_STORAGE_KEY = 'taxdestinations_companies_v1';
const BUY_REQUESTS_STORAGE_KEY = 'taxdestinations_buy_requests_v1';
const SAVED_COMPANIES_STORAGE_KEY = 'taxdestinations_saved_companies_v1';
const SAVED_CANDIDATES_STORAGE_KEY = 'taxdestinations_saved_candidates_v1';
const QUESTIONS_STORAGE_KEY = 'taxdestinations_questions_v1';
const PAUSED_COMPANIES_STORAGE_KEY = 'taxdestinations_paused_companies_v1';
const DEAL_PIPELINE_STORAGE_KEY = 'taxdestinations_deal_pipeline_v1';
const SHARED_SERVICES_STORAGE_KEY = 'taxdestinations_shared_services_v1';
const PORTAL_MESSAGES_STORAGE_KEY = 'taxdestinations_portal_messages_v1';

const INITIAL_SHARED_DEAL_ENQUIRIES: SharedDealEnquiry[] = [
  {
    id: 'deal-enq-1',
    companyId: 'comp-sale-01',
    title: 'IT services company',
    industry: 'IT & Software',
    subtitle: 'Private limited, registered 2019, Hyderabad',
    summaryLine: '₹25 lakh, Hyderabad',
    buyerId: 'usr-008',
    buyerName: 'Anand Varma',
    buyerInitials: 'AV',
    buyingForLabel: 'Buying for himself',
    yourPriceDisplay: '₹25 lakh',
    message: 'Looking for an active Hyderabad IT Pvt Ltd company with clean ROC filings.',
    sellerAccepted: true,
    declined: false,
    ndaSigned: false,
    ndaSignerName: '',
    offerSent: false,
    createdAt: 'Yesterday'
  },
  {
    id: 'deal-enq-2',
    companyId: 'comp-sale-01',
    title: 'IT services company',
    industry: 'IT & Software',
    subtitle: 'Private limited, registered 2019, Hyderabad',
    summaryLine: '₹25 lakh, Hyderabad',
    buyerId: 'usr-buyer-ns',
    buyerName: 'Nikhil Shah',
    buyerInitials: 'NS',
    buyingForLabel: 'Buying for a client',
    yourPriceDisplay: '₹25 lakh',
    message: 'My client wants an IT company in Hyderabad. Can we see the filings?',
    sellerAccepted: false,
    declined: false,
    ndaSigned: false,
    ndaSignerName: '',
    offerSent: false,
    createdAt: '3 hours ago'
  },
  {
    id: 'deal-enq-3',
    companyId: 'comp-sale-01',
    title: 'IT services company',
    industry: 'IT & Software',
    subtitle: 'Private limited, registered 2019, Hyderabad',
    summaryLine: '₹25 lakh, Hyderabad',
    buyerId: 'usr-buyer-fk',
    buyerName: 'Farah Khan',
    buyerInitials: 'FK',
    buyingForLabel: 'Buying for herself',
    yourPriceDisplay: '₹25 lakh',
    message: 'I have checked the documents and want to go ahead.',
    sellerAccepted: true,
    declined: false,
    ndaSigned: true,
    ndaSignerName: 'Farah Khan',
    offerSent: true,
    offerAmount: '₹22 lakh',
    offerAccepted: false,
    createdAt: '1 hour ago'
  },
  {
    id: 'deal-enq-4',
    companyId: 'comp-sale-03',
    title: 'Logistics and transport LLP',
    industry: 'Logistics',
    subtitle: 'LLP, registered 2014, Bengaluru',
    summaryLine: '₹45 lakh, Bengaluru',
    buyerId: 'usr-buyer-rs',
    buyerName: 'Rohan Sinha',
    buyerInitials: 'RS',
    buyingForLabel: 'Direct buyer',
    yourPriceDisplay: '₹45 lakh',
    message: 'Interested in logistics LLP with clean GST filings.',
    sellerAccepted: false,
    declined: false,
    ndaSigned: false,
    ndaSignerName: '',
    offerSent: false,
    createdAt: '2 hours ago'
  }
];

const INITIAL_SHARED_SERVICE_REQUESTS: SharedServiceRequest[] = [
  {
    id: 'cust-req-1',
    customerId: 'usr-015',
    customerName: 'Meera Iyer',
    customerCompany: 'Solenis GSS India Pvt Ltd',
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
        professionalId: 'prof-01',
        initials: 'RS',
        professionalName: 'Rajesh Sharma',
        qualificationLine: 'Chartered Accountant, Hyderabad',
        priceDisplay: '₹55,000 a month',
        note: 'I can take this up from next month and handle filing and reconciliation.',
        status: 'PENDING'
      }
    ],
    createdAt: '2 hours ago'
  },
  {
    id: 'cust-req-2',
    customerId: 'usr-015',
    customerName: 'Meera Iyer',
    customerCompany: 'Solenis GSS India Pvt Ltd',
    title: 'Secretarial audit',
    categoryId: 'auditing',
    subtitle: 'Invited Priya Venkatesh',
    statusTab: 'OPEN',
    badgeText: 'Waiting',
    badgeTone: 'amber',
    budget: '₹40,000 for the project',
    city: 'Hyderabad',
    details: 'Annual secretarial audit and ROC compliance certificate for FY25.',
    invitedProfessionalName: 'Priya Venkatesh',
    proposals: [],
    createdAt: 'Today'
  },
  {
    id: 'cust-req-3',
    customerId: 'usr-015',
    customerName: 'Meera Iyer',
    customerCompany: 'Solenis GSS India Pvt Ltd',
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
    proposals: [],
    createdAt: 'Yesterday'
  }
];

const INITIAL_PORTAL_MESSAGES: SharedPortalMessage[] = [
  {
    id: 'pm-1',
    channelKey: 'deal:comp-sale-01',
    senderName: 'Anand Varma',
    senderRole: 'BUYER',
    text: 'Is the GST registration active?',
    createdAt: '10:15 AM'
  },
  {
    id: 'pm-2',
    channelKey: 'deal:comp-sale-01',
    senderName: 'Vikram Desai',
    senderRole: 'SELLER',
    text: 'Yes. Please sign the NDA and you can see the documents.',
    createdAt: '10:18 AM'
  },
  {
    id: 'pm-3',
    channelKey: 'deal:offer:farah',
    senderName: 'Farah Khan',
    senderRole: 'BUYER',
    text: 'I have sent my offer. Please let me know.',
    createdAt: '11:05 AM'
  },
  {
    id: 'pm-4',
    channelKey: 'srv:cust-req-3',
    senderName: 'Meera Iyer',
    senderRole: 'CUSTOMER',
    text: 'Thank you for accepting. When can you start?',
    createdAt: 'Yesterday'
  },
  {
    id: 'pm-5',
    channelKey: 'srv:cust-req-3',
    senderName: 'Vikramaditya Rao',
    senderRole: 'PROFESSIONAL',
    text: "I can start on Monday. Please share last month's reports.",
    createdAt: 'Yesterday'
  }
];

const DEFAULT_DEMO_CANDIDATE_PROFILE: CandidateProfile = {
  fullName: 'Karthik Raja',
  phone: '+91 90000 00000',
  email: 'karthik@example.com',
  city: 'Hyderabad',
  jobType: 'Articleship',
  role: 'Cost and finance trainee',
  preferredCity: 'Hyderabad',
  course: 'CMA Intermediate',
  registrationNumber: 'ICMAI-INT-77214',
  experience: 'Fresher',
  skills: ['GST', 'Costing', 'Excel', 'Tally'],
  certificates: ['GST certificate.pdf'],
  resumeFileName: 'Karthik Raja resume.pdf'
};

const createStarterProfileForUser = (user: User): CandidateProfile => ({
  fullName: user.fullName || '',
  phone: user.phone || '',
  email: user.email || '',
  city: '',
  jobType: '',
  role: '',
  preferredCity: '',
  course: '',
  registrationNumber: user.icaiNumber || '',
  experience: '',
  skills: [],
  certificates: [],
  resumeFileName: ''
});

export const getCandidateProfileCompletion = (
  profile?: CandidateProfile | null
): { percent: number; missingFields: string[]; isComplete: boolean } => {
  const checks: { label: string; filled: boolean }[] = [
    { label: 'Full name', filled: Boolean(profile?.fullName?.trim()) },
    { label: 'Phone number', filled: Boolean(profile?.phone?.trim()) },
    { label: 'Email', filled: Boolean(profile?.email?.trim()) },
    { label: 'City', filled: Boolean(profile?.city?.trim()) },
    { label: 'Qualification course', filled: Boolean(profile?.course?.trim()) },
    { label: 'Experience', filled: Boolean(profile?.experience?.trim()) },
    { label: 'Skills', filled: Boolean(profile?.skills && profile.skills.length > 0) },
    { label: 'Resume', filled: Boolean(profile?.resumeFileName?.trim()) }
  ];
  const completedCount = checks.filter(c => c.filled).length;
  const missingFields = checks.filter(c => !c.filled).map(c => c.label);
  const percent = Math.round((completedCount / checks.length) * 100);
  return {
    percent,
    missingFields,
    isComplete: missingFields.length === 0
  };
};

const checkProfileComplete = (profile?: CandidateProfile | null): boolean =>
  getCandidateProfileCompletion(profile).isComplete;

const PUBLIC_GUEST_USER: User = {
  ...INITIAL_USER,
  id: 'guest-visitor',
  fullName: 'Guest Visitor',
  email: 'guest@taxdestinations.in',
  roles: [],
  availableWorkspaces: [],
  subscriptionTier: 'FREE',
  entitlements: [],
  isIdentityVerified: false
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(PUBLIC_GUEST_USER);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [accounts, setAccounts] = useState<DemoAccount[]>(DEMO_ACCOUNTS);
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceRole>('CANDIDATE');
  const [hasHydratedStorage, setHasHydratedStorage] = useState(false);

  useEffect(() => {
    try {
      const savedAccounts = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
      if (savedAccounts) {
        const parsed = JSON.parse(savedAccounts) as DemoAccount[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAccounts(parsed);
        }
      }

      const savedJobsRaw = localStorage.getItem(JOBS_STORAGE_KEY);
      if (savedJobsRaw) {
        const parsedJobs = JSON.parse(savedJobsRaw) as JobListing[];
        if (Array.isArray(parsedJobs) && parsedJobs.length > 0) setJobs(parsedJobs);
      }

      const savedAppsRaw = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
      if (savedAppsRaw) {
        const parsedApps = JSON.parse(savedAppsRaw) as JobApplication[];
        if (Array.isArray(parsedApps)) setApplications(parsedApps);
      }

      const savedJobIdsRaw = localStorage.getItem(SAVED_JOBS_STORAGE_KEY);
      if (savedJobIdsRaw) {
        const parsedSavedIds = JSON.parse(savedJobIdsRaw) as string[];
        if (Array.isArray(parsedSavedIds)) setSavedJobIds(parsedSavedIds);
      }

      const savedProfilesRaw = localStorage.getItem(CANDIDATE_PROFILES_KEY);
      let loadedProfiles: Record<string, CandidateProfile> = {
        'usr-999': DEFAULT_DEMO_CANDIDATE_PROFILE
      };
      if (savedProfilesRaw) {
        const parsedProfiles = JSON.parse(savedProfilesRaw) as Record<string, CandidateProfile>;
        if (parsedProfiles && typeof parsedProfiles === 'object') {
          loadedProfiles = { 'usr-999': DEFAULT_DEMO_CANDIDATE_PROFILE, ...parsedProfiles };
        }
      }
      setCandidateProfilesMap(loadedProfiles);

      const savedCompaniesRaw = localStorage.getItem(COMPANIES_STORAGE_KEY);
      if (savedCompaniesRaw) {
        const parsed = JSON.parse(savedCompaniesRaw) as CompanyListing[];
        if (Array.isArray(parsed) && parsed.length > 0) setCompanies(parsed);
      }

      const savedBuyReqsRaw = localStorage.getItem(BUY_REQUESTS_STORAGE_KEY);
      if (savedBuyReqsRaw) {
        const parsed = JSON.parse(savedBuyReqsRaw) as AcquisitionRequest[];
        if (Array.isArray(parsed)) setBuyRequests(parsed);
      }

      const savedCompanyIdsRaw = localStorage.getItem(SAVED_COMPANIES_STORAGE_KEY);
      if (savedCompanyIdsRaw) {
        const parsed = JSON.parse(savedCompanyIdsRaw) as string[];
        if (Array.isArray(parsed)) setSavedCompanyIds(parsed);
      }

      const savedCandIdsRaw = localStorage.getItem(SAVED_CANDIDATES_STORAGE_KEY);
      if (savedCandIdsRaw) {
        const parsed = JSON.parse(savedCandIdsRaw) as string[];
        if (Array.isArray(parsed)) setSavedCandidateIds(parsed);
      }

      const savedQuestionsRaw = localStorage.getItem(QUESTIONS_STORAGE_KEY);
      if (savedQuestionsRaw) {
        const parsed = JSON.parse(savedQuestionsRaw) as CommunityQuestion[];
        if (Array.isArray(parsed) && parsed.length > 0) setCommunityQuestions(parsed);
      }

      const savedPausedRaw = localStorage.getItem(PAUSED_COMPANIES_STORAGE_KEY);
      if (savedPausedRaw) {
        const parsed = JSON.parse(savedPausedRaw) as string[];
        if (Array.isArray(parsed)) setPausedCompanyIds(parsed);
      }

      const savedDealsRaw = localStorage.getItem(DEAL_PIPELINE_STORAGE_KEY);
      if (savedDealsRaw) {
        const parsed = JSON.parse(savedDealsRaw) as SharedDealEnquiry[];
        if (Array.isArray(parsed)) setSharedDealEnquiries(parsed);
      }

      const savedSrvsRaw = localStorage.getItem(SHARED_SERVICES_STORAGE_KEY);
      if (savedSrvsRaw) {
        const parsed = JSON.parse(savedSrvsRaw) as SharedServiceRequest[];
        if (Array.isArray(parsed)) setSharedServiceRequests(parsed);
      }

      const savedMsgsRaw = localStorage.getItem(PORTAL_MESSAGES_STORAGE_KEY);
      if (savedMsgsRaw) {
        const parsed = JSON.parse(savedMsgsRaw) as SharedPortalMessage[];
        if (Array.isArray(parsed)) setSharedPortalMessages(parsed);
      }

      const savedSession = localStorage.getItem(AUTH_SESSION_KEY);
      if (savedSession) {
        const parsedSession = JSON.parse(savedSession) as { isAuthenticated: boolean; user?: User };
        setIsAuthenticated(parsedSession.isAuthenticated);
        if (parsedSession.isAuthenticated && parsedSession.user) {
          setCurrentUser(parsedSession.user);
          setActiveWorkspace(parsedSession.user.activeWorkspace || parsedSession.user.availableWorkspaces[0] || 'CANDIDATE');
          setCandidateProfile(
            loadedProfiles[parsedSession.user.id] ||
              createStarterProfileForUser(parsedSession.user)
          );
        }
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    } finally {
      setHasHydratedStorage(true);
    }
  }, []);

  const persistSession = (auth: boolean, user: User) => {
    try {
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify({ isAuthenticated: auth, user }));
    } catch {
      // Ignore storage errors
    }
  };
  const [jobs, setJobs] = useState<JobListing[]>(SEED_JOBS);
  const [companies, setCompanies] = useState<CompanyListing[]>(SEED_COMPANIES);
  const [buyRequests, setBuyRequests] = useState<AcquisitionRequest[]>(SEED_BUY_REQUESTS);
  const [professionals, setProfessionals] = useState<ProfessionalProfile[]>(SEED_PROFESSIONALS);
  const [communityQuestions, setCommunityQuestions] = useState<CommunityQuestion[]>(SEED_QUESTIONS);
  const [topics, setTopics] = useState<TopicChannel[]>(SEED_TOPICS);
  const [marketSignals, setMarketSignals] = useState<MarketSignalItem[]>(SEED_MARKET_SIGNALS);
  const [serviceRequirements, setServiceRequirements] = useState<ProfessionalServiceRequirement[]>(SEED_SERVICE_REQUIREMENTS);
  
  const [applications, setApplications] = useState<JobApplication[]>([
    {
      id: 'app-rec-01',
      jobId: 'job-solenis-01',
      jobTitle: 'CMA industrial trainee, FP&A',
      companyName: 'Solenis GSS India Pvt Ltd',
      companyCity: 'Hyderabad',
      applicantId: 'usr-999',
      applicantName: 'Karthik Raja',
      applicantEmail: 'karthik@example.com',
      applicantPhone: '+91 90000 00000',
      qualification: 'CMA Intermediate',
      membershipNo: 'ICMAI-INT-77214',
      experienceYears: 0,
      location: 'Hyderabad',
      expectedPay: '₹30,000 a month',
      skills: ['GST', 'Costing', 'Excel', 'Tally'],
      coverNote: 'CMA Intermediate qualified candidate seeking industrial trainee opening.',
      appliedAt: '1 hour ago',
      stage: 'APPLIED',
      status: 'SUBMITTED',
      recruiterStatusLabel: 'New'
    },
    {
      id: 'app-rec-02',
      jobId: 'job-solenis-01',
      jobTitle: 'CMA industrial trainee, FP&A',
      companyName: 'Solenis GSS India Pvt Ltd',
      companyCity: 'Hyderabad',
      applicantId: 'usr-889',
      applicantName: 'Ananya Reddy',
      applicantEmail: 'ananya.reddy@example.com',
      applicantPhone: '+91 98491 11223',
      qualification: 'CMA Intermediate',
      membershipNo: 'ICMAI-INT-81402',
      experienceYears: 0,
      location: 'Hyderabad',
      expectedPay: '₹32,000 a month',
      skills: ['FP&A', 'Costing', 'Excel'],
      coverNote: 'Cleared both CMA Intermediate groups with distinction in Cost Accounting.',
      appliedAt: '4 hours ago',
      stage: 'SHORTLISTED',
      status: 'SHORTLISTED',
      recruiterStatusLabel: 'Shortlisted'
    },
    {
      id: 'app-rec-03',
      jobId: 'job-solenis-01',
      jobTitle: 'CMA industrial trainee, FP&A',
      companyName: 'Solenis GSS India Pvt Ltd',
      companyCity: 'Chennai',
      applicantId: 'usr-890',
      applicantName: 'Imran Shaikh',
      applicantEmail: 'imran.s@example.com',
      applicantPhone: '+91 97012 33445',
      qualification: 'CMA Finalist',
      membershipNo: 'ICMAI-INT-74910',
      experienceYears: 1,
      location: 'Chennai',
      expectedPay: '₹35,000 a month',
      skills: ['SAP ERP', 'Costing', 'Variance Analysis'],
      coverNote: 'Experienced in monthly variance MIS and SAP CO module entries.',
      appliedAt: 'Yesterday',
      stage: 'APPLIED',
      status: 'SUBMITTED',
      recruiterStatusLabel: 'New'
    },
    {
      id: 'app-rec-04',
      jobId: 'job-solenis-02',
      jobTitle: 'Accounts executive',
      companyName: 'Solenis GSS India Pvt Ltd',
      companyCity: 'Bengaluru',
      applicantId: 'usr-891',
      applicantName: 'Sneha Kulkarni',
      applicantEmail: 'sneha.k@example.com',
      applicantPhone: '+91 99160 55443',
      qualification: 'M.Com (Accounting)',
      membershipNo: 'BCOM-KA-2021',
      experienceYears: 2,
      location: 'Bengaluru',
      expectedPay: '₹4.5 lakh a year',
      skills: ['Tally', 'GST', 'Excel', 'TDS'],
      coverNote: '2 years handling GST GSTR-2B reconciliation and Tally Prime finalization.',
      appliedAt: '2 days ago',
      stage: 'INTERVIEW',
      status: 'SUBMITTED',
      recruiterStatusLabel: 'Interview'
    },
    {
      id: 'app-103',
      jobId: 'job-stat-audit-03',
      jobTitle: 'Statutory audit assistant manager',
      companyName: 'BDO India LLP',
      companyCity: 'Mumbai',
      applicantId: 'usr-999',
      applicantName: 'Karthik Raja',
      applicantEmail: 'karthik@example.com',
      applicantPhone: '+91 90000 00000',
      qualification: 'CMA Intermediate',
      membershipNo: 'ICMAI-INT-77214',
      experienceYears: 0,
      location: 'Hyderabad',
      expectedPay: '₹30,000 a month',
      skills: ['GST', 'Costing', 'Excel', 'Tally'],
      coverNote: 'CMA Intermediate qualified candidate seeking audit & assurance opportunities.',
      appliedAt: '2 days ago',
      stage: 'SHORTLISTED',
      status: 'SUBMITTED',
      recruiterStatusLabel: 'Viewed by recruiter'
    }
  ]);

  const [savedCandidateIds, setSavedCandidateIds] = useState<string[]>(['prof-02', 'prof-03']);
  const [companyLocations, setCompanyLocations] = useState<string[]>(['Hyderabad', 'Chennai', 'Visakhapatnam']);
  const [recruiterEmails, setRecruiterEmails] = useState<string[]>(['meera@example.com']);
  const [pausedCompanyIds, setPausedCompanyIds] = useState<string[]>([]);
  const [sharedDealEnquiries, setSharedDealEnquiries] = useState<SharedDealEnquiry[]>(INITIAL_SHARED_DEAL_ENQUIRIES);
  const [sharedServiceRequests, setSharedServiceRequests] = useState<SharedServiceRequest[]>(INITIAL_SHARED_SERVICE_REQUESTS);
  const [sharedPortalMessages, setSharedPortalMessages] = useState<SharedPortalMessage[]>(INITIAL_PORTAL_MESSAGES);

  const [candidateProfilesMap, setCandidateProfilesMap] = useState<Record<string, CandidateProfile>>({
    'usr-999': DEFAULT_DEMO_CANDIDATE_PROFILE
  });
  const [candidateProfile, setCandidateProfile] = useState<CandidateProfile>(
    DEFAULT_DEMO_CANDIDATE_PROFILE
  );

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(jobs));
    } catch {
      // Ignore storage errors
    }
  }, [jobs, hasHydratedStorage]);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(applications));
    } catch {
      // Ignore storage errors
    }
  }, [applications, hasHydratedStorage]);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem(COMPANIES_STORAGE_KEY, JSON.stringify(companies));
    } catch {
      // Ignore storage errors
    }
  }, [companies, hasHydratedStorage]);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem(BUY_REQUESTS_STORAGE_KEY, JSON.stringify(buyRequests));
    } catch {
      // Ignore storage errors
    }
  }, [buyRequests, hasHydratedStorage]);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem(SAVED_CANDIDATES_STORAGE_KEY, JSON.stringify(savedCandidateIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedCandidateIds, hasHydratedStorage]);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(communityQuestions));
    } catch {
      // Ignore storage errors
    }
  }, [communityQuestions, hasHydratedStorage]);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem(PAUSED_COMPANIES_STORAGE_KEY, JSON.stringify(pausedCompanyIds));
    } catch {
      // Ignore storage errors
    }
  }, [pausedCompanyIds, hasHydratedStorage]);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem(DEAL_PIPELINE_STORAGE_KEY, JSON.stringify(sharedDealEnquiries));
    } catch {
      // Ignore storage errors
    }
  }, [sharedDealEnquiries, hasHydratedStorage]);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem(SHARED_SERVICES_STORAGE_KEY, JSON.stringify(sharedServiceRequests));
    } catch {
      // Ignore storage errors
    }
  }, [sharedServiceRequests, hasHydratedStorage]);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem(PORTAL_MESSAGES_STORAGE_KEY, JSON.stringify(sharedPortalMessages));
    } catch {
      // Ignore storage errors
    }
  }, [sharedPortalMessages, hasHydratedStorage]);

  const hasProfileForUser = (userId: string): boolean => {
    return checkProfileComplete(candidateProfilesMap[userId]);
  };

  const candidateProfileCompletion = getCandidateProfileCompletion(candidateProfile);
  const isCandidateProfileComplete = candidateProfileCompletion.isComplete;

  const updateCandidateProfile = (updated: CandidateProfile) => {
    setCandidateProfile(updated);
    setCandidateProfilesMap(prev => {
      const next = { ...prev, [currentUser.id]: updated };
      try {
        localStorage.setItem(CANDIDATE_PROFILES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    setCurrentUser(prev => {
      const nextUser = {
        ...prev,
        fullName: updated.fullName || prev.fullName,
        phone: updated.phone || prev.phone,
        email: updated.email || prev.email,
        icaiNumber: updated.registrationNumber || prev.icaiNumber
      };
      persistSession(isAuthenticated, nextUser);
      return nextUser;
    });
  };

  const [enquiries, setEnquiries] = useState<CompanyEnquiry[]>([
    {
      id: 'enq-201',
      companyId: 'comp-sale-01',
      companyTitle: '2019 Registered Private Limited IT Services Company',
      buyerId: 'usr-008',
      buyerName: 'Anand Varma (Angel Investor)',
      buyerEmail: 'anand.v@capitalpartner.in',
      buyerPhone: '+91 98765 43210',
      proposedPrice: '₹24.5 Lakhs',
      message: 'We are interested in acquiring this IT entity for immediate IT bidding. Please grant ROC document vault access.',
      submittedAt: 'Yesterday',
      status: 'PENDING'
    },
    {
      id: 'enq-202',
      companyId: 'comp-sale-02',
      companyTitle: 'Clean Shell Pharma & Healthcare Pvt Ltd Company',
      buyerId: 'usr-008',
      buyerName: 'Anand Varma (Angel Investor)',
      buyerEmail: 'anand.v@capitalpartner.in',
      buyerPhone: '+91 98765 43210',
      proposedPrice: '₹11.5 Lakhs',
      message: 'Seeking clean pharma Pvt Ltd shell with drug distribution code. Requesting NDA vault documents.',
      submittedAt: '3 hours ago',
      status: 'PENDING'
    }
  ]);

  const [termSheets, setTermSheets] = useState<TermSheetLOI[]>([
    {
      id: 'loi-301',
      companyId: 'comp-sale-01',
      companyTitle: '2019 Registered Private Limited IT Services Company',
      sellerId: 'usr-001',
      buyerId: 'usr-008',
      buyerName: 'Anand Varma (Angel Investor)',
      buyerEmail: 'anand.v@capitalpartner.in',
      buyerPhone: '+91 98765 43210',
      proposedValuation: 2450000,
      proposedValuationDisplay: '₹24.5 Lakhs',
      dueDiligenceDays: 30,
      exclusivityDays: 45,
      workingCapitalTarget: 'Zero Liability & ₹5.0L Net Working Capital',
      earnoutStructure: '80% Upon ROC Transfer, 20% at 6 Months',
      escrowPercent: 10,
      status: 'SUBMITTED_LOI',
      submittedAt: 'Yesterday',
      ndaSigned: true
    }
  ]);

  const [savedJobIds, setSavedJobIds] = useState<string[]>(['job-solenis-01']);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem(SAVED_JOBS_STORAGE_KEY, JSON.stringify(savedJobIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedJobIds, hasHydratedStorage]);
  const [savedCompanyIds, setSavedCompanyIds] = useState<string[]>(['comp-sale-01', 'comp-sale-02']);

  useEffect(() => {
    if (!hasHydratedStorage) return;
    try {
      localStorage.setItem(SAVED_COMPANIES_STORAGE_KEY, JSON.stringify(savedCompanyIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedCompanyIds, hasHydratedStorage]);
  const [comparedCompanyIds, setComparedCompanyIds] = useState<string[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([
    {
      id: 'srch-01',
      title: 'IT Companies in Hyderabad under ₹50L',
      type: 'COMPANY',
      queryText: 'IT company in Hyderabad under 50 lakhs',
      alertEnabled: true,
      createdAt: '2 days ago'
    }
  ]);

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-1',
      title: 'Listing Verified',
      message: 'Your job "CMA Industrial Trainee" has passed ROC/ICAI compliance review.',
      type: 'VERIFICATION',
      createdAt: '10 mins ago',
      isRead: false
    },
    {
      id: 'notif-2',
      title: 'New Acquisition Enquiry',
      message: 'Anand Varma requested NDA access for your 2019 IT Pvt Ltd listing.',
      type: 'ENQUIRY',
      createdAt: '1 hour ago',
      isRead: false
    }
  ]);

  const loginWithCredentials = (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const matched = accounts.find(
      acc => acc.email.toLowerCase() === normalizedEmail && acc.password === password
    );

    if (!matched) {
      return { success: false, error: 'Invalid email or password. Use Password@123 for any demo role.' };
    }

    setCurrentUser(matched.user);
    setActiveWorkspace(matched.user.activeWorkspace);
    setCandidateProfile(
      candidateProfilesMap[matched.user.id] || createStarterProfileForUser(matched.user)
    );
    setIsAuthenticated(true);
    persistSession(true, matched.user);
    return { success: true, user: matched.user };
  };

  const loginWithDemoRole = (accountId: string) => {
    const matched = accounts.find(acc => acc.id === accountId);
    if (!matched) return null;

    setCurrentUser(matched.user);
    setActiveWorkspace(matched.user.activeWorkspace);
    setCandidateProfile(
      candidateProfilesMap[matched.user.id] || createStarterProfileForUser(matched.user)
    );
    setIsAuthenticated(true);
    persistSession(true, matched.user);
    return matched.user;
  };

  const registerAccount = (payload: RegisterPayload) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    if (!normalizedEmail || !payload.fullName.trim() || !payload.password.trim()) {
      return { success: false, error: 'Please complete your name, email, and password.' };
    }
    if (payload.selectedWorkspaces.length === 0) {
      return { success: false, error: 'Select at least one role for your account.' };
    }
    if (accounts.some(acc => acc.email.toLowerCase() === normalizedEmail)) {
      return { success: false, error: 'An account with this email already exists. Please sign in instead.' };
    }

    const primaryWorkspace = payload.selectedWorkspaces[0];
    const mappedRoles: UserRole[] = payload.selectedWorkspaces.map(w => w as UserRole);
    const newUser: User = {
      id: `usr-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: normalizedEmail,
      phone: payload.phone.trim() || '+91 90000 00000',
      roles: mappedRoles,
      activeRole: primaryWorkspace as UserRole,
      activeWorkspace: primaryWorkspace,
      availableWorkspaces: payload.selectedWorkspaces,
      subscriptionTier: 'FREE',
      entitlements: [],
      isIdentityVerified: !!payload.icaiNumber?.trim(),
      icaiNumber: payload.icaiNumber?.trim() || undefined,
      companyName: payload.companyName?.trim() || undefined,
      createdAt: new Date().toISOString().slice(0, 10)
    };

    const newDemoAccount: DemoAccount = {
      id: `custom-${Date.now()}`,
      roleTitle: payload.selectedWorkspaces.length > 1 ? 'Multi-Role Member' : primaryWorkspace.replace('_', ' '),
      badge: payload.selectedWorkspaces.length > 1 ? 'MULTI-ROLE' : primaryWorkspace,
      email: normalizedEmail,
      password: payload.password,
      headline: `${newUser.fullName}${newUser.companyName ? ` (${newUser.companyName})` : ''}`,
      highlights: ['Unified custom identity', `${payload.selectedWorkspaces.length} enabled workspace(s)`],
      user: newUser
    };

    const updatedAccounts = [...accounts, newDemoAccount];
    setAccounts(updatedAccounts);
    try {
      localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify(updatedAccounts));
    } catch {
      // Ignore storage errors
    }

    setCurrentUser(newUser);
    setActiveWorkspace(primaryWorkspace);
    setCandidateProfile(createStarterProfileForUser(newUser));
    setIsAuthenticated(true);
    persistSession(true, newUser);
    return { success: true, user: newUser };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(PUBLIC_GUEST_USER);
    setCandidateProfile(createStarterProfileForUser(PUBLIC_GUEST_USER));
    setComparedCompanyIds([]);
    persistSession(false, PUBLIC_GUEST_USER);
  };

  const switchRole = (role: UserRole) => {
    setCurrentUser(prev => {
      const updated = {
        ...prev,
        activeRole: role,
        roles: prev.roles.includes(role) ? prev.roles : [...prev.roles, role]
      };
      persistSession(isAuthenticated, updated);
      return updated;
    });
  };

  const switchWorkspace = (workspace: WorkspaceRole) => {
    if (!currentUser.availableWorkspaces.includes(workspace)) return;
    setActiveWorkspace(workspace);
    setCurrentUser(prev => {
      const updated = {
        ...prev,
        activeWorkspace: workspace
      };
      persistSession(isAuthenticated, updated);
      return updated;
    });
  };

  const switchSubscriptionTier = (tier: SubscriptionTier) => {
    setCurrentUser(prev => {
      const updated = {
        ...prev,
        subscriptionTier: tier
      };
      persistSession(isAuthenticated, updated);
      return updated;
    });
  };

  const addJob = (newJobData: Partial<JobListing>): JobListing => {
    const created: JobListing = {
      id: `job-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      posterId: currentUser.id,
      title: newJobData.title || 'Finance Professional',
      companyName: newJobData.companyName || currentUser.companyName || 'Corporate Entity',
      category: newJobData.category || 'JOB',
      department: newJobData.department || 'Accounting & Finance',
      jobType: newJobData.jobType || 'Full-time',
      qualification: newJobData.qualification || ['CA'],
      minExperienceYears: newJobData.minExperienceYears ?? 0,
      salaryDisplay: newJobData.salaryDisplay || 'Salary Negotiable',
      location: newJobData.location || 'Hyderabad',
      locations: newJobData.locations || (newJobData.location ? newJobData.location.split(',').map(s => s.trim()) : ['Hyderabad']),
      openings: newJobData.openings ?? 1,
      recruiterJobStatus: newJobData.recruiterJobStatus || 'OPEN',
      workMode: newJobData.workMode || 'On-site',
      description: newJobData.description || 'Job requirements posted via Tax Destinations platform.',
      responsibilities: newJobData.responsibilities || ['Manage financial & audit deliverables.'],
      requirements: newJobData.requirements || ['Relevant accounting or audit experience.'],
      skills: newJobData.skills || ['Finance', 'Accounting'],
      postedAt: 'Just now',
      viewsCount: 1,
      applicationsCount: 0,
      rawWhatsappSource: newJobData.rawWhatsappSource,
      isAiGenerated: !!newJobData.isAiGenerated,
      verificationStatus: 'VERIFIED'
    };
    setJobs(prev => [created, ...prev]);
    return created;
  };

  const updateJob = (jobId: string, updates: Partial<JobListing>) => {
    setJobs(prev => prev.map(j => (j.id === jobId ? { ...j, ...updates } : j)));
  };

  const toggleJobStatus = (jobId: string) => {
    setJobs(prev =>
      prev.map(j =>
        j.id === jobId
          ? { ...j, recruiterJobStatus: j.recruiterJobStatus === 'CLOSED' ? 'OPEN' : 'CLOSED' }
          : j
      )
    );
  };

  const duplicateJob = (jobId: string) => {
    const source = jobs.find(j => j.id === jobId);
    if (!source) return;
    addJob({
      ...source,
      title: `${source.title} (Copy)`,
      applicationsCount: 0,
      recruiterJobStatus: 'OPEN'
    });
  };

  const toggleSaveCandidate = (profId: string) => {
    setSavedCandidateIds(prev => (prev.includes(profId) ? prev.filter(id => id !== profId) : [...prev, profId]));
  };

  const addCompanyLocation = (city: string) => {
    const clean = city.trim();
    if (clean && !companyLocations.includes(clean)) {
      setCompanyLocations(prev => [...prev, clean]);
    }
  };

  const removeCompanyLocation = (city: string) => {
    setCompanyLocations(prev => prev.filter(c => c !== city));
  };

  const addRecruiterEmail = (email: string) => {
    const clean = email.trim();
    if (clean && !recruiterEmails.includes(clean)) {
      setRecruiterEmails(prev => [...prev, clean]);
    }
  };

  const removeRecruiterEmail = (email: string) => {
    setRecruiterEmails(prev => prev.filter(e => e !== email));
  };

  const addCompany = (newCompData: Partial<CompanyListing>): CompanyListing => {
    const docs = newCompData.documents || [
      {
        id: `doc-inc-${Date.now()}`,
        title: 'Certificate of Incorporation (COI)',
        type: 'INC_CERT' as const,
        fileName: 'COI_Verified.pdf',
        fileSize: '1.4 MB',
        uploadedAt: new Date().toISOString().slice(0, 10),
        isConfidential: true,
        ndaRequired: true
      }
    ];
    const hasDetails = Boolean(
      newCompData.listingTitle &&
      newCompData.registeredCity &&
      (newCompData.annualTurnover || newCompData.description)
    );
    const created: CompanyListing = {
      id: `comp-${Date.now()}`,
      sellerId: currentUser.id,
      sellerName: currentUser.fullName,
      sellerEmail: currentUser.email,
      sellerPhone: currentUser.phone,
      sellerContactVisibility: newCompData.sellerContactVisibility || 'PLATFORM_ONLY',
      listingTitle: newCompData.listingTitle || 'Registered Business Entity',
      companyType: newCompData.companyType || 'Private Limited',
      industry: newCompData.industry || 'IT & Software',
      incorporationYear: newCompData.incorporationYear || 2021,
      registeredCity: newCompData.registeredCity || 'Hyderabad',
      registeredState: newCompData.registeredState || 'Telangana',
      askingPrice: newCompData.askingPrice || 2500000,
      askingPriceDisplay: newCompData.askingPriceDisplay || '₹25.0 Lakhs',
      businessStatus: newCompData.businessStatus || 'Active Business',
      annualTurnover: newCompData.annualTurnover,
      employeeCount: newCompData.employeeCount,
      debtStatus: newCompData.debtStatus,
      workingCapitalStatus: newCompData.workingCapitalStatus,
      gstRegistered: newCompData.gstRegistered ?? true,
      complianceStatus: newCompData.complianceStatus || 'Up-to-Date (ROC & GST)',
      description: newCompData.description || 'Verified entity available for corporate acquisition.',
      isVerified: newCompData.verifications
        ? newCompData.verifications.rocVerified && newCompData.verifications.gstVerified
        : true,
      verifications: newCompData.verifications || {
        identityVerified: true,
        companyDetailsVerified: hasDetails,
        rocVerified: newCompData.complianceStatus !== 'Pending Filings',
        gstVerified: newCompData.gstRegistered ?? true,
        documentsVerified: docs.filter(d => d.isMandatory !== false).length >= 10
      },
      documents: docs,
      documentsCount: newCompData.documentsCount ?? docs.length,
      postedAt: 'Just now',
      enquiriesCount: 0,
      ndaStatus: 'NOT_REQUESTED',
      rawWhatsappSource: newCompData.rawWhatsappSource
    };
    setCompanies(prev => [created, ...prev]);
    return created;
  };

  const addBuyRequest = (reqData: Partial<AcquisitionRequest>): AcquisitionRequest => {
    const created: AcquisitionRequest = {
      id: `req-${Date.now()}`,
      buyerId: currentUser.id,
      buyerName: currentUser.fullName,
      preferredIndustry: reqData.preferredIndustry || 'IT & Software',
      preferredLocation: reqData.preferredLocation || 'Pan-India',
      budgetMin: reqData.budgetMin || 1000000,
      budgetMax: reqData.budgetMax || 5000000,
      budgetDisplay: reqData.budgetDisplay || '₹10L – ₹50L',
      minCompanyAgeYears: reqData.minCompanyAgeYears || 3,
      specificRequirements: reqData.specificRequirements || 'Clean entity requirement.',
      requiredDocuments: reqData.requiredDocuments,
      optionalDocuments: reqData.optionalDocuments,
      postedAt: 'Just now'
    };
    setBuyRequests(prev => [created, ...prev]);
    return created;
  };

  const addServiceRequirement = (reqData: Partial<ProfessionalServiceRequirement>): ProfessionalServiceRequirement => {
    const created: ProfessionalServiceRequirement = {
      id: `srv-${Date.now()}`,
      posterId: currentUser.id,
      posterName: currentUser.fullName,
      serviceType: reqData.serviceType || 'GST Consultant',
      industry: reqData.industry || 'General Corporate',
      location: reqData.location || 'Pan-India / Remote',
      budgetDisplay: reqData.budgetDisplay || 'Negotiable',
      description: reqData.description || 'Professional service requirement.',
      postedAt: 'Just now'
    };
    setServiceRequirements(prev => [created, ...prev]);
    return created;
  };

  const addCommunityQuestion = (title: string, category: CommunityQuestion['category'], content: string) => {
    const newQuestion: CommunityQuestion = {
      id: `q-${Date.now()}`,
      authorName: currentUser.fullName,
      authorRole: currentUser.roles.includes('CA') ? 'Chartered Accountant' : 'Finance Professional',
      category,
      title,
      content,
      createdAt: 'Just now',
      answersCount: 0,
      answers: []
    };
    setCommunityQuestions(prev => [newQuestion, ...prev]);
  };

  const addCommunityAnswer = (questionId: string, content: string) => {
    const newAnswer = {
      id: `ans-${Date.now()}`,
      authorName: currentUser.fullName,
      authorRole: currentUser.roles.includes('CA') ? 'Chartered Accountant' : 'Finance Professional',
      content,
      createdAt: 'Just now',
      upvotes: 1
    };
    setCommunityQuestions(prev => prev.map(q => q.id === questionId ? {
      ...q,
      answersCount: q.answersCount + 1,
      answers: [...q.answers, newAnswer]
    } : q));
  };

  const toggleFollowTopic = (topicId: string) => {
    setTopics(prev => prev.map(t => t.id === topicId ? {
      ...t,
      isFollowing: !t.isFollowing,
      followersCount: t.isFollowing ? t.followersCount - 1 : t.followersCount + 1
    } : t));
  };

  const applyForJob = (jobId: string, coverNote?: string): boolean => {
    if (!isAuthenticated) return false;
    const targetJob = jobs.find(j => j.id === jobId);
    if (!targetJob) return false;
    if (applications.some(a => a.jobId === jobId && a.applicantId === currentUser.id)) {
      return true;
    }

    const expMatch = candidateProfile.experience.match(/\d+/);
    const parsedExpYears = candidateProfile.experience.toLowerCase().includes('fresher')
      ? 0
      : expMatch
      ? parseInt(expMatch[0], 10)
      : 0;
    const shortCity = targetJob.location.split('(')[0].trim();

    const newApp: JobApplication = {
      id: `app-${Date.now()}`,
      jobId,
      jobTitle: targetJob.title,
      companyName: targetJob.companyName,
      companyCity: shortCity,
      applicantId: currentUser.id,
      applicantName: candidateProfile.fullName || currentUser.fullName,
      applicantEmail: candidateProfile.email || currentUser.email,
      applicantPhone: candidateProfile.phone || currentUser.phone,
      qualification: candidateProfile.course || (currentUser.roles.includes('CA') ? 'CA' : 'CMA'),
      membershipNo: candidateProfile.registrationNumber || currentUser.icaiNumber,
      experienceYears: parsedExpYears,
      location: candidateProfile.city || candidateProfile.preferredCity || 'Hyderabad',
      skills: candidateProfile.skills.length > 0 ? candidateProfile.skills : ['Accounting', 'GST'],
      resumeFileName: candidateProfile.resumeFileName || 'Resume.pdf',
      coverNote: coverNote || `Applied with profile & resume (${candidateProfile.resumeFileName || 'Resume.pdf'}).`,
      appliedAt: 'Just now',
      stage: 'APPLIED',
      status: 'SUBMITTED',
      recruiterStatusLabel: 'Applied'
    };

    setApplications(prev => [newApp, ...prev]);
    setJobs(prev => prev.map(j => j.id === jobId ? { ...j, applicationsCount: j.applicationsCount + 1 } : j));
    return true;
  };

  const withdrawApplication = (appId: string) => {
    const targetApp = applications.find(a => a.id === appId);
    setApplications(prev => prev.filter(app => app.id !== appId));
    if (targetApp) {
      setJobs(prev =>
        prev.map(j =>
          j.id === targetApp.jobId
            ? { ...j, applicationsCount: Math.max(0, j.applicationsCount - 1) }
            : j
        )
      );
    }
  };

  const updateApplicationStage = (appId: string, stage: ApplicationStage) => {
    const labelMap: Record<ApplicationStage, string> = {
      APPLIED: 'Applied',
      SHORTLISTED: 'Shortlisted',
      INTERVIEW: 'Interview scheduled',
      SELECTED: 'Selected',
      REJECTED: 'Not shortlisted'
    };
    const statusMap: Record<ApplicationStage, JobApplication['status']> = {
      APPLIED: 'SUBMITTED',
      SHORTLISTED: 'SHORTLISTED',
      INTERVIEW: 'SHORTLISTED',
      SELECTED: 'HIRED',
      REJECTED: 'REJECTED'
    };
    setApplications(prev =>
      prev.map(app =>
        app.id === appId
          ? {
              ...app,
              stage,
              status: statusMap[stage],
              recruiterStatusLabel: labelMap[stage]
            }
          : app
      )
    );
  };

  const markResumeDownloaded = (appId: string) => {
    setApplications(prev =>
      prev.map(app =>
        app.id === appId
          ? {
              ...app,
              resumeDownloadedByRecruiter: true,
              resumeDownloadedAt: 'Just now'
            }
          : app
      )
    );
  };

  const submitCompanyEnquiry = (companyId: string, message: string, proposedPrice?: string): boolean => {
    const comp = companies.find(c => c.id === companyId);
    if (!comp) return false;

    const newEnq: CompanyEnquiry = {
      id: `enq-${Date.now()}`,
      companyId,
      companyTitle: comp.listingTitle,
      buyerId: currentUser.id,
      buyerName: currentUser.fullName,
      buyerEmail: currentUser.email,
      buyerPhone: currentUser.phone,
      proposedPrice: proposedPrice || comp.askingPriceDisplay,
      message,
      submittedAt: 'Just now',
      status: 'PENDING'
    };

    setEnquiries(prev => [newEnq, ...prev]);
    setCompanies(prev => prev.map(c => c.id === companyId ? { ...c, ndaStatus: 'REQUESTED', enquiriesCount: c.enquiriesCount + 1 } : c));
    return true;
  };

  const submitTermSheet = (data: Partial<TermSheetLOI>): TermSheetLOI => {
    const comp = companies.find(c => c.id === data.companyId);
    const newLoi: TermSheetLOI = {
      id: `loi-${Date.now()}`,
      companyId: data.companyId || 'comp-unknown',
      companyTitle: data.companyTitle || comp?.listingTitle || 'Acquisition Target',
      sellerId: comp?.sellerId || 'usr-seller',
      buyerId: currentUser.id,
      buyerName: currentUser.fullName,
      buyerEmail: currentUser.email,
      buyerPhone: currentUser.phone,
      proposedValuation: data.proposedValuation || comp?.askingPrice || 2500000,
      proposedValuationDisplay: data.proposedValuationDisplay || `₹${((data.proposedValuation || 2500000) / 100000).toFixed(1)} Lakhs`,
      dueDiligenceDays: data.dueDiligenceDays || 30,
      exclusivityDays: data.exclusivityDays || 45,
      workingCapitalTarget: data.workingCapitalTarget || 'Zero Debt Target',
      earnoutStructure: data.earnoutStructure || '80% Upfront, 20% Earnout',
      escrowPercent: data.escrowPercent || 10,
      status: 'SUBMITTED_LOI',
      submittedAt: 'Just now',
      ndaSigned: true
    };

    setTermSheets(prev => [newLoi, ...prev]);
    return newLoi;
  };

  const updateTermSheetStatus = (id: string, status: TermSheetLOI['status']) => {
    setTermSheets(prev => prev.map(loi => loi.id === id ? { ...loi, status } : loi));
  };

  const requestNdaAccess = (companyId: string) => {
    setCompanies(prev => prev.map(c => c.id === companyId ? { ...c, ndaStatus: 'REQUESTED' } : c));
  };

  const approveNdaAccess = (companyId: string) => {
    setCompanies(prev => prev.map(c => c.id === companyId ? { ...c, ndaStatus: 'APPROVED' } : c));
    setEnquiries(prev => prev.map(e => e.companyId === companyId ? { ...e, status: 'DOCUMENT_ACCESS_GRANTED' } : e));
  };

  const toggleSaveJob = (jobId: string) => {
    setSavedJobIds(prev => prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]);
  };

  const toggleSaveCompany = (companyId: string) => {
    setSavedCompanyIds(prev => prev.includes(companyId) ? prev.filter(id => id !== companyId) : [...prev, companyId]);
  };

  const toggleCompareCompany = (companyId: string) => {
    setComparedCompanyIds(prev => {
      if (prev.includes(companyId)) return prev.filter(id => id !== companyId);
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, companyId];
    });
  };

  const clearComparedCompanies = () => {
    setComparedCompanyIds([]);
  };

  const createSavedSearch = (title: string, type: 'JOB' | 'COMPANY' | 'PROFESSIONAL', queryText: string) => {
    const newSrch: SavedSearch = {
      id: `srch-${Date.now()}`,
      title,
      type,
      queryText,
      alertEnabled: true,
      createdAt: 'Just now'
    };
    setSavedSearches(prev => [newSrch, ...prev]);
  };

  const verifyListing = (id: string, type: 'JOB' | 'COMPANY') => {
    if (type === 'JOB') {
      setJobs(prev => prev.map(j => j.id === id ? { ...j, verificationStatus: 'VERIFIED' } : j));
    } else {
      setCompanies(prev => prev.map(c => c.id === id ? { ...c, isVerified: true } : c));
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const togglePauseCompanyListing = (companyId: string) => {
    setPausedCompanyIds(prev =>
      prev.includes(companyId) ? prev.filter(id => id !== companyId) : [...prev, companyId]
    );
  };

  const submitDealEnquiry = (payload: {
    companyId: string;
    title: string;
    industry: string;
    subtitle: string;
    summaryLine: string;
    buyingForLabel: string;
    yourPriceDisplay: string;
    message: string;
  }): SharedDealEnquiry => {
    const cleanName = currentUser.fullName === 'Guest Visitor' ? 'Anand Varma' : currentUser.fullName;
    const initials = cleanName
      .split(' ')
      .map(s => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const existing = sharedDealEnquiries.find(
      d => d.companyId === payload.companyId && d.buyerId === currentUser.id && !d.declined
    );
    if (existing) {
      const updated = {
        ...existing,
        buyingForLabel: payload.buyingForLabel,
        message: payload.message || existing.message,
        createdAt: 'Just now'
      };
      setSharedDealEnquiries(prev => prev.map(d => (d.id === existing.id ? updated : d)));
      return updated;
    }

    const newDeal: SharedDealEnquiry = {
      id: `deal-enq-${Date.now()}`,
      companyId: payload.companyId,
      title: payload.title,
      industry: payload.industry,
      subtitle: payload.subtitle,
      summaryLine: payload.summaryLine,
      buyerId: currentUser.id,
      buyerName: cleanName,
      buyerInitials: initials,
      buyingForLabel: payload.buyingForLabel,
      yourPriceDisplay: payload.yourPriceDisplay,
      message: payload.message,
      sellerAccepted: false,
      declined: false,
      ndaSigned: false,
      ndaSignerName: '',
      offerSent: false,
      createdAt: 'Just now'
    };

    setSharedDealEnquiries(prev => [newDeal, ...prev]);
    submitCompanyEnquiry(payload.companyId, payload.message, payload.yourPriceDisplay);
    return newDeal;
  };

  const sellerAcceptDealEnquiry = (dealId: string) => {
    setSharedDealEnquiries(prev =>
      prev.map(d => (d.id === dealId ? { ...d, sellerAccepted: true, declined: false } : d))
    );
  };

  const sellerDeclineDealEnquiry = (dealId: string) => {
    setSharedDealEnquiries(prev =>
      prev.map(d => (d.id === dealId ? { ...d, declined: true } : d))
    );
  };

  const buyerSignDealNda = (dealId: string, signerName: string) => {
    setSharedDealEnquiries(prev =>
      prev.map(d =>
        d.id === dealId
          ? { ...d, ndaSigned: true, ndaSignerName: signerName }
          : d
      )
    );
  };

  const buyerSubmitDealOffer = (dealId: string, offerAmount: string) => {
    const deal = sharedDealEnquiries.find(d => d.id === dealId);
    if (deal) {
      submitTermSheet({
        companyId: deal.companyId,
        companyTitle: deal.title,
        proposedValuation: 2450000,
        proposedValuationDisplay: offerAmount
      });
    }
    setSharedDealEnquiries(prev =>
      prev.map(d =>
        d.id === dealId
          ? { ...d, offerSent: true, offerAmount, offerAccepted: false }
          : d
      )
    );
  };

  const sellerDecideDealOffer = (dealId: string, accept: boolean) => {
    setSharedDealEnquiries(prev =>
      prev.map(d =>
        d.id === dealId
          ? { ...d, offerAccepted: accept, declined: !accept }
          : d
      )
    );
  };

  const createCustomerServiceRequest = (payload: {
    title: string;
    categoryId: string;
    invitedProfessionalName?: string;
    budget: string;
    city: string;
    details: string;
  }): SharedServiceRequest => {
    const reqId = `cust-req-${Date.now()}`;
    const customerName = currentUser.fullName === 'Guest Visitor' ? 'Meera Iyer' : currentUser.fullName;
    const customerCompany = currentUser.companyName || 'Solenis GSS India Pvt Ltd';

    const newReq: SharedServiceRequest = {
      id: reqId,
      customerId: currentUser.id,
      customerName,
      customerCompany,
      title: payload.title,
      categoryId: payload.categoryId,
      subtitle: payload.invitedProfessionalName
        ? `Invited ${payload.invitedProfessionalName}`
        : 'Sent to all matching professionals',
      statusTab: 'OPEN',
      badgeText: 'Waiting',
      badgeTone: 'amber',
      budget: payload.budget || 'Not added',
      city: payload.city || 'Hyderabad',
      details: payload.details,
      invitedProfessionalName: payload.invitedProfessionalName,
      proposals: [],
      createdAt: 'Just now'
    };

    setSharedServiceRequests(prev => [newReq, ...prev]);
    addServiceRequirement({
      serviceType: 'GST Consultant',
      industry: payload.categoryId,
      location: payload.city || 'Hyderabad',
      budgetDisplay: payload.budget || 'Negotiable',
      description: `${payload.title}: ${payload.details}`
    });
    return newReq;
  };

  const respondToServiceWork = (payload: {
    requestId: string;
    professionalName: string;
    qualificationLine: string;
    feeDisplay: string;
    note: string;
  }) => {
    const cleanName = payload.professionalName.replace(/^(CA|CS|CMA)\s+/i, '');
    const initials = cleanName
      .split(' ')
      .map(s => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    setSharedServiceRequests(prev =>
      prev.map(req => {
        if (req.id !== payload.requestId) return req;
        const nextProposal = {
          id: `prop-${Date.now()}`,
          professionalId: currentUser.id,
          initials,
          professionalName: cleanName,
          qualificationLine: payload.qualificationLine,
          priceDisplay: payload.feeDisplay || 'On request',
          note: payload.note || 'I can handle this requirement.',
          status: 'PENDING' as const
        };
        const pendingCount = req.proposals.filter(p => p.status === 'PENDING').length + 1;
        return {
          ...req,
          badgeText: `${pendingCount} new`,
          badgeTone: 'lavender',
          proposals: [nextProposal, ...req.proposals]
        };
      })
    );
  };

  const customerDecideProposal = (requestId: string, proposalId: string, accept: boolean) => {
    setSharedServiceRequests(prev =>
      prev.map(req => {
        if (req.id !== requestId) return req;
        const target = req.proposals.find(p => p.id === proposalId);
        if (!target) return req;
        if (accept) {
          return {
            ...req,
            statusTab: 'IN_PROGRESS',
            subtitle: `With ${target.professionalName}`,
            badgeText: 'Accepted',
            badgeTone: 'green',
            assignedProfessional: target.professionalName,
            proposals: req.proposals.map(p =>
              p.id === proposalId ? { ...p, status: 'ACCEPTED' } : p
            )
          };
        }
        return {
          ...req,
          badgeText: 'Waiting',
          badgeTone: 'amber',
          proposals: req.proposals.map(p =>
            p.id === proposalId ? { ...p, status: 'DECLINED' } : p
          )
        };
      })
    );
  };

  const customerUpdateRequestStatus = (
    requestId: string,
    nextStatusTab: 'OPEN' | 'IN_PROGRESS' | 'CLOSED',
    badgeText: string,
    badgeTone: SharedServiceRequest['badgeTone']
  ) => {
    setSharedServiceRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, statusTab: nextStatusTab, badgeText, badgeTone } : req
      )
    );
  };

  const sendPortalMessage = (
    channelKey: string,
    senderName: string,
    senderRole: SharedPortalMessage['senderRole'],
    text: string
  ) => {
    const msg: SharedPortalMessage = {
      id: `pm-${Date.now()}`,
      channelKey,
      senderName,
      senderRole,
      text,
      createdAt: 'Just now'
    };
    setSharedPortalMessages(prev => [...prev, msg]);
  };

  const resetDemoData = () => {
    try {
      [
        REGISTERED_ACCOUNTS_KEY,
        CANDIDATE_PROFILES_KEY,
        JOBS_STORAGE_KEY,
        APPLICATIONS_STORAGE_KEY,
        SAVED_JOBS_STORAGE_KEY,
        COMPANIES_STORAGE_KEY,
        BUY_REQUESTS_STORAGE_KEY,
        SAVED_COMPANIES_STORAGE_KEY,
        SAVED_CANDIDATES_STORAGE_KEY,
        QUESTIONS_STORAGE_KEY,
        PAUSED_COMPANIES_STORAGE_KEY,
        DEAL_PIPELINE_STORAGE_KEY,
        SHARED_SERVICES_STORAGE_KEY,
        PORTAL_MESSAGES_STORAGE_KEY,
        'taxdestinations_prof_portal_v1',
        'taxdestinations_customer_account_v1',
        'taxdestinations_seller_offers_v1'
      ].forEach(k => localStorage.removeItem(k));
    } catch {
      // Ignore storage errors
    }
    setAccounts(DEMO_ACCOUNTS);
    setJobs(SEED_JOBS);
    setCompanies(SEED_COMPANIES);
    setBuyRequests(SEED_BUY_REQUESTS);
    setProfessionals(SEED_PROFESSIONALS);
    setCommunityQuestions(SEED_QUESTIONS);
    setServiceRequirements(SEED_SERVICE_REQUIREMENTS);
    setSavedJobIds(['job-solenis-01']);
    setSavedCompanyIds(['comp-sale-01', 'comp-sale-02']);
    setSavedCandidateIds(['prof-02', 'prof-03']);
    setPausedCompanyIds([]);
    setSharedDealEnquiries(INITIAL_SHARED_DEAL_ENQUIRIES);
    setSharedServiceRequests(INITIAL_SHARED_SERVICE_REQUESTS);
    setSharedPortalMessages(INITIAL_PORTAL_MESSAGES);
    setCandidateProfilesMap({ 'usr-999': DEFAULT_DEMO_CANDIDATE_PROFILE });
  };

  const sanitizedJobs = jobs.map(j => sanitizeJobListing(j, currentUser));
  const sanitizedCompanies = companies.map(c => {
    const hasApprovedNda = enquiries.some(
      e => e.companyId === c.id && e.buyerId === currentUser.id && e.status === 'DOCUMENT_ACCESS_GRANTED'
    );
    return sanitizeCompanyListing(c, currentUser, hasApprovedNda);
  });

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        isAuthReady: hasHydratedStorage,
        demoAccounts: accounts,
        activeWorkspace,
        loginWithCredentials,
        loginWithDemoRole,
        registerAccount,
        logout,
        switchRole,
        switchWorkspace,
        switchSubscriptionTier,
        jobs: sanitizedJobs,
        companies: sanitizedCompanies,
        buyRequests,
        professionals,
        applications,
        enquiries,
        termSheets,
        communityQuestions,
        topics,
        marketSignals,
        serviceRequirements,
        savedJobIds,
        savedCompanyIds,
        comparedCompanyIds,
        savedSearches,
        notifications,
        addJob,
        updateJob,
        toggleJobStatus,
        duplicateJob,
        savedCandidateIds,
        toggleSaveCandidate,
        companyLocations,
        addCompanyLocation,
        removeCompanyLocation,
        recruiterEmails,
        addRecruiterEmail,
        removeRecruiterEmail,
        addCompany,
        addBuyRequest,
        addServiceRequirement,
        addCommunityQuestion,
        addCommunityAnswer,
        toggleFollowTopic,
        applyForJob,
        withdrawApplication,
        candidateProfile,
        candidateProfileCompletion,
        isCandidateProfileComplete,
        hasProfileForUser,
        updateCandidateProfile,
        updateApplicationStage,
        markResumeDownloaded,
        submitCompanyEnquiry,
        submitTermSheet,
        updateTermSheetStatus,
        requestNdaAccess,
        approveNdaAccess,
        toggleSaveJob,
        toggleSaveCompany,
        toggleCompareCompany,
        clearComparedCompanies,
        createSavedSearch,
        verifyListing,
        markNotificationRead,
        pausedCompanyIds,
        togglePauseCompanyListing,
        sharedDealEnquiries,
        submitDealEnquiry,
        sellerAcceptDealEnquiry,
        sellerDeclineDealEnquiry,
        buyerSignDealNda,
        buyerSubmitDealOffer,
        sellerDecideDealOffer,
        sharedServiceRequests,
        createCustomerServiceRequest,
        respondToServiceWork,
        customerDecideProposal,
        customerUpdateRequestStatus,
        sharedPortalMessages,
        sendPortalMessage,
        resetDemoData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
