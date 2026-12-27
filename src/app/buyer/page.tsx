'use client';

import React from 'react';
import { RolePortalGuard } from '../../components/RolePortalGuard';
import { BuyerPortal } from '../../components/BuyerPortal';

export default function BuyerPortalPage() {
  return (
    <RolePortalGuard requiredRole="COMPANY_BUYER" portalName="Company Buyer Portal">
      <BuyerPortal />
    </RolePortalGuard>
  );
}
