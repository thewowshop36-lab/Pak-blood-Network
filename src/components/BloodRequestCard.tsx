import React, { useState } from 'react';
import { BloodRequest } from '../types';
import { isMyRequest } from '../lib/userRequests';
import { toEnglishLabel } from '../lib/supabase';

interface BloodRequestCardProps {
  request: BloodRequest;
  theme: 'light' | 'dark';
  onMarkResolved: (request: BloodRequest) => void;
  onShare: (request: BloodRequest) => void;
  onDelete?: (request: BloodRequest) => void;
  isOwner?: boolean;
}

export const BloodRequestCard: React.FC<BloodRequestCardProps> = ({
  request,
  theme,
  onMarkResolved,
  onShare,
  onDelete,
  isOwner: propIsOwner,
}) => {
  const isDark = theme === 'dark';
  const [resolving, setResolving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pendingAction, setPendingAction] = useState<'resolve' | 'delete' | null>(null);

  const isOwner = propIsOwner !== undefined ? propIsOwner : isMyRequest(request);
  const displayCity = toEnglishLabel(request.city);
  const displayProvince = toEnglishLabel(request.province);
  const displayUrgency = toEnglishLabel(request.urgency) || 'Immediate';

  const cleanPhone = request.contact ? request.contact.replace(/[^0-9]/g, '') : '';
  let waNumber = cleanPhone;
  if (waNumber.startsWith('03')) waNumber = '92' + waNumber.slice(1);
  else if (!waNumber.startsWith('92') && waNumber.length === 10) waNumber = '92' + waNumber;

  const waMsg = encodeURIComponent(
    `Hello! I saw the urgent blood request on Pakistan Blood Donor Network for patient ${request.patient_name} (Blood Group: ${request.blood_group}) at ${request.hospital}${displayCity ? `, ${displayCity}` : ''}. Is blood still needed?`
  );

  const confirmResolve = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setResolving(true);
    setPendingAction(null);
    try {
      await onMarkResolved(request);
    } finally {
      setResolving(false);
    }
  };

  const confirmDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onDelete) return;
    setDeleting(true);
    setPendingAction(null);
    try {
      await onDelete(request);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className={`p-5 rounded-3xl border transition-all duration-200 flex flex-col justify-between shadow-xs hover:shadow-md relative ${
        isDark
          ? 'bg-slate-900/90 border-slate-800 hover:border-amber-500/40'
          : 'bg-white border-slate-200 hover:border-amber-400'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="bg-red-500/10 text-red-500 border border-red-500/20 text-[11px] font-black px-2.5 py-0.5 rounded-full">
              {displayUrgency}
            </span>

            {isOwner && (
              <span className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                <span>👤</span>
                <span>Your Appeal</span>
              </span>
            )}
          </div>

          <span className="text-2xl font-black text-rose-600 bg-rose-50 dark:bg-rose-950/70 px-3 py-1 rounded-2xl border border-rose-200 dark:border-rose-900 shadow-xs shrink-0">
            {request.blood_group}
          </span>
        </div>

        <h4 className={`text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
          {request.patient_name}
        </h4>

        <div className="mt-2.5 space-y-1.5 text-xs font-medium">
          <p className={`flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            <span className="text-sm">🏥</span>
            <span className="font-bold">{request.hospital}</span>
          </p>

          <p className={`flex items-center gap-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            <span className="text-sm">📍</span>
            <span>{displayCity}{displayProvince ? ` (${displayProvince})` : ''}</span>
          </p>

          {request.units_needed && (
            <p className={`flex items-center gap-1.5 ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
              <span className="text-sm">🩸</span>
              <span className="font-bold">{request.units_needed} Units Needed</span>
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          <a
            href={`https://wa.me/${waNumber}?text=${waMsg}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 px-3 rounded-xl text-xs font-black text-center flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95"
          >
            <span className="text-sm">💬</span>
            <span>WhatsApp</span>
          </a>
          <a
            href={`tel:${request.contact}`}
            className="bg-rose-600 hover:bg-rose-500 text-white py-2.5 px-3 rounded-xl text-xs font-black text-center flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95"
          >
            <span className="text-sm">📞</span>
            <span>Call</span>
          </a>
        </div>

        {pendingAction ? (
          <div className={`p-2.5 rounded-xl border text-xs space-y-2 ${
            pendingAction === 'delete'
              ? isDark ? 'bg-rose-950/60 border-rose-700 text-rose-200' : 'bg-rose-50 border-rose-300 text-rose-900'
              : isDark ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200' : 'bg-emerald-50 border-emerald-300 text-emerald-900'
          }`}>
            <p className="font-bold text-center">
              {pendingAction === 'resolve'
                ? 'Mark this appeal as blood received?'
                : 'Permanently delete this request?'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={pendingAction === 'resolve' ? confirmResolve : confirmDelete}
                className={`py-1.5 rounded-lg font-black text-white cursor-pointer ${
                  pendingAction === 'resolve' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'
                }`}
              >
                Confirm
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setPendingAction(null);
                }}
                className={`py-1.5 rounded-lg font-bold cursor-pointer ${
                  isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-200' : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setPendingAction('resolve');
                }}
                disabled={resolving}
                className="bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer disabled:opacity-50"
                title="Mark as resolved / blood received"
              >
                <span>{resolving ? '⏳' : '✅'}</span>
                <span>Blood Received</span>
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onShare(request);
                }}
                className="bg-slate-800 hover:bg-slate-700 text-white py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer"
              >
                <span>📢</span>
                <span>Share</span>
              </button>
            </div>

            {onDelete && (
              <div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setPendingAction('delete');
                  }}
                  disabled={deleting}
                  className="w-full bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer disabled:opacity-50"
                  title="Delete request"
                >
                  <span>{deleting ? '⏳' : '🗑️'}</span>
                  <span>Delete Request</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
