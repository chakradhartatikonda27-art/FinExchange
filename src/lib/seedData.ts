import { JobListing, CompanyListing, ProfessionalProfile, AcquisitionRequest, User, DemoAccount, CommunityQuestion, TopicChannel, MarketSignalItem, ProfessionalServiceRequirement } from '../types';

export const INITIAL_USER: User = {
  id: 'usr-001',
  fullName: 'CA Rajesh Sharma',
  email: 'rajesh.sharma@ca-assoc.in',
  phone: '+91 98490 12345',
  roles: ['CA', 'RECRUITER', 'COMPANY_SELLER', 'CANDIDATE', 'COMPANY_BUYER', 'PROFESSIONAL', 'CUSTOMER'],
  activeRole: 'CA',
  activeWorkspace: 'CANDIDATE',
  availableWorkspaces: ['CANDIDATE', 'RECRUITER', 'PROFESSIONAL', 'COMPANY_BUYER', 'COMPANY_SELLER', 'CUSTOMER'],
  subscriptionTier: 'FREE',
  entitlements: [],
  isIdentityVerified: true,
  icaiNumber: 'ICAI-M-402918',
  companyName: 'Sharma & Associates CA Firm',
  createdAt: '2024-01-15'
};

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'demo-candidate',
    roleTitle: 'Job Seeker',
    badge: 'CANDIDATE',
    email: 'candidate@taxdestinations.in',
    password: 'Password@123',
    headline: 'Karthik Raja (Qualified CMA / Candidate)',
    highlights: ['Search & apply to CA/CMA/CS jobs', 'Track application stages & recruiter messages', 'Manage saved jobs & alert preferences'],
    user: {
      id: 'usr-999',
      fullName: 'Karthik Raja',
      email: 'candidate@taxdestinations.in',
      phone: '+91 91234 56789',
      roles: ['CANDIDATE', 'CMA'],
      activeRole: 'CANDIDATE',
      activeWorkspace: 'CANDIDATE',
      availableWorkspaces: ['CANDIDATE'],
      subscriptionTier: 'FREE',
      entitlements: [],
      isIdentityVerified: true,
      icaiNumber: 'ICMAI-INT-77214',
      companyName: 'Open to Opportunities',
      createdAt: '2025-02-10'
    }
  },
  {
    id: 'demo-recruiter',
    roleTitle: 'Recruiter / Employer',
    badge: 'RECRUITER',
    email: 'recruiter@taxdestinations.in',
    password: 'Password@123',
    headline: 'Meera Iyer (Talent Lead, Solenis GSS India)',
    highlights: ['Post jobs & industrial articleships', 'Manage Kanban ATS candidate pipeline', 'Discover & invite verified CA/CS/CMA talent'],
    user: {
      id: 'usr-002',
      fullName: 'Meera Iyer',
      email: 'recruiter@taxdestinations.in',
      phone: '+91 99801 44556',
      roles: ['RECRUITER', 'EMPLOYER', 'HR'],
      activeRole: 'RECRUITER',
      activeWorkspace: 'RECRUITER',
      availableWorkspaces: ['RECRUITER'],
      subscriptionTier: 'PRO_RECRUITER',
      entitlements: ['ACCESS_CANDIDATE_DATABASE', 'FEATURE_LISTING'],
      isIdentityVerified: true,
      companyName: 'Solenis GSS India Pvt Ltd',
      createdAt: '2024-06-20'
    }
  },
  {
    id: 'demo-professional',
    roleTitle: 'Professional (CA / CS / CMA)',
    badge: 'PROFESSIONAL',
    email: 'professional@taxdestinations.in',
    password: 'Password@123',
    headline: 'CS Priya Venkatesh (Practicing CS, FCS)',
    highlights: ['Showcase Mini-CV & practice credentials', 'Respond to retainership & Virtual CFO mandates', 'Participate in technical Q&A & topic channels'],
    user: {
      id: 'usr-010',
      fullName: 'CS Priya Venkatesh',
      email: 'professional@taxdestinations.in',
      phone: '+91 98401 22990',
      roles: ['PROFESSIONAL', 'CS'],
      activeRole: 'PROFESSIONAL',
      activeWorkspace: 'PROFESSIONAL',
      availableWorkspaces: ['PROFESSIONAL'],
      subscriptionTier: 'FREE',
      entitlements: [],
      isIdentityVerified: true,
      icaiNumber: 'ICSI-F-10294',
      companyName: 'PV Secretarial Consultants',
      createdAt: '2024-03-11'
    }
  },
  {
    id: 'demo-buyer',
    roleTitle: 'Company Buyer (M&A)',
    badge: 'COMPANY_BUYER',
    email: 'buyer@taxdestinations.in',
    password: 'Password@123',
    headline: 'Anand Varma (Angel Investor & Acquirer)',
    highlights: ['Browse & compare registered companies for sale', 'Submit confidential enquiries & LOI term sheets', 'Post "Companies Wanted" acquisition mandates'],
    user: {
      id: 'usr-008',
      fullName: 'Anand Varma',
      email: 'buyer@taxdestinations.in',
      phone: '+91 98765 43210',
      roles: ['COMPANY_BUYER'],
      activeRole: 'COMPANY_BUYER',
      activeWorkspace: 'COMPANY_BUYER',
      availableWorkspaces: ['COMPANY_BUYER'],
      subscriptionTier: 'PRO_BUYER',
      entitlements: ['VIEW_DIRECT_CONTACT', 'ACCESS_SECURE_DOCUMENT_VAULT', 'PRIORITY_INBOX_ACCESS'],
      isIdentityVerified: true,
      companyName: 'Capital Partner Holdings',
      createdAt: '2024-08-05'
    }
  },
  {
    id: 'demo-seller',
    roleTitle: 'Company Seller',
    badge: 'COMPANY_SELLER',
    email: 'seller@taxdestinations.in',
    password: 'Password@123',
    headline: 'Vikram Desai (Director, MedCore Pharma)',
    highlights: ['List Pvt Ltd / LLP entity with privacy controls', 'Review buyer enquiries & LOI valuations', 'Grant expiring NDA vault access to ROC & GST docs'],
    user: {
      id: 'usr-006',
      fullName: 'Vikram Desai',
      email: 'seller@taxdestinations.in',
      phone: '+91 97690 88123',
      roles: ['COMPANY_SELLER'],
      activeRole: 'COMPANY_SELLER',
      activeWorkspace: 'COMPANY_SELLER',
      availableWorkspaces: ['COMPANY_SELLER'],
      subscriptionTier: 'VERIFIED_SELLER',
      entitlements: ['FEATURE_LISTING', 'PRIORITY_INBOX_ACCESS'],
      isIdentityVerified: true,
      companyName: 'MedCore Healthcare Pvt Ltd',
      createdAt: '2024-05-18'
    }
  },
  {
    id: 'demo-customer',
    roleTitle: 'Customer / Client',
    badge: 'CUSTOMER',
    email: 'customer@taxdestinations.in',
    password: 'Password@123',
    headline: 'Meera Iyer (Solenis GSS India Pvt Ltd)',
    highlights: ['Post GST, Audit, MIS & Virtual CFO service requests', 'Compare verified CA/CS/CMA proposals & hire fast', 'Track ongoing work & message professionals directly'],
    user: {
      id: 'usr-015',
      fullName: 'Meera Iyer',
      email: 'customer@taxdestinations.in',
      phone: '+91 90000 00000',
      roles: ['CUSTOMER'],
      activeRole: 'CUSTOMER',
      activeWorkspace: 'CUSTOMER',
      availableWorkspaces: ['CUSTOMER'],
      subscriptionTier: 'FREE',
      entitlements: [],
      isIdentityVerified: true,
      companyName: 'Solenis GSS India Pvt Ltd',
      createdAt: '2025-01-12'
    }
  }
];

