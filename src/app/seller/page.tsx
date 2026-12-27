'use client';

import React from 'react';
import { RolePortalGuard } from '../../components/RolePortalGuard';
import { SellerPortal } from '../../components/SellerPortal';

export default function SellerPortalPage() {
  return (
    <RolePortalGuard requiredRole="COMPANY_SELLER" portalName="Company Seller Portal">
      <SellerPortal />
    </RolePortalGuard>
  );
}
