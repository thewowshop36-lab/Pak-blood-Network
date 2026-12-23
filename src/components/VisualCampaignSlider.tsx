import React, { useState, useEffect, useMemo } from 'react';

export interface Campaign {
  id: number;
  category: 'thalassemia' | 'emergency' | 'health' | 'maternity' | 'cancer' | 'youth' | 'plasma' | 'disaster' | 'rare';
  tag: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  highlights: string[];
  image: string;
  badgeBg: string;
  badgeText: string;
  icon: string;
}

export const CAMPAIGNS_DATA: Campaign[] = [
  {
    id: 1,
    category: 'thalassemia',
    tag: 'Gift of Life',
    title: 'Save Innocent Thalassemia Children',
    shortDesc: 'Over 5,000 children are born with thalassemia in Pakistan every year and need fresh blood every 15 days.',
    fullDesc: 'Children living with Thalassemia Major cannot naturally produce enough healthy hemoglobin. They depend on regular, safe blood transfusions to survive. A single donation brings hope and precious time to both these children and their families.',
    highlights: [
      'Over 100,000 registered thalassemia patients across Pakistan',
      'Each child typically needs 2 fresh units of blood every month',
      'Donations reach registered patients 100% free of charge',
    ],
    image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
    badgeBg: 'bg-rose-600',
    badgeText: 'text-white',
    icon: '🩸',
  },
  {
    id: 2,
    category: 'health',
    tag: 'Lifesaving Impact',
    title: 'One Blood Bag Saves 3 Human Lives',
    shortDesc: 'Modern separation splits one unit into red cells, plasma, and platelets to help three different patients.',
    fullDesc: 'Saving even a single human life carries immense value. Because whole blood can be separated into red blood cells, plasma, and platelets, just one 15-minute donation can support trauma victims, cancer patients, and surgical emergencies simultaneously.',
    highlights: [
      '1 unit helps up to 3 patients (trauma, cancer, and maternity care)',
      'Safe, medically supervised, and deeply rewarding act of service',
      'The entire donation takes about 10–15 minutes',
    ],
    image: 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=800&q=80',
    badgeBg: 'bg-emerald-600',
    badgeText: 'text-white',
    icon: '🤲',
  },
  {
    id: 3,
    category: 'health',
    tag: 'Health Benefits',
    title: 'Medical & Health Benefits for Donors',
    shortDesc: 'Donating blood helps stimulate fresh blood cell production and supports balanced iron levels.',
    fullDesc: 'Blood donation benefits the donor as well as the recipient. After donating, your bone marrow produces fresh red blood cells, iron stores stay balanced, and every donor receives a free vital health check and blood screening before donating.',
    highlights: [
      'Supports cardiovascular health and balanced iron levels',
      'Stimulates fresh, healthy red blood cell regeneration',
      'Includes free mini checkup and screening (Hepatitis B/C, HIV)',
    ],
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
    badgeBg: 'bg-sky-600',
    badgeText: 'text-white',
    icon: '🩺',
  },
  {
    id: 4,
    category: 'emergency',
    tag: 'Emergency Relief',
    title: 'Emergency Trauma & Accident Relief',
    shortDesc: 'The first 60 minutes after a road accident are critical — immediate blood supply saves lives.',
    fullDesc: 'Major road accidents and emergency surgeries often cause sudden blood loss with no time to spare. Registering on the Pakistan Blood Donor Network lets families reach nearby verified donors in minutes during the critical Golden Hour.',
    highlights: [
      'Rapid blood access during the critical Golden Hour',
      'Saves patient attendants from searching hospital to hospital',
      'Direct one-tap Call and WhatsApp contact with local donors',
    ],
    image: 'https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=800&q=80',
    badgeBg: 'bg-amber-600',
    badgeText: 'text-white',
    icon: '🚑',
  },
  {
    id: 5,
    category: 'maternity',
    tag: 'Maternal Health',
    title: 'Urgent Blood for Safe Childbirth & Mothers',
    shortDesc: 'Severe blood loss during childbirth (postpartum hemorrhage) is a leading cause of maternal emergencies.',
    fullDesc: 'When complications arise during childbirth, timely blood availability can save both mother and newborn. Every donor registered in your district strengthens emergency readiness for maternity wards across public and private hospitals.',
    highlights: [
      'Timely transfusions drastically reduce childbirth emergencies',
      'Protects both mothers and newborn infants',
      'Supports gynecology wards across government and private hospitals',
    ],
    image: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=800&q=80',
    badgeBg: 'bg-pink-600',
    badgeText: 'text-white',
    icon: '🤱',
  },
  {
    id: 6,
    category: 'cancer',
    tag: 'Cancer Care',
    title: 'Platelets & Blood Support for Cancer Patients',
    shortDesc: 'Chemotherapy often drops platelet and hemoglobin counts, making regular donor support essential.',
    fullDesc: 'Thousands of patients undergoing cancer treatment at hospitals across Pakistan rely on frequent red cell and platelet transfusions. Single-donor platelets and whole blood donations help patients stay strong through chemotherapy.',
    highlights: [
      'Platelets are critical for leukemia and chemotherapy patients',
      'Single-donor platelets (SDP) provide rapid emergency support',
      'Stand beside cancer fighters with timely voluntary donations',
    ],
    image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80',
    badgeBg: 'bg-purple-600',
    badgeText: 'text-white',
    icon: '🎗️',
  },
  {
    id: 7,
    category: 'youth',
    tag: 'Youth Force',
    title: 'Youth & University Student Blood Drives',
    shortDesc: 'With 60% of Pakistan’s population under 30, students are the backbone of voluntary blood donation.',
    fullDesc: 'University and college blood drives consistently keep hospital blood banks stocked. When young people donate voluntarily, they inspire entire communities to replace fear and myths with compassion and action.',
    highlights: [
      'Regular camps across colleges, universities, and youth centers',
      'Free basic health screening for participating student donors',
      'Fast emergency coordination through digital donor networks',
    ],
    image: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=800&q=80',
    badgeBg: 'bg-indigo-600',
    badgeText: 'text-white',
    icon: '🎓',
  },
  {
    id: 8,
    category: 'plasma',
    tag: 'Hemophilia Care',
    title: 'Fresh Frozen Plasma for Hemophilia Patients',
    shortDesc: 'Hemophilia patients lack clotting proteins and need plasma support to control bleeding episodes.',
    fullDesc: 'Hemophilia is a lifelong bleeding disorder that requires access to safe plasma and clotting products. Voluntary donors working with accredited blood banks ensure patients receive screened, reliable transfusions when needed.',
    highlights: [
      'Supports registered hemophilia patients nationwide',
      'Dedicated plasma donations keep vital clotting factors available',
      'Processed and tested under strict medical supervision',
    ],
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
    badgeBg: 'bg-teal-600',
    badgeText: 'text-white',
    icon: '🔬',
  },
  {
    id: 9,
    category: 'disaster',
    tag: 'Disaster Relief',
    title: 'Disaster & Emergency Mobile Blood Camps',
    shortDesc: 'During floods, earthquakes, and crises, mobile vans deliver emergency blood services to affected areas.',
    fullDesc: 'In times of national hardship, communities step up with extraordinary generosity. Mobile donation units in partnership with Red Crescent and Rescue 1122 help keep regional hospitals supplied across remote districts.',
    highlights: [
      'Mobile blood vans reach rural and disaster-affected regions',
      'Temperature-controlled storage during national emergencies',
      'Coordinated response powered by thousands of volunteers',
    ],
    image: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',
    badgeBg: 'bg-cyan-700',
    badgeText: 'text-white',
    icon: '⛺',
  },
  {
    id: 10,
    category: 'rare',
    tag: 'Rare Blood Types',
    title: 'Heroes with Rare & Rh-Negative Blood Groups',
    shortDesc: 'O-, B-, A-, and AB- blood types make up only a small fraction of the population — every donor is vital.',
    fullDesc: 'O-Negative is the universal red cell donor used in critical emergencies when there is no time for cross-matching. If you have an Rh-negative blood type, registering makes an extraordinary difference for patients with rare needs.',
    highlights: [
      'O- can safely donate red cells to patients of any blood type',
      'Priority search filtering for rare Rh-negative donors',
      'Instant emergency contact when rare units are requested',
    ],
    image: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=800&q=80',
    badgeBg: 'bg-red-700',
    badgeText: 'text-white',
    icon: '⭐',
  },
];