export const SEED_JOBS: JobListing[] = [
  {
    id: 'job-solenis-01',
    posterId: 'usr-002',
    title: 'CMA Industrial Trainee / FP&A Internship',
    companyName: 'Solenis GSS India Pvt Ltd',
    category: 'INTERNSHIP',
    department: 'FP&A / Costing',
    jobType: 'Articleship',
    qualification: ['CMA', 'Fresher'],
    minExperienceYears: 0,
    maxExperienceYears: 1,
    salaryMin: 30000,
    salaryMax: 35000,
    salaryDisplay: '₹30,000 – ₹35,000 / month',
    location: 'Hyderabad, Chennai',
    locations: ['Hyderabad', 'Chennai'],
    openings: 4,
    recruiterJobStatus: 'OPEN',
    workMode: 'Hybrid',
    description: 'Internship role in Solenis GSS India Pvt Ltd within FP&A cost department. Looking for qualified CMA or CMA intermediate freshers with strong analytical skills in costing, variance analysis, and corporate budgeting.',
    responsibilities: [
      'Assist in monthly cost center variance analysis and financial planning.',
      'Prepare product costing reports and gross margin dashboards.',
      'Support internal audit & SAP ERP finance module data entry.'
    ],
    requirements: [
      'Qualified CMA / CMA Intermediate passed candidate.',
      'Proficiency in Advanced Excel (VLOOKUP, Pivot Tables, XLOOKUP).',
      'Strong fundamentals in Management Accounting and Corporate Finance.'
    ],
    skills: ['FP&A', 'Cost Accounting', 'SAP ERP', 'Excel Variance Analysis', 'CMA'],
    postedAt: '2 hours ago',
    viewsCount: 142,
    applicationsCount: 18,
    rawWhatsappSource: `Internship in solenis gss india pvt ltd.
Domain: FP and A cost department.
Requirement: qualified CMA and fresher.
Salary: 30k to 35k.
Interested candidates DM cv.`,
    isAiGenerated: true,
    verificationStatus: 'VERIFIED'
  },
  {
    id: 'job-tax-mgr-02',
    posterId: 'usr-001',
    title: 'Senior Tax Manager (Direct & Indirect Tax)',
    companyName: 'Kothari & Co Chartered Accountants',
    category: 'JOB',
    department: 'Taxation & GST',
    jobType: 'Full-time',
    qualification: ['CA'],
    minExperienceYears: 4,
    maxExperienceYears: 8,
    salaryMin: 1400000,
    salaryMax: 1800000,
    salaryDisplay: '₹14.0 – ₹18.0 LPA',
    location: 'Chennai (Nungambakkam)',
    workMode: 'On-site',
    description: 'Leading CA firm in Chennai seeking a qualified Chartered Accountant with 4-8 years experience handling Income Tax assessments, Transfer Pricing documentation, and complex GST litigation.',
    responsibilities: [
      'Lead ITAT and Tax Audit filings for corporate clients.',
      'Represent clients before Income Tax & GST Appellate authorities.',
      'Manage team of CA Article assistants and junior accountants.'
    ],
    requirements: [
      'CA Qualification with active ICAI Membership.',
      'Proven experience in corporate tax compliance and appellate representation.',
      'In-depth knowledge of Income Tax Act 1961 and CGST/SGST Acts.'
    ],
    skills: ['Corporate Tax', 'GST Litigation', 'Transfer Pricing', 'Income Tax Appellate', 'ICAI'],
    postedAt: '1 day ago',
    viewsCount: 380,
    applicationsCount: 42,
    rawWhatsappSource: `CA firm looking for audit & tax manager
4-8 years experience
Chennai Nungambakkam
Salary 14-18L
Interested share resume`,
    isAiGenerated: true,
    verificationStatus: 'VERIFIED'
  },
  {
    id: 'job-stat-audit-03',
    posterId: 'usr-003',
    title: 'Statutory Audit Assistant Manager',
    companyName: 'BDO India LLP',
    category: 'JOB',
    department: 'Audit & Assurance',
    jobType: 'Full-time',
    qualification: ['CA'],
    minExperienceYears: 2,
    maxExperienceYears: 5,
    salaryMin: 1100000,
    salaryMax: 1500000,
    salaryDisplay: '₹11.0 – ₹15.0 LPA',
    location: 'Mumbai (BKC)',
    workMode: 'Hybrid',
    description: 'BDO India is hiring CA Qualified Statutory Audit professionals. Experience in Ind AS financial statement preparation, statutory audit of listed entities, and internal financial controls.',
    responsibilities: [
      'Execute end-to-end Statutory Audit engagements for listed & unlisted companies.',
      'Review compliance with Ind AS, Schedule III, and CARO 2020 reporting.',
      'Coordinate with client CFOs and finance teams.'
    ],
    requirements: [
      'CA Qualified with 2-5 years statutory audit post-qualification experience.',
      'Strong expertise in Ind AS financial reporting.'
    ],
    skills: ['Statutory Audit', 'Ind AS', 'CARO 2020', 'Big4/Mid-tier CA Experience'],
    postedAt: '2 days ago',
    viewsCount: 520,
    applicationsCount: 65,
    isAiGenerated: false,
    verificationStatus: 'VERIFIED'
  },
  {
    id: 'job-cs-executive-04',
    posterId: 'usr-004',
    title: 'Assistant Company Secretary (ROC & Board Compliance)',
    companyName: 'Hetero Healthcare Ltd',
    category: 'JOB',
    department: 'Corporate Law & Compliance',
    jobType: 'Full-time',
    qualification: ['CS'],
    minExperienceYears: 3,
    maxExperienceYears: 6,
    salaryMin: 900000,
    salaryMax: 1300000,
    salaryDisplay: '₹9.0 – ₹13.0 LPA',
    location: 'Hyderabad (Hitec City)',
    workMode: 'On-site',
    description: 'Leading pharma company looking for a qualified Company Secretary (ICSI member) to manage corporate secretarial compliance, board meetings, ROC annual returns, and SEBI regulations.',
    responsibilities: [
      'Draft Board agendas, minutes, and shareholder resolutions.',
      'Handle ROC e-filings (MGT-7, AOC-4, DIR-12, PAS-3).',
      'Ensure compliance under Companies Act 2013 and secretarial standards.'
    ],
    requirements: [
      'Member of ICSI (Institute of Company Secretaries of India).',
      '3-6 years relevant secretarial experience in corporate sector.'
    ],
    skills: ['Company Law', 'ROC Filings', 'Secretarial Audit', 'Board Minutes', 'ICSI'],
    postedAt: '3 days ago',
    viewsCount: 290,
    applicationsCount: 24,
    isAiGenerated: false,
    verificationStatus: 'VERIFIED'
  },
  {
    id: 'job-vcfo-05',
    posterId: 'usr-005',
    title: 'Virtual CFO / Head of Finance',
    companyName: 'ScaleUp Fintech Solutions',
    category: 'JOB',
    department: 'Virtual CFO',
    jobType: 'Full-time',
    qualification: ['CA', 'CMA', 'CFO'],
    minExperienceYears: 8,
    maxExperienceYears: 15,
    salaryMin: 2800000,
    salaryMax: 3600000,
    salaryDisplay: '₹28.0 – ₹36.0 LPA',
    location: 'Bengaluru (Koramangala)',
    workMode: 'Hybrid',
    description: 'High-growth Series B Fintech startup seeking a seasoned CA/CMA as Virtual CFO. Responsible for capital raising strategy, investor reporting, treasury management, and MIS governance.',
    responsibilities: [
      'Drive strategic financial planning, budgeting, and unit economics optimization.',
      'Lead fundraising due diligence and investor cap-table management.',
      'Oversee regulatory compliance, RBI guidelines for fintech, and tax audits.'
    ],
    requirements: [
      'CA/CMA qualified with 8+ years leadership experience in tech/fintech space.'
    ],
    skills: ['Virtual CFO', 'Fundraising', 'SaaS Financial Modeling', 'Treasury', 'Investor Relations'],
    postedAt: 'Just now',
    viewsCount: 190,
    applicationsCount: 11,
    isAiGenerated: false,
    verificationStatus: 'VERIFIED'
  },
  {
    id: 'job-solenis-02',
    posterId: 'usr-002',
    title: 'Accounts executive',
    companyName: 'Solenis GSS India Pvt Ltd',
    category: 'JOB',
    department: 'Accounting & Finance',
    jobType: 'Full-time',
    qualification: ['B.Com', 'M.Com'],
    minExperienceYears: 1,
    maxExperienceYears: 3,
    salaryMin: 400000,
    salaryMax: 500000,
    salaryDisplay: '₹4–5 lakh a year',
    location: 'Hyderabad, Visakhapatnam, Bengaluru',
    locations: ['Hyderabad', 'Visakhapatnam', 'Bengaluru'],
    openings: 6,
    recruiterJobStatus: 'OPEN',
    workMode: 'On-site',
    description: 'Seeking Accounts Executives for multi-city finance hubs to handle Tally Prime entries, GST reconciliations, vendor payables, and monthly MIS closing.',
    responsibilities: [
      'Manage day-to-day Tally accounting, vendor invoices, and TDS deductions.',
      'Reconcile GSTR-2B input credits and assist in monthly financial close.'
    ],
    requirements: ['B.Com / M.Com with 1-3 years accounting and GST experience.'],
    skills: ['Tally', 'GST', 'Excel'],
    postedAt: '3 hours ago',
    viewsCount: 98,
    applicationsCount: 1,
    isAiGenerated: false,
    verificationStatus: 'VERIFIED'
  },
  {
    id: 'job-solenis-03',
    posterId: 'usr-002',
    title: 'Internal auditor',
    companyName: 'Solenis GSS India Pvt Ltd',
    category: 'JOB',
    department: 'Internal Audit',
    jobType: 'Full-time',
    qualification: ['CA', 'CMA'],
    minExperienceYears: 3,
    maxExperienceYears: 6,
    salaryMin: 1200000,
    salaryMax: 1500000,
    salaryDisplay: '₹12–15 lakh a year',
    location: 'Mumbai',
    locations: ['Mumbai'],
    openings: 1,
    recruiterJobStatus: 'CLOSED',
    workMode: 'Hybrid',
    description: 'Internal Audit specialist responsible for SOX/IFC controls testing, operational risk audits, and plant compliance reviews across West India.',
    responsibilities: ['Conduct IFC walkthroughs and quarterly internal audit reports.'],
    requirements: ['CA / CMA qualified with 3+ years internal audit experience.'],
    skills: ['Audit', 'SAP ERP', 'Costing'],
    postedAt: '1 week ago',
    viewsCount: 210,
    applicationsCount: 0,
    isAiGenerated: false,
    verificationStatus: 'VERIFIED'
  }
];

