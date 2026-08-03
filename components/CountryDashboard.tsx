'use client';
import { useState, useEffect, useMemo } from 'react';
import { COUNTRIES } from '@/lib/data';
import { ASSOCIATIONS_ALL } from '@/lib/associations';
import { COMPETITIONS_ALL } from '@/lib/competitions';

function computeStaticCompetitions(code: string): number {
  const assocs = ASSOCIATIONS_ALL[code] ?? [];
  return assocs.reduce((sum, assoc) => sum + (COMPETITIONS_ALL[assoc.id]?.length ?? 0), 0);
}

interface CountryStats {
  totalAssociations: number;
  totalCompetitions: number;
  clubsCount: number;
  stadiumsCount: number;
  competitionsCount: number;
  verifiedCount: number;
  pendingCount: number;
  healthScore: number;
}

interface Props {
  onNavigate?: (view: string) => void;
}

function HealthBadge({ value }: { value: number }) {
  const color = value >= 70 ? 'text-green-400' : value >= 40 ? 'text-yellow-400' : 'text-red-400';
  const ring  = value >= 70 ? 'border-green-500/40' : value >= 40 ? 'border-yellow-500/40' : 'border-red-500/40';
  const bg    = value >= 70 ? 'bg-green-500/10' : value >= 40 ? 'bg-yellow-500/10' : 'bg-red-500/10';
  return (
    <div className={`flex flex-col items-center justify-center w-20 h-20 rounded-full border-2 ${ring} ${bg}`}>
      <p className={`text-2xl font-black leading-none ${color}`}>{value}%</p>
      <p className="text-[10px] text-white/40 mt-0.5">health</p>
    </div>
  );
}

