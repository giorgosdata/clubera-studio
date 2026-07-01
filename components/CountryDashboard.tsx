'use client';
import { useState } from 'react';

interface CountryPack {
  id: string;
  flag: string;
  country: string;
  nameLocal: string;
  confederation: string;
  federation: string;
  version: string;
  packStatus: 'active' | 'in-progress';
  healthScore: number;
  stats: {
    totalAssociations: number;
    mappedAssociations: number;
    totalCompetitions: number;
    mappedCompetitions: number;
    totalClubs: number;
    activeClubera: number;
    verified: number;
    pendingReview: number;
    missingLogos: number;
    missingEmails: number;
    missingStadiums: number;
    duplicateRecords: number;
  };
  phases: { label: string; status: 'done' | 'active' | 'pending' }[];
  health: { label: string; value: number }[];
  notes: { date: string; items: string[] }[];
}

const PACKS: CountryPack[] = [
  {
    id: 'GR',
    flag: '🇬🇷',
    country: 'Greece',
    nameLocal: 'Ελλάδα',
    confederation: 'UEFA',
    federation: 'ΕΠΟ',
    version: 'v1.0',
    packStatus: 'active',
    healthScore: 12,
    stats: {
      totalAssociations: 12, mappedAssociations: 12,
      totalCompetitions: 0, mappedCompetitions: 0,
      totalClubs: 0, activeClubera: 0,
      verified: 0, pendingReview: 0,
      missingLogos: 0, missingEmails: 0,
      missingStadiums: 0, duplicateRecords: 0,
    },
    phases: [
      { label: 'Federation', status: 'done' },
      { label: 'Regional Associations', status: 'active' },
      { label: 'Championships', status: 'pending' },
      { label: 'Clubs', status: 'pending' },
      { label: 'Stadiums', status: 'pending' },
      { label: 'Contacts', status: 'pending' },
      { label: 'Verification', status: 'pending' },
      { label: 'Clubera Activation', status: 'pending' },
    ],
    health: [
      { label: 'Federation Mapping', value: 100 },
      { label: 'Association Mapping', value: 15 },
      { label: 'Club Contacts', value: 0 },
      { label: 'Active Registrations', value: 0 },
      { label: 'Digital Completeness', value: 5 },
    ],
    notes: [
      {
        date: '26/06/2026',
        items: [
          'Greece Country Pack created',
          'Greek database architecture defined',
          'Regional association mapping started',
        ],
      },
    ],
  },
  {
    id: 'DE',
    flag: '🇩🇪',
    country: 'Germany',
    nameLocal: 'Deutschland',
    confederation: 'UEFA',
    federation: 'DFB',
    version: 'v2.3',
    packStatus: 'active',
    healthScore: 78,
    stats: {
      totalAssociations: 22, mappedAssociations: 22,
      totalCompetitions: 280, mappedCompetitions: 220,
      totalClubs: 15000, activeClubera: 12450,
      verified: 10200, pendingReview: 890,
      missingLogos: 340, missingEmails: 124,
      missingStadiums: 56, duplicateRecords: 18,
    },
    phases: [
      { label: 'Federation', status: 'done' },
      { label: 'Regional Associations', status: 'done' },
      { label: 'Championships', status: 'done' },
      { label: 'Clubs', status: 'done' },
      { label: 'Stadiums', status: 'active' },
      { label: 'Contacts', status: 'active' },
      { label: 'Verification', status: 'pending' },
      { label: 'Clubera Activation', status: 'pending' },
    ],
    health: [
      { label: 'Federation Mapping', value: 100 },
      { label: 'Association Mapping', value: 100 },
      { label: 'Club Contacts', value: 82 },
      { label: 'Active Registrations', value: 68 },
      { label: 'Digital Completeness', value: 71 },
    ],
    notes: [
      {
        date: '28/06/2026',
        items: [
          '12,450 clubs fully mapped across all 22 associations',
          'Stadium coordinates 94% complete',
          'Email campaign sent to 8,200 club admins',
        ],
      },
      {
        date: '15/06/2026',
        items: [
          'All 22 DFB regional associations verified',
          'Bundesliga + 2. Bundesliga clubs marked as priority',
        ],
      },
    ],
  },
  {
    id: 'IT',
    flag: '🇮🇹',
    country: 'Italy',
    nameLocal: 'Italia',
    confederation: 'UEFA',
    federation: 'FIGC',
    version: 'v1.5',
    packStatus: 'in-progress',
    healthScore: 45,
    stats: {
      totalAssociations: 19, mappedAssociations: 19,
      totalCompetitions: 180, mappedCompetitions: 95,
      totalClubs: 9500, activeClubera: 4200,
      verified: 3100, pendingReview: 420,
      missingLogos: 890, missingEmails: 560,
      missingStadiums: 310, duplicateRecords: 72,
    },
    phases: [
      { label: 'Federation', status: 'done' },
      { label: 'Regional Associations', status: 'done' },
      { label: 'Championships', status: 'active' },
      { label: 'Clubs', status: 'active' },
      { label: 'Stadiums', status: 'pending' },
      { label: 'Contacts', status: 'pending' },
      { label: 'Verification', status: 'pending' },
      { label: 'Clubera Activation', status: 'pending' },
    ],
    health: [
      { label: 'Federation Mapping', value: 100 },
      { label: 'Association Mapping', value: 100 },
      { label: 'Club Contacts', value: 44 },
      { label: 'Active Registrations', value: 32 },
      { label: 'Digital Completeness', value: 38 },
    ],
    notes: [
      {
        date: '27/06/2026',
        items: [
          'All 19 FIGC committees mapped',
          'Serie A and Serie B clubs 100% verified',
          'Serie C mapping in progress (4,200 / 9,500 clubs)',
        ],
      },
    ],
  },
];