export const SEED_COMPANIES: CompanyListing[] = [
  {
    id: 'comp-sale-01',
    sellerId: 'usr-001',
    listingTitle: '2019 Registered Private Limited IT Services Company',
    sellerName: 'CA Rajesh Sharma (Owner)',
    sellerEmail: 'rajesh.sharma@ca-assoc.in',
    sellerPhone: '+91 98490 12345',
    sellerContactVisibility: 'PLATFORM_ONLY',
    companyType: 'Private Limited',
    industry: 'IT & Software',
    incorporationYear: 2019,
    registeredCity: 'Hyderabad',
    registeredState: 'Telangana',
    askingPrice: 2500000,
    askingPriceDisplay: '₹25.0 Lakhs',
    businessStatus: 'Active Business',
    annualTurnover: '₹45 Lakhs',
    employeeCount: '8-12 Engineers',
    gstRegistered: true,
    complianceStatus: 'Up-to-Date (ROC & GST)',
    description: 'Active IT software development firm registered in 2019 at Hyderabad. Clean balance sheet, zero existing liabilities, valid GST registration, active bank account in HDFC. Ideal for entrepreneurs looking for immediate bidding eligibility.',
    isVerified: true,
    verifications: {
      identityVerified: true,
      companyDetailsVerified: true,
      rocVerified: true,
      gstVerified: true,
      documentsVerified: true
    },
    documentsCount: 3,
    documents: [
      {
        id: 'doc-inc-01',
        title: 'ROC Certificate of Incorporation (Form 1)',
        type: 'INC_CERT',
        fileName: 'ROC_INC_2019_HYD_4021.pdf',
        fileSize: '1.8 MB',
        uploadedAt: '2024-02-10',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-gst-02',
        title: 'GST REG-06 Registration Certificate',
        type: 'GST_CERT',
        fileName: 'GSTIN_36AAACX1234F1Z9.pdf',
        fileSize: '850 KB',
        uploadedAt: '2024-02-11',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-pl-03',
        title: 'Audited Financial Statements & Tax Return FY24',
        type: 'AUDITED_PL',
        fileName: 'Audited_PL_BalanceSheet_FY24.pdf',
        fileSize: '3.4 MB',
        uploadedAt: '2024-03-01',
        isConfidential: true,
        ndaRequired: true
      }
    ],
    postedAt: '1 day ago',
    enquiriesCount: 14,
    ndaStatus: 'NOT_REQUESTED',
    rawWhatsappSource: `2019 registered Pvt Ltd IT company available for sale.
Hyderabad.
Asking price 25 lakhs.
Active company clean ROC.`
  },
  {
    id: 'comp-sale-02',
    sellerId: 'usr-006',
    sellerName: 'Vikram Mehta (Director)',
    sellerEmail: 'vikram.m@pharmalabs.in',
    sellerPhone: '+91 98200 54321',
    sellerContactVisibility: 'PLATFORM_ONLY',
    listingTitle: 'Clean Shell Pharma & Healthcare Pvt Ltd Company',
    companyType: 'Private Limited',
    industry: 'Pharmaceuticals',
    incorporationYear: 2021,
    registeredCity: 'Mumbai',
    registeredState: 'Maharashtra',
    askingPrice: 1200000,
    askingPriceDisplay: '₹12.0 Lakhs',
    businessStatus: 'Clean Track Record',
    annualTurnover: 'Dormant / No Revenue',
    employeeCount: 'None',
    gstRegistered: true,
    complianceStatus: 'Up-to-Date (ROC & GST)',
    description: 'Dormant pharma private limited incorporation certificate with drug distribution code. Zero debts, audited tax returns filed till FY 2024. Ready for transfer within 7 working days.',
    isVerified: true,
    verifications: {
      identityVerified: true,
      companyDetailsVerified: true,
      rocVerified: true,
      gstVerified: true,
      documentsVerified: false
    },
    documentsCount: 4,
    documents: [
      {
        id: 'doc-ph-01',
        title: 'Certificate of Incorporation (COI)',
        type: 'INC_CERT',
        fileName: 'COI_Pharma_2021_MUM.pdf',
        fileSize: '1.4 MB',
        uploadedAt: '2024-03-10',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-ph-02',
        title: 'GST REG-06 Registration Certificate',
        type: 'GST_CERT',
        fileName: 'GST_27AABCP8821D1Z5.pdf',
        fileSize: '780 KB',
        uploadedAt: '2024-03-11',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-ph-03',
        title: 'ROC Annual Returns (AOC-4 & MGT-7)',
        type: 'ROC_RETURN',
        fileName: 'ROC_Annual_FY24.pdf',
        fileSize: '2.1 MB',
        uploadedAt: '2024-03-12',
        isConfidential: true,
        ndaRequired: true
      }
    ],
    postedAt: '2 days ago',
    enquiriesCount: 8,
    ndaStatus: 'NOT_REQUESTED',
    rawWhatsappSource: `Pharma pvt ltd company sale 2021 reg
Mumbai location
12 Lakhs asking price
Clean ROC and GST filings done`
  },
  {
    id: 'comp-sale-03',
    sellerId: 'usr-007',
    sellerName: 'Suresh Rao (Partner)',
    sellerEmail: 'suresh.rao@logisticsllp.in',
    sellerPhone: '+91 94480 87654',
    sellerContactVisibility: 'PLATFORM_ONLY',
    listingTitle: 'Established 10-Year Old Logistics & Transport LLP',
    companyType: 'LLP',
    industry: 'Logistics',
    incorporationYear: 2014,
    registeredCity: 'Bengaluru',
    registeredState: 'Karnataka',
    askingPrice: 4500000,
    askingPriceDisplay: '₹45.0 Lakhs',
    businessStatus: 'Active Business',
    annualTurnover: '₹1.8 Crores',
    employeeCount: '25+',
    gstRegistered: true,
    complianceStatus: 'Up-to-Date (ROC & GST)',
    description: 'Running logistics entity with active enterprise vendor contracts, fleet vendor tie-ups, and established bank credit limits. High vintage score useful for large PSU tender participations.',
    isVerified: true,
    verifications: {
      identityVerified: true,
      companyDetailsVerified: true,
      rocVerified: true,
      gstVerified: true,
      documentsVerified: true
    },
    documentsCount: 7,
    documents: [
      {
        id: 'doc-lg-01',
        title: 'LLP Incorporation & Partnership Agreement',
        type: 'INC_CERT',
        fileName: 'LLP_Deed_2014_BLR.pdf',
        fileSize: '2.2 MB',
        uploadedAt: '2024-02-18',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-lg-02',
        title: 'GST REG-06 Certificate & Return Summary',
        type: 'GST_CERT',
        fileName: 'GST_29AAKFL5521H1Z2.pdf',
        fileSize: '910 KB',
        uploadedAt: '2024-02-19',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-lg-03',
        title: 'ROC Form 8 & Form 11 Filings',
        type: 'ROC_RETURN',
        fileName: 'LLP_Form8_Form11_FY24.pdf',
        fileSize: '1.6 MB',
        uploadedAt: '2024-02-20',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-lg-04',
        title: 'Audited Financials & ITR FY22-FY24',
        type: 'AUDITED_PL',
        fileName: 'Audited_Financials_3Yrs.pdf',
        fileSize: '4.1 MB',
        uploadedAt: '2024-02-21',
        isConfidential: true,
        ndaRequired: true
      }
    ],
    postedAt: '4 days ago',
    enquiriesCount: 22,
    ndaStatus: 'NOT_REQUESTED'
  },
  {
    id: 'comp-sale-04',
    sellerId: 'usr-006',
    sellerName: 'Vikram Desai (Director)',
    sellerEmail: 'seller@taxdestinations.in',
    sellerPhone: '+91 98220 77889',
    sellerContactVisibility: 'PLATFORM_ONLY',
    listingTitle: 'ISO-Certified Precision Manufacturing Pvt Ltd',
    companyType: 'Private Limited',
    industry: 'Manufacturing',
    incorporationYear: 2017,
    registeredCity: 'Pune',
    registeredState: 'Maharashtra',
    askingPrice: 6500000,
    askingPriceDisplay: '₹65.0 Lakhs',
    businessStatus: 'Active Business',
    annualTurnover: '₹3.2 Crores',
    employeeCount: '35+ Staff',
    debtStatus: 'Zero Term Debt',
    workingCapitalStatus: '₹42 Lakhs Net Working Capital',
    gstRegistered: true,
    complianceStatus: 'Up-to-Date (ROC & GST)',
    description: 'Running precision auto-component manufacturing company in Pune MIDC with active Tier-1 OEM vendor codes, ISO 9001 certification, clean ROC/GST compliance, and full audited financials.',
    isVerified: true,
    verifications: {
      identityVerified: true,
      companyDetailsVerified: true,
      rocVerified: true,
      gstVerified: true,
      documentsVerified: true
    },
    documentsCount: 5,
    documents: [
      {
        id: 'doc-mfg-01',
        title: 'Certificate of Incorporation & MOA/AOA',
        type: 'INC_CERT',
        fileName: 'COI_MOA_AOA_Pune_2017.pdf',
        fileSize: '2.5 MB',
        uploadedAt: '2024-04-02',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-mfg-02',
        title: 'GST Registration & GSTR-3B Compliance Report',
        type: 'GST_CERT',
        fileName: 'GST_27AACCM4120K1Z8.pdf',
        fileSize: '950 KB',
        uploadedAt: '2024-04-03',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-mfg-03',
        title: 'ROC Annual Returns (AOC-4 & MGT-7)',
        type: 'ROC_RETURN',
        fileName: 'ROC_Filings_FY24.pdf',
        fileSize: '1.9 MB',
        uploadedAt: '2024-04-04',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-mfg-04',
        title: 'Audited Balance Sheet & ITR-6 (3 Years)',
        type: 'AUDITED_PL',
        fileName: 'Audited_BS_ITR6_Pune.pdf',
        fileSize: '4.6 MB',
        uploadedAt: '2024-04-05',
        isConfidential: true,
        ndaRequired: true
      }
    ],
    postedAt: '3 days ago',
    enquiriesCount: 11,
    ndaStatus: 'NOT_REQUESTED'
  },
  {
    id: 'comp-sale-05',
    sellerId: 'usr-006',
    sellerName: 'Vikram Desai (Director)',
    sellerEmail: 'seller@taxdestinations.in',
    sellerPhone: '+91 98220 77889',
    sellerContactVisibility: 'PLATFORM_ONLY',
    listingTitle: 'Vintage Financial Services & Wealth Advisory Pvt Ltd',
    companyType: 'Private Limited',
    industry: 'Financial Services',
    incorporationYear: 2016,
    registeredCity: 'Delhi NCR',
    registeredState: 'Delhi',
    askingPrice: 8500000,
    askingPriceDisplay: '₹85.0 Lakhs',
    businessStatus: 'Clean Track Record',
    annualTurnover: '₹1.1 Crores',
    employeeCount: '8 Advisors',
    debtStatus: 'Zero Debt',
    gstRegistered: true,
    complianceStatus: 'Up-to-Date (ROC & GST)',
    description: '8-year vintage financial advisory and corporate treasury private limited company in Delhi NCR. Unblemished compliance record, zero regulatory notices, ready for immediate shareholding transfer.',
    isVerified: true,
    verifications: {
      identityVerified: true,
      companyDetailsVerified: true,
      rocVerified: true,
      gstVerified: true,
      documentsVerified: true
    },
    documentsCount: 4,
    documents: [
      {
        id: 'doc-fin-01',
        title: 'Certificate of Incorporation (CIN)',
        type: 'INC_CERT',
        fileName: 'COI_FinServ_2016_DEL.pdf',
        fileSize: '1.3 MB',
        uploadedAt: '2024-04-10',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-fin-02',
        title: 'GST REG-06 Certificate',
        type: 'GST_CERT',
        fileName: 'GST_07AAACF9012M1Z4.pdf',
        fileSize: '740 KB',
        uploadedAt: '2024-04-11',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-fin-03',
        title: 'ROC Compliance & Shareholding Register',
        type: 'ROC_RETURN',
        fileName: 'ROC_Shareholding_FY24.pdf',
        fileSize: '2.0 MB',
        uploadedAt: '2024-04-12',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-fin-04',
        title: 'Audited Financial Statements FY24',
        type: 'AUDITED_PL',
        fileName: 'Audited_FinServ_FY24.pdf',
        fileSize: '3.2 MB',
        uploadedAt: '2024-04-13',
        isConfidential: true,
        ndaRequired: true
      }
    ],
    postedAt: '5 days ago',
    enquiriesCount: 9,
    ndaStatus: 'NOT_REQUESTED'
  },
  {
    id: 'comp-sale-06',
    sellerId: 'usr-007',
    sellerName: 'Suresh Rao',
    sellerContactVisibility: 'PLATFORM_ONLY',
    listingTitle: 'Active Healthcare & Diagnostic Clinic Pvt Ltd',
    companyType: 'Private Limited',
    industry: 'Healthcare',
    incorporationYear: 2018,
    registeredCity: 'Chennai',
    registeredState: 'Tamil Nadu',
    askingPrice: 3800000,
    askingPriceDisplay: '₹38.0 Lakhs',
    businessStatus: 'Active Business',
    annualTurnover: '₹95 Lakhs',
    employeeCount: '18 Staff',
    gstRegistered: true,
    complianceStatus: 'Up-to-Date (ROC & GST)',
    description: 'Accredited diagnostic and outpatient healthcare Pvt Ltd in Chennai with clean tax returns, active TPA empanelments, and full ROC compliance.',
    isVerified: true,
    verifications: {
      identityVerified: true,
      companyDetailsVerified: true,
      rocVerified: true,
      gstVerified: true,
      documentsVerified: true
    },
    documentsCount: 4,
    documents: [
      {
        id: 'doc-hc-01',
        title: 'Certificate of Incorporation (COI)',
        type: 'INC_CERT',
        fileName: 'COI_Health_2018_CHE.pdf',
        fileSize: '1.5 MB',
        uploadedAt: '2024-04-14',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-hc-02',
        title: 'GST Registration Certificate',
        type: 'GST_CERT',
        fileName: 'GST_33AABCH3312K1Z1.pdf',
        fileSize: '790 KB',
        uploadedAt: '2024-04-14',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-hc-03',
        title: 'ROC Annual Filings & Audited Financials',
        type: 'AUDITED_PL',
        fileName: 'ROC_Audited_Chennai_FY24.pdf',
        fileSize: '3.0 MB',
        uploadedAt: '2024-04-15',
        isConfidential: true,
        ndaRequired: true
      }
    ],
    postedAt: '6 days ago',
    enquiriesCount: 6,
    ndaStatus: 'NOT_REQUESTED'
  },
  {
    id: 'comp-sale-07',
    sellerId: 'usr-007',
    sellerName: 'Suresh Rao',
    sellerContactVisibility: 'PLATFORM_ONLY',
    listingTitle: 'Industrial Trading & Distribution LLP',
    companyType: 'LLP',
    industry: 'Trading & Distribution',
    incorporationYear: 2020,
    registeredCity: 'Ahmedabad',
    registeredState: 'Gujarat',
    askingPrice: 1800000,
    askingPriceDisplay: '₹18.0 Lakhs',
    businessStatus: 'Active Business',
    annualTurnover: '₹72 Lakhs',
    employeeCount: '12 Staff',
    gstRegistered: true,
    complianceStatus: 'Up-to-Date (ROC & GST)',
    description: 'B2B industrial supplies and trading LLP registered in Ahmedabad with active IEC import-export code, GST compliance, and clean bank track record.',
    isVerified: true,
    verifications: {
      identityVerified: true,
      companyDetailsVerified: true,
      rocVerified: true,
      gstVerified: true,
      documentsVerified: true
    },
    documentsCount: 3,
    documents: [
      {
        id: 'doc-tr-01',
        title: 'LLP Certificate & Incorporation Agreement',
        type: 'INC_CERT',
        fileName: 'LLP_Trading_2020_AMD.pdf',
        fileSize: '1.7 MB',
        uploadedAt: '2024-04-16',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-tr-02',
        title: 'GST & IEC Registration Certificates',
        type: 'GST_CERT',
        fileName: 'GST_IEC_24AAKFT1209J1Z5.pdf',
        fileSize: '860 KB',
        uploadedAt: '2024-04-16',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-tr-03',
        title: 'Audited Financials FY24',
        type: 'AUDITED_PL',
        fileName: 'Financials_AMD_FY24.pdf',
        fileSize: '2.4 MB',
        uploadedAt: '2024-04-16',
        isConfidential: true,
        ndaRequired: true
      }
    ],
    postedAt: '1 week ago',
    enquiriesCount: 4,
    ndaStatus: 'NOT_REQUESTED'
  },
  {
    id: 'comp-sale-08',
    sellerId: 'usr-006',
    sellerName: 'Vikram Desai',
    sellerContactVisibility: 'PLATFORM_ONLY',
    listingTitle: 'Corporate Advisory & Management Consulting Pvt Ltd',
    companyType: 'Private Limited',
    industry: 'Consulting',
    incorporationYear: 2019,
    registeredCity: 'Mumbai',
    registeredState: 'Maharashtra',
    askingPrice: 2900000,
    askingPriceDisplay: '₹29.0 Lakhs',
    businessStatus: 'Active Business',
    annualTurnover: '₹58 Lakhs',
    employeeCount: '10 Consultants',
    gstRegistered: true,
    complianceStatus: 'Up-to-Date (ROC & GST)',
    description: 'Established corporate advisory and risk consulting entity in Mumbai with empanelled SME clients, zero debt, and up-to-date ROC & GST filings.',
    isVerified: true,
    verifications: {
      identityVerified: true,
      companyDetailsVerified: true,
      rocVerified: true,
      gstVerified: true,
      documentsVerified: true
    },
    documentsCount: 3,
    documents: [
      {
        id: 'doc-co-01',
        title: 'Certificate of Incorporation (COI)',
        type: 'INC_CERT',
        fileName: 'COI_Consulting_2019_MUM.pdf',
        fileSize: '1.2 MB',
        uploadedAt: '2024-04-17',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-co-02',
        title: 'GST Registration Certificate',
        type: 'GST_CERT',
        fileName: 'GST_27AABCC7721Q1Z9.pdf',
        fileSize: '720 KB',
        uploadedAt: '2024-04-17',
        isConfidential: true,
        ndaRequired: true
      },
      {
        id: 'doc-co-03',
        title: 'ROC & Audited P&L FY24',
        type: 'AUDITED_PL',
        fileName: 'ROC_Audited_MUM_FY24.pdf',
        fileSize: '2.8 MB',
        uploadedAt: '2024-04-17',
        isConfidential: true,
        ndaRequired: true
      }
    ],
    postedAt: '1 week ago',
    enquiriesCount: 7,
    ndaStatus: 'NOT_REQUESTED'
  }
];

