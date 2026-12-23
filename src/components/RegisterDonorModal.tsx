import React, { useState, useRef, useEffect } from 'react';
import { pakistanProvinces, cityTehsils, findProvinceForCity } from '../data/pakistanLocations';
import { insertDonorSafe, toEnglishLabel } from '../lib/supabase';
import { Donor } from '../types';

interface RegisterDonorModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProvince?: string;
  defaultCity?: string;
  onDonorRegistered: (newDonor: Donor, message: string) => void;
}

const bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

/**
 * Compress an uploaded image to a small JPEG Data URL (max 256x256)
 * so it stores quickly and safely in Supabase text columns.
 */
function compressImage(file: File, maxSize = 256, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export const RegisterDonorModal: React.FC<RegisterDonorModalProps> = ({
  isOpen,
  onClose,
  defaultProvince,
  defaultCity,
  onDonorRegistered,
}) => {
  const resolveDefaults = () => {
    const fallbackProv = Object.keys(pakistanProvinces)[0];
    const cleanCity = toEnglishLabel(defaultCity);
    const inferredProv = cleanCity ? findProvinceForCity(cleanCity) : null;
    const cleanProv = toEnglishLabel(defaultProvince);
    const prov =
      (cleanProv && pakistanProvinces[cleanProv] ? cleanProv : null) ||
      inferredProv ||
      fallbackProv;
    const cityList = pakistanProvinces[prov] || pakistanProvinces[fallbackProv];
    const city = cityList.find((c) => c.toLowerCase() === cleanCity.toLowerCase()) || cityList[0];
    return { prov, city };
  };

  const initial = resolveDefaults();
  const [province, setProvince] = useState(initial.prov);
  const [city, setCity] = useState(initial.city);
  const [tehsil, setTehsil] = useState('');
  const [name, setName] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [phone, setPhone] = useState('');
  const [hospitalNear, setHospitalNear] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const next = resolveDefaults();
      setProvince(next.prov);
      setCity(next.city);
      setErrorMsg('');
    }
  }, [isOpen, defaultProvince, defaultCity]);

  if (!isOpen) return null;

  const currentTehsils = cityTehsils[city] || [];

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Image size must be under 5MB.');
      return;
    }
    try {
      setErrorMsg('');
      const compressed = await compressImage(file);
      setPhotoUrl(compressed);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not process image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    if (!phone.trim() || phone.replace(/[^0-9]/g, '').length < 10) {
      setErrorMsg('Please enter a valid mobile number (e.g. 03001234567).');
      return;
    }

    setLoading(true);

    try {
      const donorPayload: Donor & { phone: string } = {
        name: name.trim(),
        bloodgroup: bloodGroup,
        blood_group: bloodGroup,
        province,
        city,
        tehsil: tehsil.trim() || undefined,
        phone: phone.trim(),
        area: tehsil.trim() || undefined,
        hospital_near: hospitalNear.trim() || undefined,
        photo_url: photoUrl || undefined,
      };

      const { data, error } = await insertDonorSafe(donorPayload);

      if (error) {
        console.error("Supabase insert error:", error);
        setErrorMsg(error.message || 'Could not register donor. Please try again.');
      } else {
        const added: Donor = data && data[0] ? { ...donorPayload, ...data[0] } : donorPayload;
        setName('');
        setPhone('');
        setTehsil('');
        setHospitalNear('');
        setPhotoUrl('');
        onDonorRegistered(added, `Thank you, ${added.name}! You are now registered as a ${bloodGroup} blood donor.`);
        onClose();
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl max-h-[92vh] overflow-y-auto text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-600/20 text-rose-400 border border-rose-500/30 flex items-center justify-center text-xl">
              🩸
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Register as Blood Donor</h3>
              <p className="text-xs text-slate-400">
                Add your photo and details to help save precious lives
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 bg-red-950/70 border border-red-800 text-red-200 text-xs rounded-xl">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Photo Upload */}
          <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-950/80 border border-dashed border-slate-700 hover:border-rose-500/60 transition">
            <div className="relative mb-2">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Donor preview"
                  className="w-20 h-20 rounded-full object-cover border-2 border-rose-500 shadow-md"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-3xl text-slate-400">
                  👤
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs shadow-md border-2 border-slate-900 hover:bg-rose-500 cursor-pointer"
                title="Change photo"
              >
                📷
              </button>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/*"
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-xs font-bold text-rose-400 hover:text-rose-300 underline cursor-pointer"
            >
              {photoUrl ? 'Change Photo' : 'Upload Your Photo (Optional)'}
            </button>
            <span className="text-[10px] text-slate-500 mt-1">
              Select from gallery or camera (auto-compressed)
            </span>
          </div>

          {/* Name */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Muhammad Ahmed"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          {/* Blood Group */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Blood Group *</label>
            <div className="grid grid-cols-4 gap-2">
              {bloodGroups.map((bg) => (
                <button
                  type="button"
                  key={bg}
                  onClick={() => setBloodGroup(bg)}
                  className={`py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                    bloodGroup === bg
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-600/40 ring-1 ring-rose-400'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          {/* Phone / WhatsApp */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Mobile / WhatsApp Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03001234567"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 font-mono"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              Patients and families will call and WhatsApp you on this number.
            </span>
          </div>

          {/* Province & City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Province *</label>
              <select
                value={province}
                onChange={(e) => {
                  const newProv = e.target.value;
                  setProvince(newProv);
                  setCity(pakistanProvinces[newProv][0]);
                  setTehsil('');
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
              >
                {Object.keys(pakistanProvinces).map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">City / District *</label>
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setTehsil('');
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500 font-semibold"
              >
                {pakistanProvinces[province]?.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Tehsil / Area */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Tehsil / Area (Optional)
            </label>
            {currentTehsils.length > 0 && (
              <select
                value={tehsil}
                onChange={(e) => setTehsil(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500 mb-2"
              >
                <option value="">Select Tehsil</option>
                {currentTehsils.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            )}
            <input
              type="text"
              value={tehsil}
              onChange={(e) => setTehsil(e.target.value)}
              placeholder="Area name (e.g. Cantt, Saddar, Kabirwala)"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          {/* Nearby Hospital */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Nearby Major Hospital (Optional)
            </label>
            <input
              type="text"
              value={hospitalNear}
              onChange={(e) => setHospitalNear(e.target.value)}
              placeholder="e.g. DHQ Hospital, Nishtar Hospital"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-extrabold py-3.5 rounded-2xl shadow-lg shadow-rose-600/30 transition active:scale-95 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Registering...</span>
              ) : (
                <>
                  <span>🩸</span>
                  <span>Complete Registration</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
