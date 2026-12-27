'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { WorkspaceRole } from '../types';
import { KeyRound, LogIn, ArrowLeft } from 'lucide-react';

interface PortalAuthGateProps {
  portalName: string;
  nextPath: string;
  recommendedRole?: WorkspaceRole;
}

export const PortalAuthGate: React.FC<PortalAuthGateProps> = ({
  portalName,
  nextPath,
  recommendedRole
}) => {
  const router = useRouter();
  const { isAuthenticated, isAuthReady } = useApp();

  const loginUrl = `/login?next=${encodeURIComponent(nextPath)}${
    recommendedRole ? `&role=${encodeURIComponent(recommendedRole)}` : ''
  }`;

  useEffect(() => {
    if (isAuthReady && !isAuthenticated) {
      router.replace(loginUrl);
    }
  }, [isAuthReady, isAuthenticated, loginUrl, router]);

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

  return (
    <div className="max-w-lg mx-auto py-16 px-4 sm:px-6">
      <div className="bg-white rounded-3xl border border-[#E7E5F2] shadow-sm p-8 text-center space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-[#F6F4FE] text-[#532BE2] flex items-center justify-center mx-auto border border-[#DDD6FB]">
          <KeyRound className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-extrabold text-[#170D45]">
            Sign in to open {portalName}
          </h1>
          <p className="text-xs sm:text-sm text-[#5D5B76] leading-relaxed">
            Log in or create your Tax Destinations account to browse and interact inside {portalName}.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <Link
            href={loginUrl}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl bg-[#532BE2] hover:bg-[#431EC9] text-white text-xs font-extrabold shadow-xs transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign in or Create account</span>
          </Link>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl border border-[#DDD6FB] text-[#170D45] hover:bg-[#F6F4FE] text-xs font-bold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
