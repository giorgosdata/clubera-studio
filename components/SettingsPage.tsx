'use client';

import { useState, useEffect } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

type Section = 'general' | 'database' | 'apikeys' | 'about';

interface GeneralSettings {
  studioName: string;
  defaultSeason: string;
  defaultCountry: string;
  language: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const STORAGE_KEY = 'clubera_general_settings';

const DEFAULTS: GeneralSettings = {
  studioName: 'Clubera Studio',
  defaultSeason: '2025-2026',
  defaultCountry: 'Greece',
  language: 'English',
};

const COUNTRIES = ['Greece', 'Germany', 'Italy', 'Spain', 'France'];
const LANGUAGES = ['English', 'Ελληνικά'];

const COLLECTIONS = [
  { name: 'clubs', purpose: 'Club records' },
  { name: 'competitions', purpose: 'Competition records' },
  { name: 'stadiums', purpose: 'Stadium records' },
  { name: 'matches', purpose: 'Match records' },
  { name: 'activity_log', purpose: 'Import activity' },
  { name: 'country_notes', purpose: 'Country pack notes' },
];

const NAV_ITEMS: { id: Section; label: string; icon: React.ReactNode }[] = [
  {
    id: 'general',
    label: 'General',
    icon: (
      <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
        <path
          d="M7.5 1a6.5 6.5 0 1 0 0 13A6.5 6.5 0 0 0 7.5 1zm0 1.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm0 4.5c-2 0-3 .9-3 1.5v.5h6v-.5c0-.6-1-1.5-3-1.5z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    id: 'database',
    label: 'Database',
    icon: (
      <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
        <ellipse cx="7.5" cy="3.5" rx="5.5" ry="2" stroke="currentColor" strokeWidth="1.2" />
        <path
          d="M2 3.5v4c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2v-4"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M2 7.5v4c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2v-4"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
    ),
  },
  {
    id: 'apikeys',
    label: 'API Keys',
    icon: (
      <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
        <path
          d="M9.5 1a4.5 4.5 0 0 1 1.06 8.87L14 13.3l-1.3 1.3-1-1-1 1-1-1 1-1-1.44-1.44A4.5 4.5 0 1 1 9.5 1zm0 1.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    id: 'about',
    label: 'About',
    icon: (
      <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
        <circle cx="7.5" cy="7.5" r="6.5" stroke="currentColor" strokeWidth="1.2" />
        <path
          d="M7.5 6.5v5M7.5 4.5v.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-xs font-medium text-white/50 uppercase tracking-wider mb-1.5">
      {children}
    </label>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
  readOnly,
}: {
  value: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  readOnly?: boolean;
}) {
  return (
    <input
      type="text"
      value={value}
      readOnly={readOnly}
      placeholder={placeholder}
      onChange={e => onChange?.(e.target.value)}
      className={[
        'w-full px-3 py-2 rounded-lg text-sm border border-white/10 bg-[#0b1020] text-white placeholder-white/20',
        'focus:outline-none focus:border-[#22c55e]/50 focus:ring-1 focus:ring-[#22c55e]/20 transition-colors',
        readOnly ? 'cursor-default text-white/40' : '',
      ].join(' ')}
    />
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full px-3 py-2 rounded-lg text-sm border border-white/10 bg-[#0b1020] text-white focus:outline-none focus:border-[#22c55e]/50 focus:ring-1 focus:ring-[#22c55e]/20 transition-colors appearance-none cursor-pointer"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23ffffff40' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 10px center',
      }}
    >
      {options.map(opt => (
        <option key={opt} value={opt} className="bg-[#111837]">
          {opt}
        </option>
      ))}
    </select>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-[#111837] rounded-xl border border-white/10 overflow-hidden">
      <div className="px-5 py-4 border-b border-white/10">
        <h2 className="text-sm font-semibold text-white">{title}</h2>
      </div>
      <div className="p-5 space-y-5">{children}</div>
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <div
      className={[
        'fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#22c55e] text-black text-sm font-medium shadow-lg transition-all duration-300',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none',
      ].join(' ')}
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path
          d="M2 7l4 4 6-7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {message}
    </div>
  );
}

// ─── Section: General ─────────────────────────────────────────────────────────

function GeneralSection({ onSaved }: { onSaved: () => void }) {
  const [settings, setSettings] = useState<GeneralSettings>(DEFAULTS);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setSettings({ ...DEFAULTS, ...JSON.parse(stored) });
    } catch {
      // ignore
    }
  }, []);

  function set<K extends keyof GeneralSettings>(key: K, value: GeneralSettings[K]) {
    setSettings(prev => ({ ...prev, [key]: value }));
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
    onSaved();
  }

  return (
    <SectionCard title="General Settings">
      <div>
        <Label>Studio Name</Label>
        <TextInput
          value={settings.studioName}
          onChange={v => set('studioName', v)}
          placeholder="Clubera Studio"
        />
      </div>
      <div>
        <Label>Default Season</Label>
        <TextInput
          value={settings.defaultSeason}
          onChange={v => set('defaultSeason', v)}
          placeholder="2025-2026"
        />
      </div>
      <div>
        <Label>Default Country</Label>
        <Select
          value={settings.defaultCountry}
          onChange={v => set('defaultCountry', v)}
          options={COUNTRIES}
        />
      </div>
      <div>
        <Label>Language</Label>
        <Select
          value={settings.language}
          onChange={v => set('language', v)}
          options={LANGUAGES}
        />
      </div>
      <div className="pt-1">
        <button
          onClick={save}
          className="px-4 py-2 rounded-lg bg-[#22c55e] hover:bg-[#16a34a] text-black text-sm font-semibold transition-colors"
        >
          Save Changes
        </button>
      </div>
    </SectionCard>
  );
}

// ─── Section: Database ────────────────────────────────────────────────────────

function DatabaseSection() {
  return (
    <div className="space-y-4">
      <SectionCard title="Firebase Connection">
        <div>
          <Label>Firebase Project</Label>
          <TextInput value="clubera-app" readOnly />
        </div>
        <div>
          <Label>Connection Status</Label>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 bg-[#0b1020]">
            <span className="w-2 h-2 rounded-full bg-[#22c55e] shadow-[0_0_6px_#22c55e]" />
            <span className="text-sm text-[#22c55e] font-medium">Connected</span>
          </div>
        </div>
        <div>
          <Label>Firestore Region</Label>
          <TextInput value="us-east1" readOnly />
        </div>
      </SectionCard>

      <SectionCard title="Collections">
        <div className="overflow-hidden rounded-lg border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-[#0b1020]/60">
                <th className="px-4 py-2.5 text-left text-xs font-medium text-white/40 uppercase tracking-wider">
                  Collection
                </th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-white/40 uppercase tracking-wider">
                  Purpose
                </th>
              </tr>
            </thead>
            <tbody>
              {COLLECTIONS.map((col, i) => (
                <tr
                  key={col.name}
                  className={[
                    'border-b border-white/5 last:border-0',
                    i % 2 === 0 ? '' : 'bg-white/[0.02]',
                  ].join(' ')}
                >
                  <td className="px-4 py-2.5">
                    <code className="text-[#22c55e] font-mono text-xs bg-[#22c55e]/10 px-1.5 py-0.5 rounded">
                      {col.name}
                    </code>
                  </td>
                  <td className="px-4 py-2.5 text-white/60">{col.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

// ─── Section: API Keys ────────────────────────────────────────────────────────

function ApiKeyField({
  label,
  placeholder,
  storageKey,
}: {
  label: string;
  placeholder: string;
  storageKey: string;
}) {
  const [value, setValue] = useState('');
  const [show, setShow] = useState(false);

  const configured = value.trim().length > 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <span
          className={[
            'text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider',
            configured
              ? 'bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/30'
              : 'bg-red-500/15 text-red-400 border border-red-500/30',
          ].join(' ')}
        >
          {configured ? 'Configured' : 'Not configured'}
        </span>
      </div>
      <div className="relative flex gap-2">
        <div className="relative flex-1">
          <input
            type={show ? 'text' : 'password'}
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder={placeholder}
            className="w-full px-3 py-2 pr-10 rounded-lg text-sm border border-white/10 bg-[#0b1020] text-white placeholder-white/20 focus:outline-none focus:border-[#22c55e]/50 focus:ring-1 focus:ring-[#22c55e]/20 transition-colors font-mono"
          />
          <button
            type="button"
            onClick={() => setShow(s => !s)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
          >
            {show ? (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M1 7s2-4 6-4 6 4 6 4-2 4-6 4-6-4-6-4z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <circle cx="7" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                <path d="M2 2l10 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M1 7s2-4 6-4 6 4 6 4-2 4-6 4-6-4-6-4z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <circle cx="7" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            )}
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            /* UI only — keys go via Vercel CLI */
          }}
          className="px-3 py-2 rounded-lg border border-white/10 text-white/50 text-xs hover:border-white/20 hover:text-white/70 transition-colors whitespace-nowrap"
        >
          Save
        </button>
      </div>
    </div>
  );
}

function ApiKeysSection() {
  return (
    <div className="space-y-4">
      <SectionCard title="AI Provider Keys">
        <ApiKeyField
          label="Anthropic API Key"
          placeholder="sk-ant-..."
          storageKey="ANTHROPIC_API_KEY"
        />
        <ApiKeyField
          label="Tavily API Key"
          placeholder="tvly-..."
          storageKey="TAVILY_API_KEY"
        />
      </SectionCard>

      <div className="flex items-start gap-3 px-4 py-3 rounded-lg border border-[#eab308]/20 bg-[#eab308]/5">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          className="shrink-0 mt-0.5 text-[#eab308]"
        >
          <path
            d="M8 1.5a6.5 6.5 0 1 0 0 13A6.5 6.5 0 0 0 8 1.5zM8 6v4M8 11.5v.5"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
        <p className="text-xs text-white/50 leading-relaxed">
          API keys are stored as{' '}
          <span className="text-white/70 font-medium">Vercel environment variables</span> and never
          exposed to the browser. Add them via the Vercel dashboard or{' '}
          <code className="text-[#22c55e] font-mono bg-[#22c55e]/10 px-1 rounded">
            vercel env add
          </code>{' '}
          in the CLI.
        </p>
      </div>
    </div>
  );
}

// ─── Section: About ───────────────────────────────────────────────────────────

function AboutSection() {
  return (
    <div className="space-y-4">
      <SectionCard title="About Clubera Studio">
        {/* Logo + identity */}
        <div className="flex items-center gap-4 pb-2">
          <div className="w-12 h-12 rounded-xl bg-[#22c55e] flex items-center justify-center shrink-0">
            <span className="text-black font-black text-xl tracking-tighter">C</span>
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Clubera Studio</h3>
            <p className="text-xs text-white/40 mt-0.5">Football Knowledge Engine</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="px-3 py-2.5 rounded-lg bg-[#0b1020] border border-white/10">
            <p className="text-xs text-white/40 mb-0.5">Version</p>
            <p className="text-sm font-semibold text-white">v1.0.0 MVP</p>
          </div>
          <div className="px-3 py-2.5 rounded-lg bg-[#0b1020] border border-white/10">
            <p className="text-xs text-white/40 mb-0.5">Build</p>
            <p className="text-sm font-semibold text-white">Next.js 16 · Firebase · Vercel</p>
          </div>
        </div>

        <div className="px-4 py-3 rounded-lg border border-[#eab308]/20 bg-[#eab308]/5 text-center">
          <p className="text-sm font-semibold text-[#eab308] italic">"The Right to Dream"</p>
        </div>
      </SectionCard>

      <SectionCard title="Roadmap">
        <div className="space-y-3">
          {[
            {
              icon: '✅',
              phase: 'Phase 1',
              label: 'Core Mapping, Manual Verification, Dashboard',
              status: 'done' as const,
            },
            {
              icon: '🔄',
              phase: 'Phase 2',
              label: 'AI Discovery, Quality Center, Activity Feed',
              status: 'active' as const,
            },
            {
              icon: '⏳',
              phase: 'Phase 3',
              label: 'Global Map Intelligence, Knowledge Graph, Analytics',
              status: 'pending' as const,
            },
          ].map(item => (
            <div
              key={item.phase}
              className={[
                'flex items-start gap-3 px-4 py-3 rounded-lg border',
                item.status === 'done'
                  ? 'border-[#22c55e]/20 bg-[#22c55e]/5'
                  : item.status === 'active'
                    ? 'border-[#eab308]/20 bg-[#eab308]/5'
                    : 'border-white/10 bg-white/[0.02]',
              ].join(' ')}
            >
              <span className="text-base leading-none mt-0.5">{item.icon}</span>
              <div>
                <p
                  className={[
                    'text-xs font-semibold uppercase tracking-wider mb-0.5',
                    item.status === 'done'
                      ? 'text-[#22c55e]'
                      : item.status === 'active'
                        ? 'text-[#eab308]'
                        : 'text-white/30',
                  ].join(' ')}
                >
                  {item.phase}
                </p>
                <p className="text-sm text-white/70">{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function SettingsPage() {
  const [active, setActive] = useState<Section>('general');
  const [toast, setToast] = useState(false);

  function showToast() {
    setToast(true);
    setTimeout(() => setToast(false), 2000);
  }

  function renderContent() {
    switch (active) {
      case 'general':
        return <GeneralSection onSaved={showToast} />;
      case 'database':
        return <DatabaseSection />;
      case 'apikeys':
        return <ApiKeysSection />;
      case 'about':
        return <AboutSection />;
    }
  }

  return (
    <>
      <div className="flex gap-6 h-full" style={{ fontFamily: 'Inter, sans-serif' }}>
        {/* Left sidebar nav */}
        <aside className="w-44 shrink-0">
          <nav className="space-y-0.5 sticky top-0">
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => setActive(item.id)}
                className={[
                  'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left transition-colors',
                  active === item.id
                    ? 'bg-[#22c55e]/10 text-[#22c55e] font-medium'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/5',
                ].join(' ')}
              >
                <span
                  className={[
                    'shrink-0',
                    active === item.id ? 'text-[#22c55e]' : 'text-white/30',
                  ].join(' ')}
                >
                  {item.icon}
                </span>
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Right content */}
        <div className="flex-1 min-w-0 max-w-2xl">{renderContent()}</div>
      </div>

      <Toast message="Saved ✓" visible={toast} />
    </>
  );
}