export const SEED_BUY_REQUESTS: AcquisitionRequest[] = [
  {
    id: 'buy-req-01',
    buyerId: 'usr-008',
    buyerName: 'Anand Varma (Angel Investor)',
    preferredIndustry: 'IT & Software',
    preferredLocation: 'Hyderabad or Bengaluru',
    budgetMin: 2000000,
    budgetMax: 5000000,
    budgetDisplay: '₹20L – ₹50L',
    minCompanyAgeYears: 5,
    specificRequirements: 'Looking for a 5+ year vintage IT company with active GST and no tax disputes for enterprise SaaS bidding.',
    postedAt: 'Yesterday'
  },
  {
    id: 'buy-req-02',
    buyerId: 'usr-009',
    buyerName: 'Srikanth Advisory Group',
    preferredIndustry: 'Financial Services / NBFC',
    preferredLocation: 'Mumbai / Delhi NCR',
    budgetMin: 5000000,
    budgetMax: 15000000,
    budgetDisplay: '₹50L – ₹1.5 Cr',
    minCompanyAgeYears: 3,
    specificRequirements: 'Urgent requirement for registered financial services company with clean balance sheet and tax clearances.',
    postedAt: '3 days ago'
  },
  {
    id: 'buy-req-03',
    buyerId: 'usr-008',
    buyerName: 'Anand Varma (Angel Investor)',
    preferredIndustry: 'Manufacturing',
    preferredLocation: 'Pune or Chennai',
    budgetMin: 4000000,
    budgetMax: 9000000,
    budgetDisplay: '₹40L – ₹90L',
    minCompanyAgeYears: 4,
    specificRequirements: 'Seeking ISO-certified manufacturing Private Limited entity with active GST and clean ROC annual filings.',
    postedAt: '2 days ago'
  }
];