function PhaseStep({
  phase,
  index,
  isLast,
}: {
  phase: { label: string; status: 'done' | 'pending' };
  index: number;
  isLast: boolean;
}) {
  const isDone = phase.status === 'done';
  const dotClass = isDone ? 'bg-green-500 border-green-500' : 'bg-white/5 border-white/20';
  const labelClass = isDone ? 'text-white/70' : 'text-white/25';
  const icon = isDone ? '✓' : '○';
  const iconClass = isDone ? 'text-green-400' : 'text-white/20';
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${dotClass} ${iconClass}`}>
          {icon}
        </div>
        {!isLast && (
          <div className={`w-px flex-1 mt-1 ${isDone ? 'bg-green-500/30' : 'bg-white/10'}`} style={{ minHeight: 20 }} />
        )}
      </div>
      <div className="pb-4">
        <p className={`text-sm font-medium ${labelClass}`}>Phase {index + 1} — {phase.label}</p>
        {isDone && <p className="text-xs text-green-400/50 mt-0.5">Complete</p>}
      </div>
    </div>
  );
}

export default function CountryDashboard({ onNavigate }: Props) {
  const [activeCode, setActiveCode] = useState<string>('GR');
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState<CountryStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [notesSaving, setNotesSaving] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);

  const filteredCountries = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [search]);

  useEffect(() => {
    setNotes('');
    setNotesSaved(false);
    fetch(`/api/country-notes?code=${activeCode}`)
      .then((r) => r.json())
      .then((d) => setNotes(d.text ?? ''))
      .catch(() => {});
  }, [activeCode]);

  useEffect(() => {
    setStats(null);
    setLoading(true);
    fetch(`/api/country-stats?code=${activeCode}`)
      .then((r) => r.json())
      .then((data: CountryStats) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => {
        setStats({
          totalAssociations: (ASSOCIATIONS_ALL[activeCode] ?? []).length,
          totalCompetitions: computeStaticCompetitions(activeCode),
          clubsCount: 0,
          stadiumsCount: 0,
          competitionsCount: 0,
          verifiedCount: 0,
          pendingCount: 0,
          healthScore: 0,
        });
        setLoading(false);
      });
  }, [activeCode]);

  const meta = COUNTRIES.find((c) => c.code === activeCode);
  const staticAssocCount = (ASSOCIATIONS_ALL[activeCode] ?? []).length;
  const staticCompCount = computeStaticCompetitions(activeCode);

  const totalAssociations = stats?.totalAssociations ?? staticAssocCount;
  const totalCompetitions = stats?.totalCompetitions ?? staticCompCount;
  const clubsCount        = stats?.clubsCount        ?? 0;
  const verifiedCount     = stats?.verifiedCount     ?? 0;
  const pendingCount      = stats?.pendingCount      ?? 0;
  const stadiumsCount     = stats?.stadiumsCount     ?? 0;
  const competitionsCount = stats?.competitionsCount ?? 0;
  const healthScore       = stats?.healthScore       ?? 0;

  const phases: { label: string; status: 'done' | 'pending' }[] = [
    { label: 'Federation',            status: 'done' },
    { label: 'Regional Associations', status: totalAssociations > 0 ? 'done' : 'pending' },
    { label: 'Championships',         status: competitionsCount  > 0 ? 'done' : 'pending' },
    { label: 'Clubs',                 status: clubsCount         > 0 ? 'done' : 'pending' },
    { label: 'Stadiums',              status: stadiumsCount      > 0 ? 'done' : 'pending' },
    { label: 'Contacts',              status: 'pending' },
    { label: 'Verification',          status: verifiedCount      > 0 ? 'done' : 'pending' },
    { label: 'Clubera Activation',    status: 'pending' },
  ];

  const healthBars = [
    { label: 'Federation Mapping',  value: 100 },
    { label: 'Association Mapping', value: totalAssociations > 0 ? 100 : 0 },
    { label: 'Club Records',        value: 0 },
    { label: 'Club Contacts',       value: 0 },
    { label: 'Verified Data',       value: healthScore },
  ];

  const statsGrid = [
    { label: 'Total Associations',   value: totalAssociations },
    { label: 'Mapped Competitions',  value: totalCompetitions },
    { label: 'Clubs in DB',          value: clubsCount },
    { label: 'Verified Clubs',       value: verifiedCount },
    { label: 'Active Clubera Clubs', value: 0 },
    { label: 'Pending Review',       value: pendingCount, warn: pendingCount > 0 },
    { label: 'Missing Logos',        value: 0 },
    { label: 'Missing Emails',       value: 0 },
    { label: 'Missing Stadiums',     value: 0 },
    { label: 'Duplicate Records',    value: 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold">Country Dashboard</h1>
        <p className="text-white/50 text-sm mt-1">Country Pack progress and Health Index</p>
      </div>

      {/* Search + country grid */}
      <div className="bg-[#111837] border border-white/10 rounded-2xl p-4 space-y-3">
        <input
          type="text"
          placeholder="Search countries…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-white/20"
        />
        <div className="max-h-48 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-1.5">
          {filteredCountries.map((c) => (
            <button
              key={c.code}
              onClick={() => setActiveCode(c.code)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all text-left ${
                activeCode === c.code
                  ? 'bg-white/10 border-white/20 text-white'
                  : 'bg-transparent border-white/5 text-white/50 hover:text-white hover:border-white/15'
              }`}
            >
              <span className="text-base leading-none">{c.flag}</span>
              <span className="truncate">{c.name}</span>
            </button>
          ))}
          {filteredCountries.length === 0 && (
            <p className="col-span-full text-center text-white/30 py-4 text-sm">No countries match "{search}"</p>
          )}
        </div>
      </div>

      {/* Country Pack Card */}
      {meta && (
        <div className="bg-[#111837] border border-white/10 rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600/20 to-transparent px-6 py-5 flex items-center gap-4 border-b border-white/10">
            <span className="text-5xl">{meta.flag}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white/40 tracking-widest">COUNTRY PACK</p>
              <h2 className="text-xl font-bold">{meta.name}</h2>
              <p className="text-sm text-white/50">{meta.confederation} · {meta.federation}</p>
            </div>
            {loading ? (
              <div className="w-20 h-20 rounded-full border-2 border-white/10 bg-white/5 flex items-center justify-center">
                <svg className="w-5 h-5 animate-spin text-gray-500" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
            ) : (
              <HealthBadge value={healthScore} />
            )}
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-px bg-white/10">
            {statsGrid.map((s) => (
              <div key={s.label} className="bg-[#0a0f1e] px-4 py-3">
                <p className={`text-xl font-black ${s.warn ? 'text-yellow-400' : 'text-white'}`}>
                  {loading ? (
                    <span className="inline-block w-8 h-5 bg-white/10 rounded animate-pulse" />
                  ) : (
                    s.value.toLocaleString()
                  )}
                </p>
                <p className="text-xs text-white/40 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Two-column: phases + health */}
          <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10">
            <div className="px-6 py-5">
              <p className="text-xs font-bold text-white/40 tracking-widest mb-4">MAPPING PROGRESS</p>
              {phases.map((phase, i) => (
                <PhaseStep key={phase.label} phase={phase} index={i} isLast={i === phases.length - 1} />
              ))}
            </div>
            <div className="px-6 py-5">
              <p className="text-xs font-bold text-white/40 tracking-widest mb-4">HEALTH INDEX</p>
              <div className="space-y-4">
                {healthBars.map((item) => {
                  const barColor = item.value >= 70 ? 'bg-green-500' : item.value >= 40 ? 'bg-yellow-500' : 'bg-red-500';
                  return (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-white/60">{item.label}</span>
                        <span className="text-white/50 font-medium">{item.value}%</span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className={`h-2 rounded-full transition-all duration-700 ${barColor}`} style={{ width: `${item.value}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Executive Notes */}
          <div className="border-t border-white/10 px-6 py-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-white/40 tracking-widest">EXECUTIVE NOTES</p>
              {notesSaved && <span className="text-xs text-green-400">✓ Saved</span>}
            </div>
            <textarea
              value={notes}
              onChange={(e) => { setNotes(e.target.value); setNotesSaved(false); }}
              placeholder="Add notes about this country pack…"
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 outline-none focus:border-white/20 resize-none"
            />
            <button
              disabled={notesSaving}
              onClick={() => {
                setNotesSaving(true);
                fetch('/api/country-notes', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ code: activeCode, text: notes }),
                })
                  .then(() => setNotesSaved(true))
                  .catch(() => {})
                  .finally(() => setNotesSaving(false));
              }}
              className="mt-2 px-4 py-1.5 bg-white/10 hover:bg-white/15 disabled:opacity-40 rounded-lg text-xs text-white/70 transition-colors"
            >
              {notesSaving ? 'Saving…' : 'Save Notes'}
            </button>
          </div>

          {/* Action footer */}
          <div className="border-t border-white/10 px-6 py-4 flex items-center justify-between">
            <p className="text-xs text-white/30">
              Status: <span className="text-green-400">Active</span>
            </p>
            <button
              onClick={() => onNavigate?.('mapping')}
              className="px-5 py-2 bg-green-500 hover:bg-green-400 transition-colors rounded-lg text-sm font-semibold text-black"
            >
              Start Mapping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
