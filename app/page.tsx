'use client';

import { useState } from 'react';
import { ViewType } from '@/lib/types';
import Sidebar from '@/components/Sidebar';
import ExecutiveDashboard from '@/components/ExecutiveDashboard';
import MappingStudio from '@/components/MappingStudio';
import CountryDashboard from '@/components/CountryDashboard';
import AIDiscoveryCenter from '@/components/AIDiscoveryCenter';
import KnowledgeEngine from '@/components/KnowledgeEngine';
import QualityCenter from '@/components/QualityCenter';
import GlobalMap from '@/components/GlobalMap';
import AnalyticsDashboard from '@/components/AnalyticsDashboard';
import SettingsPage from '@/components/SettingsPage';
import SearchModal from '@/components/SearchModal';
import SearchClubModal from '@/components/SearchClubModal';
import PilotDashboard from '@/components/PilotDashboard';
import HierarchyBrowser from '@/components/HierarchyBrowser';
import PeopleGraph from '@/components/PeopleGraph';
import AuditHistory from '@/components/AuditHistory';
import ClubClaimsPanel from '@/components/ClubClaimsPanel';
import SourceRegistry from '@/components/SourceRegistry';
import RolesManager from '@/components/RolesManager';
import MatchesManager from '@/components/MatchesManager';
import StandingsManager from '@/components/StandingsManager';
import FootballMapperAgent from '@/components/FootballMapperAgent';
import ClubManagerAgent from '@/components/ClubManagerAgent';

const VIEW_META: Record<ViewType, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Executive Dashboard',
    subtitle: 'Global overview of all football data',
  },
  mapping: {
    title: 'Mapping Studio',
    subtitle: 'Discover and map competitions worldwide',
  },
  discovery: {
    title: 'AI Discovery Center',
    subtitle: 'Autonomous data discovery agents',
  },
  countries: {
    title: 'Country Packs',
    subtitle: 'Track mapping progress by country',
  },
  knowledge: {
    title: 'Knowledge Engine',
    subtitle: 'Football data intelligence layer',
  },
  quality: {
    title: 'Quality Center',
    subtitle: 'Data quality issues and reviews',
  },
  map: {
    title: 'Global Map',
    subtitle: 'Visual mapping coverage by country',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Data growth and discovery metrics',
  },
  hierarchy: {
    title: 'Hierarchy Browser',
    subtitle: 'Country → Federation → Association → League → Club',
  },
  people: {
    title: 'People Graph',
    subtitle: 'Πρόσωπα, ρόλοι & ιστορικό στην ιεραρχία',
  },
  audit: {
    title: 'Audit History',
    subtitle: 'Ιστορικό εγκρίσεων, απορρίψεων & αλλαγών',
  },
  claims: {
    title: 'Club Claims',
    subtitle: 'Αιτήματα ανάληψης συλλόγου από χρήστες',
  },
  sources: {
    title: 'Source Registry',
    subtitle: 'Προέλευση & εμπιστοσύνη δεδομένων ανά σύλλογο',
  },
  roles: {
    title: 'Roles & Permissions',
    subtitle: 'Διαχείριση ρόλων χρηστών: Super Admin → Country Admin → Assoc Admin → Club Admin → Fan',
  },
  matches: {
    title: 'Matches',
    subtitle: 'Διαχείριση αγώνων — αποτελέσματα, live score, ρόστερ',
  },
  standings: {
    title: 'Βαθμολογία',
    subtitle: 'Βαθμολογίες ανά διοργάνωση & όμιλο — Groups, Standings, Zones',
  },
  mapper: {
    title: 'Football Mapper Agent',
    subtitle: 'Αυτόνομος AI agent — χαρτογραφεί χώρες, ενώσεις & ομάδες από επίσημες πηγές',
  },
  'club-manager': {
    title: 'Club Manager AI',
    subtitle: 'Εντοπίζει ελλιπή στοιχεία συλλόγων & προτείνει συμπλήρωση μέσω AI',
  },
  pilot: {
    title: 'ΕΠΣ Αθηνών Pilot',
    subtitle: 'Δοκιμαστικό mapping ΕΠΣ Αθηνών',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Configuration and user preferences',
  },
};

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9.5 9.5L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function Page() {
  const [view, setView] = useState<ViewType>('dashboard');
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedClub, setSelectedClub] = useState<{ id: string; name: string } | null>(null);

  const { title, subtitle } = VIEW_META[view];

  function renderView() {
    switch (view) {
      case 'dashboard':
        return <ExecutiveDashboard />;
      case 'mapping':
        return <MappingStudio />;
      case 'discovery':
        return <AIDiscoveryCenter onNavigate={(v) => setView(v as ViewType)} />;
      case 'countries':
        return <CountryDashboard onNavigate={(v) => setView(v as ViewType)} />;
      case 'knowledge':
        return <KnowledgeEngine />;
      case 'quality':
        return <QualityCenter />;
      case 'map':
        return <GlobalMap />;
      case 'analytics':
        return <AnalyticsDashboard />;
      case 'hierarchy':
        return <HierarchyBrowser />;
      case 'people':
        return <PeopleGraph />;
      case 'audit':
        return <AuditHistory />;
      case 'claims':
        return <ClubClaimsPanel />;
      case 'sources':
        return <SourceRegistry />;
      case 'roles':
        return <RolesManager />;
      case 'matches':
        return <MatchesManager />;
      case 'standings':
        return <StandingsManager />;
      case 'mapper':
        return <FootballMapperAgent />;
      case 'club-manager':
        return <ClubManagerAgent />;
      case 'pilot':
        return <PilotDashboard />;
      case 'settings':
        return <SettingsPage />;
      default:
        return null;
    }
  }

  return (
    <div
      className="h-screen flex bg-[#0b1020] text-white overflow-hidden"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      <Sidebar currentView={view} onViewChange={setView} />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="border-b border-white/5 px-4 md:px-6 py-3 flex items-center justify-between bg-[#0b1020]/80 shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile logo */}
            <div className="md:hidden flex items-center justify-center rounded-lg bg-[#22c55e] text-black font-black text-sm w-7 h-7">
              C
            </div>
            <div>
              <h1 className="text-sm md:text-base font-semibold text-white leading-tight">{title}</h1>
              <p className="hidden sm:block text-xs text-white/40 mt-0.5">{subtitle}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-white/10 text-white/50 hover:text-white/80 hover:border-white/20 text-xs transition-colors"
            >
              <SearchIcon />
              <span className="hidden sm:inline">Search</span>
            </button>
          </div>
        </header>

        {/* Main content — extra bottom padding on mobile for the bottom nav */}
        <main className="flex-1 overflow-y-auto p-3 md:p-6 pb-20 md:pb-6">{renderView()}</main>
      </div>

      {searchOpen && (
        <SearchModal
          onClose={() => setSearchOpen(false)}
          onClubSelect={(id, name) => { setSearchOpen(false); setSelectedClub({ id, name }); }}
        />
      )}
      {selectedClub && (
        <SearchClubModal
          clubId={selectedClub.id}
          clubName={selectedClub.name}
          onClose={() => setSelectedClub(null)}
        />
      )}
    </div>
  );
}