export const SEED_PROFESSIONALS: ProfessionalProfile[] = [
  {
    id: 'prof-01',
    userId: 'usr-001',
    name: 'CA Rajesh Sharma',
    title: 'Senior Tax & Audit Partner | ACA',
    primaryQualification: 'CA',
    membershipNumber: 'ICAI-M-402918',
    totalExperienceYears: 9,
    currentCompany: 'Sharma & Associates CA Firm',
    location: 'Hyderabad, Telangana',
    skills: ['Statutory Audit', 'GST Advisory', 'Direct Tax', 'ICAI Member', 'Transfer Pricing'],
    expectedSalaryDisplay: 'Consulting / Retainer',
    noticePeriodDays: 0,
    bio: 'Fellow Chartered Accountant with 9+ years of practice in direct taxation, GST litigation, statutory audit of listed entities, and corporate restructuring.',
    isAvailableForHire: true,
    isVerified: true,
    verifications: {
      identityVerified: true,
      companyDetailsVerified: true,
      rocVerified: true,
      gstVerified: true,
      documentsVerified: true
    },
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    experiences: [
      { company: 'Sharma & Associates CA Firm', role: 'Senior Tax Partner', duration: '2019 – Present' },
      { company: 'Deloitte India', role: 'Assistant Audit Manager', duration: '2016 – 2019' }
    ],
    education: [
      { degree: 'Chartered Accountant (ACA)', institution: 'ICAI New Delhi', year: '2015' },
      { degree: 'B.Com (Honours)', institution: 'Osmania University', year: '2013' }
    ],
    servicesOffered: ['Income Tax Appeals', 'GST Litigation', 'Ind AS Advisory', 'Statutory Audit']
  },
  {
    id: 'prof-02',
    userId: 'usr-010',
    name: 'CS Priya Venkatesh',
    title: 'Practicing Company Secretary | FCS',
    primaryQualification: 'CS',
    membershipNumber: 'ICSI-F-10294',
    totalExperienceYears: 7,
    currentCompany: 'PV Secretarial Consultants',
    location: 'Chennai, Tamil Nadu',
    skills: ['ROC Filings', 'Companies Act 2013', 'SEBI Compliance', 'Secretarial Audit', 'Mergers'],
    expectedSalaryDisplay: '₹15 – 18 LPA / Retainership',
    noticePeriodDays: 15,
    bio: 'Practicing CS specializing in secretarial audits, NCLT merger petitions, board advisory, and foreign direct investment (FDI) reporting.',
    isAvailableForHire: true,
    isVerified: true,
    verifications: {
      identityVerified: true,
      companyDetailsVerified: true,
      rocVerified: true,
      gstVerified: true,
      documentsVerified: true
    },
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    experiences: [
      { company: 'PV Secretarial Consultants', role: 'Managing Principal CS', duration: '2020 – Present' },
      { company: 'Sundaram Fasteners Ltd', role: 'Assistant Company Secretary', duration: '2017 – 2020' }
    ],
    education: [
      { degree: 'Fellow Company Secretary (FCS)', institution: 'ICSI New Delhi', year: '2017' }
    ],
    servicesOffered: ['NCLT Merger Petitions', 'Secretarial Audits', 'ROC Compliance']
  },
  {
    id: 'prof-03',
    userId: 'usr-011',
    name: 'CMA Vikramaditya Rao',
    title: 'Head of FP&A & Cost Audit | ACMA',
    primaryQualification: 'CMA',
    membershipNumber: 'ICMAI-39201',
    totalExperienceYears: 11,
    currentCompany: 'Apex Manufacturing Group',
    location: 'Bengaluru, Karnataka',
    skills: ['Cost Audit', 'FP&A', 'SAP CO Module', 'Plant Budgeting', 'Product Costing'],
    expectedSalaryDisplay: '₹24 – 28 LPA',
    noticePeriodDays: 30,
    bio: 'Experienced CMA with extensive background in manufacturing plant cost optimization, inventory valuation under CAS standards, and strategic CFO advisory.',
    isAvailableForHire: true,
    isVerified: true,
    verifications: {
      identityVerified: true,
      companyDetailsVerified: true,
      rocVerified: true,
      gstVerified: true,
      documentsVerified: true
    },
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    experiences: [
      { company: 'Apex Manufacturing Group', role: 'Head of FP&A & Costing', duration: '2018 – Present' }
    ],
    education: [
      { degree: 'Cost & Management Accountant (ACMA)', institution: 'ICMAI Kolkata', year: '2013' }
    ],
    servicesOffered: ['Cost Audit Reporting', 'Plant Cost Optimization', 'SAP CO Module Setup']
  }
];

