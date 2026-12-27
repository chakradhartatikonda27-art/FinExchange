import { WorkspaceRole } from '../types';

export const WORKSPACE_ROUTE_MAP: Record<WorkspaceRole, string> = {
  CANDIDATE: '/candidate',
  RECRUITER: '/recruiter',
  PROFESSIONAL: '/professional',
  COMPANY_BUYER: '/buyer',
  COMPANY_SELLER: '/seller',
  CUSTOMER: '/customer'
};

export const WORKSPACE_LABEL_MAP: Record<WorkspaceRole, string> = {
  CANDIDATE: 'Job Seeker',
  RECRUITER: 'Recruiter',
  PROFESSIONAL: 'Professional',
  COMPANY_BUYER: 'Company Buyer',
  COMPANY_SELLER: 'Company Seller',
  CUSTOMER: 'Customer'
};

export const getWorkspaceRoute = (workspace?: WorkspaceRole | null): string =>
  (workspace && WORKSPACE_ROUTE_MAP[workspace]) || '/candidate';
