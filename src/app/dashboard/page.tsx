'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../context/AppContext';
import { PortalAuthGate } from '../../components/PortalAuthGate';
import { getWorkspaceRoute } from '../../lib/workspaceRoutes';

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { isAuthenticated, isAuthReady, activeWorkspace } = useApp();

  useEffect(() => {
    if (!isAuthReady || !isAuthenticated) return;
    const baseRoute = getWorkspaceRoute(activeWorkspace);
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(`${baseRoute}${search}`);
  }, [isAuthReady, isAuthenticated, activeWorkspace, router]);

  if (!isAuthenticated) {
    return <PortalAuthGate portalName="Your Portal" nextPath="/dashboard" />;
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center space-y-2">
        <div className="w-8 h-8 rounded-full border-2 border-[#532BE2] border-t-transparent animate-spin mx-auto" />
        <p className="text-xs font-semibold text-[#5D5B76]">Opening your dedicated portal...</p>
      </div>
    </div>
  );
}
