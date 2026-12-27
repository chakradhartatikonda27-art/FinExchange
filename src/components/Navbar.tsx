'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { getWorkspaceRoute } from '../lib/workspaceRoutes';
import { WorkspaceRole } from '../types';
import { CandidateAvatar } from './Illustrations';
import {
  ChevronDown,
  Check,
  Briefcase,
  Building,
  UserCheck,
  Search,
  PlusCircle,
  Shield,
  LogOut,
  KeyRound,
  Menu,
  X
} from 'lucide-react';

interface NavbarProps {
  onOpenCreateModal: () => void;
}

const WORKSPACE_CONFIG: Record<WorkspaceRole, {
  label: string;
  badge: string;
  icon: React.ElementType;
}> = {
  CANDIDATE: {
    label: 'Job Seeker',
    badge: 'Candidate',
    icon: Briefcase,
  },
  RECRUITER: {
    label: 'Recruiter',
    badge: 'Recruiter',
    icon: PlusCircle,
  },
  PROFESSIONAL: {
    label: 'Professional',
    badge: 'CA/CS/CMA',
    icon: UserCheck,
  },
  COMPANY_BUYER: {
    label: 'Company Buyer',
    badge: 'Buyer',
    icon: Search,
  },
  COMPANY_SELLER: {
    label: 'Company Seller',
    badge: 'Seller',
    icon: Building,
  },
  CUSTOMER: {
    label: 'Customer',
    badge: 'Client',
    icon: Briefcase,
  }
};

