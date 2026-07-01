'use client';
import { useState } from 'react';

type Severity = 'critical' | 'warning' | 'info';
type IssueType =
  | 'missing_logo'
  | 'duplicate'
  | 'missing_email'
  | 'unverified'
  | 'broken_url'
  | 'missing_stadium'
  | 'missing_website'
  | 'missing_address'
  | 'wrong_country'
  | 'stale_data';

interface Issue {
  id: number;
  type: IssueType;
  severity: Severity;
  entity: string;
  entityName: string;
  country: string;
  action: 'Fix' | 'Merge' | 'Verify';
}

const ALL_ISSUES: Issue[] = [
  { id: 1,  type: 'missing_logo',    severity: 'warning',  entity: 'Club',        entityName: 'Panathinaikos FC',          country: '🇬🇷 Greece',   action: 'Fix' },
  { id: 2,  type: 'duplicate',       severity: 'critical', entity: 'Club',        entityName: 'Bayern München / FC Bayern', country: '🇩🇪 Germany',  action: 'Merge' },
  { id: 3,  type: 'missing_email',   severity: 'warning',  entity: 'Club',        entityName: 'AS Roma',                   country: '🇮🇹 Italy',    action: 'Fix' },
  { id: 4,  type: 'unverified',      severity: 'info',     entity: 'Competition', entityName: 'Bayernliga Nord 2025',      country: '🇩🇪 Germany',  action: 'Verify' },
  { id: 5,  type: 'broken_url',      severity: 'critical', entity: 'Club',        entityName: 'RC Deportivo',              country: '🇪🇸 Spain',    action: 'Fix' },
  { id: 6,  type: 'missing_stadium', severity: 'warning',  entity: 'Club',        entityName: 'AEK Athens FC',             country: '🇬🇷 Greece',   action: 'Fix' },
  { id: 7,  type: 'missing_logo',    severity: 'warning',  entity: 'Club',        entityName: 'Juventude SC',              country: '🇧🇷 Brazil',   action: 'Fix' },
  { id: 8,  type: 'duplicate',       severity: 'critical', entity: 'Club',        entityName: 'Real Madrid B / Castilla',  country: '🇪🇸 Spain',    action: 'Merge' },
  { id: 9,  type: 'missing_email',   severity: 'warning',  entity: 'Club',        entityName: 'SL Benfica B',              country: '🇵🇹 Portugal', action: 'Fix' },
  { id: 10, type: 'unverified',      severity: 'info',     entity: 'Association', entityName: 'ΕΠΣ Αθηνών',              country: '🇬🇷 Greece',   action: 'Verify' },
  { id: 11, type: 'missing_logo',    severity: 'warning',  entity: 'Club',        entityName: 'Olympiacos B FC',           country: '🇬🇷 Greece',   action: 'Fix' },
  { id: 12, type: 'broken_url',      severity: 'critical', entity: 'Club',        entityName: 'Villarreal CF B',           country: '🇪🇸 Spain',    action: 'Fix' },
  { id: 13, type: 'stale_data',      severity: 'info',     entity: 'Club',        entityName: 'Partizan Belgrade',         country: '🇷🇸 Serbia',   action: 'Verify' },
  { id: 14, type: 'duplicate',       severity: 'critical', entity: 'Club',        entityName: 'Ajax / AFC Ajax Amsterdam', country: '🇳🇱 Netherlands', action: 'Merge' },
  { id: 15, type: 'missing_address', severity: 'info',     entity: 'Club',        entityName: 'Flamengo',                  country: '🇧🇷 Brazil',   action: 'Fix' },
  { id: 16, type: 'missing_email',   severity: 'warning',  entity: 'Club',        entityName: 'RSC Anderlecht',            country: '🇧🇪 Belgium',  action: 'Fix' },
  { id: 17, type: 'unverified',      severity: 'info',     entity: 'Competition', entityName: 'Liga MX Expansión',        country: '🇲🇽 Mexico',   action: 'Verify' },
  { id: 18, type: 'wrong_country',   severity: 'critical', entity: 'Club',        entityName: 'Pafos FC',                  country: '🇨🇾 Cyprus',   action: 'Fix' },
  { id: 19, type: 'missing_logo',    severity: 'warning',  entity: 'Club',        entityName: 'Corinthians SP',            country: '🇧🇷 Brazil',   action: 'Fix' },
  { id: 20, type: 'missing_stadium', severity: 'warning',  entity: 'Club',        entityName: 'Fenerbahçe SK',             country: '🇹🇷 Turkey',   action: 'Fix' },
];

type Tab = 'All Issues' | 'Missing Data' | 'Duplicates' | 'Unverified' | 'Broken Links';
const TABS: Tab[] = ['All Issues', 'Missing Data', 'Duplicates', 'Unverified', 'Broken Links'];

function SeverityDot({ severity }: { severity: Severity }) {
  const colorMap: Record<Severity, string> = {
    critical: 'bg-red-500',
    warning:  'bg-yellow-500',
    info:     'bg-blue-400',
  };
  return <span className={`h-2 w-2 rounded-full flex-shrink-0 ${colorMap[severity]}`} />;
}

function SeverityBadge({ severity }: { severity: Severity }) {
  const map: Record<Severity, string> = {
    critical: 'bg-red-500/20 text-red-400 border border-red-500/30',
    warning:  'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
    info:     'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${map[severity]}`}>
      {severity}
    </span>
  );
}

