'use client';

import React from 'react';
import { RolePortalGuard } from '../../components/RolePortalGuard';
import { CandidatePortal } from '../../components/CandidatePortal';

export default function CandidatePortalPage() {
  return (
    <RolePortalGuard requiredRole="CANDIDATE" portalName="Job Seeker Portal">
      <CandidatePortal />
    </RolePortalGuard>
  );
}
