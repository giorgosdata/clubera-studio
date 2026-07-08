'use client';
import { useState } from 'react';

interface Agent {
  id: string;
  name: string;
  description: string;
}

const AGENTS: Agent[] = [
  { id: 'federation',   name: 'Federation Agent',   description: 'Discovers national federation details, contacts and official websites' },
  { id: 'association',  name: 'Association Agent',   description: 'Maps regional associations and their competition structure' },
  { id: 'competition',  name: 'Competition Agent',   description: 'Finds competitions, seasons and league formats' },
  { id: 'club',         name: 'Club Agent',          description: 'Discovers clubs from official FA databases, Wikipedia and club websites' },
  { id: 'stadium',      name: 'Stadium Agent',       description: 'Finds stadium names, capacities and coordinates' },
  { id: 'contact',      name: 'Contact Agent',       description: 'Extracts official emails, phones and social media profiles' },
  { id: 'website',      name: 'Website Agent',       description: 'Validates and catalogues official club and competition websites' },
  { id: 'logo',         name: 'Logo Agent',          description: 'Finds and verifies official club badge images' },
  { id: 'duplicate',    name: 'Duplicate Agent',     description: 'Detects and flags duplicate records across the database' },
  { id: 'verification', name: 'Verification Agent',  description: 'Cross-checks data across multiple sources for accuracy' },
  { id: 'translation',  name: 'Translation Agent',   description: 'Translates club names and locations to local languages' },
];

interface Props {
  onNavigate?: (view: string) => void;
}

export default function AIDiscoveryCenter({ onNavigate }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = AGENTS.find((a) => a.id === selectedId) ?? null;

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Summary bar */}
      <div className="flex items-center justify-between bg-[#111837] rounded-xl px-4 py-3 border border-white/10">
        <div className="text-sm text-gray-300">
          <span className="font-medium text-white">11 agents ready</span>
          <span className="text-gray-500 mx-2">·</span>
          <span>0 running</span>
          <span className="text-gray-500 mx-2">·</span>
          <span className="text-gray-500">Last discovery: never</span>
        </div>
        <button
          onClick={() => onNavigate?.('mapping')}
          className="px-4 py-1.5 rounded-lg bg-[#eab308] text-black text-sm font-semibold hover:bg-yellow-400 transition-colors"
        >
          Run Discovery →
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
                <span className="h-2 w-2 rounded-full flex-shrink-0 mt-1.5 bg-gray-500" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{agent.name}</div>
                  <div className="text-xs mt-0.5 text-gray-500">Ready</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: detail panel */}
        <div className="flex-1 bg-[#111837] rounded-xl border border-white/10 flex flex-col overflow-y-auto">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center text-center p-12">
              <div>
                <p className="text-5xl mb-4">🤖</p>
                <p className="text-xl font-bold mb-2">Select an agent to view details</p>
                <p className="text-white/40 text-sm max-w-xs">
                  Agents run automatically during discovery. Click <strong className="text-white/60">Run Discovery →</strong> to start a new session in the Mapping Studio.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-5 flex flex-col gap-5">
              {/* Header */}
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-semibold text-white">{selected.name}</h2>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-white/5 text-gray-400 border border-white/10">
                  READY
                </span>
              </div>

              {/* Description */}
              <p className="text-gray-300 text-sm leading-relaxed">{selected.description}</p>

              {/* Info note */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-sm text-gray-400">
                This agent runs automatically during discovery. No manual action required.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
