import React, { useState } from 'react';

interface DonorEligibilityGuidelinesProps {
  theme?: 'light' | 'dark';
}

export const DonorEligibilityGuidelines: React.FC<DonorEligibilityGuidelinesProps> = ({
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const [activeTab, setActiveTab] = useState<'eligible' | 'prep' | 'post' | 'deferral'>('eligible');

  return (
    <div className="w-full mb-10">
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-sky-600/15 text-sky-600 flex items-center justify-center text-xl shrink-0">
            📋
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-base sm:text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Donor Eligibility & Medical Guidelines
              </h3>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-600 text-white">
                WHO Standards
              </span>
            </div>
            <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Essential health instructions before and after donating blood
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4 no-scrollbar">
        <button
          onClick={() => setActiveTab('eligible')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-black transition cursor-pointer shrink-0 flex items-center gap-1.5 border ${
            activeTab === 'eligible'
              ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
              : isDark ? 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span>✅</span>
          <span>Who Can Donate?</span>
        </button>

        <button
          onClick={() => setActiveTab('prep')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-black transition cursor-pointer shrink-0 flex items-center gap-1.5 border ${
            activeTab === 'prep'
              ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
              : isDark ? 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span>🥣</span>
          <span>Pre-Donation Prep</span>
        </button>

        <button
          onClick={() => setActiveTab('post')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-black transition cursor-pointer shrink-0 flex items-center gap-1.5 border ${
            activeTab === 'post'
              ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
              : isDark ? 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span>🧃</span>
          <span>Post-Donation Care</span>
        </button>

        <button
          onClick={() => setActiveTab('deferral')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-black transition cursor-pointer shrink-0 flex items-center gap-1.5 border ${
            activeTab === 'deferral'
              ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
              : isDark ? 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span>⏳</span>
          <span>Temporary Waiting</span>
        </button>
      </div>

      <div className={`p-5 sm:p-6 rounded-3xl border shadow-xs transition-all ${
        isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        {activeTab === 'eligible' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-emerald-50/50 border-emerald-200/60'}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">🎂</span>
                <h4 className="text-sm font-black text-emerald-600">Age Requirement</h4>
              </div>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Any healthy individual between 18 and 65 years of age can safely donate blood.
              </p>
            </div>

            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-emerald-50/50 border-emerald-200/60'}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">⚖️</span>
                <h4 className="text-sm font-black text-emerald-600">Weight Requirement</h4>
              </div>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Donor weight must be at least 50 kg (110 lbs) to ensure a safe donation volume.
              </p>
            </div>

            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-emerald-50/50 border-emerald-200/60'}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">🩸</span>
                <h4 className="text-sm font-black text-emerald-600">Hemoglobin Level</h4>
              </div>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                Minimum 13.0 g/dL for males and 12.5 g/dL for females, tested free on-site.
              </p>
            </div>

            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-emerald-50/50 border-emerald-200/60'}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">🗓️</span>
                <h4 className="text-sm font-black text-emerald-600">Interval Period</h4>
              </div>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                At least 90 days (3 months) must have passed since your previous whole blood donation.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'prep' && (
          <div className="space-y-3">
            {[
              { n: '1', title: 'Healthy Breakfast & Light Meal', desc: 'Never donate on an empty stomach. Eat a balanced meal 2–3 hours prior.' },
              { n: '2', title: 'Hydration with Plenty of Water', desc: 'Drink 3–4 extra glasses of water or fresh juice on donation day.' },
              { n: '3', title: 'Sound Sleep', desc: 'Ensure 7–8 hours of restful sleep the night before donating.' },
              { n: '4', title: 'Avoid Smoking & Heavy Caffeine', desc: 'Refrain from smoking or high-caffeine drinks at least 2 hours before donation.' },
            ].map((item) => (
              <div key={item.n} className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-xl bg-rose-600/10 text-rose-600 flex items-center justify-center font-black text-xs shrink-0 mt-0.5">
                  {item.n}
                </span>
                <div>
                  <h5 className={`text-xs sm:text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {item.title}
                  </h5>
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'post' && (
          <div className="space-y-3">
            {[
              { title: 'Relax for 10 Minutes', desc: 'Stay on the donation couch for 5–10 minutes and avoid standing up suddenly.' },
              { title: 'Fresh Juice & Fluids', desc: 'Drink the complimentary juice and eat biscuits to keep blood sugar stable.' },
              { title: 'No Heavy Lifting for 5 Hours', desc: 'Avoid intense exercise or lifting heavy weights with the donation arm for 5 hours.' },
              { title: 'Bandage Care', desc: 'Keep the bandage clean and dry; remove it gently after 4–6 hours.' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-xl bg-emerald-600/10 text-emerald-600 flex items-center justify-center font-black text-xs shrink-0 mt-0.5">
                  ✓
                </span>
                <div>
                  <h5 className={`text-xs sm:text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {item.title}
                  </h5>
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'deferral' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { icon: '💊', title: 'Antibiotics or Fever', desc: 'Wait 48 hours after completing an antibiotic course and recovering from fever.' },
              { icon: '🦷', title: 'Dental Surgery', desc: 'Wait at least 7 days after a tooth extraction or minor dental procedure.' },
              { icon: '💉', title: 'Tattoo or Cupping (Hijama)', desc: 'Wait 6 months after receiving a tattoo, piercing, or Hijama cupping.' },
              { icon: '🤱', title: 'Pregnancy & Lactation', desc: 'Wait 6 months after childbirth or until breastfeeding is completed.' },
            ].map((item) => (
              <div key={item.title} className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-amber-50/60 border-amber-200'}`}>
                <h5 className="text-xs font-black text-amber-600 mb-1 flex items-center gap-1.5">
                  <span>{item.icon}</span>
                  <span>{item.title}</span>
                </h5>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
