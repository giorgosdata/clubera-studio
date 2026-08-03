'use client';

import { useState, useEffect } from 'react';
import ClubPassportModal from './ClubPassportModal';

const COUNTRY_FLAGS: Record<string, string> = {
  GR: '🇬🇷', DE: '🇩🇪', FR: '🇫🇷', ES: '🇪🇸', IT: '🇮🇹', GB: '🇬🇧', NL: '🇳🇱', PT: '🇵🇹', TR: '🇹🇷', CY: '🇨🇾',
};

interface ClubSummary {
  id: string;
  name: string;
  city: string | null;
  logoUrl: string | null;
  status: string;
  confidence: number;
}

interface Competition {
  id: string;
  name: string;
  season: string;
  division: string | null;
  gender: string;
  clubs: ClubSummary[];
}

interface Association {
  id: string;
  name: string;
  region: string | null;
  competitions: Competition[];
}

interface Federation {
  id: string;
  name: string;
  associations: Association[];
}

interface HierarchyData {
  countryCode: string;
  country: string;
  federations: Federation[];
}

const STATUS_DOT: Record<string, string> = {
  pending: 'bg-yellow-400',
  approved: 'bg-[#22c55e]',
  rejected: 'bg-red-400',
};

const COUNTRIES = ['GR'];