export const Navbar: React.FC<NavbarProps> = ({ onOpenCreateModal }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, isAuthenticated, activeWorkspace, switchWorkspace, switchSubscriptionTier, logout } = useApp();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [dashboardTab, setDashboardTab] = useState<string>('APPLICATIONS');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentConfig = WORKSPACE_CONFIG[activeWorkspace] || WORKSPACE_CONFIG.CANDIDATE;
  const ActiveIcon = currentConfig.icon;
  const isCandidatePortal = isAuthenticated && activeWorkspace === 'CANDIDATE';

  useEffect(() => {
    const syncTabFromUrl = () => {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const tab = params.get('tab');
        if (tab) {
          setDashboardTab(tab.toUpperCase());
        } else if (pathname === '/candidate' || pathname === '/dashboard') {
          setDashboardTab('APPLICATIONS');
        }
      }
    };

    syncTabFromUrl();
    const handleCustomTabChange = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail) {
        setDashboardTab(customEvent.detail);
      }
    };
    window.addEventListener('popstate', syncTabFromUrl);
    window.addEventListener('td-candidate-tab', handleCustomTabChange);
    return () => {
      window.removeEventListener('popstate', syncTabFromUrl);
      window.removeEventListener('td-candidate-tab', handleCustomTabChange);
    };
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNavLinks = () => {
    if (!isAuthenticated) {
      return [
        { href: '/', label: 'Home', key: 'HOME' },
        { href: '/login?next=/jobs&role=CANDIDATE', label: 'Jobs', key: 'JOBS' },
        { href: '/login?next=/directory&role=CUSTOMER', label: 'Professionals', key: 'PROFESSIONALS' },
        { href: '/login?next=/companies&role=COMPANY_BUYER', label: 'Companies', key: 'COMPANIES' },
        { href: '/#verification', label: 'Verification', key: 'VERIFICATION' },
      ];
    }

    switch (activeWorkspace) {
      case 'CANDIDATE':
        if (pathname === '/') {
          return [
            { href: '/', label: 'Home', key: 'HOME' },
            { href: '/jobs', label: 'Find jobs', key: 'FIND_JOBS' },
            { href: '/candidate?tab=APPLICATIONS', label: 'Applications', key: 'APPLICATIONS' },
            { href: '/candidate?tab=PROFILE', label: 'My profile', key: 'PROFILE' },
            { href: '/candidate?tab=INBOX', label: 'Messages', key: 'INBOX' },
          ];
        }
        return [
          { href: '/jobs', label: 'Find jobs', key: 'FIND_JOBS' },
          { href: '/candidate?tab=APPLICATIONS', label: 'Applications', key: 'APPLICATIONS' },
          { href: '/candidate?tab=PROFILE', label: 'My profile', key: 'PROFILE' },
          { href: '/candidate?tab=INBOX', label: 'Messages', key: 'INBOX' },
        ];
      case 'RECRUITER':
        return [
          { href: '/', label: 'Home', key: 'HOME' },
          { href: '/directory', label: 'Candidate Profiles', key: 'DIRECTORY' },
          { href: '/jobs', label: 'Jobs', key: 'JOBS' },
          { href: '/recruiter', label: 'Recruiter Portal', key: 'DASHBOARD' },
        ];
      case 'PROFESSIONAL':
        return [
          { href: '/', label: 'Home', key: 'HOME' },
          { href: '/jobs', label: 'Opportunities', key: 'JOBS' },
          { href: '/directory', label: 'Directory', key: 'DIRECTORY' },
          { href: '/professional', label: 'Professional Portal', key: 'DASHBOARD' },
        ];
      case 'COMPANY_BUYER':
        return [
          { href: '/', label: 'Home', key: 'HOME' },
          { href: '/companies', label: 'Companies', key: 'COMPANIES' },
          { href: '/buyer', label: 'Buyer Portal', key: 'DASHBOARD' },
        ];
      case 'COMPANY_SELLER':
        return [
          { href: '/', label: 'Home', key: 'HOME' },
          { href: '/companies', label: 'Buyer Mandates', key: 'COMPANIES' },
          { href: '/seller', label: 'Seller Portal', key: 'DASHBOARD' },
        ];
      case 'CUSTOMER':
        return [
          { href: '/', label: 'Home', key: 'HOME' },
          { href: '/directory', label: 'Professionals', key: 'DIRECTORY' },
          { href: '/customer', label: 'Customer Portal', key: 'DASHBOARD' },
        ];
      default:
        return [
          { href: '/', label: 'Home', key: 'HOME' },
          { href: '/candidate', label: 'Portal', key: 'DASHBOARD' },
        ];
    }
  };

  const navLinks = getNavLinks();

  const checkIsActive = (link: { href: string; key: string }) => {
    if (isCandidatePortal) {
      if (link.key === 'HOME') return pathname === '/';
      if (link.key === 'FIND_JOBS') return pathname?.startsWith('/jobs');
      if (pathname?.startsWith('/candidate') || pathname?.startsWith('/dashboard')) {
        return dashboardTab === link.key;
      }
      return false;
    }
    if (link.href.includes('#')) return false;
    return pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
  };

  const handleCandidateLinkClick = (key: string) => {
    if (key === 'APPLICATIONS' || key === 'PROFILE' || key === 'INBOX') {
      setDashboardTab(key);
      window.dispatchEvent(new CustomEvent('td-candidate-tab', { detail: key }));
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#ECEAF4] transition-all">
      <div className="max-w-[960px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center space-x-2 group shrink-0">
            <div className="w-7 h-7 rounded-full overflow-hidden shadow-xs shrink-0 ring-1 ring-[#DDD6FB] group-hover:scale-105 transition-transform">
              <img
                src="/logo.jpg"
                alt="Tax Destinations"
                className="w-full h-full object-cover scale-105"
              />
            </div>
            <span className="text-[14px] font-extrabold tracking-tight text-[#170D45] group-hover:text-[#532BE2] transition-colors">
              Tax Destinations
            </span>
          </Link>

          {/* Clean Center Navigation (Desktop) */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map((link) => {
              const isActive = checkIsActive(link);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => isCandidatePortal && handleCandidateLinkClick(link.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-all ${
                    isActive
                      ? 'text-[#532BE2] bg-[#EFEAFE] font-bold'
                      : 'text-[#170D45] hover:text-[#532BE2] hover:bg-[#F6F4FE]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Candidate Avatar / Role Dropdown / Sign in & Post */}
          <div className="flex items-center space-x-3">
            
            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                {isCandidatePortal ? (
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center space-x-2 py-1 px-1.5 rounded-full hover:bg-[#F6F4FE] text-xs font-bold text-[#170D45] transition-all"
                    title="Account & Role Settings"
                  >
                    <CandidateAvatar className="w-7 h-7" />
                    <span className="hidden sm:inline">{currentUser.fullName.split(' ')[0]}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#E5E2F2] bg-[#F9F8FE] hover:bg-[#F1EDFD] text-xs font-bold text-[#170D45] transition-all"
                    title="Switch Workspace or Account"
                  >
                    <ActiveIcon className="w-3.5 h-3.5 text-[#532BE2] shrink-0" />
                    <span className="hidden sm:inline">{currentConfig.label}</span>
                    <span className="sm:hidden">{currentConfig.badge}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#6D6A85] shrink-0" />
                  </button>
                )}

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-[#E5E2F2] shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3.5 py-2 border-b border-[#F1EFF8]">
                      <span className="block text-xs font-extrabold text-[#170D45] truncate">{currentUser.fullName}</span>
                      <span className="block text-[10px] text-[#5D5B76] truncate">{currentUser.email}</span>
                    </div>

                    <div className="px-3.5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#7A7792]">
                      {currentUser.availableWorkspaces.length > 1 ? 'Switch Workspace Role' : 'Active Role'}
                    </div>

                    {currentUser.availableWorkspaces.map((roleKey) => {
                      const cfg = WORKSPACE_CONFIG[roleKey];
                      if (!cfg) return null;
                      const Icon = cfg.icon;
                      const isSelected = activeWorkspace === roleKey;

                      return (
                        <button
                          key={roleKey}
                          onClick={() => {
                            switchWorkspace(roleKey);
                            setIsDropdownOpen(false);
                            router.push(getWorkspaceRoute(roleKey));
                          }}
                          className={`w-full text-left px-3.5 py-2 flex items-center justify-between text-xs hover:bg-[#F6F4FE] transition-colors ${
                            isSelected ? 'bg-[#F6F4FE] font-extrabold text-[#170D45]' : 'text-[#4B4A62] font-medium'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#532BE2]' : 'text-[#7A7792]'}`} />
                            <span>{cfg.label}</span>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#532BE2]" />}
                        </button>
                      );
                    })}

                    <div className="pt-1.5 mt-1 border-t border-[#F1EFF8] px-3 py-1 space-y-1">
                      <button
                        onClick={() => {
                          const nextTier = currentUser.subscriptionTier === 'FREE' ? 'PRO_BUYER' : 'FREE';
                          switchSubscriptionTier(nextTier);
                        }}
                        className="w-full py-1 text-[11px] font-semibold text-[#5D5B76] hover:text-[#170D45] flex items-center justify-between"
                        title="Toggle between Masked & Unmasked view for demo"
                      >
                        <span className="flex items-center space-x-1.5">
                          <Shield className="w-3.5 h-3.5 text-[#7A7792]" />
                          <span>Privacy View:</span>
                        </span>
                        <span className="font-bold text-[#532BE2] bg-[#F6F4FE] px-1.5 py-0.5 rounded text-[10px]">
                          {currentUser.subscriptionTier === 'FREE' ? 'Masked' : 'Unmasked'}
                        </span>
                      </button>

                      <Link
                        href="/login"
                        onClick={() => setIsDropdownOpen(false)}
                        className="w-full py-1.5 text-[11px] font-bold text-[#170D45] hover:text-[#532BE2] flex items-center space-x-1.5"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-[#7A7792]" />
                        <span>Role Logins / Switch Account</span>
                      </Link>

                      <button
                        onClick={() => {
                          logout();
                          setIsDropdownOpen(false);
                        }}
                        className="w-full py-1.5 text-[11px] font-bold text-rose-600 hover:text-rose-700 flex items-center space-x-1.5"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className={`px-2.5 py-1.5 text-[13px] font-semibold text-[#170D45] hover:text-[#532BE2] transition-colors ${
                  pathname === '/' ? 'hidden md:inline-block' : ''
                }`}
              >
                Sign in
              </Link>
            )}

            {/* Primary CTA Button matching PDF ("Post a listing") */}
            {(!isAuthenticated || activeWorkspace !== 'CANDIDATE') && (
              <button
                onClick={onOpenCreateModal}
                className="hidden md:inline-flex px-3.5 py-2 rounded-md bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-xs transition-all active:scale-95"
                title="Create Listing or Paste WhatsApp Post with AI"
              >
                Post a listing
              </button>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileDrawerOpen((prev) => !prev)}
              className="md:hidden w-10 h-10 -mr-1.5 rounded-xl flex items-center justify-center text-[#170D45] hover:bg-[#F6F4FE] transition-colors touch-manipulation"
              aria-label={mobileDrawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileDrawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>

        </div>

        {/* Mobile Slide-down Drawer */}
        {mobileDrawerOpen && (
          <div className="md:hidden border-t border-[#ECEAF4] py-3 space-y-1.5 bg-white">
            {navLinks.map((link) => {
              const isActive = checkIsActive(link);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => {
                    if (isCandidatePortal) handleCandidateLinkClick(link.key);
                    setMobileDrawerOpen(false);
                  }}
                  className={`flex items-center px-3 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold transition-colors touch-manipulation ${
                    isActive
                      ? 'text-[#532BE2] bg-[#EFEAFE] font-bold'
                      : 'text-[#170D45] hover:bg-[#F6F4FE]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="pt-2 mt-2 border-t border-[#ECEAF4] flex items-center gap-2.5 px-1">
              {!isAuthenticated && (
                <Link
                  href="/login"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex-1 py-2.5 min-h-[44px] rounded-xl border border-[#DDD6FB] text-center text-sm font-bold text-[#170D45] hover:bg-[#F6F4FE] flex items-center justify-center touch-manipulation"
                >
                  Sign in
                </Link>
              )}
              {(!isAuthenticated || activeWorkspace !== 'CANDIDATE') && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    onOpenCreateModal();
                  }}
                  className="flex-1 py-2.5 min-h-[44px] rounded-xl bg-[#532BE2] hover:bg-[#431EC9] text-white text-sm font-bold flex items-center justify-center touch-manipulation"
                >
                  Post a listing
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
