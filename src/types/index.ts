export type WorkspaceRole = 
  | 'CANDIDATE' 
  | 'RECRUITER' 
  | 'PROFESSIONAL' 
  | 'COMPANY_BUYER' 
  | 'COMPANY_SELLER'
  | 'CUSTOMER';

export type UserRole = 
  | 'CANDIDATE' 
  | 'RECRUITER' 
  | 'EMPLOYER' 
  | 'COMPANY_SELLER' 
  | 'COMPANY_BUYER' 
  | 'CUSTOMER'
  | 'PROFESSIONAL' 
  | 'CA' 
  | 'CS' 
  | 'CMA' 
  | 'AUDITOR' 
  | 'ACCOUNTANT' 
  | 'TAX_CONSULTANT' 
  | 'CFO' 
  | 'HR' 
  | 'ADMIN';

export type SubscriptionTier = 
  | 'FREE' 
  | 'PRO_BUYER' 
  | 'PRO_RECRUITER' 
  | 'VERIFIED_SELLER' 
  | 'ENTERPRISE';

export type EntitlementPermission = 
  | 'VIEW_DIRECT_CONTACT' 
  | 'ACCESS_SECURE_DOCUMENT_VAULT' 
  | 'FEATURE_LISTING' 
  | 'ACCESS_CANDIDATE_DATABASE' 
  | 'PRIORITY_INBOX_ACCESS';

export type SellerContactVisibility = 
  | 'PLATFORM_ONLY' 
  | 'VERIFIED_BUYERS_ONLY' 
  | 'PUBLIC';

export interface CompanyDocumentItem {
  id: string;
  title: string;
  type: 'INC_CERT' | 'GST_CERT' | 'ROC_RETURN' | 'AUDITED_PL' | 'TAX_CLEARANCE' | 'LEGAL_DOC';
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  isConfidential: boolean;
  ndaRequired: boolean;
  isMandatory?: boolean;
  signedAccessUrl?: string;
  maskedAccessNotice?: string;
}

export interface IcaiCredentialDetails {
  membershipNumber: string;
  membershipType: 'FCA' | 'ACA' | 'FCS' | 'FCMA' | 'DISA';
  copStatus: 'ACTIVE_PRACTICING' | 'NON_PRACTICING';
  peerReviewCertificateNo?: string;
  peerReviewStatus: 'VERIFIED_COMPLIANT' | 'NOT_APPLICABLE';
  frnNumber?: string;
  firmName?: string;
  verifiedAt: string;
}

export interface TermSheetLOI {
  id: string;
  companyId: string;
  companyTitle: string;
  sellerId: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  proposedValuation: number;
  proposedValuationDisplay: string;
  dueDiligenceDays: number;
  exclusivityDays: number;
  workingCapitalTarget?: string;
  earnoutStructure?: string;
  escrowPercent: number;
  status: 'SUBMITTED_LOI' | 'UNDER_SELLER_REVIEW' | 'ACCEPTED' | 'REJECTED';
  submittedAt: string;
  ndaSigned: boolean;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  roles: UserRole[];
  activeRole: UserRole;
  activeWorkspace: WorkspaceRole;
  availableWorkspaces: WorkspaceRole[];
  subscriptionTier: SubscriptionTier;
  entitlements: EntitlementPermission[];
  isIdentityVerified: boolean;
  icaiNumber?: string;
  icaiDetails?: IcaiCredentialDetails;
  companyName?: string;
  createdAt: string;
}

export interface DemoAccount {
  id: string;
  roleTitle: string;
  badge: string;
  email: string;
  password: string;
  headline: string;
  highlights: string[];
  user: User;
}

export type ListingCategory = 
  | 'JOB' 
  | 'INTERNSHIP' 
  | 'COMPANY_FOR_SALE' 
  | 'COMPANY_WANTED' 
  | 'PROFESSIONAL_SERVICE' 
  | 'PROFESSIONAL_PROFILE' 
  | 'ANNOUNCEMENT';

export interface VerificationLevels {
  identityVerified: boolean;
  companyDetailsVerified: boolean;
  rocVerified: boolean;
  gstVerified: boolean;
  documentsVerified: boolean;
}

