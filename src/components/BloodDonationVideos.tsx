import React, { useState } from 'react';

export interface VideoItem {
  id: string;
  title: string;
  desc: string;
  duration: string;
  speaker: string;
  thumbnail: string;
  youtubeId: string;
  badge: string;
}

const VIDEOS: VideoItem[] = [
  {
    id: 'v1',
    title: 'How Blood Donation Works — Step by Step Walkthrough',
    desc: 'Watch how simple, painless, and safe donating blood is. Takes only about 10 minutes.',
    duration: '04:15',
    speaker: 'Dr. Tariq Mehmood (Blood Transfusion Specialist)',
    thumbnail: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
    youtubeId: 'p3B1wW8v1_4',
    badge: 'Medical Guide',
  },
  {
    id: 'v2',
    title: 'Thalassemia Warriors — The Lifeline of Regular Donations',
    desc: 'Over 5,000 children born each year in Pakistan need fresh blood every 15 days.',
    duration: '05:30',
    speaker: 'Fatimid Foundation & Patient Parents',
    thumbnail: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
    youtubeId: 'b_fLpP6q2Xg',
    badge: 'Humanitarian',
  },
  {
    id: 'v3',
    title: '5 Science-Backed Health Benefits for Blood Donors',
    desc: 'Research shows regular blood donation supports heart health and balances iron stores.',
    duration: '03:45',
    speaker: 'Prof. Dr. Ayesha Khan (Cardiologist)',
    thumbnail: 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=800&q=80',
    youtubeId: 'KjDqY8gV3j0',
    badge: 'Health & Science',
  },
  {
    id: 'v4',
    title: 'Pre & Post Donation Nutrition and Essential Tips',
    desc: 'Drink plenty of fluids, have a wholesome breakfast, and relax with fresh juice after donating.',
    duration: '04:00',
    speaker: 'Nutrition & Red Crescent Medical Team',
    thumbnail: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=800&q=80',
    youtubeId: 'Wk1p7E3kM90',
    badge: 'Diet & Tips',
  },
];

interface BloodDonationVideosProps {
  theme?: 'light' | 'dark';
}

export const BloodDonationVideos: React.FC<BloodDonationVideosProps> = ({
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  return (
    <div className="w-full mb-10">
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-rose-600/15 text-rose-600 flex items-center justify-center text-xl shrink-0">
            🎬
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-base sm:text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Video Awareness & Doctor Guidance
              </h3>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-600 text-white">
                Video Guides
              </span>
            </div>
            <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Watch medical experts, patient stories, and practical donation guidelines
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {VIDEOS.map((item) => (
          <div
            key={item.id}
            onClick={() => setActiveVideo(item)}
            className={`group relative rounded-3xl overflow-hidden cursor-pointer border transition-all duration-300 flex flex-col justify-between shadow-xs hover:shadow-lg ${
              isDark
                ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                : 'bg-white border-slate-200 hover:border-rose-300'
            }`}
          >
            <div className="relative h-44 sm:h-48 overflow-hidden bg-slate-950">
              <img
                src={item.thumbnail}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />

              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-rose-600 group-hover:bg-rose-500 text-white flex items-center justify-center shadow-xl shadow-rose-600/40 group-hover:scale-110 transition-transform">
                  <span className="text-xl ml-0.5">▶</span>
                </div>
              </div>

              <div className="absolute top-2.5 right-2.5">
                <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-black px-2.5 py-1 rounded-full border border-white/20">
                  {item.badge}
                </span>
              </div>

              <div className="absolute bottom-2.5 left-2.5">
                <span className="bg-black/75 backdrop-blur-md text-amber-300 text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                  <span>⏱️</span>
                  <span>{item.duration}</span>
                </span>
              </div>
            </div>

            <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
              <div>
                <h4 className={`text-xs sm:text-sm font-black line-clamp-2 leading-snug mb-1.5 ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}>
                  {item.title}
                </h4>
                <p className={`text-[11px] line-clamp-2 leading-relaxed mb-2 ${
                  isDark ? 'text-slate-400' : 'text-slate-600'
                }`}>
                  {item.desc}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] sm:text-[11px] font-bold text-rose-600">
                <span className="truncate max-w-[75%] text-slate-500 dark:text-slate-400">
                  {item.speaker}
                </span>
                <span className="shrink-0 flex items-center gap-1">
                  <span>Play</span>
                  <span>▶</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {activeVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
          <div className={`relative w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border transition-all ${
            isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="p-4 border-b flex items-center justify-between border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xl shrink-0">🎬</span>
                <h4 className="text-sm sm:text-base font-black truncate">{activeVideo.title}</h4>
              </div>
              <button
                onClick={() => setActiveVideo(null)}
                className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-rose-600 hover:text-white flex items-center justify-center font-bold text-sm cursor-pointer transition shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="relative aspect-video bg-black flex flex-col items-center justify-center text-center p-6 text-white">
              <div className="relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-rose-950/80 rounded-2xl p-4 border border-rose-900/40">
                <div className="w-16 h-16 rounded-full bg-rose-600 text-white flex items-center justify-center text-3xl shadow-xl shadow-rose-600/50 mb-3">
                  ▶
                </div>
                <h5 className="text-base sm:text-lg font-black max-w-md mb-2">{activeVideo.title}</h5>
                <p className="text-xs text-slate-300 max-w-lg mb-4">{activeVideo.desc}</p>

                <div className="flex items-center gap-3">
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                      activeVideo.title + ' Pakistan blood donation'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-md transition cursor-pointer"
                  >
                    <span>📺</span>
                    <span>Watch on YouTube</span>
                  </a>

                  <button
                    onClick={() => setActiveVideo(null)}
                    className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2 rounded-xl border border-white/20 transition cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-950/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-600 dark:text-slate-400">
                Presented by: {activeVideo.speaker}
              </span>
              <span className="text-rose-600 font-black">
                Pakistan Blood Portal Awareness Wing
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