export const SEED_QUESTIONS: CommunityQuestion[] = [
  {
    id: 'q-101',
    authorName: 'CA Ramesh Chandran',
    authorRole: 'Practicing CA (Hyderabad)',
    category: 'GST',
    title: 'Input Tax Credit (ITC) reversal requirement for exempted turnover under Rule 42',
    content: 'For a manufacturing unit producing both taxable and exempted goods, how should common credit on input services be apportioned under Rule 42 of CGST Rules 2017 for Q3 FY24?',
    createdAt: '3 hours ago',
    answersCount: 2,
    answers: [
      {
        id: 'ans-1',
        authorName: 'CA Sneha Reddy',
        authorRole: 'Senior Tax Manager',
        content: 'Rule 42 requires calculating D1 (credit attributed exclusively to exempted goods) and D2 (5% of common credit as turnover ratio). Ensure monthly calculations are reconciled with annual GSTR-9C filings.',
        createdAt: '2 hours ago',
        upvotes: 5
      },
      {
        id: 'ans-2',
        authorName: 'CMA Vikramaditya Rao',
        authorRole: 'ACMA Cost Accountant',
        content: 'Also verify if any capital goods ITC needs Rule 43 60-month amortization treatment.',
        createdAt: '1 hour ago',
        upvotes: 3
      }
    ]
  },
  {
    id: 'q-102',
    authorName: 'CS Priya Venkatesh',
    authorRole: 'Practicing CS (Chennai)',
    category: 'ROC & Companies Act',
    title: 'Filing BEN-2 disclosure for Significant Beneficial Ownership (SBO)',
    content: 'If an ultimate holding entity is registered in Singapore with 100% equity in an Indian Subsidiary, what supporting documents are mandatory for Form BEN-2 filing with ROC?',
    createdAt: '1 day ago',
    answersCount: 1,
    answers: [
      {
        id: 'ans-3',
        authorName: 'CA Kothari',
        authorRole: 'Senior Managing Partner',
        content: 'Attach the SBO declaration in Form BEN-1, Singapore ACRA business profile, and board resolution declaring the ultimate individual beneficiary holding >10% economic interest.',
        createdAt: '18 hours ago',
        upvotes: 4
      }
    ]
  }
];