export interface JobListing {
  id: string;
  posterId: string;
  title: string;
  companyName: string;
  companyLogo?: string;
  posterName?: string;
  posterEmail?: string;
  posterPhone?: string;
  isContactMasked?: boolean;
  contactMaskNotice?: string;
  category: 'JOB' | 'INTERNSHIP';
  department: 'Audit & Assurance' | 'Taxation & GST' | 'FP&A / Costing' | 'Accounting & Finance' | 'Corporate Law & Compliance' | 'Virtual CFO' | 'Internal Audit';
  jobType: 'Full-time' | 'Part-time' | 'Contract' | 'Articleship' | 'Industrial Training';
  qualification: ('CA' | 'CS' | 'CMA' | 'B.Com' | 'M.Com' | 'MBA Finance' | 'CFO' | 'Fresher')[];
  minExperienceYears: number;
  maxExperienceYears?: number;
  salaryMin?: number;
  salaryMax?: number;
  salaryDisplay: string;
  location: string;
  locations?: string[];
  openings?: number;
  recruiterJobStatus?: 'OPEN' | 'CLOSED';
  workMode: 'On-site' | 'Hybrid' | 'Remote';
  description: string;
  responsibilities?: string[];
  requirements?: string[];
  skills: string[];
  postedAt: string;
  viewsCount: number;
  applicationsCount: number;
  rawWhatsappSource?: string;
  isAiGenerated: boolean;
  verificationStatus: 'VERIFIED' | 'PENDING' | 'REJECTED';
}

export interface CompanyListing {
  id: string;
  sellerId: string;
  listingTitle: string;
  sellerName?: string;
  sellerEmail?: string;
  sellerPhone?: string;
  sellerContactVisibility: SellerContactVisibility;
  isSellerContactMasked?: boolean;
  sellerContactMaskNotice?: string;
  companyType: 'Private Limited' | 'LLP' | 'Partnership Firm' | 'Proprietorship' | 'Public Limited';
  industry: 'IT & Software' | 'Pharmaceuticals' | 'Healthcare' | 'Manufacturing' | 'Financial Services' | 'Trading & Distribution' | 'Logistics' | 'Consulting';
  incorporationYear: number;
  registeredCity: string;
  registeredState: string;
  askingPrice: number;
  askingPriceDisplay: string;
  evRevenueMultiple?: string;
  debtStatus?: string;
  workingCapitalStatus?: string;
  businessStatus: 'Active Business' | 'Dormant Company' | 'Shell Entity' | 'Clean Track Record';
  annualTurnover?: string;
  employeeCount?: string;
  gstRegistered: boolean;
  complianceStatus: 'Up-to-Date (ROC & GST)' | 'Pending Filings' | 'Clean Certificate';
  description: string;
  isVerified: boolean;
  verifications: VerificationLevels;
  documentsCount: number;
  documents?: CompanyDocumentItem[];
  postedAt: string;
  enquiriesCount: number;
  rawWhatsappSource?: string;
  ndaStatus?: 'NOT_REQUESTED' | 'REQUESTED' | 'APPROVED' | 'DECLINED';
}

export interface AcquisitionRequest {
  id: string;
  buyerId: string;
  buyerName: string;
  preferredIndustry: string;
  preferredLocation: string;
  budgetMin: number;
  budgetMax: number;
  budgetDisplay: string;
  minCompanyAgeYears: number;
  specificRequirements: string;
  requiredDocuments?: string[];
  optionalDocuments?: string[];
  postedAt: string;
}

export interface WorkExperienceItem {
  company: string;
  role: string;
  duration: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
}

export interface ProfessionalProfile {
  id: string;
  userId: string;
  name: string;
  title: string;
  primaryQualification: 'CA' | 'CS' | 'CMA' | 'CFO' | 'Tax Specialist' | 'Senior Auditor';
  membershipNumber?: string;
  totalExperienceYears: number;
  currentCompany?: string;
  location: string;
  skills: string[];
  expectedSalaryDisplay?: string;
  noticePeriodDays?: number;
  bio: string;
  isAvailableForHire: boolean;
  isVerified: boolean;
  verifications: VerificationLevels;
  avatarUrl?: string;
  experiences?: WorkExperienceItem[];
  education?: EducationItem[];
  servicesOffered?: string[];
}

export interface FieldCheck {
  fieldName: string;
  isIdentified: boolean;
  value?: string;
}

export interface AiParsedPayload {
  category: ListingCategory;
  confidenceScore: number;
  fieldChecks: FieldCheck[];
  extractedFields: {
    title?: string;
    companyName?: string;
    department?: string;
    qualification?: string[];
    experience?: string;
    salary?: string;
    location?: string;
    workMode?: string;
    jobType?: string;
    companyType?: string;
    industry?: string;
    incorporationYear?: string;
    askingPrice?: string;
    status?: string;
    contactInfo?: string;
  };
  missingFields: string[];
  rawText: string;
}

export type ApplicationStage = 'APPLIED' | 'SHORTLISTED' | 'INTERVIEW' | 'SELECTED' | 'REJECTED';

