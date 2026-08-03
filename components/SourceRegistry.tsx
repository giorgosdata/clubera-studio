'use client';

import { useEffect, useState } from 'react';

interface SourceEntry {
  id: string;
  name: string | null;
  countryCode: string | null;
  country: string | null;
  assocName: string | null;
  competitionName: string | null;
  verificationStatus: string;
  discoveryConfidence: number | null;
  discoverySources: string[];
  apiFootballId: string | null;
  sourceChangeId: string | null;
  createdAt: string | null;
}

const STATUS_COLORS: Record<string, string> = {
  verified: 'text-[#22c55e] bg-[#22c55e]/10 border-[#22c55e]/20',
  unverified: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  partial: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
};

function ConfidenceBar({ value }: { value: number | null }) {
  if (value === null) return <span className="text-white/20 text-[10px]">—</span>;
  const pct = Math.round(value * 100);
  const color = pct >= 80 ? '#22c55e' : pct >= 50 ? '#eab308' : '#ef4444';
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div style={{ width: `${pct}%`, backgroundColor: color }} className="h-full rounded-full" />
      </div>
      <span className="text-[10px]" style={{ color }}>{pct}%</span>
    </div>
  );
}

export default function SourceRegistry() {
  const [entries, setEntries] = useState<SourceEntry[]>([]);
  const [sourceCounts, setSourceCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/source-registry');
        const data = await res.json();
        setEntries(data.entries ?? []);
        setSourceCounts(data.sourceCounts ?? {});
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = entries.filter((e) =>
    !search || e.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.country?.toLowerCase().includes(search.toLowerCase())
  );

  const verifiedCount = entries.filter((e) => e.verificationStatus === 'verified').length;
  const withApiId = entries.filter((e) => e.apiFootballId).length;
  const withSources = entries.filter((e) => e.discoverySources.length > 0).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Source Registry</h2>
          <p className="text-xs text-white/40 mt-0.5">Από πού προήλθε κάθε δεδομένο</p>
        </div>
        <span className="text-xs text-white/30">{entries.length} σύλλογοι</span>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Verified', value: verifiedCount, color: '#22c55e' },
          { label: 'API Football ID', value: withApiId, color: '#3b82f6' },
          { label: 'Με sources', value: withSources, color: '#a78bfa' },
          { label: 'Πηγές', value: Object.keys(sourceCounts).length, color: '#f59e0b' },
        ].map((s) => (
          <div key={s.label} className="p-3 rounded-xl border border-white/5 bg-white/[0.02]">
            <div className="text-xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[10px] text-white/40 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Source breakdown */}
      {Object.keys(sourceCounts).length > 0 && (
        <div className="p-3 rounded-xl border border-white/5 bg-white/[0.02]">
          <div className="text-[10px] text-white/40 mb-2 font-semibold uppercase tracking-wide">Breakdown πηγών</div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(sourceCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([src, count]) => (
                <span key={src} className="text-[10px] px-2 py-0.5 rounded border border-white/10 text-white/60">
                  {src} <span className="text-white/30">({count})</span>
                </span>
              ))}
          </div>
        </div>
      )}

      {/* Search */}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Αναζήτηση συλλόγου ή χώρας..."
        className="w-full px-3 py-2 text-xs rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/30 outline-none focus:border-white/20"
      />

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-6 h-6 border-2 border-[#22c55e] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="rounded-xl border border-white/5 overflow-auto">
          <table className="w-full text-xs min-w-[640px]">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="text-left p-3 text-white/40 font-medium">Σύλλογος</th>
                <th className="text-left p-3 text-white/40 font-medium">Χώρα / Ένωση</th>
                <th className="text-left p-3 text-white/40 font-medium">Status</th>
                <th className="text-left p-3 text-white/40 font-medium">Confidence</th>
                <th className="text-left p-3 text-white/40 font-medium">Sources</th>
                <th className="text-left p-3 text-white/40 font-medium">API-Football</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="p-3 text-white font-medium">{e.name ?? '—'}</td>
                  <td className="p-3 text-white/50">
                    <div>{e.country ?? '—'}</div>
                    {e.assocName && <div className="text-white/30 text-[10px]">{e.assocName}</div>}
                  </td>
                  <td className="p-3">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${STATUS_COLORS[e.verificationStatus] ?? 'text-white/40 bg-white/5 border-white/10'}`}>
                      {e.verificationStatus}
                    </span>
                  </td>
                  <td className="p-3"><ConfidenceBar value={e.discoveryConfidence} /></td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {e.discoverySources.length > 0
                        ? e.discoverySources.map((s) => (
                            <span key={s} className="text-[10px] px-1.5 py-0.5 bg-white/5 rounded text-white/50">{s}</span>
                          ))
                        : <span className="text-white/20">—</span>
                      }
                    </div>
                  </td>
                  <td className="p-3 text-white/40 font-mono text-[10px]">{e.apiFootballId ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-10 text-white/30 text-xs">Δεν βρέθηκαν αποτελέσματα</div>
          )}
        </div>
      )}
    </div>
  );
}
