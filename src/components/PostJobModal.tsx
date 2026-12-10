'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { JobListing } from '../types';
import { Briefcase, X, CheckCircle2, Plus } from 'lucide-react';

interface PostJobModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PostJobModal: React.FC<PostJobModalProps> = ({ isOpen, onClose }) => {
  const { addJob, currentUser } = useApp();

  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState(currentUser.companyName || '');
  const [category, setCategory] = useState<'JOB' | 'INTERNSHIP'>('JOB');
  const [department, setDepartment] = useState<JobListing['department']>('Audit & Assurance');
  const [jobType, setJobType] = useState<JobListing['jobType']>('Full-time');
  const [workMode, setWorkMode] = useState<JobListing['workMode']>('On-site');
  const [qualifications, setQualifications] = useState<JobListing['qualification']>(['CA']);
  const [minExperienceYears, setMinExperienceYears] = useState(2);
  const [salaryDisplay, setSalaryDisplay] = useState('₹10 – 14 LPA');
  const [location, setLocation] = useState('Hyderabad, Telangana');
  const [skillsText, setSkillsText] = useState('Statutory Audit, GST, Ind AS, Tax');
  const [description, setDescription] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const toggleQual = (q: JobListing['qualification'][number]) => {
    setQualifications(prev =>
      prev.includes(q) ? prev.filter(item => item !== q) : [...prev, q]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addJob({
      title: title.trim(),
      companyName: companyName.trim() || currentUser.companyName || 'Corporate Hiring Team',
      posterName: currentUser.fullName,
      posterEmail: currentUser.email,
      posterPhone: currentUser.phone,
      category,
      department,
      jobType,
      workMode,
      qualification: qualifications.length > 0 ? qualifications : ['CA'],
      minExperienceYears: Number(minExperienceYears) || 0,
      salaryDisplay: salaryDisplay.trim() || 'Competitive Compensation',
      location: location.trim() || 'Hyderabad',
      skills: skillsText.split(',').map(s => s.trim()).filter(Boolean),
      description: description.trim() || `Hiring ${title.trim()} for ${department}. Apply directly on Tax Destinations.`,
      isAiGenerated: false
    });

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      setTitle('');
      setDescription('');
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white text-slate-900 rounded-3xl shadow-2xl w-full max-w-xl border border-slate-200 overflow-hidden my-6">
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Briefcase className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Post New Job / Articleship</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {isSuccess && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-3 rounded-xl flex items-center space-x-2 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Job Published Live to Marketplace &amp; Candidate Feeds!</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-900 mb-1">Job Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Senior Statutory Audit Manager"
                className="w-full p-2.5 rounded-xl border border-slate-300 font-medium text-base sm:text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1">Company / CA Firm Name *</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
                placeholder="e.g. Deloitte India / Sharma & Co"
                className="w-full p-2.5 rounded-xl border border-slate-300 font-medium text-base sm:text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-900 mb-1">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as 'JOB' | 'INTERNSHIP')}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-medium bg-white text-base sm:text-xs"
              >
                <option value="JOB">Full-Time / Role</option>
                <option value="INTERNSHIP">Articleship / Internship</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1">Job Type</label>
              <select
                value={jobType}
                onChange={e => setJobType(e.target.value as JobListing['jobType'])}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-medium bg-white text-base sm:text-xs"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Articleship">Articleship</option>
                <option value="Industrial Training">Industrial Training</option>
              </select>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="block font-bold text-slate-900 mb-1">Work Mode</label>
              <select
                value={workMode}
                onChange={e => setWorkMode(e.target.value as JobListing['workMode'])}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-medium bg-white text-base sm:text-xs"
              >
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-900 mb-1">Department / Domain</label>
              <select
                value={department}
                onChange={e => setDepartment(e.target.value as JobListing['department'])}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-medium bg-white text-base sm:text-xs"
              >
                <option value="Audit & Assurance">Audit &amp; Assurance</option>
                <option value="Taxation & GST">Taxation &amp; GST</option>
                <option value="FP&A / Costing">FP&amp;A / Costing</option>
                <option value="Accounting & Finance">Accounting &amp; Finance</option>
                <option value="Corporate Law & Compliance">Corporate Law &amp; Compliance</option>
                <option value="Virtual CFO">Virtual CFO</option>
                <option value="Internal Audit">Internal Audit</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1">Compensation / Stipend</label>
              <input
                type="text"
                value={salaryDisplay}
                onChange={e => setSalaryDisplay(e.target.value)}
                placeholder="e.g. ₹12 – 16 LPA"
                className="w-full p-2.5 rounded-xl border border-slate-300 font-medium text-base sm:text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-900 mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="e.g. Hyderabad, Bengaluru"
                className="w-full p-2.5 rounded-xl border border-slate-300 font-medium text-base sm:text-xs"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-900 mb-1">Min Experience (Years)</label>
              <input
                type="number"
                min={0}
                value={minExperienceYears}
                onChange={e => setMinExperienceYears(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-medium text-base sm:text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-900 mb-1.5">Required Qualifications</label>
            <div className="flex flex-wrap gap-1.5">
              {(['CA', 'CS', 'CMA', 'MBA Finance', 'B.Com', 'Fresher'] as JobListing['qualification'][number][]).map(q => {
                const selected = qualifications.includes(q);
                return (
                  <button
                    type="button"
                    key={q}
                    onClick={() => toggleQual(q)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                      selected
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {q}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-900 mb-1">Key Skills (comma-separated)</label>
            <input
              type="text"
              value={skillsText}
              onChange={e => setSkillsText(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-medium text-base sm:text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-900 mb-1">Role Description &amp; Responsibilities</label>
            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe audit scope, tax filings, team leadership, or articleship exposure..."
              className="w-full p-3 rounded-xl border border-slate-300 font-medium text-base sm:text-xs"
            />
          </div>

          <div className="pt-2 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold flex items-center space-x-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Publish Job</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
