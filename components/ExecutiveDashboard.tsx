'use client';
import { useEffect, useState } from 'react';
import { COUNTRIES } from '@/lib/data';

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

interface ActivityItem {
  id: string;
  country: string;
  countryCode: string;
  action: string;
  createdAt: string;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const FLAG_MAP: Record<string, string> = Object.fromEntries(
  (COUNTRIES as Array<{ code: string; flag: string }>).map(c => [c.code, c.flag]),
);

function timeAgo(isoString: string): string {
  const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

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

export default function ExecutiveDashboard() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [activityItems, setActivityItems] = useState<ActivityItem[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/stats').then(r => r.json()),
      fetch('/api/activity').then(r => r.json()),
    ])
      .then(([statsData, activityData]) => {
        setStats(statsData);
        setActivityItems(activityData.items ?? []);
      })
      .catch(() => {
        setActivityItems([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const coverage =
    stats && stats.countriesMapped > 0
      ? Math.round((stats.countriesMapped / 211) * 100)
      : 0;

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold">Executive Dashboard</h1>
        <p className="text-white/50 text-sm mt-1">Global football knowledge coverage overview</p>
      </div>

      {/* ── 8 Stat cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
          : stats && (
              <>
                {[
                  { label: 'Countries in Database', value: stats.countries },
                  { label: 'Federations', value: stats.federations },
                  { label: 'Regional Associations', value: stats.associations },
                  { label: 'Competitions', value: stats.competitions },
                  { label: 'Clubs Imported', value: stats.clubsImported },
                  { label: 'Stadiums', value: stats.stadiumsImported },
                  { label: 'Competitions Imported', value: stats.competitionsImported },
                ].map(card => (
                  <div
                    key={card.label}
                    className="bg-[#111837] border border-white/10 rounded-xl p-4 flex flex-col gap-1"
                  >
                    <p className="text-2xl font-black text-white">
                      {card.value.toLocaleString()}
                    </p>
                    <p className="text-xs text-white/40 mt-auto">{card.label}</p>
                  </div>
                ))}

                {/* Health Index — color-coded */}
                <div className="bg-[#111837] border border-white/10 rounded-xl p-4 flex flex-col gap-1">
                  <p className={`text-2xl font-black ${healthColor(stats.healthIndex)}`}>
                    {stats.healthIndex}%
                  </p>
                  <p className="text-xs text-white/40 mt-auto">Health Index</p>
                </div>
              </>
            )}
      </div>

      {/* ── Middle row: Activity Feed + Mapping Progress ── */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Activity Feed */}
        <div className="bg-[#111837] border border-white/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10">
            <p className="text-xs font-bold text-white/40 tracking-widest">RECENT ACTIVITY</p>
          </div>

          {loading ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-10 bg-white/5 animate-pulse rounded" />
              ))}
            </div>
          ) : activityItems && activityItems.length === 0 ? (
            <div className="text-center py-12 text-white/30">
              <p className="text-4xl mb-3">📋</p>
              <p className="font-medium">No activity yet</p>
              <p className="text-sm mt-1">Start mapping to see activity here</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {activityItems!.map(item => (
                <div
                  key={item.id}
                  className="px-5 py-3 flex items-center gap-3 hover:bg-white/5 transition-colors"
                >
                  <span className="w-2 h-2 rounded-full flex-shrink-0 bg-green-500" />
                  <span className="text-lg leading-none">
                    {FLAG_MAP[item.countryCode] ?? '🌍'}
                  </span>
                  <div className="min-w-0">
                    <span className="text-sm font-medium text-white">{item.country}</span>
                    <span className="text-sm text-white/50"> — {item.action}</span>
                  </div>
                  <span className="ml-auto text-xs text-white/30 whitespace-nowrap">
                    {timeAgo(item.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mapping Progress */}
        <div className="bg-[#111837] border border-white/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10">
            <p className="text-xs font-bold text-white/40 tracking-widest">MAPPING PROGRESS</p>
          </div>

          {loading ? (
            <div className="p-6 flex flex-col items-center gap-4">
              <div className="w-36 h-36 rounded-full bg-white/5 animate-pulse" />
              <div className="h-4 bg-white/5 animate-pulse rounded w-48" />
              <div className="h-3 bg-white/5 animate-pulse rounded w-36" />
            </div>
          ) : (
            stats && (
              <div className="flex flex-col items-center py-6 gap-4">
                {/* Donut — green = covered, gray = not started */}
                <div className="relative">
                  <div
                    className="w-36 h-36 rounded-full"
                    style={{
                      background: `conic-gradient(
                        #22c55e 0% ${coverage}%,
                        rgba(255,255,255,0.1) ${coverage}% 100%
                      )`,
                    }}
                  />
                  <div className="absolute inset-[18px] rounded-full bg-[#111837] flex flex-col items-center justify-center">
                    <p className="text-2xl font-black text-white">{coverage}%</p>
                    <p className="text-[10px] text-white/40">covered</p>
                  </div>
                </div>

                {/* Legend */}
                <div className="flex gap-5 text-xs">
                  <span className="flex items-center gap-1.5 text-white/60">
                    <span className="w-2.5 h-2.5 rounded-sm bg-green-500" />
                    Has Data
                  </span>
                  <span className="flex items-center gap-1.5 text-white/60">
                    <span className="w-2.5 h-2.5 rounded-sm bg-white/20" />
                    Not Started
                  </span>
                </div>

                <p className="text-sm text-white/50">
                  {stats.countriesMapped} of 211 countries have club data
                </p>
              </div>
            )
          )}
        </div>
      </div>

      {/* ── Bottom: Getting Started or Pending Reviews ── */}
      {!loading && stats && (
        stats.clubsImported === 0 ? (
          <div className="bg-[#111837] border border-white/10 rounded-xl p-6">
            <p className="text-xs font-bold text-white/40 tracking-widest mb-4">GETTING STARTED</p>
            <p className="text-white/60 text-sm mb-4">
              Start by using the Mapping Studio to discover and import clubs for a country.
            </p>
            <button className="px-4 py-2 bg-green-500/10 border border-green-500/30 text-green-400 text-sm rounded-lg hover:bg-green-500/20 transition-colors font-medium">
              → Go to Mapping Studio
            </button>
          </div>
        ) : (
          <div className="bg-[#111837] border border-white/10 rounded-xl p-6">
            <p className="text-xs font-bold text-white/40 tracking-widest mb-4">PENDING REVIEWS</p>
            <p className="text-2xl font-black text-yellow-400">
              {stats.pendingReviews.toLocaleString()}
            </p>
            <p className="text-xs text-white/40 mt-1">Records pending review</p>
          </div>
        )
      )}
    </div>
  );
}
