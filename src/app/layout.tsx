'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import './globals.css';
import { AppProvider, useApp } from '../context/AppContext';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { BottomNav } from '../components/BottomNav';
import { QuickPostModal } from '../components/QuickPostModal';
import { CreateListingModal } from '../components/CreateListingModal';

function AppShell({
  children,
  onOpenCreateModal,
  onOpenQuickPost
}: {
  children: React.ReactNode;
  onOpenCreateModal: () => void;
  onOpenQuickPost: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, activeWorkspace } = useApp();

  const handleGuardedCreateModal = () => {
    if (!isAuthenticated) {
      router.push('/login?next=/dashboard');
      return;
    }
    onOpenCreateModal();
  };

  const handleGuardedQuickPost = () => {
    if (!isAuthenticated) {
      router.push('/login?next=/dashboard');
      return;
    }
    onOpenQuickPost();
  };

  const isHomePage = pathname === '/';
  const isAuthPage = pathname === '/login';
  const isFullBleedPublic = isHomePage || pathname === '/companies' || pathname === '/directory';
  const isSidebarPortal =
    isAuthenticated &&
    (activeWorkspace === 'RECRUITER' ||
      activeWorkspace === 'PROFESSIONAL' ||
      activeWorkspace === 'COMPANY_BUYER' ||
      activeWorkspace === 'COMPANY_SELLER' ||
      activeWorkspace === 'CUSTOMER') &&
    pathname === '/dashboard';

  return (
    <>
      {!isSidebarPortal && !isAuthPage && <Navbar onOpenCreateModal={handleGuardedCreateModal} />}

      <main
        className={
          isFullBleedPublic || isSidebarPortal || isAuthPage
            ? `flex-1 w-full ${!isSidebarPortal && !isAuthPage ? 'pb-16 md:pb-0' : ''}`
            : 'flex-1 max-w-[960px] w-full mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8'
        }
      >
        {children}
      </main>

      {isHomePage && (
        <Footer
          onOpenCreateModal={handleGuardedCreateModal}
          onOpenQuickPost={handleGuardedQuickPost}
        />
      )}

      {!isSidebarPortal && !isAuthPage && <BottomNav onOpenCreateModal={handleGuardedCreateModal} />}
    </>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isQuickPostOpen, setIsQuickPostOpen] = useState(false);

  const handleSelectCreateOption = (option: 'JOB' | 'SELL_COMPANY' | 'BUY_COMPANY' | 'PROFESSIONAL_SERVICE' | 'WHATSAPP_AI' | 'SERVICE_REQUIREMENT') => {
    if (option === 'WHATSAPP_AI') {
      setIsQuickPostOpen(true);
    } else if (option === 'JOB') {
      window.location.href = '/jobs?action=post';
    } else if (option === 'SELL_COMPANY') {
      window.location.href = '/companies?action=sell';
    } else if (option === 'BUY_COMPANY') {
      window.location.href = '/companies?action=buy';
    } else if (option === 'SERVICE_REQUIREMENT') {
      window.location.href = '/dashboard?networkTab=REQUIREMENTS#network-hub';
    } else {
      window.location.href = '/directory?action=register';
    }
  };

  return (
    <html lang="en">
      <head>
        <title>Tax Destinations — One stop Destination for Talent &amp; Corporate Acquisitions</title>
        <meta name="description" content="One stop Destination for Talent &amp; Corporate Acquisitions — finance jobs, verified professionals, and corporate acquisitions." />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="theme-color" content="#150B42" />
        <link rel="icon" href="/logo.jpg" type="image/jpeg" />
        <link rel="apple-touch-icon" href="/logo.jpg" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="bg-white min-h-screen flex flex-col text-[#170D45]">
        <AppProvider>
          <AppShell
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onOpenQuickPost={() => setIsQuickPostOpen(true)}
          >
            {children}
          </AppShell>

          <CreateListingModal
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            onSelectOption={handleSelectCreateOption}
          />

          <QuickPostModal
            isOpen={isQuickPostOpen}
            onClose={() => setIsQuickPostOpen(false)}
          />
        </AppProvider>
      </body>
    </html>
  );
}
