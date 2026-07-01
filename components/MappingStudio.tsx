'use client';
import { useState } from 'react';
import { COUNTRIES } from '@/lib/data';
import { ASSOCIATIONS_ALL } from '@/lib/associations';
import { COMPETITIONS_ALL } from '@/lib/competitions';
import { CompetitionContext, DiscoveryResult, AgentLog, EntityStatus } from '@/lib/types';

type AppMode = 'guided' | 'expert';
type GuidedStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type DiscoverPhase = 'idle' | 'discovering' | 'done';
type ImportPhase = 'idle' | 'importing' | 'done';
type ExpertPhase = 'context' | 'discovering' | 'preview' | 'importing' | 'done';

const WIZARD_STEPS: { num: GuidedStep; label: string }[] = [
  { num: 1, label: 'Select Country' },
  { num: 2, label: 'Select Federation' },
  { num: 3, label: 'Regional Association' },
  { num: 4, label: 'Competition' },
  { num: 5, label: 'Season' },
  { num: 6, label: 'Discover' },
  { num: 7, label: 'Review & Verify' },
  { num: 8, label: 'Save to Database' },
];

const AGENT_NAMES = ['Club Agent', 'Stadium Agent', 'Contact Agent', 'Website Agent', 'Duplicate Agent'];

function getLevelLabel(level: number): string {
  const map: Record<number, string> = {
    1: 'National 1st', 2: 'National 2nd', 3: 'National 3rd', 4: 'National 4th',
    5: 'Regional Top', 6: 'Regional 2nd', 7: 'Regional 3rd', 8: 'Regional 4th', 9: 'Regional 5th',
  };
  return map[level] ?? `Level ${level}`;
}

