import React, { useState, useEffect } from 'react';
import { pakistanProvinces, findProvinceForCity } from '../data/pakistanLocations';
import { insertRequestSafe, toEnglishLabel } from '../lib/supabase';
import { BloodRequest } from '../types';
import { recordMyPostedRequest } from '../lib/userRequests';

interface PostRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProvince?: string;
  defaultCity?: string;
  onRequestPosted: (newReq: BloodRequest, message: string) => void;
}

const bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export const PostRequestModal: React.FC<PostRequestModalProps> = ({
  isOpen,
  onClose,
  defaultProvince,
  defaultCity,
  onRequestPosted,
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
  const [patientName, setPatientName] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [units, setUnits] = useState('1');
  const [hospital, setHospital] = useState('');
  const [contact, setContact] = useState('');
  const [urgency, setUrgency] = useState('Immediate');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      const next = resolveDefaults();
      setProvince(next.prov);
      setCity(next.city);
      setErrorMsg('');
    }
  }, [isOpen, defaultProvince, defaultCity]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!patientName.trim()) {
      setErrorMsg('Please enter the patient name.');
      return;
    }

    if (!hospital.trim()) {
      setErrorMsg('Please enter the hospital name.');
      return;
    }

    if (!contact.trim() || contact.replace(/[^0-9]/g, '').length < 10) {
      setErrorMsg('Please enter a valid contact number (e.g. 03001234567).');
      return;
    }

    setLoading(true);

    try {
      const requestPayload = {
        patient_name: patientName.trim(),
        blood_group: bloodGroup,
        province,
        city,
        hospital: hospital.trim(),
        contact: contact.trim(),
        urgency,
        units_needed: units,
      };

      const { data, error } = await insertRequestSafe(requestPayload);

      if (error) {
        console.error("Supabase insert request error:", error);
        setErrorMsg(error.message || 'Failed to publish request. Please try again.');
      } else {
        const added: BloodRequest = data && data[0] ? { ...requestPayload, ...data[0] } : requestPayload;
        recordMyPostedRequest({
          id: added.id,
          patient_name: added.patient_name || requestPayload.patient_name,
          contact: added.contact || requestPayload.contact,
          hospital: added.hospital || requestPayload.hospital,
          blood_group: added.blood_group || requestPayload.blood_group,
        });
        setPatientName('');
        setHospital('');
        setContact('');
        setUnits('1');
        setUrgency('Immediate');
        onRequestPosted(added, `Blood request for "${added.patient_name}" (${added.blood_group}) has been published.`);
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
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center text-xl">
              🚨
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Post Blood Request</h3>
              <p className="text-xs text-slate-400">
                Publish an urgent appeal to reach nearby donors immediately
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
          {/* Patient Name */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Patient Name *</label>
            <input
              type="text"
              required
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Enter patient name"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Blood Group & Units */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Required Blood Group *
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm font-black text-rose-400 focus:outline-none focus:border-amber-500"
              >
                {bloodGroups.map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Units / Bags Needed
              </label>
              <select
                value={units}
                onChange={(e) => setUnits(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              >
                <option value="1">1 Unit / Bag</option>
                <option value="2">2 Units / Bags</option>
                <option value="3">3 Units / Bags</option>
                <option value="4+">4+ Units / Bags</option>
              </select>
            </div>
          </div>

          {/* Hospital */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Hospital Name & Ward *
            </label>
            <input
              type="text"
              required
              value={hospital}
              onChange={(e) => setHospital(e.target.value)}
              placeholder="e.g. DHQ Hospital Khanewal, Emergency Ward"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Province *</label>
              <select
                value={province}
                onChange={(e) => {
                  const newProv = e.target.value;
                  setProvince(newProv);
                  setCity(pakistanProvinces[newProv][0]);
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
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
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
              >
                {pakistanProvinces[province]?.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Contact Phone */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Contact / WhatsApp Number *
            </label>
            <input
              type="tel"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="03001234567"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>

          {/* Urgency */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Urgency Level *</label>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-amber-300 font-bold focus:outline-none"
            >
              <option value="Immediate">Immediate (within a few hours)</option>
              <option value="Needed Today">Needed Today</option>
              <option value="Needed Tomorrow">Needed Tomorrow (scheduled surgery)</option>
            </select>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black py-3.5 rounded-2xl shadow-lg shadow-amber-500/20 transition active:scale-95 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Posting...</span>
              ) : (
                <>
                  <span>📢</span>
                  <span>Publish Emergency Appeal</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
