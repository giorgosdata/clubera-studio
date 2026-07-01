'use client';
import { useState } from 'react';

type AgentStatus = 'running' | 'completed' | 'ready' | 'failed' | 'needs_review';

interface Agent {
  id: string;
  name: string;
  status: AgentStatus;
}

const AGENTS: Agent[] = [
  { id: 'federation', name: 'Federation Agent', status: 'completed' },
  { id: 'association', name: 'Association Agent', status: 'completed' },
  { id: 'competition', name: 'Competition Agent', status: 'running' },
  { id: 'club', name: 'Club Agent', status: 'running' },
  { id: 'stadium', name: 'Stadium Agent', status: 'ready' },
  { id: 'contact', name: 'Contact Agent', status: 'running' },
  { id: 'website', name: 'Website Agent', status: 'completed' },
  { id: 'logo', name: 'Logo Agent', status: 'completed' },
  { id: 'duplicate', name: 'Duplicate Agent', status: 'running' },
  { id: 'verification', name: 'Verification Agent', status: 'ready' },
  { id: 'translation', name: 'Translation Agent', status: 'ready' },
];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    running: 'bg-green-500/20 text-green-400 border border-green-500/30',
    completed: 'bg-green-900/40 text-green-300 border border-green-700/30',
    ready: 'bg-white/5 text-gray-400 border border-white/10',
    failed: 'bg-red-500/20 text-red-400 border border-red-500/30',
    needs_review: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
    discovered: 'bg-green-500/20 text-green-400 border border-green-500/30',
  };
  const label: Record<string, string> = {
    running: 'Running',
    completed: 'Completed',
    ready: 'Ready',
    failed: 'Failed',
    needs_review: 'Needs Review',
    discovered: 'Discovered',
  };
  const cls = map[status] ?? 'bg-white/5 text-gray-400 border border-white/10';
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {label[status] ?? status}
    </span>
  );
}

function AgentStatusDot({ status }: { status: AgentStatus }) {
  if (status === 'running') {
    return (
      <span className="relative flex h-2 w-2 flex-shrink-0 mt-0.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
      </span>
    );
  }
  const colorMap: Record<string, string> = {
    completed: 'bg-green-500',
    ready: 'bg-gray-500',
    failed: 'bg-red-500',
    needs_review: 'bg-yellow-500',
  };
  return <span className={`h-2 w-2 rounded-full flex-shrink-0 mt-0.5 ${colorMap[status] ?? 'bg-gray-500'}`} />;
}

