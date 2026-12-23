import React, { useState } from 'react';

export interface CampPhoto {
  id: string;
  title: string;
  city: string;
  date: string;
  units: number;
  imageUrl: string;
  category: 'camp' | 'mobile' | 'hospital' | 'award';
}

const CAMP_PHOTOS: CampPhoto[] = [
  {
    id: 'cp1',
    title: 'Punjab University Lahore Mega Blood Drive',
    city: 'Lahore',
    date: 'Recent Camp',
    units: 245,
    imageUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
    category: 'camp',
  },
  {
    id: 'cp2',
    title: 'Mobile Blood Donation Van — Clifton Karachi',
    city: 'Karachi',
    date: 'Weekly Drive',
    units: 180,
    imageUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
    category: 'mobile',
  },
  {
    id: 'cp3',
    title: 'NUML University Islamabad Youth Blood Camp',
    city: 'Islamabad',
    date: 'Youth Fest Drive',
    units: 310,
    imageUrl: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=800&q=80',
    category: 'camp',
  },
  {
    id: 'cp4',
    title: 'Nishtar Hospital Multan Thalassemia Drive',
    city: 'Multan',
    date: 'Emergency Appeal',
    units: 165,
    imageUrl: 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=800&q=80',
    category: 'hospital',
  },
  {
    id: 'cp5',
    title: 'District Blood Camp Khanewal',
    city: 'Khanewal',
    date: 'District Relief',
    units: 120,
    imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',
    category: 'camp',
  },
  {
    id: 'cp6',
    title: 'Lady Reading Hospital Peshawar Trauma Relief',
    city: 'Peshawar',
    date: 'Trauma Emergency',
    units: 215,
    imageUrl: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=800&q=80',
    category: 'hospital',
  },
  {
    id: 'cp7',
    title: 'Bolan Medical College Quetta Blood Camp',
    city: 'Quetta',
    date: 'Balochistan Camp',
    units: 140,
    imageUrl: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=800&q=80',
    category: 'camp',
  },
  {
    id: 'cp8',
    title: 'Red Crescent Life Saver Certificate Honors',
    city: 'Rawalpindi',
    date: 'Honor Ceremony',
    units: 500,
    imageUrl: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=800&q=80',
    category: 'award',
  },
];

interface CampsPhotoGalleryProps {
  theme?: 'light' | 'dark';
}

export const CampsPhotoGallery: React.FC<CampsPhotoGalleryProps> = ({
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const [selectedPhoto, setSelectedPhoto] = useState<CampPhoto | null>(null);
  const [filter, setFilter] = useState<'all' | 'camp' | 'mobile' | 'hospital' | 'award'>('all');

  const filtered = filter === 'all' ? CAMP_PHOTOS : CAMP_PHOTOS.filter((c) => c.category === filter);

  return (
    <div className="w-full mb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600/15 text-emerald-600 flex items-center justify-center text-xl shrink-0">
            📸
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-base sm:text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Pakistan Blood Camps & Drives Photo Gallery
              </h3>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-600 text-white">
                8 Camp Photos
              </span>
            </div>
            <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Real blood donation camps, mobile buses, and volunteer ceremonies
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar self-start sm:self-auto">
          {[
            { id: 'all', label: 'All' },
            { id: 'camp', label: 'Camps' },
            { id: 'mobile', label: 'Mobile Vans' },
            { id: 'hospital', label: 'Hospitals' },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setFilter(btn.id as typeof filter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer shrink-0 ${
                filter === btn.id
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : isDark ? 'bg-slate-800 text-slate-300 hover:text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelectedPhoto(item)}
            className={`group relative rounded-3xl overflow-hidden cursor-pointer border transition-all duration-300 shadow-xs hover:shadow-lg ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="relative aspect-4/3 overflow-hidden bg-slate-950">
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

              <div className="absolute top-2.5 right-2.5">
                <span className="bg-black/70 backdrop-blur-md text-emerald-400 text-[10px] font-black px-2.5 py-1 rounded-full border border-emerald-500/30">
                  📍 {item.city}
                </span>
              </div>

              <div className="absolute bottom-2.5 left-2.5">
                <span className="bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1">
                  <span>🩸</span>
                  <span>{item.units} Units</span>
                </span>
              </div>
            </div>

            <div className="p-3">
              <h4 className={`text-xs font-black line-clamp-1 mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {item.title}
              </h4>
              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                {item.date}
              </p>
            </div>
          </div>
        ))}
      </div>

      {selectedPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
          <div className={`relative w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border transition-all ${
            isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="relative aspect-4/3 bg-black">
              <img
                src={selectedPhoto.imageUrl}
                alt={selectedPhoto.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 text-white hover:bg-rose-600 flex items-center justify-center font-bold text-sm cursor-pointer transition"
              >
                ✕
              </button>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                  📍 {selectedPhoto.city}
                </span>
                <span className="text-xs font-black text-rose-600">
                  🩸 {selectedPhoto.units} Units Collected
                </span>
              </div>

              <h4 className="text-sm sm:text-base font-black mb-2">{selectedPhoto.title}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Organized in collaboration with verified volunteers and hospital blood banks. Heartfelt gratitude to all donors.
              </p>

              <button
                onClick={() => setSelectedPhoto(null)}
                className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
