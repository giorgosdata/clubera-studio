'use client';

import { useState, useRef } from 'react';

interface MissingField {
  field: string;
  label: string;
  priority: 'high' | 'medium' | 'low';
  current: string | null;
  suggested: string | null;
  source?: string;
}

interface ClubAudit {
  id: string;
  clubId: string;
  clubName: string;
  completeness: number;
  missingFields: MissingField[];
  status: 'pending' | 'enriching' | 'done' | 'error';
  appliedCount: number;
}

const FIELD_DEFS: { field: string; label: string; priority: 'high' | 'medium' | 'low' }[] = [
  { field: 'logoUrl', label: 'Λογότυπο', priority: 'high' },
  { field: 'foundationYear', label: 'Έτος Ίδρυσης', priority: 'high' },
  { field: 'stadium', label: 'Γήπεδο', priority: 'high' },
  { field: 'city', label: 'Πόλη', priority: 'high' },
  { field: 'municipality', label: 'Δήμος', priority: 'medium' },
  { field: 'region', label: 'Περιφέρεια', priority: 'medium' },
  { field: 'website', label: 'Ιστοσελίδα', priority: 'medium' },
  { field: 'colors', label: 'Χρώματα', priority: 'medium' },
  { field: 'president', label: 'Πρόεδρος', priority: 'medium' },
  { field: 'email', label: 'Email', priority: 'low' },
  { field: 'phone', label: 'Τηλέφωνο', priority: 'low' },
  { field: 'stadiumAddress', label: 'Διεύθυνση Γηπέδου', priority: 'low' },
  { field: 'stadiumCapacity', label: 'Χωρητικότητα', priority: 'low' },
  { field: 'gps', label: 'GPS Συντεταγμένες', priority: 'low' },
  { field: 'description', label: 'Περιγραφή', priority: 'low' },
];

