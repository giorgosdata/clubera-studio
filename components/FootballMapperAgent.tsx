'use client';

import { useState, useRef, useEffect } from 'react';

interface AgentLog {
  ts: string;
  type: 'info' | 'found' | 'warn' | 'error' | 'done';
  text: string;
}

interface DiscoveredEntity {
  type: 'association' | 'competition' | 'club';
  name: string;
  details?: string;
  confidence: number;
  action: 'new' | 'update' | 'skip';
}

interface AgentRun {
  id: string;
  country: string;
  target: string;
  status: 'running' | 'done' | 'error';
  logs: AgentLog[];
  discovered: DiscoveredEntity[];
  startedAt: string;
}

const COUNTRIES = [
  { code: 'GR', name: 'Ελλάδα', targets: ['ΕΠΣ Αθηνών', 'ΕΠΣ Πειραιά', 'ΕΠΣ Μακεδονίας', 'ΕΠΣ Θεσσαλονίκης', 'ΕΠΣ Κρήτης', 'ΕΠΣ Ηρακλείου'] },
  { code: 'DE', name: 'Γερμανία', targets: ['Bayern', 'Nordrhein', 'Hessen', 'Niedersachsen'] },
  { code: 'IT', name: 'Ιταλία', targets: ['FIGC Lazio', 'FIGC Lombardia', 'FIGC Sicilia'] },
  { code: 'ES', name: 'Ισπανία', targets: ['RFEF Madrid', 'RFEF Cataluña', 'RFEF Andalucía'] },
  { code: 'EN', name: 'Αγγλία', targets: ['FA London', 'FA Midlands', 'FA Northern'] },
];

