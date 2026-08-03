'use client';

import { ViewType } from '@/lib/types';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (v: ViewType) => void;
}

interface NavItem {
  view: ViewType;
  label: string;
  icon: React.ReactNode;
}

function IconGrid() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconMapPin() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 1C5.79 1 4 2.79 4 5c0 3.25 4 9 4 9s4-5.75 4-9c0-2.21-1.79-4-4-4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="8" cy="5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconSparkles() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 1l1.5 4.5L14 7l-4.5 1.5L8 13l-1.5-4.5L2 7l4.5-1.5L8 1z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M13 1l.5 1.5L15 3l-1.5.5L13 5l-.5-1.5L11 3l1.5-.5L13 1z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function IconFlag() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 2v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M3 2h9l-2.5 3.5L12 9H3V2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function IconBrain() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="5" cy="5" r="1.5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="11" cy="5" r="1.5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="5" cy="11" r="1.5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="11" cy="11" r="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M6.5 5h3M5 6.5v3M11 6.5v3M6.5 11h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function IconShieldCheck() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 1L2 3.5v4C2 11 5 13.5 8 15c3-1.5 6-4 6-7.5v-4L8 1z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M5.5 8l2 2 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconGlobe() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M1.5 8h13M8 1.5C6.5 4 5.5 6 5.5 8s1 4 2.5 6.5M8 1.5C9.5 4 10.5 6 10.5 8s-1 4-2.5 6.5" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function IconBarChart() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="9" width="3" height="5" rx="0.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="6.5" y="5" width="3" height="9" rx="0.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="11" y="2" width="3" height="12" rx="0.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconGear() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconBeaker() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 1v5.5L2.5 13a1 1 0 00.9 1.5h9.2a1 1 0 00.9-1.5L10 6.5V1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 1h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="6" cy="11" r="0.75" fill="currentColor" />
      <circle cx="9" cy="12.5" r="0.75" fill="currentColor" />
    </svg>
  );
}

function IconPeople() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="6" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M1 14c0-2.76 2.24-5 5-5s5 2.24 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="5" r="1.8" stroke="currentColor" strokeWidth="1.3" />
      <path d="M15 13c0-1.93-1.34-3.56-3.17-3.93" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function IconClipboard() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="2" width="10" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 2v1a1 1 0 001 1h2a1 1 0 001-1V2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5.5 7h5M5.5 10h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function IconTag() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8.5 1.5L14 7l-6 6.5-5.5-5.5V2.5h5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="5" cy="5" r="1" fill="currentColor" />
    </svg>
  );
}

function IconShield() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 1.5L2.5 4v4.5C2.5 11.5 5 13.5 8 15c3-1.5 5.5-3.5 5.5-6.5V4L8 1.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M5.5 8.5L7 10l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconKey() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="6" cy="6.5" r="3.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8.5 9l5 5M11 11.5l1.5 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconTrophy() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 2h8v5a4 4 0 01-8 0V2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M4 4H2a2 2 0 002 3M12 4h2a2 2 0 01-2 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M8 10v3M5.5 13h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function IconRobot() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="5" width="12" height="9" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M8 2v3M6 2h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="5.5" cy="9" r="1" fill="currentColor"/>
      <circle cx="10.5" cy="9" r="1" fill="currentColor"/>
      <path d="M5.5 11.5h5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  );
}

function IconCalendar() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1.5" y="3" width="13" height="11.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 1.5V4M11 1.5V4M1.5 7h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="4.5" y="9" width="2" height="2" rx="0.5" fill="currentColor" />
      <rect x="7" y="9" width="2" height="2" rx="0.5" fill="currentColor" />
      <rect x="9.5" y="9" width="2" height="2" rx="0.5" fill="currentColor" />
    </svg>
  );
}

function IconSitemap() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="5.5" y="1" width="5" height="3.5" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="1" y="11.5" width="4" height="3.5" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="6" y="11.5" width="4" height="3.5" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="11" y="11.5" width="4" height="3.5" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.5v3M8 7.5H3v4M8 7.5h5v4M8 7.5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

