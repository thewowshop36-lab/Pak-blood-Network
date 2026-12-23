import React, { useState, useEffect, useMemo } from 'react';
import {
  supabase,
  normalizeRow,
  isGuideVideoRow,
  isResolvedUrgency,
  toEnglishLabel,
  sameLocation,
  deleteRequestPermanently,
  resolveRequestSafe,
} from './lib/supabase';
import { Donor, BloodRequest } from './types';
import {
  pakistanProvinces,
  nearbyCities,
  bloodCompatibility,
  findProvinceForCity,
} from './data/pakistanLocations';
import { BloodGroupGrid } from './components/BloodGroupGrid';
import { DonorCard } from './components/DonorCard';
import { BloodRequestCard } from './components/BloodRequestCard';
import { EmergencyBanner } from './components/EmergencyBanner';
import { RegisterDonorModal } from './components/RegisterDonorModal';
import { PostRequestModal } from './components/PostRequestModal';
import { VisualCampaignSlider } from './components/VisualCampaignSlider';
import { CommunityPollVote } from './components/CommunityPollVote';
import { BloodDonationVideos } from './components/BloodDonationVideos';
import { BloodDonationSteps } from './components/BloodDonationSteps';
import { DonorEligibilityGuidelines } from './components/DonorEligibilityGuidelines';
import { MythsVsFacts } from './components/MythsVsFacts';
import { CampsPhotoGallery } from './components/CampsPhotoGallery';
import { HomeFAQ } from './components/HomeFAQ';
import { GuideAnimatedVideos } from './components/GuideAnimatedVideos';
import { ResolvedHistoryModal } from './components/ResolvedHistoryModal';
import {
  archiveResolvedRequest,
  getResolvedHistory,
  getResolvedRequestIds,
  markRequestIdAsGloballyResolved,
  getDeletedVideoIds,
  markVideoAsPermanentlyDeleted,
  cleanStorageFromVideos,
  ResolvedHistoryRecord,
} from './lib/userRequests';

export type TabType = 'home' | 'donors' | 'requests' | 'helplines' | 'guide';

const helplinesList = [
  { name: 'Rescue 1122 Emergency', phone: '1122', desc: 'Medical emergency, first aid, and ambulance service', icon: '🚑' },
  { name: 'Edhi Foundation Ambulance', phone: '115', desc: 'Nationwide emergency ambulance and relief network', icon: '🚨' },
  { name: 'Fatimid Foundation Blood Bank', phone: '02132225284', desc: 'Blood center for thalassemia and hemophilia patients', icon: '🩸' },
  { name: 'Sundas Foundation', phone: '04237422141', desc: 'Centers in Lahore, Gujranwala, Sialkot, and Faisalabad', icon: '🏥' },
  { name: 'Indus Hospital Blood Services', phone: '021111111880', desc: '100% safe, screened, and free blood transfusion services', icon: '💉' },
  { name: 'Pakistan Red Crescent', phone: '0519250404', desc: 'National blood donor and emergency response program', icon: '⛑️' },
];

