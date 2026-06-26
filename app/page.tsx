'use client';
import { useState } from 'react';
import MappingStudio from '@/components/MappingStudio';
import CountryDashboard from '@/components/CountryDashboard';

export default function Home() {
  const [view, setView] = useState<'studio' | 'dashboard'>('studio');

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white">
      <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center font-black text-sm text-black">C</div>
          <span className="font-bold text-lg tracking-tight">Clubera <span className="text-green-400">Studio</span></span>
        </div>
        <nav className="flex gap-1">
          {(['studio', 'dashboard'] as const).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                view === v ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white'
              }`}
            >
              {v === 'studio' ? '🗺️ Mapping Studio' : '🌍 Country Dashboard'}
            </button>
          ))}
        </nav>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-10">
        {view === 'studio' ? <MappingStudio /> : <CountryDashboard />}
      </main>
    </div>
  );
}
