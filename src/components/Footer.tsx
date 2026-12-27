'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '../context/AppContext';
import { X, ShieldCheck } from 'lucide-react';

interface FooterProps {
  onOpenCreateModal: () => void;
  onOpenQuickPost: () => void;
}

const POLICY_DETAILS: Record<string, { title: string; body: string }> = {
  Privacy: {
    title: 'Contact Privacy & Data Protection',
    body: 'All personal emails, phone numbers, WhatsApp contacts, and sensitive documents remain strictly masked at the API level by default (PLATFORM_ONLY). Direct details are revealed only after explicit seller or recruiter authorization and NDA completion.'
  },
  'Terms of use': {
    title: 'Platform Terms of Use',
    body: 'Tax Destinations operates strictly as an intermediary professional opportunity and corporate acquisition listing network. Users must provide accurate qualification and entity registration data.'
  },
  'Verification policy': {
    title: 'Green Shield Verification Policy',
    body: 'The green shield badge signifies that membership credentials (ICAI / ICSI / ICMAI) or entity compliance records (MCA ROC filings & active GSTIN status) have been independently verified against official registries.'
  },
  'Grievance officer': {
    title: 'Grievance & Compliance Desk',
    body: 'For takedown requests, dispute resolution, or compliance queries, contact our designated Grievance Officer at compliance@taxdestinations.in (Mon–Fri, 10:00 AM – 6:00 PM IST).'
  }
};

export const Footer: React.FC<FooterProps> = ({ onOpenCreateModal, onOpenQuickPost }) => {
  const { isAuthenticated } = useApp();
  const [activePolicy, setActivePolicy] = useState<string | null>(null);

  return (
    <footer className="bg-[#150B42] text-white">
      {/* Pre-Footer Dark Indigo CTA Band */}
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 pt-16 pb-14 text-center border-b border-[#2B1F63]">
        <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-white max-w-md mx-auto leading-snug">
          Your next role, hire or company is one post away
        </h2>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onOpenCreateModal}
            className="px-5 py-2.5 rounded-md bg-[#F6B519] hover:bg-[#E4A510] text-[#170D45] font-extrabold text-xs shadow-sm transition-colors"
          >
            Post a listing
          </button>

          <Link
            href="/login?mode=register"
            className="px-5 py-2.5 rounded-md border border-white/25 hover:border-white/50 text-white font-bold text-xs hover:bg-white/5 transition-colors"
          >
            Create a profile
          </Link>
        </div>
      </div>

      {/* 4-Column Dark Indigo Footer */}
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-xs">
          {/* Col 1: Brand & Entity Details */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-full overflow-hidden ring-1 ring-white/20 shrink-0">
                <img src="/logo.jpg" alt="Tax Destinations" className="w-full h-full object-cover scale-105" />
              </div>
              <span className="text-sm font-extrabold text-white">Tax Destinations</span>
            </Link>
            <div className="text-[#9E97C2] space-y-1 leading-relaxed text-[11px]">
              <p>Tax Destinations Marketplace Pvt. Ltd.</p>
              <p>HITEC City, Hyderabad • Mumbai • Bengaluru</p>
              <p>support@taxdestinations.in • +91 40 4890 2100</p>
            </div>
          </div>

          {/* Col 2: Marketplace */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-white text-xs">Marketplace</h3>
            <ul className="space-y-2 text-[#9E97C2]">
              <li><Link href={isAuthenticated ? '/jobs' : '/login?next=/jobs&role=CANDIDATE'} className="hover:text-white transition-colors">Jobs</Link></li>
              <li><Link href={isAuthenticated ? '/directory' : '/login?next=/directory&role=CUSTOMER'} className="hover:text-white transition-colors">Professionals</Link></li>
              <li><Link href={isAuthenticated ? '/companies' : '/login?next=/companies&role=COMPANY_BUYER'} className="hover:text-white transition-colors">Companies</Link></li>
              <li><Link href={isAuthenticated ? '/dashboard#network-hub' : '/login?next=/dashboard'} className="hover:text-white transition-colors">Network</Link></li>
            </ul>
          </div>

          {/* Col 3: Post */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-white text-xs">Post</h3>
            <ul className="space-y-2 text-[#9E97C2]">
              <li>
                <Link href={isAuthenticated ? '/jobs?action=post' : '/login?next=/dashboard&role=RECRUITER'} className="hover:text-white transition-colors">A job</Link>
              </li>
              <li>
                <Link href={isAuthenticated ? '/companies?action=sell' : '/login?next=/dashboard&role=COMPANY_SELLER'} className="hover:text-white transition-colors">A company</Link>
              </li>
              <li>
                <Link href="/login?role=PROFESSIONAL" className="hover:text-white transition-colors">A profile</Link>
              </li>
              <li>
                <button onClick={onOpenQuickPost} className="hover:text-white transition-colors text-left">
                  A WhatsApp post
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Policies */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-white text-xs">Policies</h3>
            <ul className="space-y-2 text-[#9E97C2]">
              {Object.keys(POLICY_DETAILS).map((policyKey) => (
                <li key={policyKey}>
                  <button
                    onClick={() => setActivePolicy(policyKey)}
                    className="hover:text-white transition-colors text-left"
                  >
                    {policyKey}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Disclaimer bottom line */}
        <div className="mt-10 pt-6 border-t border-white/10 text-[11px] text-[#7D75A8]">
          Tax Destinations is a listing platform. It does not give legal, tax or investment advice.
        </div>
      </div>

      {/* Policy Modal */}
      {activePolicy && POLICY_DETAILS[activePolicy] && (
        <div className="fixed inset-0 z-50 bg-[#150B42]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-[#170D45] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-[#0E9F6E] shrink-0" />
                <h3 className="text-base font-extrabold text-[#170D45]">
                  {POLICY_DETAILS[activePolicy].title}
                </h3>
              </div>
              <button
                onClick={() => setActivePolicy(null)}
                className="p-1 rounded-lg hover:bg-[#F6F4FE] text-[#5D5B76]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#4B4A62] leading-relaxed">
              {POLICY_DETAILS[activePolicy].body}
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => setActivePolicy(null)}
                className="px-4 py-2 rounded-lg bg-[#532BE2] hover:bg-[#431EC9] text-white text-xs font-bold"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