export interface CandidateProfile {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  jobType: string;
  role: string;
  preferredCity: string;
  course: string;
  registrationNumber: string;
  experience: string;
  skills: string[];
  certificates: string[];
  resumeFileName: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  companyCity?: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  qualification: string;
  membershipNo?: string;
  experienceYears: number;
  location?: string;
  expectedPay?: string;
  skills?: string[];
  resumeFileName?: string;
  coverNote?: string;
  appliedAt: string;
  stage: ApplicationStage;
  status: 'SUBMITTED' | 'SHORTLISTED' | 'REJECTED' | 'HIRED';
  recruiterStatusLabel?: string;
  resumeDownloadedByRecruiter?: boolean;
  resumeDownloadedAt?: string;
}

export interface CompanyEnquiry {
  id: string;
  companyId: string;
  companyTitle: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  proposedPrice?: string;
  message: string;
  submittedAt: string;
  status: 'PENDING' | 'ACCEPTED' | 'DOCUMENT_ACCESS_GRANTED' | 'REJECTED';
}

export interface SavedSearch {
  id: string;
  title: string;
  type: 'JOB' | 'COMPANY' | 'PROFESSIONAL';
  queryText: string;
  alertEnabled: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'APPLICATION' | 'ENQUIRY' | 'MATCHING_JOB' | 'MATCHING_COMPANY' | 'VERIFICATION' | 'TOPIC_ALERT' | 'REQUIREMENT_MATCH';
  createdAt: string;
  isRead: boolean;
  contextLink?: string;
}

export type OpportunityType = 
  | 'JOB' 
  | 'INTERNSHIP' 
  | 'ARTICLESHIP' 
  | 'HIRING_REQUIREMENT' 
  | 'COMPANY_FOR_SALE' 
  | 'COMPANY_WANTED' 
  | 'PROFESSIONAL_REQUIREMENT' 
  | 'PROFESSIONAL_SERVICE' 
  | 'BUSINESS_REQUIREMENT' 
  | 'GENERAL_OPPORTUNITY';

export interface CommunityAnswer {
  id: string;
  authorName: string;
  authorRole: string;
  content: string;
  createdAt: string;
  upvotes: number;
}

export interface CommunityQuestion {
  id: string;
  authorName: string;
  authorRole: string;
  category: 'GST' | 'Income Tax' | 'Audit' | 'Accounting' | 'Finance' | 'ROC & Companies Act' | 'Career' | 'HR & Hiring';
  title: string;
  content: string;
  createdAt: string;
  answersCount: number;
  answers: CommunityAnswer[];
}

export interface TopicChannel {
  id: string;
  name: string;
  category: string;
  description: string;
  followersCount: number;
  isFollowing: boolean;
}

export interface MarketSignalItem {
  id: string;
  region: string;
  title: string;
  metric1: string;
  metric2: string;
  metric3: string;
  category: 'HIRING' | 'ACQUISITION' | 'SERVICES';
}

export interface ProfessionalServiceRequirement {
  id: string;
  posterId: string;
  posterName: string;
  serviceType: 'GST Consultant' | 'Virtual CFO' | 'Internal Auditor' | 'ROC Compliance Specialist' | 'Taxation Advisor';
  industry: string;
  location: string;
  budgetDisplay: string;
  description: string;
  postedAt: string;
}

export interface SharedDealEnquiry {
  id: string;
  companyId: string;
  title: string;
  industry: string;
  subtitle: string;
  summaryLine: string;
  buyerId: string;
  buyerName: string;
  buyerInitials: string;
  buyingForLabel: string;
  yourPriceDisplay: string;
  message: string;
  sellerAccepted: boolean;
  declined: boolean;
  ndaSigned: boolean;
  ndaSignerName: string;
  offerSent: boolean;
  offerAmount?: string;
  offerAccepted?: boolean;
  createdAt: string;
}

export interface SharedServiceProposal {
  id: string;
  professionalId: string;
  initials: string;
  professionalName: string;
  qualificationLine: string;
  priceDisplay: string;
  note: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
}

export interface SharedServiceRequest {
  id: string;
  customerId: string;
  customerName: string;
  customerCompany: string;
  title: string;
  categoryId: string;
  subtitle: string;
  statusTab: 'OPEN' | 'IN_PROGRESS' | 'CLOSED';
  badgeText: string;
  badgeTone: 'lavender' | 'amber' | 'green' | 'slate';
  budget: string;
  city: string;
  details: string;
  invitedProfessionalName?: string;
  assignedProfessional?: string;
  proposals: SharedServiceProposal[];
  createdAt: string;
}

export interface SharedPortalMessage {
  id: string;
  channelKey: string; // e.g., 'deal:<companyId>:<buyerName>' or 'srv:<requestId>'
  senderName: string;
  senderRole: 'BUYER' | 'SELLER' | 'CUSTOMER' | 'PROFESSIONAL';
  text: string;
  createdAt: string;
}