function ClubAgentDetail() {
  const clubs = [
    { name: 'A.F.C. Example Club', confidence: 96, status: 'discovered' },
    { name: 'Sporting Example', confidence: 91, status: 'discovered' },
    { name: 'Union Test Club', confidence: 89, status: 'discovered' },
    { name: 'Real Sample FC', confidence: 84, status: 'needs_review' },
    { name: 'Atletico Mock', confidence: 71, status: 'needs_review' },
  ];
  const logLines = [
    '[14:23:01] Searching FIFA database...',
    '[14:23:03] Found 248 clubs in Germany/Bayern',
    '[14:23:05] Cross-referencing Wikipedia...',
    '[14:23:08] Checking for duplicates...',
    '[14:23:11] Confidence scoring complete',
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-white">Club Agent</h2>
          <StatusBadge status="running" />
        </div>
        <button className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 text-sm font-medium hover:bg-red-500/30 transition-colors">
          Stop
        </button>
      </div>

      {/* Progress */}
      <div>
        <div className="flex justify-between text-sm mb-1.5">
          <span className="text-gray-400">Progress</span>
          <span className="text-green-400 font-medium">68%</span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full transition-all"
            style={{ width: '68%' }}
          />
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Discovered', value: '1,248' },
          { label: 'New Records', value: '842' },
          { label: 'Duplicates Found', value: '126' },
        ].map((s) => (
          <div key={s.label} className="bg-white/5 rounded-xl p-4 border border-white/5 text-center">
            <div className="text-2xl font-bold text-white">{s.value}</div>
            <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Confidence Average */}
      <div className="flex items-center gap-4 bg-white/5 rounded-xl p-4 border border-white/5">
        <div className="relative w-14 h-14 flex-shrink-0">
          <svg viewBox="0 0 36 36" className="w-14 h-14 -rotate-90">
            <circle cx="18" cy="18" r="15" fill="none" stroke="#ffffff0d" strokeWidth="3" />
            <circle
              cx="18" cy="18" r="15" fill="none"
              stroke="#22c55e" strokeWidth="3"
              strokeDasharray={`${87 * 0.942} ${100 * 0.942}`}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-green-400">87%</span>
        </div>
        <div>
          <div className="text-sm font-medium text-white">Confidence Average</div>
          <div className="text-xs text-gray-400 mt-0.5">Based on 1,248 discovered entities</div>
        </div>
      </div>

      {/* Results Preview */}
      <div>
        <div className="text-sm font-medium text-white mb-2">Results Preview</div>
        <div className="rounded-xl border border-white/10 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/3">
                <th className="text-left py-2 px-3 text-xs text-gray-400 font-medium">Club Name</th>
                <th className="text-left py-2 px-3 text-xs text-gray-400 font-medium">Confidence</th>
                <th className="text-left py-2 px-3 text-xs text-gray-400 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {clubs.map((club, i) => (
                <tr key={i} className="border-b border-white/5 last:border-0 hover:bg-white/3 transition-colors">
                  <td className="py-2.5 px-3 text-gray-200">{club.name}</td>
                  <td className="py-2.5 px-3">
                    <span className={`font-medium ${club.confidence >= 85 ? 'text-green-400' : 'text-yellow-400'}`}>
                      {club.confidence}%
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={club.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="mt-2 text-sm text-green-400 hover:text-green-300 transition-colors">
          View All Results →
        </button>
      </div>

      {/* Agent Log */}
      <div>
        <div className="text-sm font-medium text-white mb-2">Agent Log</div>
        <div className="bg-black/40 rounded-xl border border-white/10 p-3 font-mono text-xs text-green-400 space-y-1 max-h-32 overflow-y-auto">
          {logLines.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

function GenericAgentDetail({ agent }: { agent: Agent }) {
  const statsMap: Record<string, { discovered: number; processed: number; errors: number }> = {
    federation: { discovered: 211, processed: 211, errors: 0 },
    association: { discovered: 4328, processed: 4328, errors: 12 },
    competition: { discovered: 18420, processed: 9210, errors: 34 },
    stadium: { discovered: 0, processed: 0, errors: 0 },
    contact: { discovered: 3104, processed: 1552, errors: 8 },
    website: { discovered: 42000, processed: 42000, errors: 156 },
    logo: { discovered: 38200, processed: 38200, errors: 820 },
    duplicate: { discovered: 1840, processed: 920, errors: 2 },
    verification: { discovered: 0, processed: 0, errors: 0 },
    translation: { discovered: 0, processed: 0, errors: 0 },
  };
  const stats = statsMap[agent.id] ?? { discovered: 0, processed: 0, errors: 0 };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-white">{agent.name}</h2>
          <StatusBadge status={agent.status} />
        </div>
        {agent.status === 'ready' && (
          <button className="px-4 py-1.5 rounded-lg bg-[#22c55e] text-black text-sm font-semibold hover:bg-green-400 transition-colors">
            Run Agent
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Discovered', value: stats.discovered.toLocaleString() },
          { label: 'Processed', value: stats.processed.toLocaleString() },
          { label: 'Errors', value: stats.errors.toLocaleString() },
        ].map((s) => (
          <div key={s.label} className="bg-white/5 rounded-xl p-4 border border-white/5 text-center">
            <div className="text-2xl font-bold text-white">{s.value}</div>
            <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {agent.status === 'completed' && (
        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 text-sm text-green-300">
          This agent has completed its last run successfully. Results are available in the database.
        </div>
      )}
      {agent.status === 'ready' && (
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-gray-400">
          This agent is ready to run. Click "Run Agent" to start discovery.
        </div>
      )}
      {agent.status === 'running' && (
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-gray-400">
          <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-2">
            <div className="h-full bg-green-500 rounded-full animate-pulse" style={{ width: '45%' }} />
          </div>
          Agent is currently running…
        </div>
      )}
    </div>
  );
}

export default function AIDiscoveryCenter() {
  const [selectedId, setSelectedId] = useState('club');

  const running = AGENTS.filter((a) => a.status === 'running').length;
  const completed = AGENTS.filter((a) => a.status === 'completed').length;
  const ready = AGENTS.filter((a) => a.status === 'ready').length;

  const selected = AGENTS.find((a) => a.id === selectedId)!;

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Summary bar */}
      <div className="flex items-center justify-between bg-[#111837] rounded-xl px-4 py-3 border border-white/10">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-green-400 font-medium">{running} agents running</span>
          <span className="text-gray-500">·</span>
          <span className="text-gray-300">{completed} completed</span>
          <span className="text-gray-500">·</span>
          <span className="text-gray-400">{ready} ready</span>
          <span className="text-gray-500">·</span>
          <span className="text-gray-500 text-xs">Last run: 2 minutes ago</span>
        </div>
        <button className="px-4 py-1.5 rounded-lg bg-[#eab308] text-black text-sm font-semibold hover:bg-yellow-400 transition-colors">
          Run All Agents
        </button>
      </div>

      {/* Two-panel layout */}
      <div className="flex gap-4 flex-1 min-h-0">
        {/* Left: agent list */}
        <div className="w-64 flex-shrink-0 bg-[#111837] rounded-xl border border-white/10 flex flex-col">
          <div className="px-4 pt-4 pb-2 border-b border-white/10">
            <h3 className="text-sm font-semibold text-white">Discovery Agents</h3>
          </div>
          <div className="overflow-y-auto flex-1 py-1">
            {AGENTS.map((agent) => (
              <button
                key={agent.id}
                onClick={() => setSelectedId(agent.id)}
                className={`w-full flex items-start gap-2.5 px-4 py-2.5 text-left transition-colors ${
                  selectedId === agent.id
                    ? 'bg-white/8 text-white'
                    : 'text-gray-300 hover:bg-white/5'
                }`}
              >
                <AgentStatusDot status={agent.status} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{agent.name}</div>
                  <div className={`text-xs mt-0.5 ${
                    agent.status === 'running' ? 'text-green-400' :
                    agent.status === 'completed' ? 'text-green-600' :
                    agent.status === 'failed' ? 'text-red-400' :
                    agent.status === 'needs_review' ? 'text-yellow-400' :
                    'text-gray-500'
                  }`}>
                    {agent.status === 'running' ? 'Running' :
                     agent.status === 'completed' ? 'Completed' :
                     agent.status === 'failed' ? 'Failed' :
                     agent.status === 'needs_review' ? 'Needs Review' : 'Ready'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: detail panel */}
        <div className="flex-1 bg-[#111837] rounded-xl border border-white/10 p-5 overflow-y-auto">
          {selectedId === 'club' ? (
            <ClubAgentDetail />
          ) : (
            <GenericAgentDetail agent={selected} />
          )}
        </div>
      </div>
    </div>
  );
}