function fmt(n: number) {
  return n.toLocaleString('en-US');
}

function HealthBadge({ value }: { value: number }) {
  const color = value >= 70 ? 'text-green-400' : value >= 40 ? 'text-yellow-400' : 'text-red-400';
  const ring = value >= 70 ? 'border-green-500/40' : value >= 40 ? 'border-yellow-500/40' : 'border-red-500/40';
  const bg = value >= 70 ? 'bg-green-500/10' : value >= 40 ? 'bg-yellow-500/10' : 'bg-red-500/10';
  return (
    <div className={`flex flex-col items-center justify-center w-20 h-20 rounded-full border-2 ${ring} ${bg}`}>
      <p className={`text-2xl font-black leading-none ${color}`}>{value}%</p>
      <p className="text-[10px] text-white/40 mt-0.5">health</p>
    </div>
  );
}

function PhaseStep({ phase, index }: { phase: { label: string; status: string }; index: number }) {
  const isLast = index === 7;
  const isDone = phase.status === 'done';
  const isActive = phase.status === 'active';

  const dotClass = isDone
    ? 'bg-green-500 border-green-500'
    : isActive
    ? 'bg-yellow-500/20 border-yellow-500'
    : 'bg-white/5 border-white/20';

  const labelClass = isDone
    ? 'text-white/70'
    : isActive
    ? 'text-yellow-400'
    : 'text-white/25';

  const icon = isDone ? '✓' : isActive ? '◐' : '○';
  const iconClass = isDone ? 'text-green-400' : isActive ? 'text-yellow-400' : 'text-white/20';

  return (
    <div className="flex gap-4">
      {/* timeline */}
      <div className="flex flex-col items-center">
        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${dotClass} ${iconClass}`}>
          {icon}
        </div>
        {!isLast && <div className={`w-px flex-1 mt-1 ${isDone ? 'bg-green-500/30' : 'bg-white/10'}`} style={{ minHeight: 20 }} />}
      </div>
      {/* text */}
      <div className="pb-4">
        <p className={`text-sm font-medium ${labelClass}`}>
          Phase {index + 1} — {phase.label}
        </p>
        {isActive && <p className="text-xs text-yellow-400/60 mt-0.5">In Progress</p>}
        {isDone && <p className="text-xs text-green-400/50 mt-0.5">Complete</p>}
      </div>
    </div>
  );
}

export default function CountryDashboard() {
  const [activeId, setActiveId] = useState('GR');
  const pack = PACKS.find(p => p.id === activeId)!;

  const statsGrid = [
    { label: 'Total Associations', value: fmt(pack.stats.totalAssociations) },
    { label: 'Mapped', value: fmt(pack.stats.mappedAssociations) },
    { label: 'Total Competitions', value: fmt(pack.stats.totalCompetitions) },
    { label: 'Mapped Competitions', value: fmt(pack.stats.mappedCompetitions) },
    { label: 'Total Clubs', value: fmt(pack.stats.totalClubs) },
    { label: 'Active Clubera Clubs', value: fmt(pack.stats.activeClubera) },
    { label: 'Verified', value: fmt(pack.stats.verified) },
    { label: 'Pending Review', value: fmt(pack.stats.pendingReview), warn: pack.stats.pendingReview > 0 },
    { label: 'Missing Logos', value: fmt(pack.stats.missingLogos), warn: pack.stats.missingLogos > 0 },
    { label: 'Missing Emails', value: fmt(pack.stats.missingEmails), warn: pack.stats.missingEmails > 0 },
    { label: 'Missing Stadiums', value: fmt(pack.stats.missingStadiums), warn: pack.stats.missingStadiums > 0 },
    { label: 'Duplicate Records', value: fmt(pack.stats.duplicateRecords), warn: pack.stats.duplicateRecords > 0 },
  ];

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold">Country Dashboard</h1>
        <p className="text-white/50 text-sm mt-1">Country Pack progress and Health Index</p>
      </div>

      {/* Country Pack Selector */}
      <div className="flex gap-2 flex-wrap">
        {PACKS.map(p => {
          const isActive = p.id === activeId;
          const statusDot = p.packStatus === 'active' ? 'bg-green-500' : 'bg-yellow-500';
          return (
            <button
              key={p.id}
              onClick={() => setActiveId(p.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                isActive
                  ? 'bg-white/10 border-white/20 text-white'
                  : 'bg-transparent border-white/10 text-white/50 hover:text-white hover:border-white/20'
              }`}
            >
              <span className="text-lg">{p.flag}</span>
              <span>{p.country}</span>
              <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
            </button>
          );
        })}
      </div>

      {/* Country Pack Card */}
      <div className="bg-[#111837] border border-white/10 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600/20 to-transparent px-6 py-5 flex items-center gap-4 border-b border-white/10">
          <span className="text-5xl">{pack.flag}</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white/40 tracking-widest">COUNTRY PACK {pack.version}</p>
            <h2 className="text-xl font-bold">
              {pack.nameLocal}
              <span className="text-white/40 text-base font-normal"> · {pack.country}</span>
            </h2>
            <p className="text-sm text-white/50">{pack.confederation} · {pack.federation}</p>
          </div>
          <HealthBadge value={pack.healthScore} />
        </div>

        {/* Stats grid — 12 cells, 4 cols */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10">
          {statsGrid.map(s => (
            <div key={s.label} className="bg-[#0a0f1e] px-4 py-3">
              <p className={`text-xl font-black ${s.warn ? 'text-yellow-400' : 'text-white'}`}>
                {s.value}
              </p>
              <p className="text-xs text-white/40 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Two-column: phases + health */}
        <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10">
          {/* Mapping Progress stepper */}
          <div className="px-6 py-5">
            <p className="text-xs font-bold text-white/40 tracking-widest mb-4">MAPPING PROGRESS</p>
            <div>
              {pack.phases.map((phase, i) => (
                <PhaseStep key={phase.label} phase={phase} index={i} />
              ))}
            </div>
          </div>

          {/* Health Index bars */}
          <div className="px-6 py-5">
            <p className="text-xs font-bold text-white/40 tracking-widest mb-4">HEALTH INDEX</p>
            <div className="space-y-4">
              {pack.health.map(item => {
                const barColor = item.value >= 70 ? 'bg-green-500' : item.value >= 40 ? 'bg-yellow-500' : 'bg-red-500';
                return (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-white/60">{item.label}</span>
                      <span className="text-white/50 font-medium">{item.value}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all duration-700 ${barColor}`}
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Executive Notes */}
        <div className="border-t border-white/10 px-6 py-5">
          <p className="text-xs font-bold text-white/40 tracking-widest mb-3">EXECUTIVE NOTES</p>
          <div className="space-y-4">
            {pack.notes.map((note, i) => (
              <div key={i}>
                <p className="text-xs text-white/30 mb-1">{note.date}</p>
                <ul className="space-y-1">
                  {note.items.map((item, j) => (
                    <li key={j} className="text-sm text-white/50 flex gap-2">
                      <span className="text-white/20 mt-0.5">·</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Action footer */}
        <div className="border-t border-white/10 px-6 py-4 flex items-center justify-between">
          <p className="text-xs text-white/30">
            Pack status: <span className={pack.packStatus === 'active' ? 'text-green-400' : 'text-yellow-400'}>
              {pack.packStatus === 'active' ? 'Active' : 'In Progress'}
            </span>
          </p>
          <button className="px-5 py-2 bg-green-500 hover:bg-green-400 transition-colors rounded-lg text-sm font-semibold text-black">
            Start Mapping
          </button>
        </div>
      </div>
    </div>
  );
}
