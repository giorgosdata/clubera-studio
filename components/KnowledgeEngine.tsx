'use client';
import { useState, useEffect } from 'react';

interface LiveStats {
  clubs: number;
  stadiums: number;
  competitions: number;
}

interface CapabilityCard {
  icon: string;
  title: string;
  description: string;
  status: 'Active' | 'Beta' | 'Coming Soon';
}

const CAPABILITIES: CapabilityCard[] = [
  {
    icon: '🔍',
    title: 'Auto-Discovery',
    description: 'Autonomously discovers football entities from 500+ web sources using AI agents.',
    status: 'Active',
  },
  {
    icon: '🕸️',
    title: 'Relationship Mapping',
    description: 'Builds knowledge graphs connecting clubs, players, competitions, and stadiums.',
    status: 'Beta',
  },
  {
    icon: '⚖️',
    title: 'Conflict Resolution',
    description: 'Detects and resolves duplicate or conflicting data automatically with confidence scoring.',
    status: 'Active',
  },
];

const STATUS_BADGE: Record<string, string> = {
  Active:        'bg-green-500/20 text-green-400 border border-green-500/30',
  Beta:          'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  'Coming Soon': 'bg-white/10 text-gray-400 border border-white/10',
};

const PIPELINE_STEPS = [
  { label: 'Web Sources',        icon: '🌐' },
  { label: 'Discovery Agents',   icon: '🤖' },
  { label: 'Processing',         icon: '⚙️' },
  { label: 'Verification',       icon: '✅' },
  { label: 'Clubera DB',         icon: '🗄️' },
  { label: 'App',                icon: '📱' },
];

const SOURCE_TABLE = [
  { source: 'Official FAs',    count: '211',    frequency: 'Weekly',  coverage: 89 },
  { source: 'Wikipedia',       count: '1',      frequency: 'Daily',   coverage: 76 },
  { source: 'Club Websites',   count: '45,000+', frequency: 'Monthly', coverage: 54 },
  { source: 'Social Media',    count: '3 platforms', frequency: 'Daily', coverage: 67 },
  { source: 'News Sources',    count: '500+',   frequency: 'Hourly',  coverage: 23 },
];

// SVG graph node positions (hardcoded layout)
const GRAPH_NODES = [
  { id: 'bundesliga', label: 'Bundesliga', x: 200, y: 160, r: 32, color: '#22c55e', textColor: '#000', fontSize: 11, bold: true },
  { id: 'bayern',     label: 'Bayern\nMünchen',   x: 80,  y: 60,  r: 24, color: '#1e3a5f', textColor: '#93c5fd', fontSize: 9,  bold: false },
  { id: 'bvb',        label: 'Borussia\nDortmund', x: 330, y: 55,  r: 24, color: '#1e3a5f', textColor: '#93c5fd', fontSize: 9,  bold: false },
  { id: 'dfb',        label: 'DFB',        x: 360, y: 200, r: 20, color: '#2d1b4e', textColor: '#c4b5fd', fontSize: 10, bold: false },
  { id: 'allianz',    label: 'Allianz\nArena',     x: 70,  y: 260, r: 22, color: '#1e3a2f', textColor: '#6ee7b7', fontSize: 9,  bold: false },
  { id: 'season',     label: '2025-26\nSeason',    x: 240, y: 290, r: 22, color: '#3b2e0a', textColor: '#fde68a', fontSize: 9,  bold: false },
];

const GRAPH_EDGES = [
  { from: 'bundesliga', to: 'bayern' },
  { from: 'bundesliga', to: 'bvb' },
  { from: 'bundesliga', to: 'dfb' },
  { from: 'bundesliga', to: 'allianz' },
  { from: 'bundesliga', to: 'season' },
  { from: 'allianz',    to: 'bayern' },
];

function getNode(id: string) {
  return GRAPH_NODES.find(n => n.id === id)!;
}

function CoverageBar({ pct }: { pct: number }) {
  const color = pct >= 75 ? '#22c55e' : pct >= 50 ? '#eab308' : '#f87171';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <span className="text-xs font-medium w-8 text-right" style={{ color }}>{pct}%</span>
    </div>
  );
}