const NAV_ITEMS: NavItem[] = [
  { view: 'dashboard', label: 'Dashboard', icon: <IconGrid /> },
  { view: 'mapping', label: 'Mapping Studio', icon: <IconMapPin /> },
  { view: 'discovery', label: 'AI Discovery', icon: <IconSparkles /> },
  { view: 'countries', label: 'Country Packs', icon: <IconFlag /> },
  { view: 'knowledge', label: 'Knowledge Engine', icon: <IconBrain /> },
  { view: 'quality', label: 'Quality Center', icon: <IconShieldCheck /> },
  { view: 'map', label: 'Global Map', icon: <IconGlobe /> },
  { view: 'analytics', label: 'Analytics', icon: <IconBarChart /> },
  { view: 'hierarchy', label: 'Hierarchy Browser', icon: <IconSitemap /> },
  { view: 'people', label: 'People Graph', icon: <IconPeople /> },
  { view: 'audit', label: 'Audit History', icon: <IconClipboard /> },
  { view: 'claims', label: 'Club Claims', icon: <IconShield /> },
  { view: 'sources', label: 'Source Registry', icon: <IconTag /> },
  { view: 'roles', label: 'Roles & Permissions', icon: <IconKey /> },
  { view: 'matches', label: 'Matches', icon: <IconCalendar /> },
  { view: 'standings', label: 'Βαθμολογία', icon: <IconTrophy /> },
  { view: 'mapper', label: 'Football Mapper', icon: <IconRobot /> },
  { view: 'club-manager', label: 'Club Manager AI', icon: <IconRobot /> },
  { view: 'pilot', label: 'ΕΠΣ Αθηνών Pilot', icon: <IconBeaker /> },
  { view: 'settings', label: 'Settings', icon: <IconGear /> },
];

export default function Sidebar({ currentView, onViewChange }: SidebarProps) {
  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex flex-col shrink-0 border-r border-white/5 bg-[#070d1a] w-60 min-h-screen">
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/5">
          <div
            className="flex items-center justify-center rounded-lg bg-[#22c55e] text-black font-black text-lg"
            style={{ width: 36, height: 36, lineHeight: 1 }}
          >
            C
          </div>
          <div>
            <div className="text-white font-bold text-sm leading-tight">Clubera Studio</div>
            <div className="text-white/30 text-[10px] leading-tight mt-0.5">Football Knowledge Engine</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 flex flex-col gap-0.5">
          {NAV_ITEMS.map(({ view, label, icon }) => {
            const isActive = currentView === view;
            return (
              <button
                key={view}
                onClick={() => onViewChange(view)}
                className={[
                  'flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm transition-colors text-left',
                  isActive
                    ? 'bg-white/5 text-white border-l-2 border-[#22c55e] pl-[10px]'
                    : 'text-white/40 hover:text-white/70 hover:bg-white/5 border-l-2 border-transparent pl-[10px]',
                ].join(' ')}
              >
                <span className="shrink-0">{icon}</span>
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-5 py-4 border-t border-white/5">
          <span className="text-white/20 text-[10px]">v1.0 MVP</span>
        </div>
      </aside>

      {/* ── Mobile bottom nav ── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#070d1a] border-t border-white/10 flex items-center justify-around px-1 pb-safe">
        {NAV_ITEMS.map(({ view, label, icon }) => {
          const isActive = currentView === view;
          return (
            <button
              key={view}
              onClick={() => onViewChange(view)}
              className={[
                'flex flex-col items-center gap-0.5 px-2 py-2 min-w-0 transition-colors',
                isActive ? 'text-[#22c55e]' : 'text-white/30',
              ].join(' ')}
            >
              <span className="shrink-0">{icon}</span>
              <span className="text-[9px] leading-tight truncate max-w-[48px]">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