interface VisualCampaignSliderProps {
  onPledgeClick: () => void;
  theme?: 'light' | 'dark';
}

export const VisualCampaignSlider: React.FC<VisualCampaignSliderProps> = ({
  onPledgeClick,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'slider' | 'gallery'>('slider');

  useEffect(() => {
    if (viewMode !== 'slider') return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAMPAIGNS_DATA.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [viewMode]);

  const activeCampaign = CAMPAIGNS_DATA[currentSlide];

  const filteredCampaigns = useMemo(() => {
    if (selectedCategory === 'all') return CAMPAIGNS_DATA;
    return CAMPAIGNS_DATA.filter((c) => c.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="w-full mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-rose-600/15 text-rose-600 flex items-center justify-center text-lg shrink-0">
            📸
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-sm sm:text-base md:text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Awareness Campaigns & Visual Stories
              </h3>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-600 text-white shadow-xs">
                10 Photo Causes
              </span>
            </div>
            <p className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Explore all 10 causes with photos, facts, and donation impact details
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl border border-slate-200 dark:border-slate-700/70">
          <button
            onClick={() => setViewMode('slider')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'slider'
                ? 'bg-rose-600 text-white shadow-xs'
                : isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <span>🎞️</span>
            <span>Slider</span>
          </button>
          <button
            onClick={() => setViewMode('gallery')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'gallery'
                ? 'bg-rose-600 text-white shadow-xs'
                : isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <span>🖼️</span>
            <span>All 10 Grid</span>
          </button>
        </div>
      </div>

      {viewMode === 'slider' && (
        <div className="space-y-3">
          <div
            onClick={() => setSelectedCampaign(activeCampaign)}
            className={`group relative rounded-3xl overflow-hidden cursor-pointer border transition-all duration-300 shadow-md ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="relative h-60 sm:h-80 md:h-96 w-full overflow-hidden">
              <img
                src={activeCampaign.image}
                alt={activeCampaign.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

              <div className="absolute top-3 inset-x-3 sm:inset-x-4 flex items-center justify-between z-10">
                <span className={`inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full shadow-lg backdrop-blur-xs ${activeCampaign.badgeBg} ${activeCampaign.badgeText}`}>
                  <span>{activeCampaign.icon}</span>
                  <span>{activeCampaign.tag}</span>
                </span>

                <span className="bg-black/60 backdrop-blur-md text-white text-xs font-black px-3 py-1 rounded-full border border-white/20">
                  {currentSlide + 1} / {CAMPAIGNS_DATA.length}
                </span>
              </div>

              <div className="absolute inset-y-0 inset-x-2 flex items-center justify-between pointer-events-none z-10">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentSlide((prev) => (prev === 0 ? CAMPAIGNS_DATA.length - 1 : prev - 1));
                  }}
                  className="pointer-events-auto w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center font-bold text-base sm:text-lg backdrop-blur-md border border-white/20 transition hover:scale-110 active:scale-95 cursor-pointer"
                  title="Previous"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentSlide((prev) => (prev + 1) % CAMPAIGNS_DATA.length);
                  }}
                  className="pointer-events-auto w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center font-bold text-base sm:text-lg backdrop-blur-md border border-white/20 transition hover:scale-110 active:scale-95 cursor-pointer"
                  title="Next"
                >
                  ›
                </button>
              </div>

              <div className="absolute bottom-3 sm:bottom-4 inset-x-3 sm:inset-x-6 text-white z-10">
                <h4 className="text-base sm:text-xl md:text-2xl font-black leading-tight drop-shadow-md mb-1.5">
                  {activeCampaign.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-200 line-clamp-2 drop-shadow-sm max-w-3xl mb-2.5">
                  {activeCampaign.shortDesc}
                </p>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black px-3.5 py-1.5 rounded-xl shadow-md transition">
                    <span>🔍</span>
                    <span>View Full Details</span>
                  </span>
                  <span className="text-[11px] text-white/80 bg-black/40 px-2.5 py-1 rounded-lg backdrop-blur-xs font-bold">
                    Tap to expand
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1">
            {CAMPAIGNS_DATA.map((camp, idx) => (
              <button
                key={camp.id}
                onClick={() => setCurrentSlide(idx)}
                className={`relative shrink-0 rounded-xl overflow-hidden transition-all duration-200 cursor-pointer border-2 ${
                  currentSlide === idx
                    ? 'border-rose-600 scale-105 shadow-md shadow-rose-600/30'
                    : 'border-transparent opacity-70 hover:opacity-100 hover:scale-102'
                }`}
                style={{ width: '80px', height: '52px' }}
                title={camp.title}
              >
                <img
                  src={camp.image}
                  alt={camp.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/30" />
                <span className="absolute bottom-1 right-1 text-[9px] font-black text-white bg-black/60 px-1 rounded">
                  #{camp.id}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'gallery' && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {[
              { id: 'all', label: 'All 10 Causes' },
              { id: 'thalassemia', label: 'Thalassemia' },
              { id: 'emergency', label: 'Accidents' },
              { id: 'maternity', label: 'Maternity' },
              { id: 'cancer', label: 'Cancer & Platelets' },
              { id: 'youth', label: 'Youth Drives' },
              { id: 'rare', label: 'Rare Types' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-xl text-xs font-black shrink-0 transition cursor-pointer border ${
                  selectedCategory === cat.id
                    ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                    : isDark ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
            {filteredCampaigns.map((camp) => (
              <div
                key={camp.id}
                onClick={() => setSelectedCampaign(camp)}
                className={`group relative rounded-2xl overflow-hidden cursor-pointer border transition-all duration-300 transform active:scale-98 flex flex-col justify-between shadow-xs ${
                  isDark
                    ? 'bg-slate-900 border-slate-800 hover:border-slate-700 hover:shadow-lg hover:shadow-rose-950/20'
                    : 'bg-white border-slate-200 hover:border-rose-300 hover:shadow-md'
                }`}
              >
                <div className="relative h-28 sm:h-36 overflow-hidden">
                  <img
                    src={camp.image}
                    alt={camp.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                  <div className="absolute top-2 right-2 z-10">
                    <span className={`inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded-full shadow-md ${camp.badgeBg} ${camp.badgeText}`}>
                      <span>{camp.icon}</span>
                      <span>{camp.tag}</span>
                    </span>
                  </div>

                  <div className="absolute bottom-1.5 left-2 right-2 text-left">
                    <span className="text-[9px] sm:text-[10px] font-bold text-white/90 bg-black/40 backdrop-blur-xs px-2 py-0.5 rounded-md inline-block">
                      🔍 View Facts
                    </span>
                  </div>
                </div>

                <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className={`text-xs sm:text-sm font-black line-clamp-2 leading-snug mb-1 ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}>
                      {camp.title}
                    </h4>
                    <p className={`text-[11px] line-clamp-2 leading-relaxed ${
                      isDark ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      {camp.shortDesc}
                    </p>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-dashed flex items-center justify-between text-[11px] font-bold text-rose-600 border-slate-200 dark:border-slate-800">
                    <span>Learn More</span>
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm">
          <div
            className={`relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border transition-all max-h-[92vh] flex flex-col ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="relative h-44 sm:h-52 shrink-0">
              <img
                src={selectedCampaign.image}
                alt={selectedCampaign.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

              <button
                onClick={() => setSelectedCampaign(null)}
                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center font-bold text-base cursor-pointer backdrop-blur-xs transition"
              >
                ✕
              </button>

              <div className="absolute bottom-3 inset-x-4 text-white">
                <span className={`inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-1.5 shadow-md ${selectedCampaign.badgeBg} ${selectedCampaign.badgeText}`}>
                  <span>{selectedCampaign.icon}</span>
                  <span>{selectedCampaign.tag}</span>
                </span>
                <h3 className="text-base sm:text-xl font-black leading-tight text-white drop-shadow-sm">
                  {selectedCampaign.title}
                </h3>
              </div>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
              <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {selectedCampaign.fullDesc}
              </p>

              <div className={`p-3.5 sm:p-4 rounded-2xl border ${
                isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-rose-50/70 border-rose-200/70'
              }`}>
                <h4 className="text-xs font-black text-rose-600 mb-2 flex items-center gap-1.5">
                  <span>⭐</span>
                  <span>Key Facts & Information</span>
                </h4>
                <ul className="space-y-2">
                  {selectedCampaign.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs font-medium">
                      <span className="text-emerald-500 font-bold shrink-0">✓</span>
                      <span className={isDark ? 'text-slate-300' : 'text-slate-800'}>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                <button
                  onClick={() => {
                    setSelectedCampaign(null);
                    onPledgeClick();
                  }}
                  className="flex-1 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-extrabold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-lg shadow-rose-600/30 transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>❤️</span>
                  <span>Take Blood Donation Pledge</span>
                </button>
                <button
                  onClick={() => setSelectedCampaign(null)}
                  className={`py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer border ${
                    isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                  }`}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