export default function MappingStudio() {
  const [mode, setMode] = useState<AppMode>('guided');

  // Shared selection state
  const [countryCode, setCountryCode] = useState('');
  const [associationId, setAssociationId] = useState('');
  const [competitionId, setCompetitionId] = useState('');
  const [season, setSeason] = useState('2025-2026');

  // Shared result state
  const [result, setResult] = useState<DiscoveryResult | null>(null);
  const [importResult, setImportResult] = useState<any>(null);
  const [agentLogs, setAgentLogs] = useState<AgentLog[]>([]);

  // Guided mode state
  const [guidedStep, setGuidedStep] = useState<GuidedStep>(1);
  const [discoverPhase, setDiscoverPhase] = useState<DiscoverPhase>('idle');
  const [importPhase, setImportPhase] = useState<ImportPhase>('idle');
  const [clubStatuses, setClubStatuses] = useState<Record<string, EntityStatus>>({});
  const [assocSearch, setAssocSearch] = useState('');

  // Expert mode state
  const [expertPhase, setExpertPhase] = useState<ExpertPhase>('context');

  // Derived values
  const country = COUNTRIES.find(c => c.code === countryCode);
  const associations = countryCode ? (ASSOCIATIONS_ALL[countryCode] ?? []) : [];
  const association = associations.find(a => a.id === associationId);
  const competitions = associationId ? (COMPETITIONS_ALL[associationId] ?? []) : [];
  const competition = competitions.find(c => c.id === competitionId);
  const filteredAssociations = assocSearch
    ? associations.filter(a => a.name.toLowerCase().includes(assocSearch.toLowerCase()))
    : associations;
  const approvedCount = Object.values(clubStatuses).filter(s => s === 'mapped').length;
  const totalCount = result?.clubs.length ?? 0;

  function buildContext(): CompetitionContext | null {
    if (!country || !association || !competition) return null;
    return {
      country: country.name,
      countryCode: country.code,
      federation: country.federation,
      association: association.name,
      competition: competition.name,
      season,
    };
  }

  async function handleDiscover(forMode: AppMode) {
    const ctx = buildContext();
    if (!ctx) return;
    const initialLogs: AgentLog[] = AGENT_NAMES.map((name, i) => ({
      agentId: i + 1,
      query: name,
      status: 'searching',
      foundClubs: [],
    }));
    setAgentLogs(initialLogs);
    if (forMode === 'guided') {
      setDiscoverPhase('discovering');
    } else {
      setExpertPhase('discovering');
    }
    const res = await fetch('/api/discover', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ctx),
    });
    const data: DiscoveryResult = await res.json();
    setResult(data);
    setAgentLogs(data.agentLogs);
    const initialStatuses: Record<string, EntityStatus> = {};
    data.clubs.forEach(club => { initialStatuses[club.name] = 'discovered'; });
    setClubStatuses(initialStatuses);
    if (forMode === 'guided') {
      setDiscoverPhase('done');
    } else {
      setExpertPhase('preview');
    }
  }

  async function handleImport(forMode: AppMode) {
    if (!result) return;
    if (forMode === 'guided') {
      setImportPhase('importing');
    } else {
      setExpertPhase('importing');
    }
    const res = await fetch('/api/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result),
    });
    const data = await res.json();
    setImportResult(data);
    if (forMode === 'guided') {
      setImportPhase('done');
    } else {
      setExpertPhase('done');
    }
  }

  function reset() {
    setCountryCode('');
    setAssociationId('');
    setCompetitionId('');
    setSeason('2025-2026');
    setResult(null);
    setImportResult(null);
    setAgentLogs([]);
    setGuidedStep(1);
    setDiscoverPhase('idle');
    setImportPhase('idle');
    setClubStatuses({});
    setAssocSearch('');
    setExpertPhase('context');
  }

  function approveClub(name: string) {
    setClubStatuses(prev => ({ ...prev, [name]: 'mapped' }));
  }
  function rejectClub(name: string) {
    setClubStatuses(prev => ({ ...prev, [name]: 'archived' }));
  }
  function approveAll() {
    if (!result) return;
    const s: Record<string, EntityStatus> = {};
    result.clubs.forEach(c => { s[c.name] = 'mapped'; });
    setClubStatuses(s);
  }

  function canGoNext(step: GuidedStep): boolean {
    if (step === 1) return !!countryCode;
    if (step === 2) return true;
    if (step === 3) return !!associationId;
    if (step === 4) return !!competitionId;
    if (step === 5) return !!season;
    if (step === 6) return discoverPhase === 'done';
    if (step === 7) return true;
    return false;
  }
  function goNext() {
    if (guidedStep < 8) setGuidedStep((guidedStep + 1) as GuidedStep);
  }
  function goBack() {
    if (guidedStep > 1) setGuidedStep((guidedStep - 1) as GuidedStep);
  }

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Mapping Studio</h1>
          <p className="text-white/50 text-sm mt-1">Discover and import competition data into Clubera</p>
        </div>
        <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 gap-1 flex-shrink-0">
          {(['guided', 'expert'] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                mode === m
                  ? 'bg-[#22c55e] text-black'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              {m === 'guided' ? 'Guided Mode' : 'Expert Mode'}
            </button>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          GUIDED MODE
      ══════════════════════════════════════════════════════════ */}
      {mode === 'guided' && (
        <div className="flex gap-8 items-start">
          {/* Left stepper */}
          <div className="w-52 flex-shrink-0">
            {WIZARD_STEPS.map((s, idx) => {
              const done = guidedStep > s.num;
              const cur = guidedStep === s.num;
              return (
                <div key={s.num}>
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all ${
                      done
                        ? 'bg-[#22c55e] text-black'
                        : cur
                        ? 'border-2 border-[#22c55e] text-[#22c55e]'
                        : 'border-2 border-white/20 text-white/30'
                    }`}>
                      {done ? '✓' : s.num}
                    </div>
                    <span className={`text-sm leading-tight ${
                      cur ? 'text-white font-medium' : done ? 'text-white/60' : 'text-white/30'
                    }`}>
                      {s.label}
                    </span>
                  </div>
                  {idx < WIZARD_STEPS.length - 1 && (
                    <div className="ml-4 w-0.5 h-5 bg-white/10 my-1" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: step content */}
          <div className="flex-1 min-w-0">
            <div className="bg-[#111837] border border-white/10 rounded-2xl p-6 min-h-[420px] flex flex-col">

              {/* ── Step 1: Country ── */}
              {guidedStep === 1 && (
                <div className="flex flex-col flex-1">
                  <StepHeader num={1} title="Select Country" subtitle="Choose the country for this competition" />
                  <div className="flex-1 space-y-4">
                    <Selector
                      label="COUNTRY"
                      value={countryCode}
                      onChange={v => { setCountryCode(v); setAssociationId(''); setCompetitionId(''); setDiscoverPhase('idle'); setResult(null); }}
                    >
                      <option value="">— Select a country —</option>
                      {(['UEFA', 'CAF', 'AFC', 'CONMEBOL', 'CONCACAF', 'OFC'] as const).map(conf => (
                        <optgroup key={conf} label={conf}>
                          {COUNTRIES.filter(c => c.confederation === conf).map(c => (
                            <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
                          ))}
                        </optgroup>
                      ))}
                    </Selector>
                    {country && (
                      <div className="flex items-center gap-4 bg-white/5 rounded-xl p-4 border border-white/10">
                        <span className="text-4xl leading-none">{country.flag}</span>
                        <div className="flex-1">
                          <p className="font-semibold">{country.name}</p>
                          <p className="text-white/50 text-sm mt-0.5">{country.federation}</p>
                        </div>
                        <span className="text-xs font-bold px-2 py-1 bg-[#eab308]/20 text-[#eab308] rounded-lg">
                          {country.confederation}
                        </span>
                      </div>
                    )}
                  </div>
                  <StepNav onNext={goNext} canNext={canGoNext(1)} showBack={false} />
                </div>
              )}

              {/* ── Step 2: Federation ── */}
              {guidedStep === 2 && (
                <div className="flex flex-col flex-1">
                  <StepHeader num={2} title="Select Federation" subtitle="National federation for the selected country" />
                  <div className="flex-1">
                    {country && (
                      <div className="bg-white/5 rounded-xl p-5 border border-white/10">
                        <div className="flex items-start gap-4">
                          <span className="text-3xl leading-none">{country.flag}</span>
                          <div className="flex-1">
                            <p className="text-xs text-white/40 font-bold tracking-widest mb-1">NATIONAL FEDERATION</p>
                            <p className="text-xl font-bold">{country.federation}</p>
                            <p className="text-sm text-white/50 mt-1">{country.name}</p>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <span className="text-xs font-bold px-2 py-1 bg-[#eab308]/20 text-[#eab308] rounded-lg">
                              {country.confederation}
                            </span>
                            <span className="text-xs font-bold px-2 py-1 bg-[#22c55e]/20 text-[#22c55e] rounded-lg">
                              CONFIRMED
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <StepNav onNext={goNext} canNext={true} onBack={goBack} />
                </div>
              )}

              {/* ── Step 3: Regional Association ── */}
              {guidedStep === 3 && (
                <div className="flex flex-col flex-1">
                  <StepHeader
                    num={3}
                    title="Regional Association"
                    subtitle={`${associations.length} associations available`}
                  />
                  <div className="flex-1 space-y-3">
                    <input
                      type="text"
                      placeholder="Search associations..."
                      value={assocSearch}
                      onChange={e => setAssocSearch(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#22c55e]/50 transition-colors"
                    />
                    <p className="text-xs text-white/40 font-bold tracking-widest">
                      {filteredAssociations.length} of {associations.length} associations
                    </p>
                    <Selector
                      label="REGIONAL ASSOCIATION"
                      value={associationId}
                      onChange={v => { setAssociationId(v); setCompetitionId(''); setDiscoverPhase('idle'); setResult(null); }}
                    >
                      <option value="">— Select an association —</option>
                      {filteredAssociations.map(a => (
                        <option key={a.id} value={a.id}>{a.name}</option>
                      ))}
                    </Selector>
                    {association && (
                      <div className="flex items-center gap-3 bg-[#22c55e]/10 border border-[#22c55e]/30 rounded-xl p-3">
                        <div className="w-2 h-2 rounded-full bg-[#22c55e] flex-shrink-0" />
                        <p className="text-sm text-[#22c55e] font-medium">{association.name}</p>
                      </div>
                    )}
                  </div>
                  <StepNav onNext={goNext} canNext={canGoNext(3)} onBack={goBack} />
                </div>
              )}

              {/* ── Step 4: Competition ── */}
              {guidedStep === 4 && (
                <div className="flex flex-col flex-1">
                  <StepHeader
                    num={4}
                    title="Competition"
                    subtitle={association ? `Competitions in ${association.name}` : 'Select a competition'}
                  />
                  <div className="flex-1 space-y-3">
                    <Selector
                      label="COMPETITION"
                      value={competitionId}
                      onChange={v => { setCompetitionId(v); setDiscoverPhase('idle'); setResult(null); }}
                    >
                      <option value="">— Select a competition —</option>
                      {competitions.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({getLevelLabel(c.level)})
                        </option>
                      ))}
                    </Selector>
                    {competition && (
                      <div className="flex items-center justify-between bg-white/5 rounded-xl p-4 border border-white/10">
                        <div>
                          <p className="font-semibold">{competition.name}</p>
                          <p className="text-white/50 text-sm mt-0.5">{association?.name}</p>
                        </div>
                        <span className="text-xs font-bold px-2 py-1 bg-[#eab308]/20 text-[#eab308] rounded-lg">
                          {getLevelLabel(competition.level)}
                        </span>
                      </div>
                    )}
                  </div>
                  <StepNav onNext={goNext} canNext={canGoNext(4)} onBack={goBack} />
                </div>
              )}

              {/* ── Step 5: Season ── */}
              {guidedStep === 5 && (
                <div className="flex flex-col flex-1">
                  <StepHeader num={5} title="Season" subtitle="Set the season for this competition" />
                  <div className="flex-1 space-y-4">
                    <div>
                      <label className="text-xs font-bold text-white/40 tracking-widest block mb-2">SEASON</label>
                      <input
                        type="text"
                        value={season}
                        onChange={e => setSeason(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#22c55e]/50 transition-colors"
                        placeholder="e.g. 2025-2026"
                      />
                    </div>
                    <div className="flex gap-2">
                      {['2024-2025', '2025-2026', '2026-2027'].map(s => (
                        <button
                          key={s}
                          onClick={() => setSeason(s)}
                          className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                            season === s
                              ? 'border-[#22c55e] bg-[#22c55e]/10 text-[#22c55e]'
                              : 'border-white/10 text-white/50 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                      <p className="text-xs text-white/40 font-bold tracking-widest mb-1">PREVIEW</p>
                      <p className="text-lg font-bold">Season: {season}</p>
                      <p className="text-sm text-white/50 mt-0.5">{competition?.name} · {association?.name}</p>
                    </div>
                  </div>
                  <StepNav onNext={goNext} canNext={canGoNext(5)} onBack={goBack} />
                </div>
              )}

              {/* ── Step 6: Discover ── */}
              {guidedStep === 6 && (
                <div className="flex flex-col flex-1">
                  <StepHeader num={6} title="Discover" subtitle="AI agents will search for competition data" />
                  <div className="flex-1 space-y-4">
                    {/* Context summary card */}
                    <div className="bg-white/5 rounded-xl p-4 border border-white/10 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                      <div>
                        <p className="text-xs text-white/40 font-bold tracking-widest mb-0.5">COUNTRY</p>
                        <p>{country?.flag} {country?.name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-white/40 font-bold tracking-widest mb-0.5">ASSOCIATION</p>
                        <p className="truncate">{association?.name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-white/40 font-bold tracking-widest mb-0.5">COMPETITION</p>
                        <p>{competition?.name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-white/40 font-bold tracking-widest mb-0.5">SEASON</p>
                        <p>{season}</p>
                      </div>
                    </div>

                    {discoverPhase === 'idle' && (
                      <button
                        onClick={() => handleDiscover('guided')}
                        className="w-full py-3 bg-[#22c55e] hover:bg-green-400 text-black font-bold rounded-xl transition-colors"
                      >
                        Start AI Discovery
                      </button>
                    )}

                    {discoverPhase !== 'idle' && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-white/40 tracking-widest">DISCOVERY AGENTS</p>
                        {discoverPhase === 'discovering'
                          ? AGENT_NAMES.map((name, i) => (
                              <GuidedAgentCard key={i} name={name} status="searching" foundClubs={[]} />
                            ))
                          : agentLogs.map(log => (
                              <GuidedAgentCard
                                key={log.agentId}
                                name={AGENT_NAMES[log.agentId - 1] ?? `Agent ${log.agentId}`}
                                status={log.status}
                                foundClubs={log.foundClubs}
                              />
                            ))
                        }
                      </div>
                    )}

                    {discoverPhase === 'done' && result && (
                      <div className="bg-[#22c55e]/10 border border-[#22c55e]/30 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-[#22c55e] text-sm font-bold">Discovery Complete</p>
                          <button
                            onClick={() => handleDiscover('guided')}
                            className="text-xs text-white/40 hover:text-white transition-colors underline underline-offset-2"
                          >
                            Re-run
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-3 text-center">
                          <div>
                            <p className="text-2xl font-black text-[#22c55e]">{result.clubs.length}</p>
                            <p className="text-xs text-white/50">Clubs Found</p>
                          </div>
                          <div>
                            <p className="text-2xl font-black text-[#22c55e]">{result.matches.length}</p>
                            <p className="text-xs text-white/50">Matches</p>
                          </div>
                          <div>
                            <p className="text-2xl font-black text-[#22c55e]">
                              {result.agentLogs.filter(l => l.status === 'done').length}
                            </p>
                            <p className="text-xs text-white/50">Agents Done</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <StepNav onNext={goNext} canNext={canGoNext(6)} onBack={goBack} />
                </div>
              )}

              {/* ── Step 7: Review & Verify ── */}
              {guidedStep === 7 && !result && (
                <div className="flex flex-col flex-1">
                  <StepHeader num={7} title="Review & Verify" subtitle="No discovery data yet" />
                  <div className="flex-1 flex items-center justify-center">
                    <p className="text-white/30 text-sm">Complete the Discovery step first.</p>
                  </div>
                  <StepNav onNext={goNext} canNext={false} onBack={goBack} />
                </div>
              )}

              {guidedStep === 7 && result && (
                <div className="flex flex-col flex-1">
                  <StepHeader num={7} title="Review & Verify" subtitle="Approve or reject each discovered club" />
                  <div className="flex-1 space-y-3 overflow-hidden flex flex-col">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-white/60">
                        <span className="text-white font-semibold">{approvedCount}</span> of {totalCount} clubs approved
                      </p>
                      <button
                        onClick={approveAll}
                        className="text-xs px-3 py-1.5 bg-[#22c55e]/20 text-[#22c55e] rounded-lg hover:bg-[#22c55e]/30 transition-colors font-medium"
                      >
                        Approve All
                      </button>
                    </div>
                    <div className="overflow-auto rounded-xl border border-white/10 flex-1">
                      <table className="w-full text-sm">
                        <thead className="sticky top-0 bg-[#111837]">
                          <tr className="border-b border-white/10">
                            <th className="text-left p-3 text-xs font-bold text-white/40 tracking-widest">CLUB NAME</th>
                            <th className="text-left p-3 text-xs font-bold text-white/40 tracking-widest">CITY</th>
                            <th className="text-left p-3 text-xs font-bold text-white/40 tracking-widest">STADIUM</th>
                            <th className="text-left p-3 text-xs font-bold text-white/40 tracking-widest">CONFIDENCE</th>
                            <th className="text-left p-3 text-xs font-bold text-white/40 tracking-widest">STATUS</th>
                            <th className="text-left p-3 text-xs font-bold text-white/40 tracking-widest">ACTION</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.clubs.map(club => {
                            const status: EntityStatus = clubStatuses[club.name] ?? 'discovered';
                            return (
                              <tr key={club.name} className="border-b border-white/5 hover:bg-white/[0.02]">
                                <td className="p-3 font-medium">{club.name}</td>
                                <td className="p-3 text-white/60">{club.city ?? '—'}</td>
                                <td className="p-3 text-white/60">{club.stadium ?? '—'}</td>
                                <td className="p-3">
                                  <span className="text-[#22c55e] font-bold">
                                    {Math.round(club.confidence * 100)}%
                                  </span>
                                </td>
                                <td className="p-3">
                                  <StatusBadge status={status} />
                                </td>
                                <td className="p-3">
                                  <div className="flex gap-1">
                                    <button
                                      onClick={() => approveClub(club.name)}
                                      disabled={status === 'mapped'}
                                      className="text-xs px-2 py-1 rounded-lg bg-[#22c55e]/20 text-[#22c55e] hover:bg-[#22c55e]/30 disabled:opacity-30 transition-colors"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={() => rejectClub(club.name)}
                                      disabled={status === 'archived'}
                                      className="text-xs px-2 py-1 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 disabled:opacity-30 transition-colors"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <StepNav onNext={goNext} canNext={true} onBack={goBack} nextLabel="Proceed to Save →" />
                </div>
              )}

              {/* ── Step 8: Save to Database ── */}
              {guidedStep === 8 && (
                <div className="flex flex-col flex-1">
                  <StepHeader num={8} title="Save to Database" subtitle="Import approved clubs into Clubera" />
                  <div className="flex-1 space-y-4">

                    {importPhase === 'idle' && result && (
                      <>
                        <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-3">
                          <p className="text-xs text-white/40 font-bold tracking-widest">IMPORT SUMMARY</p>
                          <div className="grid grid-cols-3 gap-3 text-center">
                            <div>
                              <p className="text-2xl font-black text-[#22c55e]">{approvedCount}</p>
                              <p className="text-xs text-white/50">Clubs to Import</p>
                            </div>
                            <div>
                              <p className="text-2xl font-black text-white/60">{totalCount - approvedCount}</p>
                              <p className="text-xs text-white/50">Clubs Rejected</p>
                            </div>
                            <div>
                              <p className="text-2xl font-black text-white">{result.matches.length}</p>
                              <p className="text-xs text-white/50">Matches</p>
                            </div>
                          </div>
                        </div>
                        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                          <p className="text-xs text-white/40 font-bold tracking-widest mb-2">COMPETITION</p>
                          <p className="font-semibold">{competition?.name}</p>
                          <p className="text-sm text-white/50 mt-0.5">{association?.name} · {season}</p>
                        </div>
                        <div className="flex gap-3 pt-2">
                          <button
                            onClick={goBack}
                            className="px-5 py-2.5 border border-white/20 rounded-xl text-sm hover:bg-white/5 transition-colors"
                          >
                            ← Back
                          </button>
                          <button
                            onClick={() => handleImport('guided')}
                            className="flex-1 py-2.5 bg-[#22c55e] hover:bg-green-400 text-black font-bold rounded-xl transition-colors"
                          >
                            Import to Clubera Database
                          </button>
                        </div>
                      </>
                    )}

                    {importPhase === 'importing' && (
                      <div className="flex flex-col items-center justify-center py-16 gap-4">
                        <div className="w-12 h-12 border-4 border-[#22c55e]/30 border-t-[#22c55e] rounded-full animate-spin" />
                        <p className="text-white/60 text-sm">Importing data to Firestore...</p>
                      </div>
                    )}

                    {importPhase === 'done' && importResult && (
                      <div className="bg-[#22c55e]/10 border border-[#22c55e]/30 rounded-2xl p-6 text-center space-y-4">
                        <div className="text-5xl">✓</div>
                        <h3 className="text-lg font-bold text-[#22c55e]">Imported Successfully</h3>
                        <div className="grid grid-cols-3 gap-4">
                          <Stat label="Clubs" value={importResult.clubsImported} />
                          <Stat label="Matches" value={importResult.matchesImported} />
                          <Stat label="Stadiums" value={importResult.stadiumsImported} />
                        </div>
                        <p className="text-white/40 text-xs">Competition ID: {importResult.competitionId}</p>
                        <button
                          onClick={reset}
                          className="mt-2 px-6 py-2.5 bg-[#22c55e] hover:bg-green-400 text-black font-bold rounded-xl transition-colors"
                        >
                          + New Competition
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          EXPERT MODE
      ══════════════════════════════════════════════════════════ */}
      {mode === 'expert' && (
        <div className="space-y-5">

          {/* Controls */}
          {(expertPhase === 'context' || expertPhase === 'discovering') && (
            <div className="bg-[#111837] border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Selector
                  label="COUNTRY"
                  value={countryCode}
                  onChange={v => { setCountryCode(v); setAssociationId(''); setCompetitionId(''); }}
                >
                  <option value="">— Country —</option>
                  {(['UEFA', 'CAF', 'AFC', 'CONMEBOL', 'CONCACAF', 'OFC'] as const).map(conf => (
                    <optgroup key={conf} label={conf}>
                      {COUNTRIES.filter(c => c.confederation === conf).map(c => (
                        <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
                      ))}
                    </optgroup>
                  ))}
                </Selector>

                <Selector
                  label="ASSOCIATION"
                  value={associationId}
                  onChange={v => { setAssociationId(v); setCompetitionId(''); }}
                >
                  <option value="">— Association —</option>
                  {associations.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </Selector>

                <Selector label="COMPETITION" value={competitionId} onChange={setCompetitionId}>
                  <option value="">— Competition —</option>
                  {competitions.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Selector>

                <Selector label="SEASON" value={season} onChange={setSeason}>
                  <option value="2024-2025">2024–2025</option>
                  <option value="2025-2026">2025–2026</option>
                  <option value="2026-2027">2026–2027</option>
                </Selector>
              </div>

              <button
                onClick={() => handleDiscover('expert')}
                disabled={!countryCode || !associationId || !competitionId || expertPhase === 'discovering'}
                className="w-full py-3 bg-[#22c55e] hover:bg-green-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-bold rounded-xl transition-colors"
              >
                {expertPhase === 'discovering' ? '🔍 Discovering...' : '🔍 Discover Competition'}
              </button>

              {expertPhase === 'discovering' && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-white/40 tracking-widest">DISCOVERY AGENTS</p>
                  {agentLogs.length > 0
                    ? agentLogs.map(log => <AgentCard key={log.agentId} log={log} />)
                    : AGENT_NAMES.map((name, i) => (
                        <AgentCard
                          key={i}
                          log={{ agentId: i + 1, query: name, status: 'searching', foundClubs: [] }}
                        />
                      ))
                  }
                </div>
              )}
            </div>
          )}

          {/* Results */}
          {(expertPhase === 'preview' || expertPhase === 'importing' || expertPhase === 'done') && result && (
            <div className="space-y-5">
              {/* Summary */}
              <div className="bg-[#22c55e]/10 border border-[#22c55e]/30 rounded-2xl p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-[#22c55e] text-xs font-bold tracking-widest mb-1">COMPETITION DETECTED</p>
                    <h2 className="text-xl font-bold">{result.context.association}</h2>
                    <p className="text-white/60 text-sm mt-0.5">
                      {result.context.competition} · {result.context.season}
                    </p>
                  </div>
                  <span className="text-2xl">✅</span>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: 'Clubs', value: result.clubs.length },
                    { label: 'Matches', value: result.matches.length },
                    { label: 'Stadiums', value: result.stadiums.length },
                    { label: 'Rounds', value: result.totalRounds ?? '—' },
                  ].map(stat => (
                    <div key={stat.label} className="bg-white/10 rounded-xl p-3 text-center">
                      <p className="text-2xl font-black text-[#22c55e]">{stat.value}</p>
                      <p className="text-xs text-white/50 mt-1">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clubs */}
              <div className="bg-[#111837] border border-white/10 rounded-2xl p-5">
                <p className="text-xs font-bold text-white/40 mb-4 tracking-widest">CLUBS FOUND</p>
                <div className="grid grid-cols-2 gap-2">
                  {result.clubs.map(club => (
                    <div key={club.name} className="flex items-center gap-3 bg-white/5 rounded-xl p-3">
                      <div className="w-8 h-8 bg-[#22c55e]/20 rounded-full flex items-center justify-center text-xs font-bold text-[#22c55e] flex-shrink-0">
                        {club.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{club.name}</p>
                        <p className="text-xs text-white/40">{club.city}</p>
                      </div>
                      <ConfidenceBar value={club.confidence} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Agent logs */}
              <div className="bg-[#111837] border border-white/10 rounded-2xl p-5">
                <p className="text-xs font-bold text-white/40 mb-3 tracking-widest">AGENT LOGS</p>
                <div className="space-y-2">
                  {result.agentLogs.map(log => <AgentCard key={log.agentId} log={log} />)}
                </div>
              </div>

              {expertPhase === 'preview' && (
                <div className="flex gap-3">
                  <button
                    onClick={reset}
                    className="px-6 py-3 border border-white/20 rounded-xl text-sm hover:bg-white/5 transition-colors"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={() => handleImport('expert')}
                    className="flex-1 py-3 bg-[#22c55e] hover:bg-green-400 text-black font-bold rounded-xl transition-colors"
                  >
                    ⬇️ Import to Clubera Database
                  </button>
                </div>
              )}

              {expertPhase === 'importing' && (
                <div className="flex items-center justify-center gap-3 py-8">
                  <div className="w-6 h-6 border-2 border-[#22c55e]/30 border-t-[#22c55e] rounded-full animate-spin" />
                  <p className="text-white/60">Importing data to Firestore...</p>
                </div>
              )}

              {expertPhase === 'done' && importResult && (
                <div className="bg-[#22c55e]/10 border border-[#22c55e]/30 rounded-2xl p-8 text-center space-y-4">
                  <div className="text-5xl">🎉</div>
                  <h2 className="text-xl font-bold text-[#22c55e]">Import Complete!</h2>
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <Stat label="Clubs" value={importResult.clubsImported} />
                    <Stat label="Matches" value={importResult.matchesImported} />
                    <Stat label="Stadiums" value={importResult.stadiumsImported} />
                  </div>
                  <p className="text-white/40 text-xs">Competition ID: {importResult.competitionId}</p>
                  <button
                    onClick={reset}
                    className="mt-4 px-8 py-3 bg-[#22c55e] hover:bg-green-400 text-black font-bold rounded-xl transition-colors"
                  >
                    + New Competition
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: EntityStatus }) {
  const config: Record<EntityStatus, { label: string; bg: string; text: string }> = {
    draft:        { label: 'DRAFT',        bg: 'bg-white/10',         text: 'text-white/50'   },
    discovered:   { label: 'DISCOVERED',   bg: 'bg-blue-500/20',      text: 'text-blue-400'   },
    mapped:       { label: 'MAPPED',       bg: 'bg-purple-500/20',    text: 'text-purple-400' },
    verified:     { label: 'VERIFIED',     bg: 'bg-green-500/20',     text: 'text-green-400'  },
    published:    { label: 'PUBLISHED',    bg: 'bg-emerald-500/20',   text: 'text-emerald-300'},
    needs_review: { label: 'NEEDS REVIEW', bg: 'bg-yellow-500/20',    text: 'text-yellow-400' },
    duplicate:    { label: 'DUPLICATE',    bg: 'bg-red-500/20',       text: 'text-red-400'    },
    archived:     { label: 'ARCHIVED',     bg: 'bg-white/5',          text: 'text-white/30'   },
  };
  const { label, bg, text } = config[status];
  return (
    <span className={`inline-flex text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-md ${bg} ${text}`}>
      {label}
    </span>
  );
}

function StepHeader({ num, title, subtitle }: { num: number; title: string; subtitle: string }) {
  return (
    <div className="mb-5">
      <p className="text-xs text-white/30 font-bold tracking-widest mb-1">STEP {num} OF 8</p>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="text-sm text-white/50 mt-0.5">{subtitle}</p>
    </div>
  );
}

function StepNav({
  onNext,
  canNext,
  onBack,
  showBack = true,
  nextLabel = 'Next Step →',
}: {
  onNext: () => void;
  canNext: boolean;
  onBack?: () => void;
  showBack?: boolean;
  nextLabel?: string;
}) {
  return (
    <div className="flex gap-3 mt-6 pt-4 border-t border-white/10">
      {showBack && onBack && (
        <button
          onClick={onBack}
          className="px-5 py-2.5 border border-white/20 rounded-xl text-sm hover:bg-white/5 transition-colors"
        >
          ← Back
        </button>
      )}
      <button
        onClick={onNext}
        disabled={!canNext}
        className="flex-1 py-2.5 bg-[#22c55e] hover:bg-green-400 disabled:opacity-30 disabled:cursor-not-allowed text-black font-bold rounded-xl transition-colors text-sm"
      >
        {nextLabel}
      </button>
    </div>
  );
}

function Selector({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="text-xs font-bold text-white/40 tracking-widest block mb-1">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#22c55e]/50 transition-colors"
      >
        {children}
      </select>
    </div>
  );
}

function GuidedAgentCard({
  name,
  status,
  foundClubs,
}: {
  name: string;
  status: 'searching' | 'done' | 'error';
  foundClubs: string[];
}) {
  return (
    <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3">
      <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
        status === 'done'
          ? 'bg-[#22c55e]'
          : status === 'error'
          ? 'bg-red-500'
          : 'bg-[#eab308] animate-pulse'
      }`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{name}</p>
        {foundClubs.length > 0 && (
          <p className="text-xs text-[#22c55e] mt-0.5 truncate">{foundClubs.join(', ')}</p>
        )}
      </div>
      <span className={`text-xs flex-shrink-0 ${
        status === 'done' ? 'text-[#22c55e]' : status === 'error' ? 'text-red-400' : 'text-white/40'
      }`}>
        {status === 'searching' ? 'Searching...' : status === 'done' ? 'Done' : 'Error'}
      </span>
    </div>
  );
}

function AgentCard({ log }: { log: AgentLog }) {
  return (
    <div className="flex items-start gap-3 bg-white/5 rounded-xl p-3">
      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
        log.status === 'done'
          ? 'bg-[#22c55e] text-black'
          : log.status === 'error'
          ? 'bg-red-500 text-white'
          : 'bg-[#eab308] text-black animate-pulse'
      }`}>
        {log.agentId}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-white/60 truncate">{log.query}</p>
        {log.foundClubs.length > 0 && (
          <p className="text-xs text-[#22c55e] mt-1">✓ {log.foundClubs.join(', ')}</p>
        )}
      </div>
      <span className="text-xs text-white/30 flex-shrink-0">
        {log.status === 'searching' ? '⏳' : log.status === 'done' ? '✅' : '❌'}
      </span>
    </div>
  );
}

function ConfidenceBar({ value }: { value: number }) {
  return (
    <div className="text-right flex-shrink-0">
      <p className="text-xs text-[#22c55e] font-bold">{Math.round(value * 100)}%</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white/10 rounded-xl p-4">
      <p className="text-2xl font-black text-[#22c55e]">{value}</p>
      <p className="text-xs text-white/50 mt-1">{label}</p>
    </div>
  );
}
