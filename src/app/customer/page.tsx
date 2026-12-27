'use client';

import React from 'react';
import { RolePortalGuard } from '../../components/RolePortalGuard';
import { CustomerPortal } from '../../components/CustomerPortal';

export default function CustomerPortalPage() {
  return (
    <RolePortalGuard requiredRole="CUSTOMER" portalName="Customer Portal">
      <CustomerPortal />
    </RolePortalGuard>
  );
}
