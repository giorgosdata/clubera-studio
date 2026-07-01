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

  const { title, subtitle } = VIEW_META[view];

  function renderView() {
    switch (view) {
      case 'dashboard':
        return <ExecutiveDashboard />;
      case 'mapping':
        return <MappingStudio />;
      case 'discovery':
        return <AIDiscoveryCenter />;
      case 'countries':
        return <CountryDashboard />;
      case 'knowledge':
        return <KnowledgeEngine />;
      case 'quality':
        return <QualityCenter />;
      case 'map':
        return <GlobalMap />;
      case 'analytics':
        return <AnalyticsDashboard />;
      case 'settings':
        return (
          <div className="flex items-center justify-center h-64 text-white/30 text-sm">
            Settings coming soon
          </div>
        );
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
        <header className="border-b border-white/5 px-6 py-3 flex items-center justify-between bg-[#0b1020]/80 shrink-0">
          <div>
            <h1 className="text-base font-semibold text-white leading-tight">{title}</h1>
            <p className="text-xs text-white/40 mt-0.5">{subtitle}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setView('settings')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-white/10 text-white/50 hover:text-white/80 hover:border-white/20 text-xs transition-colors"
            >
              <SearchIcon />
              Search
            </button>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6">{renderView()}</main>
      </div>
    </div>
  );
}
