import React, { useState } from 'react';
import { Donor } from '../types';
import { DonorProfileModal } from './DonorProfileModal';
import { toEnglishLabel } from '../lib/supabase';

interface DonorCardProps {
  donor: Donor;
  theme?: 'light' | 'dark';
}

const avatarImages = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=150&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80"
];

export const DonorCard: React.FC<DonorCardProps> = ({ donor, theme = 'light' }) => {
  const isDark = theme === 'dark';
  const blood = donor.bloodgroup || donor.bloodGroup || donor.blood_group || 'O+';
  const displayCity = toEnglishLabel(donor.city);
  const displayTehsil = toEnglishLabel(donor.tehsil);
  const [showProfileModal, setShowProfileModal] = useState(false);

  const safeChar = donor.name ? donor.name.charCodeAt(0) : 0;
  const avatarUrl = donor.photo_url || avatarImages[Math.abs(safeChar) % avatarImages.length];

  return (
    <>
      <div
        onClick={() => setShowProfileModal(true)}
        className={`group relative overflow-hidden rounded-2xl border p-3.5 sm:p-4 transition-all duration-200 cursor-pointer hover:-translate-y-0.5 flex items-center justify-between gap-3 shadow-xs hover:shadow-md ${
          isDark
            ? 'bg-slate-900/90 border-slate-800 hover:border-rose-500/60 text-white'
            : 'bg-white border-slate-200 hover:border-rose-400 text-slate-900'
        }`}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative shrink-0">
            <img
              src={avatarUrl}
              alt={donor.name}
              referrerPolicy="no-referrer"
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border-2 shadow-sm group-hover:scale-105 transition-transform ${
                isDark ? 'border-slate-700' : 'border-rose-100'
              }`}
            />
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
          </div>

          <div className="min-w-0 flex flex-col justify-center">
            <h4 className={`font-extrabold text-sm sm:text-base truncate transition ${
              isDark ? 'text-white group-hover:text-rose-400' : 'text-slate-900 group-hover:text-rose-600'
            }`}>
              {donor.name}
            </h4>

            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              <span className="text-rose-500 font-bold">📍</span>
              <span className="truncate">{displayCity}</span>
              {displayTehsil && <span className="opacity-75 truncate">• {displayTehsil}</span>}
            </div>

            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 flex items-center gap-1">
              <span>●</span>
              <span>Available</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-white font-black text-sm sm:text-base shadow-sm shadow-rose-600/30 group-hover:scale-105 transition-transform">
            {blood}
          </div>

          <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-rose-500 group-hover:bg-rose-50 dark:group-hover:bg-rose-950/40 transition">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>

      {showProfileModal && (
        <DonorProfileModal
          donor={donor}
          avatarUrl={avatarUrl}
          blood={blood}
          theme={theme}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </>
  );
};
