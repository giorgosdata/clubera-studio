'use client';

import { useEffect, useState } from 'react';

interface Claim {
  id: string;
  clubId: string;
  clubName: string | null;
  userUid: string;
  userName: string | null;
  userEmail: string | null;
  role: string;
  message: string | null;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string | null;
}

function formatDate(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('el-GR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function ClubClaimsPanel() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const q = filter === 'all' ? '' : `?status=${filter}`;
      const res = await fetch(`/api/club-claims${q}`);
      const data = await res.json();
      setClaims(data.claims ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filter]);

  const act = async (id: string, status: 'approved' | 'rejected') => {
    setActionLoading(id);
    try {
      await fetch(`/api/club-claims/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      setClaims((prev) => prev.filter((c) => c.id !== id));
    } finally {
      setActionLoading(null);
    }
  };

  const tabs = [
    { key: 'pending', label: 'Εκκρεμή' },
    { key: 'approved', label: 'Εγκεκριμένα' },
    { key: 'rejected', label: 'Απορριφθέντα' },
    { key: 'all', label: 'Όλα' },
  ] as const;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-white">Club Claims</h2>
        <p className="text-xs text-white/40 mt-0.5">Αιτήματα χρηστών να αναλάβουν έναν σύλλογο</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/5 pb-0">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={[
              'px-4 py-2 text-xs font-medium transition-colors border-b-2 -mb-px',
              filter === t.key
                ? 'text-[#22c55e] border-[#22c55e]'
                : 'text-white/40 border-transparent hover:text-white/70',
            ].join(' ')}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-6 h-6 border-2 border-[#22c55e] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : claims.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-white/30 text-sm gap-2">
          <span className="text-3xl">🏟️</span>
          {filter === 'pending' ? 'Δεν υπάρχουν εκκρεμή claims' : 'Δεν βρέθηκαν claims'}
        </div>
      ) : (
        <div className="space-y-3">
          {claims.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-xl border border-white/8 bg-white/[0.02] space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">{c.clubName ?? c.clubId}</div>
                  <div className="text-xs text-white/50 mt-0.5">
                    {c.userName ?? c.userUid} {c.userEmail ? `· ${c.userEmail}` : ''} · {c.role}
                  </div>
                  <div className="text-xs text-white/30 mt-0.5">{formatDate(c.createdAt)}</div>
                </div>
                <span className={[
                  'text-[10px] font-semibold px-2 py-0.5 rounded border',
                  c.status === 'pending' ? 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10'
                    : c.status === 'approved' ? 'text-[#22c55e] border-[#22c55e]/30 bg-[#22c55e]/10'
                    : 'text-red-400 border-red-400/30 bg-red-400/10',
                ].join(' ')}>
                  {c.status === 'pending' ? 'Εκκρεμές' : c.status === 'approved' ? 'Εγκρίθηκε' : 'Απορρίφθηκε'}
                </span>
              </div>

              {c.message && (
                <p className="text-xs text-white/50 italic border-l-2 border-white/10 pl-3">
                  &ldquo;{c.message}&rdquo;
                </p>
              )}

              {c.status === 'pending' && (
                <div className="flex gap-2">
                  <button
                    disabled={actionLoading === c.id}
                    onClick={() => act(c.id, 'approved')}
                    className="flex-1 py-1.5 text-xs font-semibold rounded-lg bg-[#22c55e]/15 text-[#22c55e] hover:bg-[#22c55e]/25 border border-[#22c55e]/20 transition-colors disabled:opacity-40"
                  >
                    {actionLoading === c.id ? '...' : '✓ Έγκριση'}
                  </button>
                  <button
                    disabled={actionLoading === c.id}
                    onClick={() => act(c.id, 'rejected')}
                    className="flex-1 py-1.5 text-xs font-semibold rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors disabled:opacity-40"
                  >
                    ✗ Απόρριψη
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