function EntityBadge({ entity }: { entity: string }) {
  const map: Record<string, string> = {
    Club:        'bg-purple-500/20 text-purple-300 border border-purple-500/30',
    Competition: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
    Association: 'bg-orange-500/20 text-orange-300 border border-orange-500/30',
    Stadium:     'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30',
  };
  const cls = map[entity] ?? 'bg-white/10 text-gray-300 border border-white/10';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {entity}
    </span>
  );
}

const TYPE_LABEL: Record<IssueType, string> = {
  missing_logo:    '🖼️ Missing Logo',
  duplicate:       '📋 Duplicate',
  missing_email:   '✉️ Missing Email',
  unverified:      '❓ Unverified',
  broken_url:      '🔗 Broken URL',
  missing_stadium: '🏟️ Missing Stadium',
  missing_website: '🌐 Missing Website',
  missing_address: '📍 Missing Address',
  wrong_country:   '🌍 Wrong Country',
  stale_data:      '⏱️ Stale Data',
};

function filterIssues(issues: Issue[], tab: Tab): Issue[] {
  if (tab === 'All Issues') return issues;
  if (tab === 'Missing Data') return issues.filter(i =>
    ['missing_logo', 'missing_email', 'missing_stadium', 'missing_website', 'missing_address'].includes(i.type)
  );
  if (tab === 'Duplicates') return issues.filter(i => i.type === 'duplicate');
  if (tab === 'Unverified') return issues.filter(i => i.type === 'unverified' || i.type === 'stale_data');
  if (tab === 'Broken Links') return issues.filter(i => i.type === 'broken_url');
  return issues;
}

export default function QualityCenter() {
  const [activeTab, setActiveTab] = useState<Tab>('All Issues');
  const [page, setPage] = useState(1);

  const filtered = filterIssues(ALL_ISSUES, activeTab);
  const TOTAL = activeTab === 'All Issues' ? 3847 : filtered.length * 10;

  const summaryCards = [
    { label: 'Total Issues', value: '3,847', color: 'text-white',        bg: 'bg-white/5',          border: 'border-white/10' },
    { label: 'Critical',     value: '126',   color: 'text-red-400',      bg: 'bg-red-500/10',       border: 'border-red-500/20' },
    { label: 'Warning',      value: '1,204', color: 'text-yellow-400',   bg: 'bg-yellow-500/10',    border: 'border-yellow-500/20' },
    { label: 'Info',         value: '2,517', color: 'text-blue-400',     bg: 'bg-blue-500/10',      border: 'border-blue-500/20' },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4">
        {summaryCards.map((c) => (
          <div key={c.label} className={`${c.bg} border ${c.border} rounded-xl p-4`}>
            <div className={`text-2xl font-bold ${c.color}`}>{c.value}</div>
            <div className="text-sm text-gray-400 mt-0.5">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 bg-[#111837] rounded-xl p-1 border border-white/10">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setPage(1); }}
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

      {/* Issues table */}
      <div className="bg-[#111837] rounded-xl border border-white/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/3">
              <th className="text-left py-3 px-4 text-xs text-gray-400 font-medium w-6" />
              <th className="text-left py-3 px-4 text-xs text-gray-400 font-medium">Issue Type</th>
              <th className="text-left py-3 px-4 text-xs text-gray-400 font-medium">Severity</th>
              <th className="text-left py-3 px-4 text-xs text-gray-400 font-medium">Entity</th>
              <th className="text-left py-3 px-4 text-xs text-gray-400 font-medium">Name</th>
              <th className="text-left py-3 px-4 text-xs text-gray-400 font-medium">Country</th>
              <th className="text-left py-3 px-4 text-xs text-gray-400 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((issue) => (
              <tr key={issue.id} className="border-b border-white/5 last:border-0 hover:bg-white/3 transition-colors">
                <td className="py-3 px-4">
                  <SeverityDot severity={issue.severity} />
                </td>
                <td className="py-3 px-4 text-gray-300 whitespace-nowrap">
                  {TYPE_LABEL[issue.type]}
                </td>
                <td className="py-3 px-4">
                  <SeverityBadge severity={issue.severity} />
                </td>
                <td className="py-3 px-4">
                  <EntityBadge entity={issue.entity} />
                </td>
                <td className="py-3 px-4 text-white font-medium max-w-[200px] truncate">
                  {issue.entityName}
                </td>
                <td className="py-3 px-4 text-gray-400 whitespace-nowrap">
                  {issue.country}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1.5">
                    {issue.action === 'Merge' ? (
                      <>
                        <button className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-400 border border-purple-500/30 text-xs font-medium hover:bg-purple-500/30 transition-colors">
                          Merge
                        </button>
                        <button className="px-2.5 py-1 rounded-lg bg-white/5 text-gray-400 border border-white/10 text-xs font-medium hover:bg-white/10 transition-colors">
                          Reject
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="px-2.5 py-1 rounded-lg bg-[#22c55e]/20 text-green-400 border border-green-500/30 text-xs font-medium hover:bg-green-500/30 transition-colors">
                          {issue.action}
                        </button>
                        <button className="px-2.5 py-1 rounded-lg bg-white/5 text-gray-400 border border-white/10 text-xs font-medium hover:bg-white/10 transition-colors">
                          Ignore
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-gray-400">
        <span>Showing 1–{filtered.length} of {TOTAL.toLocaleString()} issues</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            ← Prev
          </button>
          <span className="px-3 py-1.5 rounded-lg bg-white/8 border border-white/10 text-white font-medium">
            {page}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10 transition-colors"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}
