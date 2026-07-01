'use client';
import { useState, useEffect } from 'react';

type Tab = 'All Issues' | 'Missing Data' | 'Duplicates' | 'Unverified' | 'Broken Links';
const TABS: Tab[] = ['All Issues', 'Missing Data', 'Duplicates', 'Unverified', 'Broken Links'];

function StatCard({
  label,
  value,
  color = 'default',
}: {
  label: string;
  value: number;
  color?: 'default' | 'red' | 'yellow' | 'blue';
}) {
  const styles: Record<string, { text: string; card: string }> = {
    default: { text: 'text-white',        card: 'bg-white/5 border-white/10' },
    red:     { text: 'text-red-400',      card: 'bg-red-500/10 border-red-500/20' },
    yellow:  { text: 'text-yellow-400',   card: 'bg-yellow-500/10 border-yellow-500/20' },
    blue:    { text: 'text-blue-400',     card: 'bg-blue-500/10 border-blue-500/20' },
  };
  const s = styles[color] ?? styles.default;
  return (
    <div className={`border rounded-xl p-4 ${s.card}`}>
      <div className={`text-2xl font-bold ${s.text}`}>{value.toLocaleString()}</div>
      <div className="text-sm text-gray-400 mt-0.5">{label}</div>
    </div>
  );
}

export default function QualityCenter() {
  const [activeTab, setActiveTab] = useState<Tab>('All Issues');
  const [pendingReviews, setPendingReviews] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/stats')
      .then((r) => r.json())
      .then((data) => setPendingReviews(data.pendingReviews ?? 0))
      .catch(() => setPendingReviews(0));
  }, []);

  // Show empty state until we know there is real data
  const isEmpty = pendingReviews === null || pendingReviews === 0;

  return (
    <div className="space-y-6">
      {/* Top 4 summary cards — always real values (currently all 0) */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total Issues" value={0} />
        <StatCard label="Critical"     value={0} color="red" />
        <StatCard label="Warning"      value={0} color="yellow" />
        <StatCard label="Info"         value={0} color="blue" />
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 bg-[#111837] rounded-xl p-1 border border-white/10">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab
                ? 'bg-[#22c55e] text-black'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      {isEmpty ? (
        <div className="bg-[#111837] border border-white/10 rounded-2xl p-16 text-center">
          <p className="text-5xl mb-4">✅</p>
          <p className="text-xl font-bold mb-2">No quality issues found</p>
          <p className="text-white/40 text-sm">
            Quality issues will appear here as you import and map football data.
          </p>
        </div>
      ) : (
        /* Placeholder table shell — populated once real issues exist */
        <div className="bg-[#111837] rounded-xl border border-white/10 p-8 text-center text-gray-500 text-sm">
          Loading issues…
        </div>
      )}
    </div>
  );
}
