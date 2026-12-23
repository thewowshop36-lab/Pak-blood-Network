import React from 'react';

interface HelplinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const helplines = [
  {
    name: "Rescue 1122 Emergency",
    phone: "1122",
    desc: "Medical emergency, first aid, and ambulance service",
    icon: "🚑"
  },
  {
    name: "Edhi Foundation Ambulance",
    phone: "115",
    desc: "Nationwide emergency ambulance and relief network",
    icon: "🚨"
  },
  {
    name: "Fatimid Foundation Blood Bank",
    phone: "02132225284",
    desc: "Safe blood services for thalassemia and hemophilia patients",
    icon: "🩸"
  },
  {
    name: "Sundas Foundation",
    phone: "04237422141",
    desc: "Blood centers in Lahore, Gujranwala, Sialkot, and Faisalabad",
    icon: "🏥"
  },
  {
    name: "Indus Hospital Blood Services",
    phone: "021111111880",
    desc: "100% screened, safe, and free blood transfusion services",
    icon: "💉"
  },
  {
    name: "Pakistan Red Crescent Society",
    phone: "0519250404",
    desc: "National blood donor and emergency response program",
    icon: "⛑️"
  }
];

export const HelplinesModal: React.FC<HelplinesModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto text-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-600/20 text-rose-400 border border-rose-500/30 flex items-center justify-center text-xl">
              📞
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Emergency Helplines & Blood Banks</h3>
              <p className="text-xs text-slate-400">Verified Pakistan blood and emergency services</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {helplines.map((h, i) => (
            <div
              key={i}
              className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-slate-700 transition"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl p-2 bg-slate-900 rounded-xl border border-slate-800">
                  {h.icon}
                </span>
                <div>
                  <h4 className="font-bold text-sm text-white">{h.name}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">{h.desc}</p>
                </div>
              </div>

              <a
                href={`tel:${h.phone}`}
                className="bg-rose-600 hover:bg-rose-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1 shadow-md shadow-rose-600/20"
              >
                <span>📞</span>
                <span>{h.phone}</span>
              </a>
            </div>
          ))}
        </div>

        <div className="mt-5">
          <button
            onClick={onClose}
            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-3 rounded-2xl transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
