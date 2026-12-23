import React, { useState } from 'react';
import { Donor } from '../types';
import { toEnglishLabel } from '../lib/supabase';

interface DonorProfileModalProps {
  donor: Donor;
  avatarUrl: string;
  blood: string;
  theme?: 'light' | 'dark';
  onClose: () => void;
}

export const DonorProfileModal: React.FC<DonorProfileModalProps> = ({
  donor,
  avatarUrl,
  blood,
  theme = 'light',
  onClose,
}) => {
  const isDark = theme === 'dark';
  const displayCity = toEnglishLabel(donor.city);
  const displayTehsil = toEnglishLabel(donor.tehsil);
  const phoneValue = donor.phone || donor.contact || '';
  const cleanPhone = phoneValue.replace(/[^0-9]/g, '');

  let waNumber = cleanPhone;
  if (waNumber.startsWith('03')) {
    waNumber = '92' + waNumber.slice(1);
  } else if (!waNumber.startsWith('92') && waNumber.length === 10) {
    waNumber = '92' + waNumber;
  }

  const [copied, setCopied] = useState(false);

  const waMessage = encodeURIComponent(
    `Hello ${donor.name}, I found your contact on Pakistan Blood Donor Network. We urgently need blood group ${blood}${displayCity ? ` in ${displayCity}` : ''}. Are you available to donate? Thank you!`
  );

  const handleCopyPhone = async () => {
    if (!phoneValue) return;
    try {
      await navigator.clipboard.writeText(phoneValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />

      <div
        className={`relative w-full max-w-sm rounded-[32px] overflow-hidden shadow-2xl border transition-all z-10 ${
          isDark
            ? 'bg-slate-900 border-slate-700/80 text-white'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
        dir="ltr"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/10 dark:bg-white/10 hover:bg-black/20 flex items-center justify-center font-bold text-sm transition cursor-pointer"
          aria-label="Close"
        >
          ✕
        </button>

        <div className="p-6 pt-8 flex flex-col items-center">
          {/* Profile Picture */}
          <div className="relative mb-3">
            <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-rose-600 via-rose-400 to-emerald-500 shadow-xl">
              <img
                src={avatarUrl}
                alt={donor.name}
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover border-2 border-white dark:border-slate-900 shadow-inner"
              />
            </div>
            <span className="absolute bottom-0 right-0 bg-rose-600 text-white text-xs font-black px-2 py-0.5 rounded-full border-2 border-white shadow-md">
              {blood}
            </span>
          </div>

          <h2 className="text-xl font-extrabold tracking-wide text-slate-800 dark:text-white mb-5 text-center">
            {donor.name}
          </h2>

          <div className="w-full space-y-3 mb-6">
            <div
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border ${
                isDark
                  ? 'bg-slate-800/60 border-slate-700 text-slate-200'
                  : 'bg-slate-50/80 border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">🩸</span>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Blood Group
                </span>
              </div>
              <span className="text-sm font-black text-rose-600 dark:text-rose-400 px-2.5 py-0.5 bg-rose-50 dark:bg-rose-950/60 rounded-lg border border-rose-200 dark:border-rose-900">
                {blood}
              </span>
            </div>

            <div
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border ${
                isDark
                  ? 'bg-slate-800/60 border-slate-700 text-slate-200'
                  : 'bg-slate-50/80 border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">📍</span>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  City & Area
                </span>
              </div>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200 text-right">
                {displayCity}{displayTehsil ? ` (${displayTehsil})` : ''}
              </span>
            </div>

            <div
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border ${
                isDark
                  ? 'bg-slate-800/60 border-slate-700 text-slate-200'
                  : 'bg-slate-50/80 border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">📞</span>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Phone
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-wider font-mono text-slate-800 dark:text-white">
                  {phoneValue || 'Not provided'}
                </span>
                {phoneValue && (
                  <button
                    onClick={handleCopyPhone}
                    className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                    title="Copy phone number"
                  >
                    {copied ? 'Copied!' : '📋'}
                  </button>
                )}
              </div>
            </div>

            <div
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border ${
                isDark
                  ? 'bg-slate-800/60 border-slate-700 text-slate-200'
                  : 'bg-slate-50/80 border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">🏥</span>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Nearby Hospital
                </span>
              </div>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 max-w-[150px] truncate text-right">
                {donor.hospital_near || toEnglishLabel(donor.area) || 'All City Hospitals'}
              </span>
            </div>
          </div>

          <div className="w-full grid grid-cols-2 gap-3 pt-2">
            <a
              href={`tel:${phoneValue}`}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#1b4332] hover:bg-[#143225] text-white font-extrabold text-sm tracking-wider shadow-lg active:scale-95 transition"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
              </svg>
              <span>CALL</span>
            </a>

            <a
              href={`https://wa.me/${waNumber}?text=${waMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#b7e4c7] hover:bg-[#95d5b2] text-[#1b4332] font-extrabold text-sm tracking-wider shadow-sm active:scale-95 transition border border-[#95d5b2]"
            >
              <span className="text-base">💬</span>
              <span>WHATSAPP</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
