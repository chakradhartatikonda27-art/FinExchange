'use client';

import React from 'react';
import { RolePortalGuard } from '../../components/RolePortalGuard';
import { ProfessionalPortal } from '../../components/ProfessionalPortal';

export default function ProfessionalPortalPage() {
  return (
    <RolePortalGuard requiredRole="PROFESSIONAL" portalName="Professional Portal">
      <ProfessionalPortal />
    </RolePortalGuard>
  );
}
