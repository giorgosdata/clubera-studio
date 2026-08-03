'use client';

import { useEffect, useState } from 'react';

interface AuditEntry {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  entityName: string | null;
  reviewNotes: string | null;
  timestamp: string | null;
}

const ACTION_COLORS: Record<string, string> = {
  approved: 'text-[#22c55e] bg-[#22c55e]/10 border-[#22c55e]/20',
  rejected: 'text-red-400 bg-red-400/10 border-red-400/20',
  claim_approved: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  claim_rejected: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
};

const ACTION_LABELS: Record<string, string> = {
  approved: 'Εγκρίθηκε',
  rejected: 'Απορρίφθηκε',
  claim_approved: 'Claim ✓',
  claim_rejected: 'Claim ✗',
};

function formatDate(iso: string | null) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('el-GR', { day: '2-digit', month: '2-digit', year: 'numeric' })
    + ' ' + d.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' });
}

export default function AuditHistory() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(50);

  const load = async (l: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/audit-log?limit=${l}`);
      const data = await res.json();
      setEntries(data.entries ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(limit); }, [limit]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Audit History</h2>
          <p className="text-xs text-white/40 mt-0.5">Ιστορικό αλλαγών — εγκρίσεις, απορρίψεις, claims</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/40">{entries.length} εγγραφές</span>
          <button
            onClick={() => load(limit)}
            className="text-xs px-3 py-1.5 rounded-lg bg-white/5 text-white/60 hover:bg-white/10 transition-colors"
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-6 h-6 border-2 border-[#22c55e] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-white/30 text-sm gap-2">
          <span className="text-3xl">📋</span>
          Δεν υπάρχουν εγγραφές ακόμα
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-white/5 overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="text-left p-3 text-white/40 font-medium">Ενέργεια</th>
                  <th className="text-left p-3 text-white/40 font-medium">Σύλλογος / Entity</th>
                  <th className="text-left p-3 text-white/40 font-medium hidden sm:table-cell">Τύπος</th>
                  <th className="text-left p-3 text-white/40 font-medium hidden md:table-cell">Σημειώσεις</th>
                  <th className="text-left p-3 text-white/40 font-medium">Ημ/νία</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => {
                  const colorClass = ACTION_COLORS[e.action] ?? 'text-white/60 bg-white/5 border-white/10';
                  const label = ACTION_LABELS[e.action] ?? e.action;
                  return (
                    <tr key={e.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                      <td className="p-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-semibold ${colorClass}`}>
                          {label}
                        </span>
                      </td>
                      <td className="p-3 text-white font-medium">
                        {e.entityName ?? <span className="text-white/30">—</span>}
                      </td>
                      <td className="p-3 text-white/40 hidden sm:table-cell">{e.entityType}</td>
                      <td className="p-3 text-white/40 hidden md:table-cell max-w-[200px] truncate">
                        {e.reviewNotes ?? '—'}
                      </td>
                      <td className="p-3 text-white/40 whitespace-nowrap">{formatDate(e.timestamp)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {entries.length >= limit && (
            <button
              onClick={() => setLimit((l) => l + 50)}
              className="w-full py-2 text-xs text-white/40 hover:text-white/60 border border-white/5 rounded-lg hover:bg-white/[0.02] transition-colors"
            >
              Φόρτωσε περισσότερες
            </button>
          )}
        </>
      )}
    </div>
  );
}
