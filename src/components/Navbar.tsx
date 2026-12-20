'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { WorkspaceRole } from '../types';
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
  KeyRound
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
  }
};

export const Navbar: React.FC<NavbarProps> = ({ onOpenCreateModal }) => {
  const pathname = usePathname();
  const { currentUser, isAuthenticated, activeWorkspace, switchWorkspace, switchSubscriptionTier, logout } = useApp();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentConfig = WORKSPACE_CONFIG[activeWorkspace] || WORKSPACE_CONFIG.CANDIDATE;
  const ActiveIcon = currentConfig.icon;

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
        { href: '/jobs', label: 'Jobs' },
        { href: '/directory', label: 'Professionals' },
        { href: '/companies', label: 'Companies' },
        { href: '/#verification', label: 'Verification' },
      ];
    }

    switch (activeWorkspace) {
      case 'CANDIDATE':
        return [
          { href: '/', label: 'Home' },
          { href: '/jobs', label: 'Jobs' },
          { href: '/dashboard', label: 'My Workspace' },
        ];
      case 'RECRUITER':
        return [
          { href: '/', label: 'Home' },
          { href: '/directory', label: 'Candidate Profiles' },
          { href: '/jobs', label: 'Jobs' },
          { href: '/dashboard', label: 'Recruiter Workspace' },
        ];
      case 'PROFESSIONAL':
        return [
          { href: '/', label: 'Home' },
          { href: '/jobs', label: 'Opportunities' },
          { href: '/directory', label: 'Directory' },
          { href: '/dashboard', label: 'My Workspace' },
        ];
      case 'COMPANY_BUYER':
        return [
          { href: '/', label: 'Home' },
          { href: '/companies', label: 'Companies' },
          { href: '/dashboard', label: 'Buyer Workspace' },
        ];
      case 'COMPANY_SELLER':
        return [
          { href: '/', label: 'Home' },
          { href: '/companies', label: 'Buyer Mandates' },
          { href: '/dashboard', label: 'Seller Workspace' },
        ];
      default:
        return [
          { href: '/', label: 'Home' },
          { href: '/dashboard', label: 'Workspace' },
        ];
    }
  };

  const navLinks = getNavLinks();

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
              const isHashLink = link.href.includes('#');
              const isActive = !isHashLink && (pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href)));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-all ${
                    isActive
                      ? 'text-[#532BE2] bg-[#F6F4FE] font-bold'
                      : 'text-[#3F3B57] hover:text-[#170D45] hover:bg-[#F6F4FE]/60'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Sign In / Workspace Selector & Post a listing */}
          <div className="flex items-center space-x-3">
            
            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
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
                className="px-2.5 py-1.5 text-[13px] font-semibold text-[#170D45] hover:text-[#532BE2] transition-colors"
              >
                Sign in
              </Link>
            )}

            {/* Primary CTA Button matching PDF ("Post a listing") */}
            {(!isAuthenticated || activeWorkspace !== 'CANDIDATE') && (
              <button
                onClick={onOpenCreateModal}
                className="px-3.5 py-2 rounded-md bg-[#532BE2] hover:bg-[#431EC9] text-white font-bold text-xs shadow-xs transition-all active:scale-95"
                title="Create Listing or Paste WhatsApp Post with AI"
              >
                Post a listing
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};