function getInitialCityAndProvince() {
  const savedRaw = localStorage.getItem('saved_blood_city') || 'Khanewal';
  const normalizedCity = toEnglishLabel(savedRaw) || 'Khanewal';
  const matchedProvince = findProvinceForCity(normalizedCity) || 'Punjab';
  const cityList = pakistanProvinces[matchedProvince] || pakistanProvinces.Punjab;
  const matchedCity =
    cityList.find((c) => c.toLowerCase() === normalizedCity.toLowerCase()) || cityList[0];
  return { province: matchedProvince, city: matchedCity };
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('portal_theme') as 'light' | 'dark') || 'light';
  });
  const isDark = theme === 'dark';

  const [donors, setDonors] = useState<Donor[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    localStorage.setItem('portal_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const initialLoc = useMemo(() => getInitialCityAndProvince(), []);
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [guideSelectedBlood, setGuideSelectedBlood] = useState<string>('O+');
  const [selectedProvince, setSelectedProvince] = useState<string>(initialLoc.province);
  const [selectedCity, setSelectedCity] = useState<string>(initialLoc.city);
  const [selectedBlood, setSelectedBlood] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showPostReqModal, setShowPostReqModal] = useState(false);
  const [showResolvedHistoryModal, setShowResolvedHistoryModal] = useState(false);

  const [resolvedHistoryList, setResolvedHistoryList] = useState<ResolvedHistoryRecord[]>(() => {
    return getResolvedHistory();
  });

  useEffect(() => {
    cleanStorageFromVideos();
    fetchLiveSupabaseData();

    const handleVideoPurged = (e: Event) => {
      const custom = e as CustomEvent<{ id?: string | number }>;
      const purgedId = custom.detail?.id;
      if (purgedId) {
        setRequests((prev) => prev.filter((r) => String(r.id) !== String(purgedId)));
      }
    };
    window.addEventListener('portal_video_purged', handleVideoPurged);
    return () => window.removeEventListener('portal_video_purged', handleVideoPurged);
  }, []);

  useEffect(() => {
    if (selectedCity) {
      localStorage.setItem('saved_blood_city', selectedCity);
    }
  }, [selectedCity]);

  const fetchLiveSupabaseData = async () => {
    setLoading(true);
    try {
      const { data: donorData, error: donorErr } = await supabase
        .from('donors')
        .select('*')
        .order('id', { ascending: false });

      if (!donorErr && donorData) {
        setDonors(donorData.map(normalizeRow));
      }

      const { data: reqData, error: reqErr } = await supabase
        .from('requests')
        .select('*')
        .order('id', { ascending: false });

      if (!reqErr && reqData) {
        const resolvedIds = getResolvedRequestIds();
        const deletedVideoIds = getDeletedVideoIds();
        const normalizedRows = reqData.map(normalizeRow) as BloodRequest[];

        const activeOnly: BloodRequest[] = [];
        const cloudResolved: ResolvedHistoryRecord[] = [];

        normalizedRows.forEach((r) => {
          const isVideo = isGuideVideoRow(r) || (r.id !== undefined && deletedVideoIds.includes(String(r.id)));
          if (isVideo) return;

          if (isResolvedUrgency(r.urgency)) {
            cloudResolved.push({
              id: r.id,
              patient_name: r.patient_name,
              blood_group: r.blood_group,
              hospital: r.hospital,
              city: toEnglishLabel(r.city),
              contact: r.contact,
              resolved_at: r.created_at || new Date().toISOString(),
            });
            return;
          }

          const isLocallyResolved = r.id !== undefined && resolvedIds.includes(String(r.id));
          if (isLocallyResolved) return;

          activeOnly.push(r);
        });

        setRequests(activeOnly);

        // Merge cloud-resolved rows with local resolved archive (deduplicated by id)
        const localHistory = getResolvedHistory();
        const mergedMap = new Map<string, ResolvedHistoryRecord>();
        [...cloudResolved, ...localHistory].forEach((entry, idx) => {
          const key = entry.id !== undefined ? `id:${entry.id}` : `local:${entry.patient_name}:${entry.contact}:${idx}`;
          if (!mergedMap.has(key)) {
            mergedMap.set(key, entry);
          }
        });
        setResolvedHistoryList(Array.from(mergedMap.values()));
      }
    } catch (err) {
      console.error('Data fetch error:', err);
      showToast('Could not refresh live data from server. Please check your connection.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRequestResolved = async (req: BloodRequest) => {
    setRequests((prev) => prev.filter((r) => String(r.id) !== String(req.id)));

    if (req.id !== undefined) {
      markRequestIdAsGloballyResolved(req.id);
    }

    archiveResolvedRequest({
      id: req.id,
      patient_name: req.patient_name,
      blood_group: req.blood_group,
      hospital: req.hospital,
      city: toEnglishLabel(req.city),
      contact: req.contact,
    });
    setResolvedHistoryList((prev) => {
      const exists = req.id !== undefined && prev.some((i) => String(i.id) === String(req.id));
      if (exists) return prev;
      return [
        {
          id: req.id,
          patient_name: req.patient_name,
          blood_group: req.blood_group,
          hospital: req.hospital,
          city: toEnglishLabel(req.city),
          contact: req.contact,
          resolved_at: new Date().toISOString(),
        },
        ...prev,
      ];
    });

    if (req.id !== undefined) {
      await resolveRequestSafe(req.id);
    }

    showToast(`Request for "${req.patient_name}" marked as resolved and moved to history.`, 'success');
  };

  const handleDeleteRequest = async (req: BloodRequest) => {
    setRequests((prev) => prev.filter((r) => String(r.id) !== String(req.id)));

    if (req.id !== undefined) {
      markRequestIdAsGloballyResolved(req.id);
      markVideoAsPermanentlyDeleted(req.id);
      await deleteRequestPermanently(req.id);
    }

    showToast('Blood request permanently deleted.', 'info');
  };

  const handleShareRequest = async (req: BloodRequest) => {
    const cityLabel = toEnglishLabel(req.city);
    const provLabel = toEnglishLabel(req.province);
    const textToShare = `Urgent Blood Request\nPatient: ${req.patient_name}\nBlood Group: ${req.blood_group}\nHospital: ${req.hospital}\nCity: ${cityLabel}${provLabel ? ` (${provLabel})` : ''}\nContact: ${req.contact}\n\nPakistan Blood Donor Network: https://pak-blood-portal.vercel.app/`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Urgent Blood Needed: ${req.patient_name} (${req.blood_group})`,
          text: textToShare,
          url: 'https://pak-blood-portal.vercel.app/',
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(textToShare);
      showToast('Request details copied! You can paste into WhatsApp or social media.', 'success');
    } catch {
      showToast('Could not copy automatically. Please share the details directly.', 'error');
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported in your browser.', 'error');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        if (lat >= 30.1 && lat <= 30.5 && lon >= 71.7 && lon <= 72.2) {
          setSelectedProvince('Punjab');
          setSelectedCity('Khanewal');
          showToast('Detected city: Khanewal', 'success');
        } else if (lat >= 30.0 && lat <= 30.3 && lon >= 71.3 && lon <= 71.6) {
          setSelectedProvince('Punjab');
          setSelectedCity('Multan');
          showToast('Detected city: Multan', 'success');
        } else if (lat >= 31.3 && lat <= 31.7 && lon >= 74.1 && lon <= 74.5) {
          setSelectedProvince('Punjab');
          setSelectedCity('Lahore');
          showToast('Detected city: Lahore', 'success');
        } else if (lat >= 24.7 && lat <= 25.1 && lon >= 66.9 && lon <= 67.2) {
          setSelectedProvince('Sindh');
          setSelectedCity('Karachi');
          showToast('Detected city: Karachi', 'success');
        } else if (lat >= 33.5 && lat <= 33.8 && lon >= 72.9 && lon <= 73.2) {
          setSelectedProvince('Islamabad');
          setSelectedCity('Islamabad Capital Territory');
          showToast('Detected city: Islamabad', 'success');
        } else {
          showToast(`GPS detected (${lat.toFixed(2)}, ${lon.toFixed(2)}). Please select your city from the list.`, 'info');
        }
      },
      () => {
        showToast('Could not retrieve GPS location. Please choose your city manually.', 'error');
      }
    );
  };

  const cityBloodCounts = useMemo(() => {
    const counts: Record<string, number> = {
      'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0, 'O+': 0, 'O-': 0, 'AB+': 0, 'AB-': 0,
    };

    donors.forEach((d) => {
      const blood = d.bloodgroup || d.bloodGroup || d.blood_group;
      if (blood && counts[blood] !== undefined) {
        if (!selectedCity || sameLocation(d.city, selectedCity)) {
          counts[blood]++;
        }
      }
    });

    return counts;
  }, [donors, selectedCity]);

  const filteredCurrentCityDonors = useMemo(() => {
    return donors.filter((d) => {
      const dBlood = d.bloodgroup || d.bloodGroup || d.blood_group || '';
      const matchBlood = selectedBlood === 'All' || dBlood === selectedBlood;
      const matchCity = !selectedCity || sameLocation(d.city, selectedCity);

      let matchSearch = true;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const dName = (d.name || '').toLowerCase();
        const dCity = toEnglishLabel(d.city).toLowerCase();
        const dTehsil = toEnglishLabel(d.tehsil).toLowerCase();
        const dHospital = (d.hospital_near || '').toLowerCase();
        matchSearch =
          dName.includes(q) ||
          dCity.includes(q) ||
          dTehsil.includes(q) ||
          dHospital.includes(q) ||
          dBlood.toLowerCase().includes(q);
      }

      return matchBlood && matchCity && matchSearch;
    });
  }, [donors, selectedBlood, selectedCity, searchQuery]);

  const nearbyBackupDonors = useMemo(() => {
    if (!selectedCity) return [];
    const neighbors = nearbyCities[selectedCity] || [];
    if (neighbors.length === 0) return [];

    return donors.filter((d) => {
      const isNeighbor = neighbors.some((n) => sameLocation(d.city, n));
      const dBlood = d.bloodgroup || d.bloodGroup || d.blood_group || '';
      const matchBlood = selectedBlood === 'All' || dBlood === selectedBlood;
      return isNeighbor && matchBlood;
    });
  }, [donors, selectedCity, selectedBlood]);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (isGuideVideoRow(r)) return false;
      const matchBlood = selectedBlood === 'All' || r.blood_group === selectedBlood;
      let matchSearch = true;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        matchSearch =
          (r.patient_name || '').toLowerCase().includes(q) ||
          toEnglishLabel(r.city).toLowerCase().includes(q) ||
          (r.hospital || '').toLowerCase().includes(q) ||
          (r.blood_group || '').toLowerCase().includes(q);
      }
      return matchBlood && matchSearch;
    });
  }, [requests, selectedBlood, searchQuery]);

  const guideInfo = bloodCompatibility[guideSelectedBlood] || bloodCompatibility['O+'];

  return (
    <div
      className={`min-h-screen flex flex-col justify-between selection:bg-rose-600 selection:text-white transition-colors duration-200 overflow-x-hidden max-w-full pt-[118px] sm:pt-[98px] pb-24 sm:pb-28 ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
      dir="ltr"
    >
      {/* Non-blocking Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:max-w-md z-[11000] pointer-events-auto">
          <div
            className={`px-4 py-3 rounded-2xl shadow-2xl border text-xs font-bold flex items-center justify-between gap-3 ${
              toast.type === 'success'
                ? 'bg-emerald-950 border-emerald-500/60 text-emerald-100'
                : toast.type === 'error'
                ? 'bg-red-950 border-red-500/60 text-red-100'
                : 'bg-slate-900 border-slate-700 text-slate-100'
            }`}
          >
            <span>
              {toast.type === 'success' ? '✅ ' : toast.type === 'error' ? '⚠️ ' : 'ℹ️ '}
              {toast.message}
            </span>
            <button onClick={() => setToast(null)} className="opacity-80 hover:opacity-100 cursor-pointer px-1">
              ✕
            </button>
          </div>
        </div>
      )}

      {/* FIXED TOP HEADER */}
      <div className="fixed top-0 inset-x-0 z-50 shadow-md">
        <div className="bg-gradient-to-r from-red-700 via-rose-700 to-red-800 text-white text-[11px] sm:text-xs py-1 px-3 shadow-inner">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-2 shrink-0">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span className="font-black text-amber-300">🚨 Emergency Call:</span>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 shrink-0 font-bold">
              <a href="tel:1122" className="hover:underline bg-white/15 px-2 py-0.5 rounded-md flex items-center gap-1 transition">
                <span>🚑</span>
                <span>Rescue 1122</span>
              </a>
              <a href="tel:115" className="hover:underline bg-white/15 px-2 py-0.5 rounded-md flex items-center gap-1 transition">
                <span>🚨</span>
                <span>Edhi 115</span>
              </a>
              <button
                onClick={() => setActiveTab('helplines')}
                className="text-amber-200 hover:text-white underline cursor-pointer shrink-0 font-bold"
              >
                All Helplines
              </button>
            </div>
          </div>
        </div>

        <header className={`backdrop-blur-md border-b shadow-xs transition-colors ${
          isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'
        }`}>
          <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2">
            <div
              onClick={() => {
                setActiveTab('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-2.5 cursor-pointer group shrink-0"
            >
              <div className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-rose-600 via-rose-700 to-red-900 flex items-center justify-center shadow-md shadow-rose-600/30 group-hover:scale-105 transition shrink-0">
                <span className="text-lg sm:text-xl animate-pulse">🩸</span>
              </div>

              <div className="leading-tight">
                <h1 className={`text-sm sm:text-base md:text-lg font-black tracking-tight flex items-center gap-1.5 ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}>
                  <span>Pakistan Blood Portal</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                </h1>
                <p className="text-[10px] sm:text-[11px] text-rose-600 font-bold hidden xs:block">
                  Live National Blood Donor Network
                </p>
              </div>
            </div>

            <nav className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/60 p-1 rounded-2xl border border-slate-200 dark:border-slate-700/60">
              {[
                { id: 'home', icon: '🏠', label: 'Home' },
                { id: 'donors', icon: '🩸', label: 'Donors' },
                { id: 'requests', icon: '🚨', label: 'Need Blood' },
                { id: 'helplines', icon: '📞', label: 'Helplines' },
                { id: 'guide', icon: '📖', label: 'Guide' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as TabType)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${
                    activeTab === item.id
                      ? item.id === 'requests'
                        ? 'bg-amber-500 text-slate-950 shadow-xs'
                        : 'bg-rose-600 text-white shadow-xs'
                      : isDark
                      ? 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                      : 'text-slate-700 hover:text-slate-950 hover:bg-white'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => setActiveTab('helplines')}
                className="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1.5 rounded-xl text-xs font-black shadow-xs flex items-center gap-1 cursor-pointer transition active:scale-95 shrink-0"
                title="Emergency Helplines"
              >
                <span>📞</span>
                <span className="font-extrabold text-[11px] sm:text-xs">1122</span>
              </button>

              <button
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className={`p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1 border shadow-2xs shrink-0 ${
                  isDark ? 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                }`}
                title="Toggle theme"
              >
                <span>{isDark ? '☀️' : '🌙'}</span>
              </button>

              <button
                onClick={() => setShowPostReqModal(true)}
                className="hidden sm:flex bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 px-3 py-2 rounded-xl font-black text-xs shadow-md transition active:scale-95 items-center gap-1 cursor-pointer shrink-0"
              >
                <span>🚨</span>
                <span>Need Blood</span>
              </button>

              <button
                onClick={() => setShowRegisterModal(true)}
                className="hidden sm:flex bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white px-3 py-2 rounded-xl font-black text-xs shadow-md transition active:scale-95 items-center gap-1 cursor-pointer shrink-0"
              >
                <span>+</span>
                <span>Register</span>
              </button>
            </div>
          </div>

          {/* Mobile Quick Action Bar */}
          <div className="sm:hidden px-3 pb-2 pt-1 grid grid-cols-2 gap-2 border-t border-slate-100 dark:border-slate-800/60">
            <button
              onClick={() => setShowPostReqModal(true)}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-slate-950 py-2 px-3 rounded-xl font-black text-xs shadow-md flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
            >
              <span className="text-sm">🚨</span>
              <span>Need Blood</span>
            </button>
            <button
              onClick={() => setShowRegisterModal(true)}
              className="bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 text-white py-2 px-3 rounded-xl font-black text-xs shadow-md flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
            >
              <span className="text-sm">➕</span>
              <span>Register Donor</span>
            </button>
          </div>
        </header>
      </div>

      {/* Hero Section */}
      <section className={`relative overflow-hidden py-8 sm:py-10 px-4 border-b text-center transition-colors ${
        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-gradient-to-b from-rose-50/80 via-white to-slate-50 border-slate-200 text-slate-900'
      }`}>
        <img
          src="https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1600&q=80"
          alt="Blood Donation Drive"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover object-center filter ${
            isDark ? 'opacity-15 brightness-75' : 'opacity-10 brightness-110'
          }`}
        />
        <div className={`absolute inset-0 ${
          isDark ? 'bg-gradient-to-b from-slate-950/80 via-slate-950/95 to-slate-950' : 'bg-gradient-to-b from-white/70 via-white/90 to-slate-50'
        }`} />

        <div className="max-w-4xl mx-auto relative z-10">
          <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-black mb-3 shadow-2xs border ${
            isDark ? 'bg-rose-500/10 text-rose-400 border-rose-500/25' : 'bg-rose-100/90 text-rose-900 border-rose-200'
          }`}>
            Saving one life is like saving all of humanity
          </span>

          <h2 className={`text-xl sm:text-3xl md:text-4xl font-black leading-tight tracking-tight ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}>
            Find Verified Blood Donors Instantly in Your City
          </h2>

          <p className={`text-xs sm:text-sm max-w-2xl mx-auto mt-2 leading-relaxed ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}>
            Direct WhatsApp and Call contact with blood donors across Khanewal and all districts of Pakistan.
          </p>

          <div className="flex items-center justify-center gap-4 sm:gap-6 mt-5 flex-wrap">
            <div className={`px-4 py-2 rounded-2xl shadow-xs border ${
              isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-base sm:text-lg font-black text-rose-600">
                {loading ? '…' : donors.length}
              </span>
              <span className={`text-[11px] block font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Registered Donors
              </span>
            </div>
            <div className={`px-4 py-2 rounded-2xl shadow-xs border ${
              isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-base sm:text-lg font-black text-amber-600">
                {loading ? '…' : requests.length}
              </span>
              <span className={`text-[11px] block font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Emergency Requests
              </span>
            </div>
            <div className={`px-4 py-2 rounded-2xl shadow-xs border ${
              isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <span className="text-base sm:text-lg font-black text-emerald-600">100%</span>
              <span className={`text-[11px] block font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Free & Non-profit
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 w-full grow">
        {/* HOME */}
        {activeTab === 'home' && (
          <div className="space-y-8">
            <EmergencyBanner
              requests={requests}
              onViewAll={() => setActiveTab('requests')}
              onMarkResolved={handleMarkRequestResolved}
              onShare={handleShareRequest}
              onDelete={handleDeleteRequest}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div
                onClick={() => { setActiveTab('donors'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className={`p-6 rounded-3xl border transition cursor-pointer hover:scale-[1.02] shadow-xs flex flex-col justify-between ${
                  isDark ? 'bg-slate-900 border-rose-500/30 hover:border-rose-500' : 'bg-white border-rose-200 hover:border-rose-400'
                }`}
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center text-2xl shadow-md mb-4">🩸</div>
                  <h3 className={`text-lg font-black mb-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Find Blood Donors
                  </h3>
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Find registered donors in Khanewal and all cities with direct Call and WhatsApp.
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-1.5 text-xs font-black text-rose-600">
                  <span>View Donors List</span>
                  <span>→</span>
                </div>
              </div>

              <div
                onClick={() => { setActiveTab('requests'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className={`p-6 rounded-3xl border transition cursor-pointer hover:scale-[1.02] shadow-xs flex flex-col justify-between ${
                  isDark ? 'bg-slate-900 border-amber-500/30 hover:border-amber-500' : 'bg-white border-amber-200 hover:border-amber-400'
                }`}
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center text-2xl shadow-md mb-4 font-black">🚨</div>
                  <h3 className={`text-lg font-black mb-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Need Blood Urgently?
                  </h3>
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Post an urgent blood request for free or browse active patient appeals.
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-1.5 text-xs font-black text-amber-600">
                  <span>View Blood Requests</span>
                  <span>→</span>
                </div>
              </div>

              <div
                onClick={() => setShowRegisterModal(true)}
                className={`p-6 rounded-3xl border transition cursor-pointer hover:scale-[1.02] shadow-xs flex flex-col justify-between ${
                  isDark ? 'bg-slate-900 border-emerald-500/30 hover:border-emerald-500' : 'bg-white border-emerald-200 hover:border-emerald-400'
                }`}
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-2xl shadow-md mb-4 font-black">➕</div>
                  <h3 className={`text-lg font-black mb-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Register as Donor
                  </h3>
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Join the national network as a volunteer donor to save lives in your area.
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-1.5 text-xs font-black text-emerald-600">
                  <span>Register Now</span>
                  <span>→</span>
                </div>
              </div>
            </div>

            <VisualCampaignSlider
              onPledgeClick={() => setShowRegisterModal(true)}
              theme={theme}
            />

            <BloodDonationSteps
              theme={theme}
              onRegisterClick={() => setShowRegisterModal(true)}
            />

            <BloodDonationVideos theme={theme} />

            <DonorEligibilityGuidelines theme={theme} />

            <MythsVsFacts theme={theme} />

            <CampsPhotoGallery theme={theme} />

            {/* Donors Preview */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className={`text-base sm:text-lg font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Available Donors in {selectedCity}
                  </h3>
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Contact directly via Call or WhatsApp
                  </p>
                </div>
                <button
                  onClick={() => { setActiveTab('donors'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <span>View All Donors</span>
                  <span>→</span>
                </button>
              </div>

              {filteredCurrentCityDonors.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredCurrentCityDonors.slice(0, 6).map((donor, idx) => (
                    <DonorCard key={donor.id || idx} donor={donor} theme={theme} />
                  ))}
                </div>
              ) : (
                <div className={`p-8 rounded-3xl border text-center ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <p className="text-sm font-bold text-slate-400">
                    No donors listed yet for {selectedCity}. Be the first to register!
                  </p>
                  <button
                    onClick={() => setShowRegisterModal(true)}
                    className="mt-3 bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-black shadow-md cursor-pointer"
                  >
                    Register as Donor
                  </button>
                </div>
              )}
            </div>

            <CommunityPollVote theme={theme} />

            <HomeFAQ theme={theme} />
          </div>
        )}

        {/* DONORS */}
        {activeTab === 'donors' && (
          <div className="space-y-6">
            <div className={`p-5 rounded-3xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-4">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by donor name, tehsil, area, or hospital..."
                    className={`w-full px-4 pr-9 py-2.5 rounded-2xl text-xs sm:text-sm border focus:outline-none focus:border-rose-500 ${
                      isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                    }`}
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className={`absolute right-3 top-2.5 text-xs cursor-pointer ${
                        isDark ? 'text-slate-400 hover:text-white' : 'text-slate-400 hover:text-slate-800'
                      }`}
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={selectedProvince}
                    onChange={(e) => {
                      const p = e.target.value;
                      setSelectedProvince(p);
                      setSelectedCity(pakistanProvinces[p][0]);
                    }}
                    className={`px-3 py-2.5 rounded-2xl text-xs font-bold border focus:outline-none ${
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  >
                    {Object.keys(pakistanProvinces).map((prov) => (
                      <option key={prov} value={prov}>{prov}</option>
                    ))}
                  </select>

                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className={`px-3 py-2.5 rounded-2xl text-xs font-black border focus:outline-none text-rose-600 ${
                      isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    {pakistanProvinces[selectedProvince]?.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>

                  <button
                    onClick={handleDetectLocation}
                    className="p-2.5 rounded-2xl bg-rose-600 text-white hover:bg-rose-500 transition cursor-pointer"
                    title="Detect GPS Location"
                  >
                    📍
                  </button>
                </div>
              </div>

              <BloodGroupGrid
                selectedBlood={selectedBlood}
                onSelect={(bg) => setSelectedBlood(bg)}
                counts={cityBloodCounts}
                theme={theme}
              />
            </div>

            <div className="flex items-center justify-between">
              <h3 className={`text-base font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Donors in {selectedCity} ({filteredCurrentCityDonors.length})
              </h3>
              <button
                onClick={() => setShowRegisterModal(true)}
                className="bg-rose-600 hover:bg-rose-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
              >
                + Register
              </button>
            </div>

            {filteredCurrentCityDonors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCurrentCityDonors.map((donor, idx) => (
                  <DonorCard key={donor.id || idx} donor={donor} theme={theme} />
                ))}
              </div>
            ) : (
              <div className={`p-8 rounded-3xl border text-center ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <p className="text-sm font-bold text-slate-400">
                  No donors found in {selectedCity} for this criteria.
                </p>
                <button
                  onClick={() => setShowRegisterModal(true)}
                  className="mt-3 bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-black shadow-md cursor-pointer"
                >
                  Register as First Donor
                </button>
              </div>
            )}

            {nearbyBackupDonors.length > 0 && (
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                <h4 className={`text-sm font-black mb-3 ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
                  Nearby Backup Donors ({nearbyBackupDonors.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {nearbyBackupDonors.map((donor, idx) => (
                    <DonorCard key={`nearby-${donor.id || idx}`} donor={donor} theme={theme} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* REQUESTS */}
        {activeTab === 'requests' && (
          <div className="space-y-6">
            <div className={`p-5 rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
              isDark ? 'bg-slate-900 border-amber-500/30' : 'bg-amber-50/60 border-amber-200'
            }`}>
              <div>
                <span className="text-xs font-black text-amber-600 uppercase tracking-wider block">
                  Urgent Patient Appeals
                </span>
                <h3 className={`text-lg sm:text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Patients Requiring Urgent Blood Transfusion
                </h3>
                <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Connect directly with patient attendants to save lives.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap shrink-0">
                <button
                  onClick={() => setShowResolvedHistoryModal(true)}
                  className={`py-2 px-3 rounded-2xl text-xs font-black border transition flex items-center gap-1.5 cursor-pointer ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700'
                      : 'bg-white border-slate-300 text-emerald-700 hover:bg-slate-50'
                  }`}
                  title="View resolved appeals archive"
                >
                  <span>✅</span>
                  <span>Resolved ({resolvedHistoryList.length})</span>
                </button>

                <button
                  onClick={() => setShowPostReqModal(true)}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-4 py-2.5 rounded-2xl text-xs shadow-md transition active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>🚨</span>
                  <span>Post New Request</span>
                </button>
              </div>
            </div>

            {filteredRequests.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredRequests.map((req, idx) => (
                  <BloodRequestCard
                    key={req.id || idx}
                    request={req}
                    theme={theme}
                    onMarkResolved={handleMarkRequestResolved}
                    onShare={handleShareRequest}
                    onDelete={handleDeleteRequest}
                  />
                ))}
              </div>
            ) : (
              <div className={`p-10 rounded-3xl border text-center ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <span className="text-4xl block mb-2">🎉</span>
                <p className={`text-base font-black ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  No active pending blood requests at this moment.
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  If you need blood for a patient, click "Post New Request" above.
                </p>
                <button
                  onClick={() => setShowPostReqModal(true)}
                  className="mt-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-4 py-2 rounded-xl text-xs shadow-md transition cursor-pointer"
                >
                  🚨 Post Blood Request
                </button>
              </div>
            )}
          </div>
        )}

        {/* HELPLINES */}
        {activeTab === 'helplines' && (
          <div className="space-y-6">
            <div className={`p-6 rounded-3xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl">📞</span>
                <div>
                  <h3 className={`text-lg sm:text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Emergency Helplines & Verified Blood Banks
                  </h3>
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Direct emergency contacts for ambulances and transfusions across Pakistan
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {helplinesList.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-5 rounded-2xl border flex flex-col justify-between ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-3xl p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      {item.icon}
                    </span>
                    <div>
                      <h4 className={`text-base font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {item.name}
                      </h4>
                      <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {item.desc}
                      </p>
                    </div>
                  </div>

                  <a
                    href={`tel:${item.phone}`}
                    className="w-full bg-rose-600 hover:bg-rose-500 text-white py-2.5 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition active:scale-95"
                  >
                    <span>📞</span>
                    <span>{item.phone}</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GUIDE */}
        {activeTab === 'guide' && (
          <div className="space-y-8">
            <GuideAnimatedVideos theme={theme} />

            <div className={`p-6 rounded-3xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <h3 className={`text-lg sm:text-xl font-black mb-2 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                <span>📖</span>
                <span>Blood Compatibility & Comprehensive Medical Guide</span>
              </h3>
              <p className={`text-xs mb-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Select a blood group to view who it can donate to and receive from.
              </p>

              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 mb-6">
                {Object.keys(bloodCompatibility).map((bg) => (
                  <button
                    key={bg}
                    onClick={() => setGuideSelectedBlood(bg)}
                    className={`py-2.5 rounded-xl font-black text-sm transition cursor-pointer ${
                      guideSelectedBlood === bg
                        ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                        : isDark ? 'bg-slate-950 text-slate-300 hover:bg-slate-800' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>

              <div className={`p-5 rounded-2xl border space-y-4 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-2xl font-black text-rose-500">{guideSelectedBlood}</span>
                  <span className="text-xs bg-rose-500/10 text-rose-500 px-3 py-1 rounded-full font-bold">
                    {guideInfo.tag}
                  </span>
                </div>

                <div>
                  <span className="text-xs font-bold text-emerald-500 block mb-1.5">
                    ✓ Can Donate To:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {guideInfo.canGiveTo.map((g) => (
                      <span key={g} className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-xl text-xs font-bold">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-xs font-bold text-sky-500 block mb-1.5">
                    ✓ Can Receive From:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {guideInfo.canReceiveFrom.map((g) => (
                      <span key={g} className="bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30 px-3 py-1 rounded-xl text-xs font-bold">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <BloodDonationSteps
              theme={theme}
              onRegisterClick={() => setShowRegisterModal(true)}
            />

            <DonorEligibilityGuidelines theme={theme} />

            <MythsVsFacts theme={theme} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className={`border-t py-8 px-4 text-center ${isDark ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-600'}`}>
        <div className="max-w-7xl mx-auto space-y-3">
          <p className="text-sm font-black text-rose-600">
            Pakistan Blood Donor Network — A Free Humanitarian Initiative
          </p>
          <p className="text-xs">
            All information is provided voluntarily to help save lives across Pakistan.
          </p>
          <p className="text-[11px] text-slate-500 pt-1">
            © {new Date().getFullYear()} Pakistan Blood Donor Network. Built for all provinces, Islamabad, AJK & GB.
          </p>
        </div>
      </footer>

      {/* Mobile & Tablet Bottom Navigation */}
      <nav
        className={`lg:hidden fixed bottom-0 inset-x-0 z-50 border-t backdrop-blur-xl shadow-2xl flex items-center justify-around py-1.5 px-2 pb-[max(env(safe-area-inset-bottom,0px),8px)] transition-colors ${
          isDark
            ? 'bg-slate-950/98 border-slate-800 text-slate-400'
            : 'bg-white/98 border-slate-200 text-slate-600'
        }`}
      >
        {[
          { id: 'home', icon: '🏠', label: 'Home' },
          { id: 'donors', icon: '🩸', label: 'Donors' },
          { id: 'requests', icon: '🚨', label: 'Requests' },
          { id: 'helplines', icon: '📞', label: 'Helplines' },
          { id: 'guide', icon: '📖', label: 'Guide' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => { setActiveTab(item.id as TabType); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl transition cursor-pointer ${
              activeTab === item.id
                ? item.id === 'requests'
                  ? 'text-amber-500 font-black bg-amber-500/15'
                  : 'text-rose-600 font-black bg-rose-500/10'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="text-[11px] font-bold">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Modals */}
      <RegisterDonorModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        defaultProvince={selectedProvince}
        defaultCity={selectedCity}
        onDonorRegistered={(newD, msg) => {
          setDonors((prev) => [newD, ...prev]);
          showToast(msg, 'success');
        }}
      />

      <PostRequestModal
        isOpen={showPostReqModal}
        onClose={() => setShowPostReqModal(false)}
        defaultProvince={selectedProvince}
        defaultCity={selectedCity}
        onRequestPosted={(newR, msg) => {
          setRequests((prev) => [newR, ...prev]);
          showToast(msg, 'success');
        }}
      />

      <ResolvedHistoryModal
        isOpen={showResolvedHistoryModal}
        onClose={() => setShowResolvedHistoryModal(false)}
        history={resolvedHistoryList}
        theme={theme}
      />
    </div>
  );
}
