'use client';
import { useState } from 'react';
import { COUNTRIES } from '@/lib/data';
import { ASSOCIATIONS_ALL } from '@/lib/associations';
import { COMPETITIONS_ALL } from '@/lib/competitions';
import { CompetitionContext, DiscoveryResult, AgentLog } from '@/lib/types';

type Step = 'context' | 'discovering' | 'preview' | 'importing' | 'done';

export default function MappingStudio() {
  const [countryCode, setCountryCode] = useState('');
  const [associationId, setAssociationId] = useState('');
  const [competitionId, setCompetitionId] = useState('');
  const [season, setSeason] = useState('2025-2026');
  const [step, setStep] = useState<Step>('context');
  const [result, setResult] = useState<DiscoveryResult | null>(null);
  const [importResult, setImportResult] = useState<any>(null);
  const [agentLogs, setAgentLogs] = useState<AgentLog[]>([]);

  const country = COUNTRIES.find(c => c.code === countryCode);
  const associations = countryCode ? (ASSOCIATIONS_ALL[countryCode] ?? []) : [];
  const association = associations.find(a => a.id === associationId);
  const competitions = associationId ? (COMPETITIONS_ALL[associationId] ?? []) : [];
  const competition = competitions.find(c => c.id === competitionId);

  const canDiscover = countryCode && associationId && competitionId;

  async function handleDiscover() {
    if (!canDiscover || !country || !association || !competition) return;
    setStep('discovering');
    setAgentLogs([
      { agentId: 1, query: `${competition.name} ${association.name}`, status: 'searching', foundClubs: [] },
      { agentId: 2, query: `Ομάδες ${competition.name} ${association.name}`, status: 'searching', foundClubs: [] },
      { agentId: 3, query: `Πρόγραμμα ${competition.name} ${association.name}`, status: 'searching', foundClubs: [] },
      { agentId: 4, query: `Βαθμολογία ${competition.name} ${association.name}`, status: 'searching', foundClubs: [] },
      { agentId: 5, query: `Προκήρυξη ${competition.name} ${association.name}`, status: 'searching', foundClubs: [] },
    ]);

    const ctx: CompetitionContext = {
      country: country.name,
      countryCode: country.code,
      federation: country.federation,
      association: association.name,
      competition: competition.name,
      season,
    };

    const res = await fetch('/api/discover', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ctx),
    });
    const data: DiscoveryResult = await res.json();
    setResult(data);
    setAgentLogs(data.agentLogs);
    setStep('preview');
  }

  async function handleImport() {
    if (!result) return;
    setStep('importing');
    const res = await fetch('/api/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result),
    });
    const data = await res.json();
    setImportResult(data);
    setStep('done');
  }

  function reset() {
    setStep('context');
    setResult(null);
    setImportResult(null);
    setCountryCode('');
    setAssociationId('');
    setCompetitionId('');
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Mapping Studio</h1>
        <p className="text-white/50 text-sm mt-1">Επίλεξε context και το Clubera ανακαλύπτει αυτόματα τη διοργάνωση</p>
      </div>

      {/* Step: Context selection */}
      {(step === 'context' || step === 'discovering') && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left: selectors */}
          <div className="space-y-4">
            <Selector label="🌍 COUNTRY" value={countryCode} onChange={v => { setCountryCode(v); setAssociationId(''); setCompetitionId(''); }}>
              <option value="">— Επίλεξε χώρα —</option>
              {(['UEFA', 'CAF', 'AFC', 'CONMEBOL', 'CONCACAF', 'OFC'] as const).map(conf => (
                <optgroup key={conf} label={conf}>
                  {COUNTRIES.filter(c => c.confederation === conf).map(c => (
                    <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
                  ))}
                </optgroup>
              ))}
            </Selector>

            {countryCode && (
              <Selector label="🏛️ FEDERATION" value={country?.federation ?? ''} onChange={() => {}}>
                <option value={country?.federation}>{country?.federation}</option>
              </Selector>
            )}

            {countryCode && (
              <Selector label="🗂️ REGIONAL ASSOCIATION" value={associationId} onChange={v => { setAssociationId(v); setCompetitionId(''); }}>
                <option value="">— Επίλεξε ΕΠΣ —</option>
                {associations.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </Selector>
            )}

            {associationId && (
              <Selector label="🏆 COMPETITION" value={competitionId} onChange={setCompetitionId}>
                <option value="">— Επίλεξε κατηγορία —</option>
                {competitions.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Selector>
            )}

            {competitionId && (
              <Selector label="📅 SEASON" value={season} onChange={setSeason}>
                <option value="2025-2026">2025–2026</option>
                <option value="2024-2025">2024–2025</option>
                <option value="2026-2027">2026–2027</option>
              </Selector>
            )}

            {canDiscover && step === 'context' && (
              <button
                onClick={handleDiscover}
                className="w-full mt-2 py-3 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl transition-colors"
              >
                🔍 DISCOVER COMPETITION
              </button>
            )}
          </div>

          {/* Right: agent status */}
          <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
            <p className="text-xs font-bold text-white/40 mb-4 tracking-widest">DISCOVERY AGENTS</p>
            {step === 'context' && (
              <div className="text-white/30 text-sm text-center mt-8">
                Επίλεξε context για να ξεκινήσει η ανακάλυψη
              </div>
            )}
            {step === 'discovering' && (
              <div className="space-y-3">
                {agentLogs.map(a => (
                  <AgentCard key={a.agentId} log={a} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step: Preview */}
      {step === 'preview' && result && (
        <div className="space-y-6">
          {/* Summary card */}
          <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-green-400 text-xs font-bold tracking-widest mb-2">COMPETITION DETECTED</p>
                <h2 className="text-xl font-bold">{result.context.association}</h2>
                <p className="text-white/60">{result.context.competition} · {result.context.season}</p>
              </div>
              <span className="text-3xl">✅</span>
            </div>
            <div className="grid grid-cols-4 gap-4 mt-6">
              {[
                { label: 'Clubs', value: result.clubs.length },
                { label: 'Matches', value: result.matches.length },
                { label: 'Stadiums', value: result.stadiums.length },
                { label: 'Rounds', value: result.totalRounds ?? '—' },
              ].map(stat => (
                <div key={stat.label} className="bg-white/10 rounded-xl p-3 text-center">
                  <p className="text-2xl font-black text-green-400">{stat.value}</p>
                  <p className="text-xs text-white/50 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Clubs found */}
          <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
            <p className="text-xs font-bold text-white/40 mb-4 tracking-widest">CLUBS FOUND</p>
            <div className="grid grid-cols-2 gap-2">
              {result.clubs.map(club => (
                <div key={club.name} className="flex items-center gap-3 bg-white/5 rounded-xl p-3">
                  <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center text-xs font-bold text-green-400">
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
          <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
            <p className="text-xs font-bold text-white/40 mb-4 tracking-widest">AGENT LOGS</p>
            <div className="space-y-2">
              {result.agentLogs.map(a => (
                <AgentCard key={a.agentId} log={a} />
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={reset} className="px-6 py-3 border border-white/20 rounded-xl text-sm hover:bg-white/5 transition-colors">
              ← Πίσω
            </button>
            <button
              onClick={handleImport}
              className="flex-1 py-3 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl transition-colors"
            >
              ⬇️ IMPORT TO CLUBERA
            </button>
          </div>
        </div>
      )}

      {/* Step: Importing */}
      {step === 'importing' && (
        <div className="text-center py-20">
          <div className="animate-spin text-4xl mb-4">⚙️</div>
          <p className="text-white/60">Εισάγω δεδομένα στο Firestore...</p>
        </div>
      )}

      {/* Step: Done */}
      {step === 'done' && importResult && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-8 text-center space-y-4">
          <div className="text-5xl">🎉</div>
          <h2 className="text-xl font-bold text-green-400">Import Ολοκληρώθηκε!</h2>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <Stat label="Clubs" value={importResult.clubsImported} />
            <Stat label="Matches" value={importResult.matchesImported} />
            <Stat label="Stadiums" value={importResult.stadiumsImported} />
          </div>
          <p className="text-white/40 text-xs mt-2">Competition ID: {importResult.competitionId}</p>
          <button onClick={reset} className="mt-4 px-8 py-3 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl">
            + Νέα Διοργάνωση
          </button>
        </div>
      )}
    </div>
  );
}

function Selector({ label, value, onChange, children }: {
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
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-green-500/50 transition-colors"
      >
        {children}
      </select>
    </div>
  );
}

function AgentCard({ log }: { log: AgentLog }) {
  return (
    <div className="flex items-start gap-3 bg-white/5 rounded-xl p-3">
      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
        log.status === 'done' ? 'bg-green-500 text-black' :
        log.status === 'error' ? 'bg-red-500 text-white' :
        'bg-yellow-500 text-black animate-pulse'
      }`}>
        {log.agentId}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-white/60 truncate">{log.query}</p>
        {log.foundClubs.length > 0 && (
          <p className="text-xs text-green-400 mt-1">✓ {log.foundClubs.join(', ')}</p>
        )}
      </div>
      <span className="text-xs text-white/30 flex-shrink-0">
        {log.status === 'searching' ? '⏳' : log.status === 'done' ? '✅' : '❌'}
      </span>
    </div>
  );
}

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  return (
    <div className="text-right">
      <p className="text-xs text-green-400 font-bold">{pct}%</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white/10 rounded-xl p-4">
      <p className="text-2xl font-black text-green-400">{value}</p>
      <p className="text-xs text-white/50 mt-1">{label}</p>
    </div>
  );
}