export default function KnowledgeEngine() {
  const [liveStats, setLiveStats] = useState<LiveStats | null>(null);

  useEffect(() => {
    fetch('/api/stats')
      .then((r) => r.json())
      .then((data) => {
        setLiveStats({
          clubs: data.clubs ?? 0,
          stadiums: data.stadiums ?? 0,
          competitions: data.competitions ?? 0,
        });
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex flex-col gap-7">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white mb-2">Football Knowledge Engine</h1>
        <p className="text-gray-400 text-base">The intelligence layer that powers Clubera</p>
      </div>

      {/* Capability cards */}
      <div className="grid grid-cols-3 gap-4">
        {CAPABILITIES.map((cap) => (
          <div key={cap.title} className="bg-[#111837] border border-white/10 rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-3xl">{cap.icon}</span>
              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE[cap.status]}`}>
                {cap.status}
              </span>
            </div>
            <div>
              <h3 className="text-white font-semibold text-base mb-1">{cap.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{cap.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Data Pipeline */}
      <div className="bg-[#111837] border border-white/10 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-4">Data Pipeline</h3>
        <div className="flex items-center gap-0 overflow-x-auto">
          {PIPELINE_STEPS.map((step, i) => (
            <div key={step.label} className="flex items-center flex-shrink-0">
              <div className="flex flex-col items-center">
                <div className="bg-[#0b1020] border border-white/10 rounded-lg px-4 py-2.5 text-center min-w-[100px] hover:border-green-500/30 transition-colors">
                  <div className="text-xl mb-1">{step.icon}</div>
                  <div className="text-xs font-medium text-gray-300 whitespace-nowrap">{step.label}</div>
                </div>
              </div>
              {i < PIPELINE_STEPS.length - 1 && (
                <div className="flex items-center mx-1 flex-shrink-0">
                  <div className="w-4 h-px bg-white/20" />
                  <svg className="w-3 h-3 text-gray-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 3l7 7-7 7V3z" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Knowledge Graph + Source Coverage side by side */}
      <div className="grid grid-cols-2 gap-4">
        {/* Knowledge Graph */}
        <div className="bg-[#111837] border border-white/10 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Knowledge Graph Preview</h3>
          <div className="flex justify-center">
            <svg viewBox="0 0 430 340" className="w-full max-w-sm" style={{ maxHeight: '220px' }}>
              {/* Edges */}
              {GRAPH_EDGES.map((edge, i) => {
                const a = getNode(edge.from);
                const b = getNode(edge.to);
                return (
                  <line
                    key={i}
                    x1={a.x} y1={a.y}
                    x2={b.x} y2={b.y}
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="1.5"
                  />
                );
              })}

              {/* Nodes */}
              {GRAPH_NODES.map((node) => {
                const lines = node.label.split('\n');
                return (
                  <g key={node.id}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.r}
                      fill={node.color}
                      stroke={node.id === 'bundesliga' ? '#22c55e' : 'rgba(255,255,255,0.15)'}
                      strokeWidth={node.id === 'bundesliga' ? 2 : 1}
                    />
                    {lines.length === 1 ? (
                      <text
                        x={node.x} y={node.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={node.textColor}
                        fontSize={node.fontSize}
                        fontWeight={node.bold ? 'bold' : 'normal'}
                        fontFamily="Inter, sans-serif"
                      >
                        {node.label}
                      </text>
                    ) : (
                      lines.map((line, li) => (
                        <text
                          key={li}
                          x={node.x}
                          y={node.y + (li - (lines.length - 1) / 2) * (node.fontSize + 1)}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={node.textColor}
                          fontSize={node.fontSize}
                          fontWeight={node.bold ? 'bold' : 'normal'}
                          fontFamily="Inter, sans-serif"
                        >
                          {line}
                        </text>
                      ))
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
          <p className="text-xs text-gray-500 text-center mt-2">
            Sample knowledge graph for Bundesliga
          </p>
        </div>

        {/* Source Coverage */}
        <div className="bg-[#111837] border border-white/10 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Source Coverage</h3>
          <div className="rounded-xl border border-white/10 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/3">
                  <th className="text-left py-2 px-3 text-xs text-gray-400 font-medium">Source</th>
                  <th className="text-left py-2 px-3 text-xs text-gray-400 font-medium">Count</th>
                  <th className="text-left py-2 px-3 text-xs text-gray-400 font-medium">Frequency</th>
                  <th className="text-left py-2 px-3 text-xs text-gray-400 font-medium w-32">Coverage</th>
                </tr>
              </thead>
              <tbody>
                {SOURCE_TABLE.map((row) => (
                  <tr key={row.source} className="border-b border-white/5 last:border-0 hover:bg-white/3">
                    <td className="py-2.5 px-3 text-gray-200 whitespace-nowrap">{row.source}</td>
                    <td className="py-2.5 px-3 text-gray-400 whitespace-nowrap">{row.count}</td>
                    <td className="py-2.5 px-3 text-gray-400">{row.frequency}</td>
                    <td className="py-2.5 px-3">
                      <CoverageBar pct={row.coverage} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Live DB stats */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { label: 'Clubs',        value: liveStats?.clubs },
              { label: 'Competitions', value: liveStats?.competitions },
              { label: 'Stadiums',     value: liveStats?.stadiums },
            ].map((s) => (
              <div key={s.label} className="bg-white/5 rounded-lg p-2 text-center">
                <div className="text-base font-bold text-white">
                  {liveStats == null ? (
                    <span className="inline-block w-8 h-4 bg-white/10 rounded animate-pulse" />
                  ) : (
                    (s.value ?? 0).toLocaleString()
                  )}
                </div>
                <div className="text-[10px] text-gray-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
