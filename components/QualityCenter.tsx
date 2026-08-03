'use client';
import { useState, useEffect, useCallback } from 'react';

type Tab = 'All Issues' | 'Missing Data' | 'Duplicates' | 'Unverified' | 'Broken Links';
const TABS: Tab[] = ['All Issues', 'Missing Data', 'Duplicates', 'Unverified', 'Broken Links'];
const TAB_KEYS: Record<Tab, string> = {
  'All Issues': 'all',
  'Missing Data': 'missing',
  'Duplicates': 'duplicates',
  'Unverified': 'unverified',
  'Broken Links': 'broken',
};

interface Issue {
  id: string;
  name: string;
  country: string;
  issue: string;
  severity: 'critical' | 'warning' | 'info';
}

interface Counts {
  total: number;
  critical: number;
  warning: number;
  info: number;
}

function StatCard({ label, value, color = 'default' }: { label: string; value: number; color?: 'default' | 'red' | 'yellow' | 'blue' }) {
  const styles: Record<string, { text: string; card: string }> = {
    default: { text: 'text-white',      card: 'bg-white/5 border-white/10' },
    red:     { text: 'text-red-400',    card: 'bg-red-500/10 border-red-500/20' },
    yellow:  { text: 'text-yellow-400', card: 'bg-yellow-500/10 border-yellow-500/20' },
    blue:    { text: 'text-blue-400',   card: 'bg-blue-500/10 border-blue-500/20' },
  };
  const s = styles[color] ?? styles.default;
  return (
    <div className={`border rounded-xl p-4 ${s.card}`}>
      <div className={`text-2xl font-bold ${s.text}`}>{value.toLocaleString()}</div>
      <div className="text-sm text-gray-400 mt-0.5">{label}</div>
    </div>
  );
}

const SEVERITY_STYLE: Record<string, string> = {
  critical: 'bg-red-500/20 text-red-400',
  warning:  'bg-yellow-500/20 text-yellow-400',
  info:     'bg-blue-500/20 text-blue-400',
};

export default function QualityCenter() {
  const [activeTab, setActiveTab] = useState<Tab>('All Issues');
  const [issues, setIssues] = useState<Issue[]>([]);
  const [counts, setCounts] = useState<Counts>({ total: 0, critical: 0, warning: 0, info: 0 });
  const [loading, setLoading] = useState(true);

  const load = useCallback((tab: Tab) => {
    setLoading(true);
    fetch(`/api/quality-issues?tab=${TAB_KEYS[tab]}`)
      .then((r) => r.json())
      .then((data) => {
        setIssues(data.issues ?? []);
        if (data.counts) setCounts(data.counts);
      })
      .catch(() => setIssues([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(activeTab); }, [activeTab, load]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total Issues" value={counts.total} />
        <StatCard label="Critical"     value={counts.critical} color="red" />
        <StatCard label="Warning"      value={counts.warning}  color="yellow" />
        <StatCard label="Info"         value={counts.info}     color="blue" />
      </div>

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

      {loading ? (
        <div className="bg-[#111837] border border-white/10 rounded-2xl p-16 text-center">
          <svg className="w-6 h-6 animate-spin text-white/30 mx-auto mb-3" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-white/30 text-sm">Analyzing data quality…</p>
        </div>
      ) : issues.length === 0 ? (
        <div className="bg-[#111837] border border-white/10 rounded-2xl p-16 text-center">
          <p className="text-5xl mb-4">✅</p>
          <p className="text-xl font-bold mb-2">No issues in this category</p>
          <p className="text-white/40 text-sm">This category is clean.</p>
        </div>
      ) : (
        <div className="bg-[#111837] rounded-xl border border-white/10 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-white/10">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-bold text-white/40 tracking-widest">CLUB</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-white/40 tracking-widest">COUNTRY</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-white/40 tracking-widest">ISSUE</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-white/40 tracking-widest">SEVERITY</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue, i) => (
                <tr key={`${issue.id}-${i}`} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-medium text-white">{issue.name}</td>
                  <td className="px-4 py-3 text-white/50">{issue.country}</td>
                  <td className="px-4 py-3 text-white/60">{issue.issue}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${SEVERITY_STYLE[issue.severity] ?? 'bg-white/10 text-white/40'}`}>
                      {issue.severity}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {issues.length >= 100 && (
            <p className="text-xs text-white/30 text-center py-3">Showing first 100 issues</p>
          )}
        </div>
      )}
    </div>
  );
}