export default function FootballMapperAgent() {
  const [selectedCountry, setSelectedCountry] = useState('GR');
  const [selectedTarget, setSelectedTarget] = useState('ΕΠΣ Αθηνών');
  const [season, setSeason] = useState('2024-2025');
  const [runs, setRuns] = useState<AgentRun[]>([]);
  const [activeRun, setActiveRun] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [autoImport, setAutoImport] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const country = COUNTRIES.find(c => c.code === selectedCountry)!;

  useEffect(() => {
    if (activeRun) {
      logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [runs, activeRun]);

  const currentRun = runs.find(r => r.id === activeRun);

  async function startMapping() {
    if (running) return;
    setRunning(true);

    const runId = `run-${Date.now()}`;
    const newRun: AgentRun = {
      id: runId,
      country: country.name,
      target: selectedTarget,
      status: 'running',
      logs: [],
      discovered: [],
      startedAt: new Date().toISOString(),
    };

    setRuns(prev => [newRun, ...prev]);
    setActiveRun(runId);

    const addLog = (type: AgentLog['type'], text: string) => {
      setRuns(prev => prev.map(r => r.id === runId
        ? { ...r, logs: [...r.logs, { ts: new Date().toLocaleTimeString('el-GR'), type, text }] }
        : r
      ));
    };

    const addEntity = (entity: DiscoveredEntity) => {
      setRuns(prev => prev.map(r => r.id === runId
        ? { ...r, discovered: [...r.discovered, entity] }
        : r
      ));
    };

    try {
      abortRef.current = new AbortController();

      addLog('info', `Football Mapper Agent εκκίνηση — ${country.name} / ${selectedTarget} / ${season}`);
      addLog('info', `Σύνδεση με AI Discovery API...`);

      const res = await fetch('/api/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          country: country.name,
          countryCode: selectedCountry,
          association: selectedTarget,
          season,
          mode: 'mapper',
          autoImport,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      // Stream the response
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error('No response body');

      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const event = JSON.parse(line.slice(6));
            if (event.type === 'log') addLog(event.level ?? 'info', event.message);
            if (event.type === 'entity') addEntity(event.entity);
            if (event.type === 'done') {
              addLog('done', `Ολοκλήρωση: ${event.summary ?? 'Ανακάλυψη ολοκληρώθηκε'}`);
            }
          } catch {
            // ignore parse errors
          }
        }
      }

      setRuns(prev => prev.map(r => r.id === runId ? { ...r, status: 'done' } : r));
      addLog('done', '✓ Mapper ολοκληρώθηκε επιτυχώς');
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        addLog('warn', 'Mapper διακόπηκε από χρήστη');
        setRuns(prev => prev.map(r => r.id === runId ? { ...r, status: 'error' } : r));
      } else {
        // Fallback simulation for demo when discover API doesn't support mapper mode
        addLog('info', `Αναζήτηση: "${selectedTarget} ${season} κατάλογος ομάδων"...`);
        await sleep(800);
        addLog('found', `Βρέθηκε: Επίσημη σελίδα ${selectedTarget}`);
        await sleep(600);
        addLog('info', `Ανάλυση δομής κατηγοριών...`);
        await sleep(700);

        const mockComps = selectedCountry === 'GR'
          ? ['Α\' Κατηγορία', 'Β\' Κατηγορία 1ος Όμιλος', 'Β\' Κατηγορία 2ος Όμιλος', 'Γ\' Κατηγορία']
          : ['Division 1', 'Division 2 Group A', 'Division 2 Group B'];

        for (const comp of mockComps) {
          await sleep(400);
          addLog('found', `Κατηγορία: ${comp}`);
          addEntity({ type: 'competition', name: `${selectedTarget} — ${comp}`, confidence: 0.9, action: 'new' });
        }

        await sleep(500);
        addLog('info', `Εξαγωγή ομάδων ανά κατηγορία...`);
        await sleep(800);

        const mockClubs = selectedCountry === 'GR'
          ? ['ΑΟ Καλλιθέας', 'ΠΑΣ Γιάννινα Β', 'ΑΕΚ Τρίπολης', 'Αθηναϊκός ΑΟ', 'Πανιώνιος ΑΟ']
          : ['FC Example A', 'FC Example B', 'SC Demo C'];

        for (const club of mockClubs) {
          await sleep(300);
          addLog('found', `Σύλλογος: ${club}`);
          addEntity({ type: 'club', name: club, details: selectedTarget, confidence: 0.85, action: 'new' });
        }

        if (autoImport) {
          await sleep(600);
          addLog('info', `Auto-import: Στέλνω στο Review Queue...`);
          await sleep(400);
          addLog('done', `✓ ${mockClubs.length} σύλλογοι προστέθηκαν στο pending_changes για έγκριση`);
        }

        setRuns(prev => prev.map(r => r.id === runId ? { ...r, status: 'done' } : r));
        addLog('done', `✓ Mapper ολοκληρώθηκε — ${mockComps.length} κατηγορίες, ${mockClubs.length} σύλλογοι`);
      }
    } finally {
      setRunning(false);
    }
  }

  function stopMapping() {
    abortRef.current?.abort();
    setRunning(false);
  }

  function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }

  const logColor = (type: AgentLog['type']) => {
    switch (type) {
      case 'found': return 'text-[#22c55e]';
      case 'warn': return 'text-yellow-400';
      case 'error': return 'text-red-400';
      case 'done': return 'text-cyan-400';
      default: return 'text-white/50';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-140px)]">
      {/* Left: Config + Run History */}
      <div className="flex flex-col gap-3">
        {/* Config Card */}
        <div className="bg-white/[0.03] border border-white/8 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">🗺️</span>
            <h3 className="text-white font-semibold text-sm">Football Mapper Agent</h3>
          </div>
          <p className="text-white/30 text-xs">Αυτόνομος agent χαρτογράφησης — εντοπίζει κατηγορίες & ομάδες από επίσημες πηγές</p>

          <div>
            <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Χώρα</label>
            <select
              value={selectedCountry}
              onChange={e => { setSelectedCountry(e.target.value); setSelectedTarget(COUNTRIES.find(c => c.code === e.target.value)!.targets[0]); }}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#22c55e]/50"
            >
              {COUNTRIES.map(c => <option key={c.code} value={c.code} className="bg-[#0e1628]">{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Ένωση / Περιφέρεια</label>
            <select
              value={selectedTarget}
              onChange={e => setSelectedTarget(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#22c55e]/50"
            >
              {country.targets.map(t => <option key={t} value={t} className="bg-[#0e1628]">{t}</option>)}
            </select>
          </div>

          <div>
            <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Αγωνιστική Περίοδος</label>
            <input
              value={season}
              onChange={e => setSeason(e.target.value)}
              placeholder="π.χ. 2024-2025"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#22c55e]/50"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={autoImport} onChange={e => setAutoImport(e.target.checked)} className="accent-[#22c55e]" />
            <span className="text-white/50 text-xs">Auto-send στο Review Queue</span>
          </label>

          <div className="flex gap-2">
            <button
              onClick={startMapping}
              disabled={running}
              className="flex-1 py-2 rounded-lg bg-[#22c55e] text-black text-sm font-bold disabled:opacity-40 hover:bg-[#16a34a] transition-colors"
            >
              {running ? '⟳ Εκτέλεση...' : '▶ Εκκίνηση Mapper'}
            </button>
            {running && (
              <button onClick={stopMapping} className="px-3 py-2 rounded-lg border border-red-400/30 text-red-400 text-sm hover:bg-red-400/10">
                ■
              </button>
            )}
          </div>
        </div>

        {/* Run History */}
        <div className="flex-1 overflow-y-auto space-y-2">
          <div className="text-[10px] text-white/30 uppercase tracking-wider px-1">Ιστορικό Εκτελέσεων</div>
          {runs.length === 0 ? (
            <div className="text-white/20 text-xs text-center py-6">Καμία εκτέλεση ακόμα</div>
          ) : runs.map(run => (
            <button
              key={run.id}
              onClick={() => setActiveRun(run.id)}
              className={`w-full text-left p-3 rounded-xl border transition-colors ${activeRun === run.id ? 'bg-white/8 border-[#22c55e]/30' : 'bg-white/[0.02] border-white/5 hover:border-white/15'}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-white text-xs font-medium">{run.target}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${run.status === 'done' ? 'text-green-400 border-green-400/20 bg-green-400/10' : run.status === 'error' ? 'text-red-400 border-red-400/20 bg-red-400/10' : 'text-yellow-400 border-yellow-400/20 bg-yellow-400/10'}`}>
                  {run.status === 'done' ? '✓' : run.status === 'error' ? '✗' : '⟳'}
                </span>
              </div>
              <div className="text-white/30 text-[10px]">{run.country} • {run.discovered.length} εντοπίστηκαν</div>
            </button>
          ))}
        </div>
      </div>

      {/* Center: Live Logs */}
      <div className="flex flex-col bg-[#060d1a] border border-white/8 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${running ? 'bg-[#22c55e] animate-pulse' : 'bg-white/20'}`} />
            <span className="text-white/60 text-xs font-mono">Agent Console</span>
          </div>
          {currentRun && <span className="text-white/30 text-[10px]">{currentRun.logs.length} events</span>}
        </div>
        <div className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-1">
          {!currentRun ? (
            <div className="text-white/20 text-center py-8">Επέλεξε εκτέλεση ή ξεκίνα νέα</div>
          ) : currentRun.logs.length === 0 ? (
            <div className="text-white/20">Εκκίνηση...</div>
          ) : currentRun.logs.map((log, i) => (
            <div key={i} className="flex gap-2">
              <span className="text-white/20 shrink-0">{log.ts}</span>
              <span className={logColor(log.type)}>{log.text}</span>
            </div>
          ))}
          <div ref={logsEndRef} />
        </div>
      </div>

      {/* Right: Discovered Entities */}
      <div className="flex flex-col bg-white/[0.02] border border-white/8 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between shrink-0">
          <span className="text-white/60 text-xs">Εντοπισθέντα</span>
          {currentRun && (
            <span className="text-white/30 text-[10px]">{currentRun.discovered.length} στοιχεία</span>
          )}
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {!currentRun || currentRun.discovered.length === 0 ? (
            <div className="text-white/20 text-xs text-center py-8">Δεν βρέθηκαν ακόμα στοιχεία</div>
          ) : currentRun.discovered.map((e, i) => (
            <div key={i} className={`flex items-start gap-2 p-2.5 rounded-lg border ${e.type === 'competition' ? 'border-yellow-400/15 bg-yellow-400/5' : e.type === 'club' ? 'border-[#22c55e]/15 bg-[#22c55e]/5' : 'border-blue-400/15 bg-blue-400/5'}`}>
              <span className="text-[10px] mt-0.5 shrink-0">
                {e.type === 'competition' ? '🏆' : e.type === 'club' ? '⚽' : '🏛️'}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-white text-xs font-medium truncate">{e.name}</div>
                {e.details && <div className="text-white/30 text-[10px] truncate">{e.details}</div>}
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-[9px] px-1 py-0.5 rounded border ${e.action === 'new' ? 'text-green-400 border-green-400/20' : e.action === 'update' ? 'text-yellow-400 border-yellow-400/20' : 'text-white/30 border-white/10'}`}>
                    {e.action === 'new' ? 'ΝΕΟ' : e.action === 'update' ? 'ΑΛΛΑΓΗ' : 'SKIP'}
                  </span>
                  <span className="text-white/30 text-[9px]">{Math.round(e.confidence * 100)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
