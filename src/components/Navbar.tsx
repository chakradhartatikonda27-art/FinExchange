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
  LogIn,
  LogOut,
  KeyRound,
  Sparkles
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
        { href: '/', label: 'Home' },
        { href: '/jobs', label: 'Jobs' },
        { href: '/companies', label: 'Companies' },
        { href: '/directory', label: 'Professionals' },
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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center space-x-2.5 group">
            <div className="w-9 h-9 rounded-full overflow-hidden shadow-xs shrink-0 ring-1 ring-slate-200/80 group-hover:scale-105 transition-transform">
              <img
                src="/logo.jpg"
                alt="Tax Destinations"
                className="w-full h-full object-cover scale-105"
              />
            </div>
            <span className="text-lg font-black tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
              Tax Destinations
            </span>
          </Link>

          {/* Clean Center Navigation (Desktop) */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'text-slate-900 bg-slate-100 font-extrabold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Auth / Workspace Selector & Create Button */}
          <div className="flex items-center space-x-2.5">
            
            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-all shadow-2xs"
                  title="Switch Workspace or Account"
                >
                  <ActiveIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="hidden sm:inline">{currentConfig.label}</span>
                  <span className="sm:hidden">{currentConfig.badge}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-slate-200 shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3.5 py-2 border-b border-slate-100">
                      <span className="block text-xs font-extrabold text-slate-900 truncate">{currentUser.fullName}</span>
                      <span className="block text-[10px] text-slate-500 truncate">{currentUser.email}</span>
                    </div>

                    <div className="px-3.5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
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
                          className={`w-full text-left px-3.5 py-2 flex items-center justify-between text-xs hover:bg-slate-50 transition-colors ${
                            isSelected ? 'bg-slate-50 font-extrabold text-slate-900' : 'text-slate-600 font-medium'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-600' : 'text-slate-400'}`} />
                            <span>{cfg.label}</span>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                        </button>
                      );
                    })}

                    <div className="pt-1.5 mt-1 border-t border-slate-100 px-3 py-1 space-y-1">
                      <button
                        onClick={() => {
                          const nextTier = currentUser.subscriptionTier === 'FREE' ? 'PRO_BUYER' : 'FREE';
                          switchSubscriptionTier(nextTier);
                        }}
                        className="w-full py-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 flex items-center justify-between"
                        title="Toggle between Masked & Unmasked view for demo"
                      >
                        <span className="flex items-center space-x-1.5">
                          <Shield className="w-3.5 h-3.5 text-slate-400" />
                          <span>Privacy View:</span>
                        </span>
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded text-[10px]">
                          {currentUser.subscriptionTier === 'FREE' ? 'Masked' : 'Unmasked'}
                        </span>
                      </button>

                      <Link
                        href="/login"
                        onClick={() => setIsDropdownOpen(false)}
                        className="w-full py-1.5 text-[11px] font-bold text-slate-700 hover:text-emerald-700 flex items-center space-x-1.5"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-slate-400" />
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
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 transition-all shadow-2xs"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-600" />
                <span>Sign In</span>
              </Link>
            )}

            {/* Primary AI Action Button (hidden for Candidate-only login so workspace stays focused) */}
            {(!isAuthenticated || activeWorkspace !== 'CANDIDATE') && (
              <button
                onClick={onOpenCreateModal}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-xs transition-all active:scale-95"
                title="Create Listing or Paste WhatsApp Post with AI"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-200 animate-pulse shrink-0" />
                <span>AI Post</span>
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};
