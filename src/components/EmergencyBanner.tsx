import React, { useState } from 'react';
import { BloodRequest } from '../types';
import { isGuideVideoRow, toEnglishLabel } from '../lib/supabase';

interface EmergencyBannerProps {
  requests: BloodRequest[];
  onViewAll: () => void;
  onMarkResolved?: (req: BloodRequest) => void;
  onShare?: (req: BloodRequest) => void;
  onDelete?: (req: BloodRequest) => void;
}

export const EmergencyBanner: React.FC<EmergencyBannerProps> = ({
  requests,
  onViewAll,
  onMarkResolved,
  onShare,
  onDelete,
}) => {
  const [confirmMode, setConfirmMode] = useState<'resolve' | 'delete' | null>(null);

  const genuineRequests = requests.filter((r) => !isGuideVideoRow(r));
  if (genuineRequests.length === 0) return null;

  const urgentRequest = genuineRequests[0];
  const displayCity = toEnglishLabel(urgentRequest.city);
  const displayUrgency = toEnglishLabel(urgentRequest.urgency) || 'Immediate';

  const cleanContact = urgentRequest.contact ? urgentRequest.contact.replace(/[^0-9]/g, '') : '';
  let waNumber = cleanContact;
  if (waNumber.startsWith('03')) waNumber = '92' + waNumber.slice(1);
  else if (!waNumber.startsWith('92') && waNumber.length === 10) waNumber = '92' + waNumber;

  const waMsg = encodeURIComponent(
    `Hello! I saw the emergency blood appeal on Pakistan Blood Donor Network for patient ${urgentRequest.patient_name} (Blood Group: ${urgentRequest.blood_group}) at ${urgentRequest.hospital}${displayCity ? `, ${displayCity}` : ''}. Is blood still needed?`
  );

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-red-950 via-rose-900 to-red-950 border border-red-700/50 rounded-2xl p-4 mb-6 shadow-2xl shadow-rose-950/50 text-white">
      <div className="absolute top-0 right-0 -mr-8 -mt-8 w-36 h-36 bg-rose-500/20 rounded-full blur-2xl pointer-events-none" />

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 relative z-10">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center shrink-0">
            <span className="w-10 h-10 rounded-2xl bg-rose-600 flex items-center justify-center text-xl shadow-lg shadow-rose-600/50 animate-bounce">
              🚨
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-red-500 text-white font-extrabold text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                Emergency Blood Alert
              </span>
              <span className="text-xs text-rose-200 font-semibold">
                {displayUrgency}
              </span>
            </div>

            <p className="text-sm md:text-base font-black mt-1 text-white">
              Patient: {urgentRequest.patient_name} —{' '}
              <span className="text-amber-300 font-black px-1.5 py-0.5 bg-amber-950/60 rounded-md border border-amber-500/30">
                {urgentRequest.blood_group}
              </span>{' '}
              ({urgentRequest.hospital}{displayCity ? `, ${displayCity}` : ''})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap">
          {confirmMode ? (
            <div className="flex items-center gap-2 bg-black/40 border border-white/20 px-3 py-1.5 rounded-xl">
              <span className="text-xs font-bold text-white">
                {confirmMode === 'resolve' ? 'Mark resolved?' : 'Delete request?'}
              </span>
              <button
                onClick={() => {
                  const action = confirmMode;
                  setConfirmMode(null);
                  if (action === 'resolve') onMarkResolved?.(urgentRequest);
                  if (action === 'delete') onDelete?.(urgentRequest);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-black text-white cursor-pointer ${
                  confirmMode === 'resolve' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
                }`}
              >
                Yes
              </button>
              <button
                onClick={() => setConfirmMode(null)}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <a
                href={`https://wa.me/${waNumber}?text=${waMsg}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-md shadow-emerald-950"
              >
                <span>💬</span>
                <span>WhatsApp</span>
              </a>

              <a
                href={`tel:${urgentRequest.contact}`}
                className="bg-white hover:bg-slate-100 text-rose-900 px-3 py-2 rounded-xl text-xs font-black transition flex items-center gap-1 shadow-md"
              >
                <span>📞</span>
                <span>Call</span>
              </a>

              {onMarkResolved && (
                <button
                  onClick={() => setConfirmMode('resolve')}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-3 py-2 rounded-xl text-xs transition flex items-center gap-1 shadow-md cursor-pointer"
                  title="Mark as blood received"
                >
                  <span>✅</span>
                  <span>Resolved</span>
                </button>
              )}

              {onDelete && (
                <button
                  onClick={() => setConfirmMode('delete')}
                  className="bg-rose-900/80 hover:bg-rose-800 text-rose-100 border border-rose-600 px-3 py-2 rounded-xl text-xs font-black transition flex items-center gap-1 shadow-md cursor-pointer"
                  title="Delete request"
                >
                  <span>🗑️</span>
                  <span>Delete</span>
                </button>
              )}

              {onShare && (
                <button
                  onClick={() => onShare(urgentRequest)}
                  className="bg-slate-900/80 hover:bg-slate-800 text-white px-3 py-2 rounded-xl text-xs font-bold border border-white/20 transition flex items-center gap-1 cursor-pointer"
                  title="Share appeal"
                >
                  <span>📢</span>
                  <span>Share</span>
                </button>
              )}

              {genuineRequests.length > 1 && (
                <button
                  onClick={onViewAll}
                  className="bg-rose-800/80 hover:bg-rose-700 text-rose-200 px-3 py-2 rounded-xl text-xs font-bold border border-rose-600/40 transition cursor-pointer"
                >
                  All ({genuineRequests.length})
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
