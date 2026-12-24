import { CompanyDocumentItem } from '../types';

export interface AcquisitionDocTemplate {
  id: string;
  order?: number;
  title: string;
  type: CompanyDocumentItem['type'];
  isMandatory: boolean;
}

export const MANDATORY_ACQUISITION_DOCS: AcquisitionDocTemplate[] = [
  { id: 'MAND_01', order: 1, title: 'Certificate of Incorporation (COI)', type: 'INC_CERT', isMandatory: true },
  { id: 'MAND_02', order: 2, title: 'Company PAN Card', type: 'TAX_CLEARANCE', isMandatory: true },
  { id: 'MAND_03', order: 3, title: 'MOA & AOA', type: 'INC_CERT', isMandatory: true },
  { id: 'MAND_04', order: 4, title: 'Latest MCA Company Master Data', type: 'ROC_RETURN', isMandatory: true },
  { id: 'MAND_05', order: 5, title: 'Current Shareholding & Directors Details', type: 'ROC_RETURN', isMandatory: true },
  { id: 'MAND_06', order: 6, title: "Last 3 Years' Audited Financial Statements", type: 'AUDITED_PL', isMandatory: true },
  { id: 'MAND_07', order: 7, title: "Last 3 Years' Income Tax Returns", type: 'TAX_CLEARANCE', isMandatory: true },
  { id: 'MAND_08', order: 8, title: 'GST Registration & Latest GST Returns', type: 'GST_CERT', isMandatory: true },
  { id: 'MAND_09', order: 9, title: 'Bank Statements (Last 12 Months)', type: 'AUDITED_PL', isMandatory: true },
  { id: 'MAND_10', order: 10, title: 'Details of Existing Loans, Liabilities & Legal Cases', type: 'LEGAL_DOC', isMandatory: true }
];

export const OPTIONAL_ACQUISITION_DOCS: AcquisitionDocTemplate[] = [
  { id: 'OPT_01', title: 'Board Resolution & Shareholder Sale Consent', type: 'LEGAL_DOC', isMandatory: false },
  { id: 'OPT_02', title: 'Key Client Contracts & Vendor Agreements', type: 'LEGAL_DOC', isMandatory: false },
  { id: 'OPT_03', title: 'Industry Licenses, ISO / IEC / MSME Certificates', type: 'INC_CERT', isMandatory: false },
  { id: 'OPT_04', title: 'Fixed Asset Register & Valuation Report', type: 'AUDITED_PL', isMandatory: false }
];

export function buildAcquisitionDocuments(
  companyTag: string,
  mandatoryIds: string[] = MANDATORY_ACQUISITION_DOCS.map(d => d.id),
  optionalIds: string[] = [],
  customFiles: string[] = []
): CompanyDocumentItem[] {
  const today = '2024-04-18';
  const mandatoryItems: CompanyDocumentItem[] = MANDATORY_ACQUISITION_DOCS
    .filter(d => mandatoryIds.includes(d.id))
    .map(d => ({
      id: `${companyTag}-${d.id.toLowerCase()}`,
      title: d.title,
      type: d.type,
      fileName: `${companyTag.toUpperCase()}_${d.id}.pdf`,
      fileSize: d.id === 'MAND_06' || d.id === 'MAND_09' ? '3.2 MB' : '1.4 MB',
      uploadedAt: today,
      isConfidential: true,
      ndaRequired: true,
      isMandatory: true
    }));

  const optionalItems: CompanyDocumentItem[] = OPTIONAL_ACQUISITION_DOCS
    .filter(d => optionalIds.includes(d.id))
    .map(d => ({
      id: `${companyTag}-${d.id.toLowerCase()}`,
      title: d.title,
      type: d.type,
      fileName: `${companyTag.toUpperCase()}_${d.id}.pdf`,
      fileSize: '1.1 MB',
      uploadedAt: today,
      isConfidential: true,
      ndaRequired: true,
      isMandatory: false
    }));

  const customItems: CompanyDocumentItem[] = customFiles.map((fileName, idx) => ({
    id: `${companyTag}-custom-${idx}`,
    title: fileName,
    type: 'LEGAL_DOC',
    fileName,
    fileSize: '1.0 MB',
    uploadedAt: today,
    isConfidential: true,
    ndaRequired: true,
    isMandatory: false
  }));

  return [...mandatoryItems, ...optionalItems, ...customItems];
}