export const SEED_TOPICS: TopicChannel[] = [
  { id: 'top-1', name: 'GST & Indirect Tax', category: 'Taxation', description: 'Updates on GSTR-3B, ITC Rule 42/43, GST Council decisions, & appellate tribunal rulings.', followersCount: 1420, isFollowing: true },
  { id: 'top-2', name: 'Statutory & Internal Audit', category: 'Audit', description: 'CARO 2020 compliance, ICAI Peer Review Board standards, and CARO risk matrices.', followersCount: 980, isFollowing: true },
  { id: 'top-3', name: 'M&A & Entity Acquisitions', category: 'Acquisition', description: 'Private Limited company buy/sell trends, EV multiples, and ROC valuation guidelines.', followersCount: 1150, isFollowing: true },
  { id: 'top-4', name: 'ROC & Secretarial Compliance', category: 'Compliance', description: 'Companies Act 2013, Form MGT-7, AOC-4, DIR-3 KYC, and NCLT petition procedures.', followersCount: 740, isFollowing: false },
  { id: 'top-5', name: 'FP&A & Virtual CFO Advisory', category: 'Finance', description: 'SaaS financial modeling, capital budgeting, SaaS unit economics, & startup CFO strategies.', followersCount: 1290, isFollowing: true }
];

export const SEED_MARKET_SIGNALS: MarketSignalItem[] = [
  {
    id: 'sig-1',
    region: 'Hyderabad & Telangana',
    title: 'Audit & Tax Leadership Hiring Demand',
    metric1: '38 Active CA Openings',
    metric2: '₹14 - 22 LPA Salary Range',
    metric3: 'High Demand: Statutory Audit & ITAT Litigation',
    category: 'HIRING'
  },
  {
    id: 'sig-2',
    region: 'Pan-India Tech & Services',
    title: 'Pvt Ltd Entity Acquisition Demand',
    metric1: '14 Active IT Buyer Mandates',
    metric2: '₹20L - 60L Target Budget',
    metric3: 'Top Requirement: 3+ Yrs Incorporation Vintage',
    category: 'ACQUISITION'
  },
  {
    id: 'sig-3',
    region: 'Bengaluru & Chennai',
    title: 'Virtual CFO & Retainership Services Demand',
    metric1: '9 Retainership Requests',
    metric2: '₹75,000 - 1.5L / Month',
    metric3: 'Focus: Fintech & Plant Costing',
    category: 'SERVICES'
  }
];

export const SEED_SERVICE_REQUIREMENTS: ProfessionalServiceRequirement[] = [
  {
    id: 'srv-1',
    posterId: 'usr-008',
    posterName: 'Anand Varma (Angel Investor)',
    serviceType: 'Virtual CFO',
    industry: 'IT & Software',
    location: 'Hyderabad / Remote',
    budgetDisplay: '₹1.2 Lakhs / Month',
    description: 'Seeking a qualified CA for monthly Virtual CFO retainer: investor MIS reporting, cash flow modeling, and GST/TDS oversight.',
    postedAt: '2 days ago'
  },
  {
    id: 'srv-2',
    posterId: 'usr-009',
    posterName: 'Solenis India Pvt Ltd',
    serviceType: 'GST Consultant',
    industry: 'Manufacturing',
    location: 'Chennai',
    budgetDisplay: '₹60,000 / Month',
    description: 'Require a practicing CA / Tax Specialist for monthly GSTR-1 & 3B audit review, ITC reconciliation, and departmental notice responses.',
    postedAt: 'Yesterday'
  }
];