export default function HierarchyBrowser() {
  const [countryCode, setCountryCode] = useState('GR');
  const [data, setData] = useState<HierarchyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Tree expansion state
  const [expandedFeds, setExpandedFeds] = useState<Set<string>>(new Set());
  const [expandedAssocs, setExpandedAssocs] = useState<Set<string>>(new Set());
  const [selectedComp, setSelectedComp] = useState<Competition | null>(null);
  const [selectedClub, setSelectedClub] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setData(null);
    setSelectedComp(null);
    fetch(`/api/hierarchy?countryCode=${countryCode}`)
      .then((r) => r.json())
      .then((d: HierarchyData) => {
        setData(d);
        // Auto-expand first federation and association
        if (d.federations[0]) {
          setExpandedFeds(new Set([d.federations[0].id]));
          if (d.federations[0].associations[0]) {
            setExpandedAssocs(new Set([d.federations[0].associations[0].id]));
            if (d.federations[0].associations[0].competitions[0]) {
              setSelectedComp(d.federations[0].associations[0].competitions[0]);
            }
          }
        }
      })
      .catch(() => setError('Σφάλμα φόρτωσης δεδομένων'))
      .finally(() => setLoading(false));
  }, [countryCode]);

  function toggleFed(id: string) {
    setExpandedFeds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleAssoc(id: string) {
    setExpandedAssocs((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const totalClubs = selectedComp?.clubs.length ?? 0;
  const pendingCount = selectedComp?.clubs.filter((c) => c.status === 'pending').length ?? 0;
  const approvedCount = selectedComp?.clubs.filter((c) => c.status === 'approved').length ?? 0;

  return (
    <div className="flex gap-0 h-full -m-3 md:-m-6 overflow-hidden" style={{ height: 'calc(100vh - 56px)' }}>
      {/* Left tree panel */}
      <div className="w-64 shrink-0 bg-[#070d1a] border-r border-white/5 flex flex-col overflow-hidden">
        {/* Country selector */}
        <div className="px-4 py-3 border-b border-white/5">
          <div className="text-[9px] font-bold text-white/25 tracking-widest uppercase mb-2">Χώρα</div>
          <div className="flex flex-wrap gap-1.5">
            {COUNTRIES.map((cc) => (
              <button
                key={cc}
                onClick={() => setCountryCode(cc)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium transition-colors ${
                  countryCode === cc
                    ? 'bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/25'
                    : 'text-white/40 hover:text-white/70 border border-white/5'
                }`}
              >
                <span>{COUNTRY_FLAGS[cc] ?? '🏳'}</span>
                <span>{cc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tree */}
        <div className="flex-1 overflow-y-auto py-2">
          {loading ? (
            <div className="px-4 py-6 text-xs text-white/30">Φόρτωση…</div>
          ) : error ? (
            <div className="px-4 py-6 text-xs text-red-400">{error}</div>
          ) : !data?.federations.length ? (
            <div className="px-4 py-6 text-xs text-white/30">Δεν βρέθηκαν δεδομένα</div>
          ) : (
            data.federations.map((fed) => (
              <div key={fed.id}>
                {/* Federation row */}
                <button
                  onClick={() => toggleFed(fed.id)}
                  className="flex items-center gap-2 w-full px-3 py-2 text-left hover:bg-white/3 transition-colors"
                >
                  <svg
                    className={`w-3 h-3 text-white/30 transition-transform shrink-0 ${expandedFeds.has(fed.id) ? 'rotate-90' : ''}`}
                    fill="none" viewBox="0 0 12 12"
                  >
                    <path d="M4 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="text-xs font-semibold text-white/70">{fed.name}</span>
                </button>

                {expandedFeds.has(fed.id) && fed.associations.map((assoc) => (
                  <div key={assoc.id}>
                    {/* Association row */}
                    <button
                      onClick={() => toggleAssoc(assoc.id)}
                      className="flex items-center gap-2 w-full pl-7 pr-3 py-2 text-left hover:bg-white/3 transition-colors"
                    >
                      <svg
                        className={`w-3 h-3 text-white/25 transition-transform shrink-0 ${expandedAssocs.has(assoc.id) ? 'rotate-90' : ''}`}
                        fill="none" viewBox="0 0 12 12"
                      >
                        <path d="M4 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="text-xs text-white/60 truncate">{assoc.name}</span>
                      {assoc.region && <span className="text-[9px] text-white/25 truncate">({assoc.region})</span>}
                    </button>

                    {expandedAssocs.has(assoc.id) && (() => {
                      const menComps = assoc.competitions.filter(c => c.gender !== 'women');
                      const womenComps = assoc.competitions.filter(c => c.gender === 'women');
                      const renderComp = (comp: Competition) => (
                        <button
                          key={comp.id}
                          onClick={() => setSelectedComp(comp)}
                          className={`flex items-center gap-2 w-full pl-11 pr-3 py-1.5 text-left transition-colors ${
                            selectedComp?.id === comp.id
                              ? 'bg-white/6 text-white border-l-2 border-[#22c55e]'
                              : 'text-white/45 hover:text-white/70 hover:bg-white/3 border-l-2 border-transparent'
                          }`}
                        >
                          <span className="text-[11px] truncate">{comp.name}</span>
                          <span className="ml-auto text-[9px] text-white/20 shrink-0">{comp.clubs.length}</span>
                        </button>
                      );
                      return (
                        <>
                          {menComps.length > 0 && (
                            <>
                              <div className="pl-11 pr-3 py-1 text-[9px] text-white/20 font-semibold tracking-widest uppercase">⚽ Ανδρικό</div>
                              {menComps.map(renderComp)}
                            </>
                          )}
                          {womenComps.length > 0 && (
                            <>
                              <div className="pl-11 pr-3 py-1 text-[9px] text-pink-400/50 font-semibold tracking-widest uppercase">♀ Γυναικείο</div>
                              {womenComps.map(renderComp)}
                            </>
                          )}
                        </>
                      );
                    })()}
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right content panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {selectedComp ? (
          <>
            {/* Comp header */}
            <div className="px-6 py-4 border-b border-white/5 bg-[#0b1020] shrink-0">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-white">{selectedComp.name}</h2>
                    {selectedComp.gender === 'women' && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/15 text-pink-400 border border-pink-500/20 font-semibold">Γυναικείο</span>
                    )}
                  </div>
                  <p className="text-xs text-white/40 mt-0.5">{selectedComp.season} · {data?.country}</p>
                </div>
                <div className="flex gap-3">
                  <div className="text-center">
                    <div className="text-lg font-bold text-white">{totalClubs}</div>
                    <div className="text-[9px] text-white/30 tracking-widest uppercase">Σύνολο</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-yellow-400">{pendingCount}</div>
                    <div className="text-[9px] text-white/30 tracking-widest uppercase">Εκκρεμή</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-[#22c55e]">{approvedCount}</div>
                    <div className="text-[9px] text-white/30 tracking-widest uppercase">Εγκεκριμένα</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Club grid */}
            <div className="flex-1 overflow-y-auto p-6">
              {selectedComp.clubs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-white/25">
                  <span className="text-3xl mb-2">⚽</span>
                  <span className="text-sm">Δεν βρέθηκαν ομάδες σε αυτό το πρωτάθλημα</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {selectedComp.clubs.map((club) => (
                    <button
                      key={club.id}
                      onClick={() => setSelectedClub(club.id)}
                      className="flex items-center gap-3 p-3 rounded-xl bg-[#111837] border border-white/5 hover:border-white/15 hover:bg-[#1a2448] transition-all text-left group"
                    >
                      {club.logoUrl ? (
                        <img src={club.logoUrl} alt={club.name} className="w-9 h-9 rounded-lg object-contain bg-white/5 shrink-0" />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center text-base shrink-0">⚽</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white font-medium truncate group-hover:text-[#22c55e] transition-colors">{club.name}</p>
                        <p className="text-[10px] text-white/35 mt-0.5 truncate">{club.city ?? '—'}</p>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5">
                        <div className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[club.status] ?? 'bg-white/20'}`} />
                        <span className="text-[9px] text-white/25">{Math.round(club.confidence * 100)}%</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-white/25 gap-2">
            <svg className="w-10 h-10 text-white/10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <span className="text-sm">Επίλεξε πρωτάθλημα από τη λίστα</span>
          </div>
        )}
      </div>

      {/* Club Passport drawer */}
      {selectedClub && (
        <ClubPassportModal
          pendingId={selectedClub}
          onClose={() => setSelectedClub(null)}
        />
      )}
    </div>
  );
}
