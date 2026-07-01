'use client';
import { useEffect, useState } from 'react';

// ── Types ────────────────────────────────────────────────────────────────────

interface StatsData {
  countries: number;
  federations: number;
  associations: number;
  competitions: number;
  clubsImported: number;
  stadiumsImported: number;
  competitionsImported: number;
  countriesMapped: number;
  verifiedRecords: number;
  pendingReviews: number;
  healthIndex: number;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function healthColor(index: number): string {
  if (index > 60) return 'text-green-400';
  if (index > 30) return 'text-yellow-400';
  return 'text-red-400';
}

// ── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="bg-[#111837] border border-white/10 rounded-xl p-4 flex flex-col gap-3">
      <div className="h-8 bg-white/5 animate-pulse rounded w-2/3" />
      <div className="h-3 bg-white/5 animate-pulse rounded w-1/2" />
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function AnalyticsDashboard() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(data => setStats(data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-white/50 text-sm mt-1">Data coverage and quality overview</p>
      </div>

      {/* ── Top KPI cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : stats ? (
          <>
            <div className="bg-[#111837] border border-white/10 rounded-xl p-4 flex flex-col gap-1">
              <p className="text-2xl font-black text-white">
                {stats.clubsImported > 0 ? stats.clubsImported.toLocaleString() : '—'}
              </p>
              <p className="text-xs text-white/40 mt-1">Clubs in Database</p>
            </div>

            <div className="bg-[#111837] border border-white/10 rounded-xl p-4 flex flex-col gap-1">
              <p className="text-2xl font-black text-white">
                {stats.verifiedRecords > 0 ? stats.verifiedRecords.toLocaleString() : '—'}
              </p>
              <p className="text-xs text-white/40 mt-1">Verified Records</p>
            </div>

            <div className="bg-[#111837] border border-white/10 rounded-xl p-4 flex flex-col gap-1">
              <p className="text-2xl font-black text-yellow-400">
                {stats.pendingReviews > 0 ? stats.pendingReviews.toLocaleString() : '—'}
              </p>
              <p className="text-xs text-white/40 mt-1">Pending Reviews</p>
            </div>

            <div className="bg-[#111837] border border-white/10 rounded-xl p-4 flex flex-col gap-1">
              <p className={`text-2xl font-black ${healthColor(stats.healthIndex)}`}>
                {stats.healthIndex > 0 ? `${stats.healthIndex}%` : '—'}
              </p>
              <p className="text-xs text-white/40 mt-1">Health Index</p>
            </div>
          </>
        ) : null}
      </div>

      {/* ── Data Overview ── */}
      {!loading && stats && (
        stats.clubsImported === 0 ? (
          <div className="bg-[#111837] border border-white/10 rounded-2xl p-12 text-center">
            <p className="text-5xl mb-4">📊</p>
            <p className="text-xl font-bold mb-2">Analytics will appear here</p>
            <p className="text-white/40 text-sm">
              Import clubs using the Mapping Studio to start seeing analytics.
            </p>
          </div>
        ) : (
          <div className="bg-[#111837] border border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10">
              <p className="text-xs font-bold text-white/40 tracking-widest">DATA OVERVIEW</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    {['Entity Type', 'In Database', 'Notes'].map(h => (
                      <th
                        key={h}
                        className="px-5 py-3 text-left text-[10px] font-bold text-white/30 tracking-widest"
                      >
                        {h.toUpperCase()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {[
                    { entity: 'Countries',            value: stats.countries.toLocaleString(),    notes: 'All FIFA members' },
                    { entity: 'Federations',           value: stats.federations.toLocaleString(),  notes: 'National associations' },
                    { entity: 'Regional Associations', value: stats.associations.toLocaleString(), notes: `Across ${stats.countries} countries` },
                    { entity: 'Competitions',          value: stats.competitions.toLocaleString(), notes: 'All pyramid levels' },
                    { entity: 'Clubs',                 value: stats.clubsImported.toLocaleString(), notes: 'Imported & verified' },
                    { entity: 'Stadiums',              value: stats.stadiumsImported.toLocaleString(), notes: 'Mapped stadiums' },
                  ].map(row => (
                    <tr key={row.entity} className="hover:bg-white/5 transition-colors">
                      <td className="px-5 py-3 font-medium text-white">{row.entity}</td>
                      <td className="px-5 py-3 text-white/80 font-semibold">{row.value}</td>
                      <td className="px-5 py-3 text-white/40">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {/* ── App Sync Status ── */}
      {!loading && stats && (
        <div className="bg-[#111837] border border-white/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <p className="text-xs font-bold text-white/40 tracking-widest">CLUBERA APP SYNC</p>
            {stats.clubsImported > 0 && (
              <span className="flex items-center gap-1.5 text-xs text-white/30 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                Unknown
              </span>
            )}
          </div>
          <div className="px-5 py-5 space-y-4">
            {stats.clubsImported === 0 ? (
              <p className="text-sm text-white/40">
                No data synced yet. Import clubs to enable sync.
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/50">Last sync</span>
                  <span className="text-sm text-white/40">
                    Unknown — connect Clubera App to enable sync
                  </span>
                </div>
                <div className="h-px bg-white/10" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/50">Clubs in Database</span>
                  <span className="text-sm font-bold text-white">
                    {stats.clubsImported.toLocaleString()}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
