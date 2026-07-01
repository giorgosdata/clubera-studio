'use client';

const KPIS = [
  { label: 'AI Discovery Success Rate', value: '87%', delta: '+2% vs last week', deltaColor: 'text-green-400', color: 'text-green-400' },
  { label: 'Avg Verification Time', value: '4.2d', delta: '-0.3d vs last week', deltaColor: 'text-green-400', color: 'text-white' },
  { label: 'Records Added (this month)', value: '12,450', delta: '+18% vs last month', deltaColor: 'text-green-400', color: 'text-white' },
  { label: 'Manual Review Load', value: '234', delta: 'pending', deltaColor: 'text-yellow-400', color: 'text-yellow-400' },
];

const GROWTH_DAYS = [
  { day: 'Mon', clubs: 450 },
  { day: 'Tue', clubs: 380 },
  { day: 'Wed', clubs: 520 },
  { day: 'Thu', clubs: 290 },
  { day: 'Fri', clubs: 610 },
  { day: 'Sat', clubs: 180 },
  { day: 'Sun', clubs: 240 },
];
const MAX_CLUBS = Math.max(...GROWTH_DAYS.map(d => d.clubs));

const COUNTRIES_COMPLETION = [
  { country: 'Germany', flag: '🇩🇪', pct: 78 },
  { country: 'France', flag: '🇫🇷', pct: 72 },
  { country: 'Italy', flag: '🇮🇹', pct: 69 },
  { country: 'Spain', flag: '🇪🇸', pct: 65 },
  { country: 'Brazil', flag: '🇧🇷', pct: 58 },
  { country: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', pct: 55 },
  { country: 'Portugal', flag: '🇵🇹', pct: 51 },
  { country: 'Greece', flag: '🇬🇷', pct: 12 },
];

const AGENTS = [
  { name: 'Club Agent', runs: '1,248', success: '89%', avgTime: '2.3s', records: '387,452' },
  { name: 'Stadium Agent', runs: '892', success: '76%', avgTime: '4.1s', records: '115,942' },
  { name: 'Contact Agent', runs: '2,104', success: '82%', avgTime: '1.8s', records: '652,103' },
  { name: 'Duplicate Agent', runs: '3,412', success: '94%', avgTime: '0.9s', records: '4,891 dupes' },
  { name: 'Verification Agent', runs: '891', success: '71%', avgTime: '8.2s', records: '203,441' },
];

const QUALITY_WEEKS = [
  { week: 'Week 1', value: 71 },
  { week: 'Week 2', value: 75 },
  { week: 'Week 3', value: 82 },
  { week: 'Week 4', value: 87 },
];

function successColor(s: string) {
  const n = parseInt(s);
  if (n >= 90) return 'text-green-400';
  if (n >= 75) return 'text-yellow-400';
  return 'text-red-400';
}

export default function AnalyticsDashboard() {
  // For quality line chart, compute positions
  const qMin = 65;
  const qMax = 95;
  const chartH = 80; // px
  const chartW = 240; // px (3 gaps × 80px each)
  const points = QUALITY_WEEKS.map((w, i) => ({
    x: (i / (QUALITY_WEEKS.length - 1)) * chartW,
    y: chartH - ((w.value - qMin) / (qMax - qMin)) * chartH,
    value: w.value,
    week: w.week,
  }));
  const polyline = points.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-white/50 text-sm mt-1">Data growth, agent performance, and quality trends</p>
      </div>

      {/* Top KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {KPIS.map(kpi => (
          <div key={kpi.label} className="bg-[#111837] border border-white/10 rounded-xl p-4 flex flex-col gap-1">
            <p className={`text-2xl font-black ${kpi.color}`}>{kpi.value}</p>
            <p className="text-xs text-white/40 mt-1 flex-1">{kpi.label}</p>
            <p className={`text-[11px] font-medium ${kpi.deltaColor}`}>{kpi.delta}</p>
          </div>
        ))}
      </div>

      {/* Data Growth Chart + Most Complete Countries */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Vertical bar chart — last 7 days */}
        <div className="bg-[#111837] border border-white/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10">
            <p className="text-xs font-bold text-white/40 tracking-widest">DATA GROWTH — LAST 7 DAYS</p>
            <p className="text-xs text-white/30 mt-0.5">New clubs added per day</p>
          </div>
          <div className="px-5 py-5">
            <div className="flex items-end gap-2 h-36">
              {GROWTH_DAYS.map(d => {
                const pct = (d.clubs / MAX_CLUBS) * 100;
                return (
                  <div key={d.day} className="flex-1 flex flex-col items-center gap-1 h-full">
                    <div className="flex-1 w-full flex items-end">
                      <div
                        className="w-full bg-green-500/80 hover:bg-green-400 transition-colors rounded-t-sm"
                        style={{ height: `${pct}%` }}
                        title={`${d.clubs}`}
                      />
                    </div>
                    <p className="text-[10px] text-white/40">{d.day}</p>
                    <p className="text-[10px] text-white/60 font-medium">{d.clubs}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Horizontal bar chart — country completion */}
        <div className="bg-[#111837] border border-white/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10">
            <p className="text-xs font-bold text-white/40 tracking-widest">MOST COMPLETE COUNTRIES</p>
          </div>
          <div className="px-5 py-4 space-y-3">
            {COUNTRIES_COMPLETION.map(c => {
              const barColor = c.pct >= 65 ? 'bg-green-500' : c.pct >= 40 ? 'bg-yellow-500' : 'bg-red-500';
              return (
                <div key={c.country}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5 text-xs text-white/70">
                      <span>{c.flag}</span>
                      {c.country}
                    </span>
                    <span className="text-xs font-semibold text-white/60">{c.pct}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-700 ${barColor}`}
                      style={{ width: `${c.pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Agent Performance Table */}
      <div className="bg-[#111837] border border-white/10 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10">
          <p className="text-xs font-bold text-white/40 tracking-widest">AGENT PERFORMANCE</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                {['Agent', 'Runs', 'Success Rate', 'Avg Time', 'Records Found'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-[10px] font-bold text-white/30 tracking-widest">
                    {h.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {AGENTS.map(agent => (
                <tr key={agent.name} className="hover:bg-white/5 transition-colors">
                  <td className="px-5 py-3 font-medium text-white">{agent.name}</td>
                  <td className="px-5 py-3 text-white/60">{agent.runs}</td>
                  <td className="px-5 py-3">
                    <span className={`font-semibold ${successColor(agent.success)}`}>{agent.success}</span>
                  </td>
                  <td className="px-5 py-3 text-white/60">{agent.avgTime}</td>
                  <td className="px-5 py-3 text-white/70">{agent.records}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quality Trend + Sync Status */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Data Quality Trend — SVG line */}
        <div className="bg-[#111837] border border-white/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10">
            <p className="text-xs font-bold text-white/40 tracking-widest">DATA QUALITY TREND</p>
            <p className="text-xs text-white/30 mt-0.5">Last 4 weeks (% healthy records)</p>
          </div>
          <div className="px-5 py-6 flex flex-col items-center">
            <div className="relative" style={{ width: chartW + 40, height: chartH + 32 }}>
              {/* Y gridlines */}
              {[65, 75, 85, 95].map(v => {
                const y = chartH - ((v - qMin) / (qMax - qMin)) * chartH;
                return (
                  <div
                    key={v}
                    className="absolute flex items-center gap-2"
                    style={{ top: y + 4, left: 0 }}
                  >
                    <span className="text-[9px] text-white/20 w-6 text-right">{v}%</span>
                    <div className="border-t border-white/10" style={{ width: chartW + 8 }} />
                  </div>
                );
              })}

              {/* SVG */}
              <svg
                width={chartW}
                height={chartH + 4}
                className="absolute"
                style={{ left: 32, top: 4 }}
                overflow="visible"
              >
                {/* Area fill */}
                <defs>
                  <linearGradient id="qualityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22c55e" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <polygon
                  points={`0,${chartH} ${polyline} ${chartW},${chartH}`}
                  fill="url(#qualityGrad)"
                />
                <polyline
                  points={polyline}
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                {/* Dots */}
                {points.map((p, i) => (
                  <g key={i}>
                    <circle cx={p.x} cy={p.y} r="5" fill="#22c55e" />
                    <circle cx={p.x} cy={p.y} r="3" fill="#111837" />
                    <text x={p.x} y={p.y - 10} textAnchor="middle" fill="white" fontSize="11" opacity="0.7">
                      {p.value}%
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* X labels */}
            <div className="flex justify-between mt-2 text-[10px] text-white/30" style={{ width: chartW + 4, marginLeft: 32 }}>
              {QUALITY_WEEKS.map(w => <span key={w.week}>{w.week}</span>)}
            </div>
          </div>
        </div>

        {/* Clubera App Sync Status */}
        <div className="bg-[#111837] border border-white/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <p className="text-xs font-bold text-white/40 tracking-widest">CLUBERA APP SYNC</p>
            <span className="flex items-center gap-1.5 text-xs text-green-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Live
            </span>
          </div>
          <div className="px-5 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/50">Last sync</span>
              <span className="text-sm font-medium text-white">2 hours ago</span>
            </div>
            <div className="h-px bg-white/10" />

            {[
              { label: 'Records in App', value: '15,234', color: 'text-white' },
              { label: 'Pending Sync', value: '891', color: 'text-yellow-400' },
              { label: 'Failed', value: '12', color: 'text-red-400' },
            ].map(row => (
              <div key={row.label} className="flex items-center justify-between">
                <span className="text-sm text-white/50">{row.label}</span>
                <span className={`text-sm font-bold ${row.color}`}>{row.value}</span>
              </div>
            ))}

            <div className="h-px bg-white/10" />

            {/* Sync progress bar */}
            <div>
              <div className="flex justify-between text-xs text-white/40 mb-2">
                <span>Sync completeness</span>
                <span>94.4%</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-2 bg-green-500 rounded-full" style={{ width: '94.4%' }} />
              </div>
            </div>

            <button className="w-full mt-2 py-2.5 rounded-lg border border-white/10 text-sm text-white/60 hover:bg-white/5 hover:text-white transition-colors font-medium">
              Force Sync Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