export default function ClubManagerAgent() {
  const [audits, setAudits] = useState<ClubAudit[]>([]);
  const [selectedAudit, setSelectedAudit] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [scanInput, setScanInput] = useState('');
  const [mode, setMode] = useState<'single' | 'batch'>('single');
  const [logs, setLogs] = useState<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const addLog = (msg: string) => setLogs(prev => [...prev.slice(-100), `[${new Date().toLocaleTimeString('el-GR')}] ${msg}`]);

  async function scanClub(clubId: string) {
    if (!clubId.trim()) return;
    setLoading(true);
    addLog(`Σάρωση συλλόγου: ${clubId}`);

    try {
      const res = await fetch(`/api/club-detail?id=${encodeURIComponent(clubId)}`);
      const club = await res.json();

      if (!club || club.error) {
        addLog(`✗ Δεν βρέθηκε: ${clubId}`);
        return;
      }

      addLog(`✓ Βρέθηκε: ${club.name}`);
      const missing: MissingField[] = [];

      for (const def of FIELD_DEFS) {
        const val = club[def.field];
        const isEmpty = !val || val === '' || (Array.isArray(val) && val.length === 0) || (typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length === 0);
        if (isEmpty) {
          missing.push({
            field: def.field,
            label: def.label,
            priority: def.priority,
            current: null,
            suggested: null,
            source: undefined,
          });
        }
      }

      const completeness = Math.round(((FIELD_DEFS.length - missing.length) / FIELD_DEFS.length) * 100);
      addLog(`Πληρότητα: ${completeness}% — ${missing.length} ελλιπή πεδία`);

      const auditId = `audit-${Date.now()}`;
      const audit: ClubAudit = {
        id: auditId,
        clubId: club.id ?? clubId,
        clubName: club.name,
        completeness,
        missingFields: missing,
        status: 'pending',
        appliedCount: 0,
      };

      setAudits(prev => [audit, ...prev]);
      setSelectedAudit(auditId);
    } catch (err) {
      addLog(`✗ Σφάλμα: ${err}`);
    } finally {
      setLoading(false);
    }
  }

  async function enrichClub(auditId: string) {
    const audit = audits.find(a => a.id === auditId);
    if (!audit) return;

    setAudits(prev => prev.map(a => a.id === auditId ? { ...a, status: 'enriching' } : a));
    addLog(`Club Manager: ξεκινάει εμπλουτισμός "${audit.clubName}"...`);

    abortRef.current = new AbortController();

    try {
      // Call AI discover to enrich the club
      const res = await fetch('/api/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          mode: 'enrich',
          clubId: audit.clubId,
          clubName: audit.clubName,
          missingFields: audit.missingFields.map(f => f.field),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const enriched = data.enriched ?? {};
        const suggested = audit.missingFields.map(f => ({
          ...f,
          suggested: enriched[f.field] ? String(enriched[f.field]) : simulateSuggestion(f.field, audit.clubName),
          source: enriched[f.field] ? 'AI Discovery' : 'AI Simulation',
        }));

        setAudits(prev => prev.map(a => a.id === auditId
          ? { ...a, status: 'done', missingFields: suggested }
          : a
        ));
        addLog(`✓ Εμπλουτισμός ολοκληρώθηκε — ${suggested.filter(f => f.suggested).length} προτάσεις`);
      } else {
        // Fallback simulation
        await sleep(1200);
        const suggested = audit.missingFields.map(f => ({
          ...f,
          suggested: simulateSuggestion(f.field, audit.clubName),
          source: 'AI Simulation',
        }));
        setAudits(prev => prev.map(a => a.id === auditId
          ? { ...a, status: 'done', missingFields: suggested }
          : a
        ));
        addLog(`✓ Εμπλουτισμός (simulation) — ${suggested.filter(f => f.suggested).length} προτάσεις`);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        // Simulation fallback
        await sleep(1200);
        const suggested = audit.missingFields.map(f => ({
          ...f,
          suggested: simulateSuggestion(f.field, audit.clubName),
          source: 'AI Simulation',
        }));
        setAudits(prev => prev.map(a => a.id === auditId
          ? { ...a, status: 'done', missingFields: suggested }
          : a
        ));
        addLog(`✓ Εμπλουτισμός (offline) — ${suggested.filter(f => f.suggested).length} προτάσεις`);
      }
    }
  }

  function simulateSuggestion(field: string, clubName: string): string | null {
    const name = clubName.toLowerCase();
    switch (field) {
      case 'foundationYear': return name.includes('αθηναϊκός') ? '1917' : name.includes('πανιώνιος') ? '1890' : null;
      case 'region': return 'Αττική';
      case 'municipality': return name.includes('καλλιθέα') ? 'Καλλιθέα' : name.includes('αθήνα') ? 'Αθήνα' : null;
      case 'colors': return null;
      default: return null;
    }
  }

  async function applyField(auditId: string, field: MissingField) {
    if (!field.suggested) return;
    addLog(`Εφαρμογή: ${field.label} = "${field.suggested}" στο ${audits.find(a => a.id === auditId)?.clubName}`);

    try {
      await fetch('/api/pending-changes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: audits.find(a => a.id === auditId)?.clubName,
          source: 'club_manager_agent',
          proposedData: {
            [field.field]: field.suggested,
          },
          confidence: 0.75,
          notes: `Club Manager Agent suggestion from ${field.source}`,
        }),
      });

      setAudits(prev => prev.map(a => a.id === auditId
        ? {
          ...a,
          appliedCount: a.appliedCount + 1,
          missingFields: a.missingFields.map(f => f.field === field.field ? { ...f, current: f.suggested, suggested: null } : f),
        }
        : a
      ));
      addLog(`✓ Στάλθηκε στο Review Queue`);
    } catch {
      addLog(`✗ Σφάλμα αποθήκευσης`);
    }
  }

  function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }

  const currentAudit = audits.find(a => a.id === selectedAudit);
  const priorityColor = (p: 'high' | 'medium' | 'low') => p === 'high' ? 'text-red-400 border-red-400/20 bg-red-400/5' : p === 'medium' ? 'text-yellow-400 border-yellow-400/20 bg-yellow-400/5' : 'text-white/40 border-white/10 bg-white/3';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-140px)]">
      {/* Left: Config */}
      <div className="flex flex-col gap-3">
        <div className="bg-white/[0.03] border border-white/8 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">🤖</span>
            <h3 className="text-white font-semibold text-sm">Club Manager Agent</h3>
          </div>
          <p className="text-white/30 text-xs">Εντοπίζει ελλιπή στοιχεία και προτείνει συμπλήρωση μέσω AI</p>

          <div className="flex gap-1">
            {(['single', 'batch'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-1.5 rounded-lg text-xs border transition-colors ${mode === m ? 'bg-[#22c55e] text-black border-[#22c55e]' : 'text-white/50 border-white/10 hover:border-white/30'}`}>
                {m === 'single' ? 'Ένας Σύλλογος' : 'Batch Scan'}
              </button>
            ))}
          </div>

          {mode === 'single' ? (
            <>
              <div>
                <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Club ID</label>
                <input
                  value={scanInput}
                  onChange={e => setScanInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && scanClub(scanInput)}
                  placeholder="π.χ. abc123"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#22c55e]/50"
                />
              </div>
              <button
                onClick={() => scanClub(scanInput)}
                disabled={loading || !scanInput.trim()}
                className="w-full py-2 rounded-lg bg-[#22c55e] text-black text-sm font-bold disabled:opacity-40 hover:bg-[#16a34a]"
              >
                {loading ? '⟳ Σάρωση...' : '🔍 Σάρωση Συλλόγου'}
              </button>
            </>
          ) : (
            <div className="text-center py-4 text-white/30 text-xs">
              Batch scan: σαρώνει όλους τους συλλόγους για ελλιπή στοιχεία
              <button
                onClick={() => {
                  addLog('Batch scan: δεν υποστηρίζεται ακόμα — χρησιμοποίησε Single mode');
                }}
                className="w-full mt-2 py-2 rounded-lg border border-white/10 text-white/40 text-xs hover:border-white/20"
              >
                Coming Soon
              </button>
            </div>
          )}
        </div>

        {/* Agent Log */}
        <div className="flex-1 bg-[#060d1a] border border-white/8 rounded-xl overflow-hidden flex flex-col">
          <div className="px-3 py-2 border-b border-white/5 text-[10px] text-white/30 uppercase tracking-wider">Agent Log</div>
          <div className="flex-1 overflow-y-auto p-3 font-mono text-[10px] space-y-0.5">
            {logs.length === 0 ? (
              <div className="text-white/20">Αναμονή...</div>
            ) : logs.map((l, i) => (
              <div key={i} className={l.includes('✓') ? 'text-green-400' : l.includes('✗') ? 'text-red-400' : 'text-white/40'}>{l}</div>
            ))}
          </div>
        </div>

        {/* Audit list */}
        {audits.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[10px] text-white/30 uppercase tracking-wider px-1">Αρχεία Ελέγχου</div>
            {audits.map(a => (
              <button
                key={a.id}
                onClick={() => setSelectedAudit(a.id)}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${selectedAudit === a.id ? 'bg-white/8 border-[#22c55e]/30' : 'bg-white/[0.02] border-white/5 hover:border-white/15'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-white text-xs font-medium truncate">{a.clubName}</span>
                  <span className="text-white/40 text-[10px] shrink-0 ml-2">{a.completeness}%</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-[#22c55e] rounded-full transition-all" style={{ width: `${a.completeness}%` }} />
                  </div>
                  <span className={`text-[9px] ${a.status === 'done' ? 'text-green-400' : a.status === 'enriching' ? 'text-yellow-400' : 'text-white/30'}`}>
                    {a.status === 'done' ? '✓' : a.status === 'enriching' ? '⟳' : '○'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Center + Right: Audit Detail */}
      <div className="lg:col-span-2 bg-white/[0.02] border border-white/8 rounded-xl overflow-hidden flex flex-col">
        {!currentAudit ? (
          <div className="flex-1 flex items-center justify-center text-white/20 text-sm flex-col gap-3">
            <span className="text-4xl">🔍</span>
            <span>Σάρωσε έναν σύλλογο για να δεις τα ελλιπή στοιχεία</span>
          </div>
        ) : (
          <>
            <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between shrink-0">
              <div>
                <div className="text-white font-semibold">{currentAudit.clubName}</div>
                <div className="text-white/30 text-xs mt-0.5">Πληρότητα: {currentAudit.completeness}% • {currentAudit.missingFields.length} ελλιπή • {currentAudit.appliedCount} εφαρμόστηκαν</div>
              </div>
              <div className="flex gap-2">
                {currentAudit.status === 'pending' && (
                  <button
                    onClick={() => enrichClub(currentAudit.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#22c55e] text-black text-xs font-bold hover:bg-[#16a34a]"
                  >
                    🤖 Εμπλουτισμός AI
                  </button>
                )}
                {currentAudit.status === 'enriching' && (
                  <span className="px-3 py-1.5 text-yellow-400 text-xs">⟳ Εμπλουτισμός...</span>
                )}
              </div>
            </div>

            {/* Completeness bar */}
            <div className="px-5 py-2 bg-white/[0.02] border-b border-white/5 shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#22c55e] to-emerald-400 rounded-full transition-all" style={{ width: `${currentAudit.completeness}%` }} />
                </div>
                <span className="text-white/50 text-xs">{currentAudit.completeness}%</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {['high', 'medium', 'low'].map(pri => {
                const fields = currentAudit.missingFields.filter(f => f.priority === pri);
                if (!fields.length) return null;
                return (
                  <div key={pri}>
                    <div className="text-[10px] text-white/30 uppercase tracking-wider mb-2 px-1">
                      {pri === 'high' ? '🔴 Υψηλή Προτεραιότητα' : pri === 'medium' ? '🟡 Μεσαία' : '⚪ Χαμηλή'}
                    </div>
                    {fields.map(f => (
                      <div key={f.field} className={`mb-2 p-3 rounded-xl border ${priorityColor(f.priority as 'high' | 'medium' | 'low')}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="text-white text-xs font-medium">{f.label}</div>
                            {f.suggested ? (
                              <div className="text-white/60 text-xs mt-0.5">
                                <span className="text-white/30">Πρόταση: </span>
                                <span className="text-[#22c55e]">{f.suggested}</span>
                                {f.source && <span className="text-white/20 text-[10px] ml-1">({f.source})</span>}
                              </div>
                            ) : f.current ? (
                              <div className="text-white/40 text-xs mt-0.5">{f.current}</div>
                            ) : (
                              <div className="text-white/20 text-xs mt-0.5">—</div>
                            )}
                          </div>
                          {f.suggested && (
                            <button
                              onClick={() => applyField(currentAudit.id, f)}
                              className="shrink-0 px-2 py-1 rounded-lg bg-[#22c55e]/20 text-[#22c55e] text-[10px] hover:bg-[#22c55e]/30 border border-[#22c55e]/20"
                            >
                              Εφαρμογή →
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}

              {currentAudit.missingFields.length === 0 && (
                <div className="text-center py-8 text-white/30 text-sm">
                  ✓ Ο σύλλογος έχει πλήρη στοιχεία
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
