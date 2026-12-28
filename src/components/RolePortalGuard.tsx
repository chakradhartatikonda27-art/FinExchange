'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '../context/AppContext';
import { WorkspaceRole } from '../types';
import { PortalAuthGate } from './PortalAuthGate';
import { getWorkspaceRoute, WORKSPACE_LABEL_MAP } from '../lib/workspaceRoutes';
import { ArrowRight, KeyRound, ShieldAlert } from 'lucide-react';

interface RolePortalGuardProps {
  requiredRole: WorkspaceRole;
  allowedRoles?: WorkspaceRole[];
  portalName: string;
  nextPathOverride?: string;
  children: React.ReactNode;
}

export const RolePortalGuard: React.FC<RolePortalGuardProps> = ({
  requiredRole,
  allowedRoles,
  portalName,
  nextPathOverride,
  children
}) => {
  const { currentUser, isAuthenticated, isAuthReady, activeWorkspace, switchWorkspace } = useApp();
  const portalRoute = nextPathOverride || getWorkspaceRoute(requiredRole);
  const effectiveAllowed = allowedRoles && allowedRoles.length > 0 ? allowedRoles : [requiredRole];
  const isAllowedActive = effectiveAllowed.includes(activeWorkspace);

  const matchingAvailableRole = effectiveAllowed.find((role) =>
    currentUser.availableWorkspaces.includes(role)
  );
  const canSwitchToRole = isAuthenticated && Boolean(matchingAvailableRole);

  useEffect(() => {
    if (isAuthReady && isAuthenticated && !isAllowedActive && matchingAvailableRole) {
      switchWorkspace(matchingAvailableRole);
    }
  }, [isAuthReady, isAuthenticated, isAllowedActive, matchingAvailableRole, switchWorkspace]);

  if (!isAuthReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 rounded-full border-2 border-[#532BE2] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-semibold text-[#5D5B76]">Loading {portalName}...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <PortalAuthGate
        portalName={portalName}
        nextPath={portalRoute}
        recommendedRole={requiredRole}
      />
    );
  }

  if (!isAllowedActive) {
    if (canSwitchToRole) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 rounded-full border-2 border-[#532BE2] border-t-transparent animate-spin mx-auto" />
            <p className="text-xs font-semibold text-[#5D5B76]">Opening {portalName}...</p>
          </div>
        </div>
      );
    }

    const activeRoute = getWorkspaceRoute(activeWorkspace);
    const activeLabel = WORKSPACE_LABEL_MAP[activeWorkspace] || 'Current';
    const requiredLabel = effectiveAllowed
      .map((r) => WORKSPACE_LABEL_MAP[r])
      .filter(Boolean)
      .join(' or ');

    return (
      <div className="max-w-lg mx-auto py-16 px-4 sm:px-6">
        <div className="bg-white rounded-3xl border border-[#E7E5F2] shadow-sm p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-[#F6F4FE] text-[#532BE2] flex items-center justify-center mx-auto border border-[#DDD6FB]">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-extrabold text-[#170D45]">
              {portalName} requires a {requiredLabel} login
            </h1>
            <p className="text-xs sm:text-sm text-[#5D5B76] leading-relaxed">
              You are currently signed in to the <strong>{activeLabel} Portal</strong>. Please sign in with a matching role account to view this data.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link
              href={activeRoute}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-[#532BE2] hover:bg-[#431EC9] text-white text-xs font-extrabold shadow-xs transition-colors"
            >
              <span>Go to {activeLabel} Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href={`/login?next=${encodeURIComponent(portalRoute)}&role=${encodeURIComponent(requiredRole)}`}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl border border-[#DDD6FB] text-[#170D45] hover:bg-[#F6F4FE] text-xs font-bold transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Sign in as {WORKSPACE_LABEL_MAP[requiredRole]}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
