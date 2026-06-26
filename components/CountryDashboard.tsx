'use client';
import { CountryPack } from '@/lib/types';

const MOCK_PACKS: CountryPack[] = [
  {
    id: 'GR',
    countryCode: 'GR',
    country: 'Greece',
    nameLocal: 'Ελλάδα',
    continent: 'Europe',
    confederation: 'UEFA',
    nationalFederation: 'ΕΠΟ',
    totalAssociations: 53,
    associationsMapped: 1,
    totalClubs: 0,
    status: 'active',
    healthScore: 12,
    lastUpdate: '26/06/2026',
  },
];

const PHASES = [
  'Federation',
  '53 Regional Associations',
  'Championships',
  'Clubs',
  'Stadiums',
  'Contacts',
  'Verification',
  'Clubera Activation',
];

export default function CountryDashboard() {
  const pack = MOCK_PACKS[0];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Country Dashboard</h1>
        <p className="text-white/50 text-sm mt-1">Country Pack progress και Health Index</p>
      </div>

      {/* Country Pack card */}
      <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600/20 to-white/5 px-6 py-5 flex items-center gap-4">
          <span className="text-5xl">🇬🇷</span>
          <div>
            <p className="text-xs font-bold text-white/40 tracking-widest">COUNTRY PACK v1.0</p>
            <h2 className="text-xl font-bold">{pack.nameLocal} <span className="text-white/40 text-base font-normal">· {pack.country}</span></h2>
            <p className="text-sm text-white/50">{pack.confederation} · {pack.nationalFederation}</p>
          </div>
          <div className="ml-auto">
            <HealthScore value={pack.healthScore} />
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10">
          {[
            { label: 'Total Associations', value: pack.totalAssociations },
            { label: 'Associations Mapped', value: pack.associationsMapped },
            { label: 'Total Clubs', value: pack.totalClubs },
            { label: 'Active Clubera Clubs', value: 0 },
          ].map(s => (
            <div key={s.label} className="bg-[#0a0f1e] px-5 py-4">
              <p className="text-2xl font-black">{s.value}</p>
              <p className="text-xs text-white/40 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Mapping progress */}
        <div className="px-6 py-5">
          <p className="text-xs font-bold text-white/40 tracking-widest mb-4">MAPPING PROGRESS</p>
          <div className="space-y-2">
            {PHASES.map((phase, i) => (
              <div key={phase} className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded flex items-center justify-center text-xs ${
                  i === 0 ? 'bg-yellow-500/20 border border-yellow-500/50 text-yellow-400' :
                  'bg-white/5 border border-white/10 text-white/20'
                }`}>
                  {i === 0 ? '◐' : '○'}
                </div>
                <span className={`text-sm ${i === 0 ? 'text-yellow-400' : 'text-white/30'}`}>
                  Phase {i + 1} — {phase}
                </span>
                {i === 0 && <span className="text-xs text-yellow-400/60 ml-auto">In Progress</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Health Index */}
        <div className="border-t border-white/10 px-6 py-5">
          <p className="text-xs font-bold text-white/40 tracking-widest mb-4">COUNTRY HEALTH INDEX</p>
          <div className="space-y-3">
            {[
              { label: 'Χαρτογράφηση ΕΠΣ', value: 2 },
              { label: 'Χαρτογράφηση Σωματείων', value: 0 },
              { label: 'Επικοινωνία με Σωματεία', value: 0 },
              { label: 'Ενεργές Εγγραφές', value: 0 },
              { label: 'Ψηφιακή Πληρότητα', value: 0 },
            ].map(item => (
              <div key={item.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white/60">{item.label}</span>
                  <span className="text-white/40">{item.value}%</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full">
                  <div
                    className="h-1.5 bg-green-500 rounded-full transition-all"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Executive Notes */}
        <div className="border-t border-white/10 px-6 py-5">
          <p className="text-xs font-bold text-white/40 tracking-widest mb-3">EXECUTIVE NOTES</p>
          <div className="space-y-2 text-sm text-white/50">
            <p className="text-white/30 text-xs">26/06/2026</p>
            <ul className="space-y-1 list-disc list-inside text-white/50">
              <li>Δημιουργήθηκε το Greece Country Pack</li>
              <li>Ορίστηκε η αρχιτεκτονική της ελληνικής βάσης δεδομένων</li>
              <li>Ξεκίνησε η χαρτογράφηση των ΕΠΣ</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function HealthScore({ value }: { value: number }) {
  const color = value >= 70 ? 'text-green-400' : value >= 40 ? 'text-yellow-400' : 'text-red-400';
  return (
    <div className="text-center">
      <p className={`text-3xl font-black ${color}`}>{value}</p>
      <p className="text-xs text-white/40">Health Score</p>
    </div>
  );
}
