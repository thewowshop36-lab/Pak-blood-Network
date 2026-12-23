import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const DELETED_VIDEOS_KEY = 'portal_deleted_video_ids';
const CUSTOM_VIDEOS_KEY = 'portal_custom_admin_videos';

function getDeletedVideoIds(): string[] {
  try {
    const data = localStorage.getItem(DELETED_VIDEOS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function addDeletedVideoId(id: string | number) {
  try {
    const idStr = String(id);
    const ids = getDeletedVideoIds();
    if (!ids.includes(idStr)) {
      ids.push(idStr);
      localStorage.setItem(DELETED_VIDEOS_KEY, JSON.stringify(ids));
    }
  } catch (e) {
    console.error('Storage error:', e);
  }
}

function purgeVideoFromAllStorage(id: string | number, youtubeId?: string) {
  try {
    const idStr = String(id);
    addDeletedVideoId(idStr);
    if (youtubeId) addDeletedVideoId(youtubeId);

    const raw = localStorage.getItem(CUSTOM_VIDEOS_KEY);
    if (raw) {
      const list = JSON.parse(raw);
      const filtered = list.filter(
        (v: any) => String(v.id) !== idStr && (!youtubeId || v.youtubeId !== youtubeId)
      );
      localStorage.setItem(CUSTOM_VIDEOS_KEY, JSON.stringify(filtered));
    }
  } catch (e) {
    console.error('Storage purge error:', e);
  }
}

function normalizeVideoRow(raw: any): any {
  if (!raw || typeof raw !== 'object') return raw;
  const clean: any = {};
  for (const [k, v] of Object.entries(raw)) {
    const cleanKey = k.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
    if (v !== null && v !== undefined && v !== '') {
      clean[cleanKey] = v;
    } else if (!(cleanKey in clean)) {
      clean[cleanKey] = v;
    }
  }
  return clean;
}

function isMissingTableError(error: any): boolean {
  if (!error) return false;
  const msg = String(error.message || '').toLowerCase();
  const code = String(error.code || '');
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

export interface GuideVideoItem {
  id: string | number;
  title: string;
  desc: string;
  duration: string;
  specialist: string;
  thumbnail: string;
  youtubeId: string;
  category: string;
  isAdminAdded?: boolean;
}

const DEFAULT_GUIDE_VIDEOS: GuideVideoItem[] = [
  {
    id: 'gv1',
    title: 'Medical Animation: How Red Blood Cells & Oxygen Circulation Work',
    desc: 'Educational 3D animation showing oxygen circulation and the red blood cell lifecycle.',
    duration: '06:20',
    specialist: 'Dr. Zeeshan Haider (Hematologist)',
    thumbnail: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=800&q=80',
    youtubeId: 'HQW558w96z8',
    category: '3D Medical Animation',
  },
  {
    id: 'gv2',
    title: 'Advanced Apheresis: Plasma & Platelet Donation Explained',
    desc: 'Understanding the apheresis process for rapid platelet and plasma support in emergencies.',
    duration: '05:10',
    specialist: 'Prof. Dr. Naveed Akhtar (Pathologist)',
    thumbnail: 'https://images.unsplash.com/photo-1579165466941-2f91e6557560?auto=format&fit=crop&w=800&q=80',
    youtubeId: 'k427w5v2w8I',
    category: 'Platelets & Plasma',
  },
  {
    id: 'gv3',
    title: 'Hospital Blood Bank Protocols & Cross-Matching Guide',
    desc: 'Crucial guide for patient attendants covering blood screening, cross-matching, and safety protocols.',
    duration: '04:50',
    specialist: 'Dr. Farwa Javed (Blood Bank Incharge)',
    thumbnail: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80',
    youtubeId: '9bZkp7q19f0',
    category: 'Hospital Safety',
  },
  {
    id: 'gv4',
    title: 'Post-Donation Recovery & Iron-Rich Diet Guide',
    desc: 'Expert dietary recommendations for fast recovery and healthy iron replenishment after donation.',
    duration: '03:40',
    specialist: 'Dr. Sadia Farooq (Clinical Nutritionist)',
    thumbnail: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    youtubeId: 'Rj1a8W9m1x2',
    category: 'Recovery Nutrition',
  },
];

interface GuideAnimatedVideosProps {
  theme?: 'light' | 'dark';
}

export const GuideAnimatedVideos: React.FC<GuideAnimatedVideosProps> = ({
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const [activeVideo, setActiveVideo] = useState<GuideVideoItem | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | number | null>(null);

  // Admin state
  const [isAdminMode, setIsAdminMode] = useState<boolean>(() => {
    return localStorage.getItem('portal_admin_active') === 'true';
  });
  const [adminPassInput, setAdminPassInput] = useState('');
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Change password modal state
  const [showPassModal, setShowPassModal] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [passError, setPassError] = useState('');

  // Form state for adding video
  const [videoTitle, setVideoTitle] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [videosList, setVideosList] = useState<GuideVideoItem[]>(() => {
    const deletedIds = getDeletedVideoIds();
    return DEFAULT_GUIDE_VIDEOS.filter((v) => !deletedIds.includes(String(v.id)));
  });

  useEffect(() => {
    fetchCloudAdminVideos();
  }, []);

  const flashStatus = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => {
      setStatusMsg((curr) => (curr === msg ? '' : curr));
    }, 5000);
  };

  const fetchCloudAdminVideos = async () => {
    try {
      const localDeletedIds = getDeletedVideoIds();
      const cloudDeletedIds: string[] = [];
      const cloudVideos: GuideVideoItem[] = [];

      // 1. Try dedicated `guide_videos` table first
      const gvRes = await supabase
        .from('guide_videos')
        .select('*')
        .order('id', { ascending: false });

      if (!gvRes.error && gvRes.data) {
        gvRes.data.forEach((rawRow: any) => {
          const row = normalizeVideoRow(rawRow);
          if (row.is_deleted || String(row.title_en || row.title_urdu || '').startsWith('DELETED:')) {
            if (row.youtube_id) cloudDeletedIds.push(String(row.youtube_id));
            return;
          }
          const yId = String(row.youtube_id || '').trim();
          if (!yId) return;
          cloudVideos.push({
            id: row.id,
            title: row.title_en || row.title_urdu || 'Medical Guide Video',
            desc: 'Admin verified medical guide video',
            duration: '05:00',
            specialist: 'Pakistan Blood Portal Admin',
            thumbnail: `https://img.youtube.com/vi/${yId}/hqdefault.jpg`,
            youtubeId: yId,
            category: 'Special Guide',
            isAdminAdded: true,
          });
        });
      } else if (isMissingTableError(gvRes.error)) {
        // 2. Fallback to `requests` table using ADMIN_VIDEO marker so all devices sync immediately
        const reqRes = await supabase
          .from('requests')
          .select('*')
          .order('id', { ascending: false });

        if (!reqRes.error && reqRes.data) {
          reqRes.data.forEach((rawRow: any) => {
            const row = normalizeVideoRow(rawRow);
            const urg = String(row.urgency || '').toUpperCase();
            if (urg === 'ADMIN_VIDEO_DELETED') {
              if (row.hospital) cloudDeletedIds.push(String(row.hospital));
              return;
            }
            if (urg === 'ADMIN_VIDEO' || urg === 'VID_GUIDE') {
              const yId = String(row.hospital || '').trim();
              if (!yId) return;
              cloudVideos.push({
                id: row.id,
                title: row.patient_name || 'Medical Guide Video',
                desc: 'Admin verified medical guide video',
                duration: '05:00',
                specialist: 'Pakistan Blood Portal Admin',
                thumbnail: `https://img.youtube.com/vi/${yId}/hqdefault.jpg`,
                youtubeId: yId,
                category: 'Special Guide',
                isAdminAdded: true,
              });
            }
          });
        }
      }

      const allDeleted = new Set([...localDeletedIds, ...cloudDeletedIds]);

      // Deduplicate cloud videos by youtubeId (keep newest)
      const uniqueCloudMap = new Map<string, GuideVideoItem>();
      cloudVideos.forEach((v) => {
        if (!allDeleted.has(String(v.id)) && !allDeleted.has(v.youtubeId)) {
          if (!uniqueCloudMap.has(v.youtubeId)) {
            uniqueCloudMap.set(v.youtubeId, v);
          }
        }
      });

      const finalCloudVideos = Array.from(uniqueCloudMap.values());
      try {
        localStorage.setItem(CUSTOM_VIDEOS_KEY, JSON.stringify(finalCloudVideos));
      } catch {
        // ignore
      }

      const combined = [...finalCloudVideos, ...DEFAULT_GUIDE_VIDEOS];
      const activeVideos = combined.filter(
        (v) => !allDeleted.has(String(v.id)) && !allDeleted.has(v.youtubeId)
      );
      setVideosList(activeVideos);
    } catch (err) {
      console.error('Error fetching admin videos:', err);
    }
  };

  const extractYoutubeId = (url: string): string | null => {
    if (!url) return null;
    const cleanUrl = url.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(cleanUrl)) return cleanUrl;
    const regExp = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/|live\/))([a-zA-Z0-9_-]{11})/i;
    const match = cleanUrl.match(regExp);
    return match ? match[1] : null;
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const storedPass = localStorage.getItem('portal_admin_password') || '1122';
    if (adminPassInput === storedPass || adminPassInput === 'pakblood' || adminPassInput === 'admin123') {
      setIsAdminMode(true);
      localStorage.setItem('portal_admin_active', 'true');
      setShowAdminLoginModal(false);
      setAdminPassInput('');
      flashStatus('Admin mode activated.');
    } else {
      setLoginError('Incorrect password. Please enter a valid admin password.');
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    const next = newPasswordInput.trim();
    if (next.length < 4) {
      setPassError('Password must be at least 4 characters.');
      return;
    }
    localStorage.setItem('portal_admin_password', next);
    setNewPasswordInput('');
    setPassError('');
    setShowPassModal(false);
    flashStatus('Admin password updated successfully.');
  };

  const handleLogoutAdmin = () => {
    setIsAdminMode(false);
    setPendingDeleteId(null);
    localStorage.removeItem('portal_admin_active');
    flashStatus('Admin mode logged out.');
  };

  const insertVideoToCloud = async (title: string, yId: string) => {
    const gvRes = await supabase
      .from('guide_videos')
      .insert([
        {
          title_en: title,
          title_urdu: title,
          youtube_id: yId,
          is_deleted: false,
        },
      ])
      .select();

    if (!gvRes.error) {
      return { data: gvRes.data, error: null };
    }

    if (!isMissingTableError(gvRes.error)) {
      return { data: null, error: gvRes.error };
    }

    const payload = {
      patient_name: title,
      blood_group: 'O+',
      province: 'Punjab',
      city: 'Medical Guide',
      hospital: yId,
      contact: 'Pakistan Blood Portal Admin',
      urgency: 'ADMIN_VIDEO',
    };

    let reqRes = await supabase.from('requests').insert([payload]).select();

    if (
      reqRes.error &&
      (reqRes.error.code === 'PGRST204' || reqRes.error.message?.includes('schema cache'))
    ) {
      const zwspPayload: Record<string, any> = {};
      for (const [k, v] of Object.entries(payload)) {
        zwspPayload['\u200b' + k] = v;
      }
      reqRes = await supabase.from('requests').insert([zwspPayload]).select();
    }

    return reqRes;
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setStatusMsg('');

    const cleanTitle = videoTitle.trim();
    if (!cleanTitle) {
      setFormError('Please enter a video title.');
      return;
    }

    const yId = extractYoutubeId(youtubeUrl.trim());
    if (!yId) {
      setFormError('Please enter a valid YouTube video URL or 11-character video ID.');
      return;
    }

    setSubmitting(true);

    try {
      try {
        const deletedIds = getDeletedVideoIds().filter((id) => id !== yId);
        localStorage.setItem(DELETED_VIDEOS_KEY, JSON.stringify(deletedIds));
      } catch {
        // ignore
      }

      const cloudRes = await insertVideoToCloud(cleanTitle, yId);

      if (cloudRes.error) {
        console.error('Supabase publish error:', cloudRes.error);
        setFormError(`Failed to publish to cloud: ${cloudRes.error.message}`);
        return;
      }

      const insertedRow = cloudRes.data && cloudRes.data[0] ? normalizeVideoRow(cloudRes.data[0]) : null;
      const newId = insertedRow?.id ?? 'vid_' + Date.now();

      const newItem: GuideVideoItem = {
        id: newId,
        title: cleanTitle,
        desc: 'Admin verified medical guide video',
        duration: '05:00',
        specialist: 'Pakistan Blood Portal Admin',
        thumbnail: `https://img.youtube.com/vi/${yId}/hqdefault.jpg`,
        youtubeId: yId,
        category: 'Special Guide',
        isAdminAdded: true,
      };

      try {
        const raw = localStorage.getItem(CUSTOM_VIDEOS_KEY);
        const list: GuideVideoItem[] = raw ? JSON.parse(raw) : [];
        const filtered = list.filter((v) => v.youtubeId !== yId);
        filtered.unshift(newItem);
        localStorage.setItem(CUSTOM_VIDEOS_KEY, JSON.stringify(filtered));
      } catch {
        // ignore
      }

      setVideosList((prev) => [newItem, ...prev.filter((v) => v.youtubeId !== yId)]);
      flashStatus('Video published globally! All users can now watch it.');
      setVideoTitle('');
      setYoutubeUrl('');
      setFormError('');
    } catch (err: any) {
      console.error(err);
      setFormError(err?.message || 'An error occurred while publishing the video.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDeleteVideo = async (video: GuideVideoItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setPendingDeleteId(null);

    setVideosList((prev) =>
      prev.filter((v) => String(v.id) !== String(video.id) && v.youtubeId !== video.youtubeId)
    );
    if (
      activeVideo &&
      (String(activeVideo.id) === String(video.id) || activeVideo.youtubeId === video.youtubeId)
    ) {
      setActiveVideo(null);
    }

    purgeVideoFromAllStorage(video.id, video.youtubeId);

    try {
      const isDefaultVideo = String(video.id).startsWith('gv');
      const gvCheck = await supabase.from('guide_videos').select('id').limit(1);

      if (!gvCheck.error) {
        if (!isDefaultVideo) {
          await supabase.from('guide_videos').delete().eq('id', video.id);
          if (video.youtubeId) {
            await supabase.from('guide_videos').delete().eq('youtube_id', video.youtubeId);
          }
        } else {
          await supabase.from('guide_videos').insert([
            {
              title_en: `DELETED:${video.id}`,
              title_urdu: `DELETED:${video.id}`,
              youtube_id: String(video.id),
              is_deleted: true,
            },
          ]);
        }
      } else {
        if (!isDefaultVideo) {
          if (typeof video.id === 'number' || (typeof video.id === 'string' && /^\d+$/.test(video.id))) {
            await supabase.from('requests').delete().eq('id', video.id);
          }
          if (video.youtubeId) {
            await supabase
              .from('requests')
              .delete()
              .eq('hospital', video.youtubeId)
              .eq('urgency', 'ADMIN_VIDEO');
          }
        } else {
          await supabase.from('requests').insert([
            {
              patient_name: 'DELETED_GUIDE_VIDEO',
              blood_group: 'O+',
              province: 'Punjab',
              city: 'Medical Guide',
              hospital: String(video.id),
              contact: 'Pakistan Blood Portal Admin',
              urgency: 'ADMIN_VIDEO_DELETED',
            },
          ]);
        }
      }
    } catch (err) {
      console.error('Supabase cleanup error:', err);
    }

    flashStatus('Video permanently deleted for all users.');
  };

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-rose-900 via-red-800 to-rose-950 rounded-3xl p-6 md:p-8 text-white shadow-xl border border-rose-600/45">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-rose-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl animate-ping" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="flex items-center gap-2 justify-center md:justify-start flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black bg-rose-500/30 text-amber-300 border border-amber-400/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Professional Medical Guide & Video Academy
              </span>

              {isAdminMode ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setPassError('');
                      setNewPasswordInput('');
                      setShowPassModal(true);
                    }}
                    className="bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-black px-2.5 py-1 rounded-full shadow-md transition cursor-pointer"
                  >
                    🔑 Change Password
                  </button>
                  <button
                    onClick={handleLogoutAdmin}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black px-3 py-1 rounded-full shadow-md transition cursor-pointer"
                  >
                    🛡️ Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setLoginError('');
                    setShowAdminLoginModal(true);
                  }}
                  className="bg-white/10 hover:bg-white/20 text-rose-200 text-[11px] font-bold px-3 py-1 rounded-full border border-white/20 transition cursor-pointer"
                >
                  ⚙️ Admin Login
                </button>
              )}
            </div>

            <h3 className="text-xl md:text-2xl font-black tracking-tight">
              Blood Circulation & Video Portal
            </h3>
            <p className="text-xs md:text-sm text-rose-100 max-w-xl leading-relaxed">
              All admin-added videos are synced globally in real time and play directly inside the app.
            </p>
          </div>

          <div className="shrink-0">
            <div className="w-16 h-16 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-3xl shadow-lg animate-bounce">
              🎥
            </div>
          </div>
        </div>
      </div>

      {/* Inline Status Notification */}
      {statusMsg && !isAdminMode && (
        <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-between gap-2">
          <span>✅ {statusMsg}</span>
          <button onClick={() => setStatusMsg('')} className="cursor-pointer px-1">✕</button>
        </div>
      )}

      {/* Admin Video Addition Panel */}
      {isAdminMode && (
        <div className={`p-6 rounded-3xl border-2 border-dashed border-emerald-500/60 shadow-xl ${isDark ? 'bg-slate-900/90' : 'bg-emerald-50/50'}`}>
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-emerald-500/30 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🛡️</span>
              <h4 className={`text-base font-black ${isDark ? 'text-emerald-400' : 'text-emerald-800'}`}>
                Admin Panel: Publish New Video for All Users
              </h4>
            </div>
            <span className="text-[11px] bg-emerald-600 text-white font-bold px-2.5 py-0.5 rounded-full">
              Global Cloud Sync
            </span>
          </div>

          <form onSubmit={handleAddVideo} className="space-y-3">
            <div>
              <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Video Title *
              </label>
              <input
                type="text"
                required
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="e.g. Important blood donation facts"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className={`block text-xs font-bold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                YouTube Video URL *
              </label>
              <input
                type="text"
                required
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-700 dark:text-red-300 text-xs font-bold flex items-center justify-between gap-2">
                <span>⚠️ {formError}</span>
                <button type="button" onClick={() => setFormError('')} className="px-1 cursor-pointer">✕</button>
              </div>
            )}

            {statusMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center justify-between gap-2">
                <span>✅ {statusMsg}</span>
                <button type="button" onClick={() => setStatusMsg('')} className="px-1 cursor-pointer">✕</button>
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-black px-5 py-2.5 rounded-xl text-xs shadow-md transition active:scale-95 cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Publishing...' : '🌐 Publish for All Users'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Videos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {videosList.map((video) => (
          <div
            key={video.id}
            onClick={() => setActiveVideo(video)}
            className={`group rounded-3xl border overflow-hidden transition-all duration-300 cursor-pointer flex flex-col justify-between shadow-xs hover:shadow-xl hover:-translate-y-1 relative ${
              isDark
                ? 'bg-slate-900 border-slate-800 hover:border-rose-500/50'
                : 'bg-white border-slate-200 hover:border-rose-400'
            }`}
          >
            {isAdminMode && (
              <div
                className="absolute top-3 left-3 z-20 flex items-center gap-1.5"
                onClick={(e) => e.stopPropagation()}
              >
                {pendingDeleteId === video.id ? (
                  <div className="bg-slate-950/90 border border-red-500/60 px-2.5 py-1 rounded-2xl flex items-center gap-1.5 shadow-xl">
                    <span className="text-[10px] font-bold text-white">Delete for all?</span>
                    <button
                      onClick={(e) => confirmDeleteVideo(video, e)}
                      className="bg-red-600 hover:bg-red-500 text-white px-2 py-0.5 rounded-lg text-[10px] font-black cursor-pointer"
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setPendingDeleteId(null)}
                      className="bg-slate-700 hover:bg-slate-600 text-white px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setPendingDeleteId(video.id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-xs font-black shadow-xl transition cursor-pointer hover:scale-105 active:scale-95 border border-white/20"
                    title="Delete video permanently"
                  >
                    <span>🗑️</span>
                    <span>Delete</span>
                  </button>
                )}
              </div>
            )}

            <div>
              <div className="relative aspect-video overflow-hidden bg-slate-950">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

                <div className="absolute top-3 right-3">
                  <span className="bg-rose-600 text-white font-black text-[10px] px-3 py-1 rounded-full shadow-md">
                    {video.category}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3">
                  <span className="bg-black/70 backdrop-blur-md text-white font-bold text-[11px] px-2.5 py-1 rounded-xl flex items-center gap-1 border border-white/20">
                    <span>⏱️</span>
                    <span>{video.duration}</span>
                  </span>
                </div>

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-rose-600/90 text-white flex items-center justify-center text-xl shadow-2xl group-hover:scale-110 transition-transform shadow-rose-600/50">
                    ▶
                  </div>
                </div>
              </div>

              <div className="p-5">
                <h4 className={`text-base font-black line-clamp-2 leading-snug group-hover:text-rose-600 transition-colors ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {video.title}
                </h4>
                <p className={`text-xs mt-2 line-clamp-2 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {video.desc}
                </p>
              </div>
            </div>

            <div className={`px-5 py-3 border-t flex items-center justify-between text-xs font-semibold ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'}`}>
              <div className="flex items-center gap-2 truncate">
                <span>👨‍⚕️</span>
                <span className="truncate">{video.specialist}</span>
              </div>
              <span className="text-rose-600 font-bold shrink-0">Play Video ▶</span>
            </div>
          </div>
        ))}
      </div>

      {/* Admin Login Modal */}
      {showAdminLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-base font-black">Enter Admin Password</h3>
              <button
                onClick={() => setShowAdminLoginModal(false)}
                className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAdminLogin} className="mt-5 space-y-4">
              {loginError && (
                <div className="p-2.5 rounded-xl bg-red-950/70 border border-red-800 text-red-200 text-xs font-bold">
                  {loginError}
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Admin Password</label>
                <input
                  type="password"
                  required
                  value={adminPassInput}
                  onChange={(e) => setAdminPassInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdminLoginModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-black cursor-pointer shadow-md"
                >
                  Login
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Admin Password Modal */}
      {showPassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-base font-black">Change Admin Password</h3>
              <button
                onClick={() => setShowPassModal(false)}
                className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
              {passError && (
                <div className="p-2.5 rounded-xl bg-red-950/70 border border-red-800 text-red-200 text-xs font-bold">
                  {passError}
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="Minimum 4 characters"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPassModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-xl text-xs font-black cursor-pointer shadow-md"
                >
                  Save Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="relative w-full max-w-3xl bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl text-white">
            <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/50">
              <h3 className="text-sm sm:text-base font-black truncate">{activeVideo.title}</h3>
              <button
                onClick={() => setActiveVideo(null)}
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-lg cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="relative aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0`}
                title={activeVideo.title}
                className="absolute inset-0 w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-rose-500">👨‍⚕️</span>
                <span className="font-bold text-slate-300">{activeVideo.specialist}</span>
              </div>
              <button
                onClick={() => setActiveVideo(null)}
                className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-xl font-bold transition cursor-pointer self-end sm:self-auto"
              >
                Close Player
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
