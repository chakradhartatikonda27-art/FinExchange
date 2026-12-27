'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '../context/AppContext';
import { parseSmartQuery, POPULAR_SEARCH_TAGS } from '../lib/smartSearch';
import { Search, X, Sparkles, ArrowRight, Briefcase, Building2, Users } from 'lucide-react';

interface SmartSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

export const SmartSearchModal: React.FC<SmartSearchModalProps> = ({ isOpen, onClose, initialQuery = '' }) => {
  const { isAuthenticated } = useApp();
  const [queryText, setQueryText] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<'ALL' | 'JOBS' | 'COMPANIES' | 'PROFESSIONALS'>('ALL');

  useEffect(() => {
    if (isOpen && initialQuery) {
      setQueryText(initialQuery);
    }
  }, [isOpen, initialQuery]);

  if (!isOpen) return null;

  const parsed = parseSmartQuery(queryText);

  const handleSelectPopularTag = (tag: string) => {
    setQueryText(tag);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#150B42]/70 backdrop-blur-sm p-4 pt-16 overflow-y-auto">
      <div className="bg-white text-[#170D45] rounded-3xl shadow-2xl w-full max-w-2xl border border-[#E5E2F2] overflow-hidden my-4 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Search Header */}
        <div className="p-4 border-b border-[#F0EEF8] bg-[#F6F4FE] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-[#532BE2] animate-pulse" />
            <span className="text-sm font-bold text-[#170D45]">Smart Natural Language Search</span>
          </div>
          <button onClick={onClose} className="text-[#5D5B76] hover:text-[#170D45] p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input Bar */}
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold text-[#5D5B76] uppercase tracking-wider mb-2">What are you looking for?</label>
            <div className="bg-white rounded-2xl border-2 border-[#532BE2] p-2 flex items-center space-x-3 shadow-md">
              <Search className="w-5 h-5 text-[#532BE2] ml-2 flex-shrink-0" />
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                autoFocus
                placeholder="e.g. 'I need an IT company in Hyderabad registered before 2020 under 50 lakhs'..."
                className="w-full text-sm font-medium border-none focus:outline-none bg-transparent text-slate-900 placeholder:text-slate-400"
              />
              {queryText && (
                <button onClick={() => setQueryText('')} className="text-slate-400 hover:text-slate-700">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* AI Extracted Filter Pills */}
          {parsed.detectedTags.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl space-y-1.5">
              <span className="text-[11px] font-bold text-blue-800 block">AI Detected Query Filters:</span>
              <div className="flex flex-wrap gap-1.5">
                {parsed.detectedTags.map((tag, idx) => (
                  <span key={idx} className="text-xs font-semibold bg-white text-blue-800 border border-blue-300 px-2.5 py-0.5 rounded-full shadow-xs">
                    ✓ {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Popular Searches */}
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Popular Searches</span>
            <div className="flex flex-wrap gap-2">
              {POPULAR_SEARCH_TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleSelectPopularTag(tag)}
                  className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl transition-colors border border-slate-200"
                >
                  🔍 {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Search Scope Tabs */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setActiveTab('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activeTab === 'ALL' ? 'bg-blue-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                All Scope
              </button>
              <button
                onClick={() => setActiveTab('JOBS')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activeTab === 'JOBS' ? 'bg-blue-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                Jobs
              </button>
              <button
                onClick={() => setActiveTab('COMPANIES')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activeTab === 'COMPANIES' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                Companies
              </button>
              <button
                onClick={() => setActiveTab('PROFESSIONALS')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activeTab === 'PROFESSIONALS' ? 'bg-blue-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                Professionals
              </button>
            </div>

            {(() => {
              const targetUrl =
                parsed.category === 'COMPANIES' || activeTab === 'COMPANIES'
                  ? `/companies?q=${encodeURIComponent(queryText)}`
                  : parsed.category === 'PROFESSIONALS' || activeTab === 'PROFESSIONALS'
                  ? `/directory?q=${encodeURIComponent(queryText)}`
                  : `/jobs?q=${encodeURIComponent(queryText)}`;
              const href = isAuthenticated
                ? targetUrl
                : `/login?next=${encodeURIComponent(targetUrl)}`;

              return (
                <Link
                  href={href}
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-md"
                >
                  <span>{isAuthenticated ? 'Execute Smart Search' : 'Sign in to View Results'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              );
            })()}
          </div>

        </div>

      </div>
    </div>
  );
};
