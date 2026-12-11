'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { Home, Briefcase, Building2, UserCheck, Plus, LayoutDashboard, LogIn, Users } from 'lucide-react';

interface BottomNavProps {
  onOpenCreateModal: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ onOpenCreateModal }) => {
  const pathname = usePathname();
  const { activeWorkspace, isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return (
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-2xl px-2 pt-1 pb-safe pb-2">
        <div className="flex items-center justify-around h-14 relative">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center py-1.5 px-3 min-w-[56px] min-h-[48px] touch-manipulation text-[10px] ${
              pathname === '/' ? 'text-emerald-600 font-extrabold' : 'text-slate-500 font-medium'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" />
            <span>Home</span>
          </Link>

          <Link
            href="/jobs"
            className={`flex flex-col items-center justify-center py-1.5 px-3 min-w-[56px] min-h-[48px] touch-manipulation text-[10px] ${
              pathname?.startsWith('/jobs') ? 'text-emerald-600 font-extrabold' : 'text-slate-500 font-medium'
            }`}
          >
            <Briefcase className="w-5 h-5 mb-0.5" />
            <span>Jobs</span>
          </Link>

          <Link
            href="/login"
            className="px-4 h-12 rounded-full bg-emerald-600 text-white font-extrabold text-[11px] flex items-center justify-center space-x-1 shadow-xl transform -translate-y-3 border-4 border-white active:scale-95 transition-transform touch-manipulation"
            aria-label="Role Logins"
          >
            <LogIn className="w-4 h-4" />
            <span>Login</span>
          </Link>

          <Link
            href="/companies"
            className={`flex flex-col items-center justify-center py-1.5 px-3 min-w-[56px] min-h-[48px] touch-manipulation text-[10px] ${
              pathname?.startsWith('/companies') ? 'text-emerald-600 font-extrabold' : 'text-slate-500 font-medium'
            }`}
          >
            <Building2 className="w-5 h-5 mb-0.5" />
            <span>Companies</span>
          </Link>

          <Link
            href="/directory"
            className={`flex flex-col items-center justify-center py-1.5 px-3 min-w-[56px] min-h-[48px] touch-manipulation text-[10px] ${
              pathname?.startsWith('/directory') ? 'text-emerald-600 font-extrabold' : 'text-slate-500 font-medium'
            }`}
          >
            <UserCheck className="w-5 h-5 mb-0.5" />
            <span>Talent</span>
          </Link>
        </div>
      </div>
    );
  }

  const getRoleTabs = () => {
    switch (activeWorkspace) {
      case 'CANDIDATE':
        return {
          second: { href: '/jobs', icon: Briefcase, label: 'Jobs' },
          fourth: { href: '/dashboard', icon: LayoutDashboard, label: 'Applied' },
          showCreate: false
        };
      case 'RECRUITER':
        return {
          second: { href: '/directory', icon: Users, label: 'Candidates' },
          fourth: { href: '/jobs', icon: Briefcase, label: 'Jobs' },
          showCreate: true
        };
      case 'PROFESSIONAL':
        return {
          second: { href: '/jobs', icon: Briefcase, label: 'Roles' },
          fourth: { href: '/directory', icon: UserCheck, label: 'Directory' },
          showCreate: true
        };
      case 'COMPANY_BUYER':
        return {
          second: { href: '/companies', icon: Building2, label: 'Companies' },
          fourth: { href: '/login', icon: LogIn, label: 'Switch' },
          showCreate: true
        };
      case 'COMPANY_SELLER':
      default:
        return {
          second: { href: '/companies', icon: Building2, label: 'Mandates' },
          fourth: { href: '/login', icon: LogIn, label: 'Switch' },
          showCreate: true
        };
    }
  };

  const tabs = getRoleTabs();
  const SecondIcon = tabs.second.icon;
  const FourthIcon = tabs.fourth.icon;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-2xl px-2 pt-1 pb-safe pb-2">
      <div className="flex items-center justify-around h-14 relative">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-1.5 px-3 min-w-[56px] min-h-[48px] touch-manipulation text-[10px] ${
            pathname === '/' ? 'text-emerald-600 font-extrabold' : 'text-slate-500 font-medium'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span>Home</span>
        </Link>

        <Link
          href={tabs.second.href}
          className={`flex flex-col items-center justify-center py-1.5 px-3 min-w-[56px] min-h-[48px] touch-manipulation text-[10px] ${
            pathname?.startsWith(tabs.second.href) ? 'text-emerald-600 font-extrabold' : 'text-slate-500 font-medium'
          }`}
        >
          <SecondIcon className="w-5 h-5 mb-0.5" />
          <span>{tabs.second.label}</span>
        </Link>

        {tabs.showCreate && (
          <button
            onClick={onOpenCreateModal}
            className="w-13 h-13 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shadow-xl transform -translate-y-4 border-4 border-white active:scale-95 transition-transform touch-manipulation"
            aria-label="Create Listing"
          >
            <Plus className="w-6 h-6 stroke-[3px]" />
          </button>
        )}

        <Link
          href={tabs.fourth.href}
          className={`flex flex-col items-center justify-center py-1.5 px-3 min-w-[56px] min-h-[48px] touch-manipulation text-[10px] ${
            pathname?.startsWith(tabs.fourth.href) ? 'text-emerald-600 font-extrabold' : 'text-slate-500 font-medium'
          }`}
        >
          <FourthIcon className="w-5 h-5 mb-0.5" />
          <span>{tabs.fourth.label}</span>
        </Link>

        <Link
          href="/dashboard"
          className={`flex flex-col items-center justify-center py-1.5 px-3 min-w-[56px] min-h-[48px] touch-manipulation text-[10px] ${
            pathname?.startsWith('/dashboard') ? 'text-emerald-600 font-extrabold' : 'text-slate-500 font-medium'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span>Workspace</span>
        </Link>
      </div>
    </div>
  );
};
