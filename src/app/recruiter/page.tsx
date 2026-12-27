'use client';

import React from 'react';
import { RolePortalGuard } from '../../components/RolePortalGuard';
import { RecruiterPortal } from '../../components/RecruiterPortal';

export default function RecruiterPortalPage() {
  return (
    <RolePortalGuard requiredRole="RECRUITER" portalName="Recruiter Portal">
      <RecruiterPortal />
    </RolePortalGuard>
  );
}
