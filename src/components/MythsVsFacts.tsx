import React, { useState } from 'react';

interface MythFactItem {
  id: number;
  myth: string;
  fact: string;
  icon: string;
}

const MYTHS_FACTS: MythFactItem[] = [
  {
    id: 1,
    icon: '💪',
    myth: 'Myth: Donating blood causes permanent weakness and fatigue.',
    fact: 'Fact: Blood plasma replenishes within 24–48 hours and red cells regenerate over a few weeks, leaving your body refreshed.',
  },
  {
    id: 2,
    icon: '💉',
    myth: 'Myth: You can contract infections or diseases while donating blood.',
    fact: 'Fact: Strictly 100% single-use, sterile, disposable needles are opened in front of you and safely discarded immediately afterward.',
  },
  {
    id: 3,
    icon: '👩',
    myth: 'Myth: Women cannot donate blood.',
    fact: 'Fact: Healthy women who meet weight (50+ kg) and hemoglobin (12.5+ g/dL) criteria can donate safely every 4 months.',
  },
  {
    id: 4,
    icon: '⚡',
    myth: 'Myth: The blood donation procedure is very painful and slow.',
    fact: 'Fact: You only feel a brief pin-prick for a split second. Collection typically takes just 8–10 minutes.',
  },
  {
    id: 5,
    icon: '💊',
    myth: 'Myth: People on BP or diabetes tablets can never donate.',
    fact: 'Fact: Controlled blood pressure or diabetes on oral medication is often eligible after on-site physician screening.',
  },
  {
    id: 6,
    icon: '🚶',
    myth: 'Myth: Donors must take days of bed rest after donating.',
    fact: 'Fact: A 10-minute rest and fruit juice are enough. You can return to normal daily tasks right away.',
  },
];

interface MythsVsFactsProps {
  theme?: 'light' | 'dark';
}

export const MythsVsFacts: React.FC<MythsVsFactsProps> = ({
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const [expandedId, setExpandedId] = useState<number | null>(1);

  return (
    <div className="w-full mb-10">
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-amber-600/15 text-amber-600 flex items-center justify-center text-xl shrink-0">
            ⚖️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-base sm:text-lg font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Myths vs Scientific Facts
              </h3>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-600 text-white">
                Awareness & Truth
              </span>
            </div>
            <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Debunking common misconceptions about blood donation
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {MYTHS_FACTS.map((item) => {
          const isExpanded = expandedId === item.id;
          return (
            <div
              key={item.id}
              onClick={() => setExpandedId(isExpanded ? null : item.id)}
              className={`p-4 sm:p-5 rounded-3xl border transition-all duration-200 cursor-pointer shadow-xs flex flex-col justify-between ${
                isExpanded
                  ? isDark ? 'bg-slate-900 border-amber-500/40 shadow-md' : 'bg-white border-amber-400 shadow-md'
                  : isDark ? 'bg-slate-900/70 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl shrink-0 mt-0.5">{item.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bg-red-500/10 text-red-600 text-[10px] font-black px-2 py-0.5 rounded-md border border-red-500/20">
                      ❌ Myth
                    </span>
                  </div>
                  <h4 className={`text-xs sm:text-sm font-black leading-snug ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {item.myth}
                  </h4>
                </div>
              </div>

              <div className={`mt-3 pt-3 border-t border-dashed ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="bg-emerald-500/10 text-emerald-600 text-[10px] font-black px-2 py-0.5 rounded-md border border-emerald-500/20">
                    ✅ Scientific Fact
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {item.fact}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
