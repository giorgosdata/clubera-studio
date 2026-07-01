'use client';
import { useState, useMemo } from 'react';

type EntityType = 'club' | 'competition' | 'association' | 'federation' | 'stadium' | 'player';
type FilterType = 'All' | 'Clubs' | 'Competitions' | 'Associations' | 'Federations' | 'Stadiums' | 'Players';

interface Entity {
  id: string;
  type: EntityType;
  name: string;
  country: string;
  status: string;
}

const MOCK_ENTITIES: Entity[] = [
  { id: '1',  type: 'club',        name: 'Panathinaikos FC',         country: '🇬🇷 Greece',      status: 'verified' },
  { id: '2',  type: 'club',        name: 'Bayern München',            country: '🇩🇪 Germany',     status: 'verified' },
  { id: '3',  type: 'competition', name: 'Bayernliga Nord',           country: '🇩🇪 Germany',     status: 'published' },
  { id: '4',  type: 'association', name: 'ΕΠΣ Αθηνών',              country: '🇬🇷 Greece',      status: 'mapped' },
  { id: '5',  type: 'club',        name: 'Juventus FC',               country: '🇮🇹 Italy',       status: 'verified' },
  { id: '6',  type: 'stadium',     name: 'Allianz Arena',             country: '🇩🇪 Germany',     status: 'verified' },
  { id: '7',  type: 'club',        name: 'Real Madrid CF',            country: '🇪🇸 Spain',       status: 'verified' },
  { id: '8',  type: 'club',        name: 'FC Barcelona',              country: '🇪🇸 Spain',       status: 'verified' },
  { id: '9',  type: 'federation',  name: 'DFB',                       country: '🇩🇪 Germany',     status: 'verified' },
  { id: '10', type: 'competition', name: 'Bundesliga',                country: '🇩🇪 Germany',     status: 'published' },
  { id: '11', type: 'club',        name: 'Borussia Dortmund',         country: '🇩🇪 Germany',     status: 'verified' },
  { id: '12', type: 'club',        name: 'SL Benfica',                country: '🇵🇹 Portugal',    status: 'verified' },
  { id: '13', type: 'club',        name: 'AS Roma',                   country: '🇮🇹 Italy',       status: 'draft' },
  { id: '14', type: 'stadium',     name: 'Camp Nou',                  country: '🇪🇸 Spain',       status: 'verified' },
  { id: '15', type: 'club',        name: 'Olympiacos FC',             country: '🇬🇷 Greece',      status: 'verified' },
  { id: '16', type: 'competition', name: 'Super League Greece',       country: '🇬🇷 Greece',      status: 'published' },
  { id: '17', type: 'club',        name: 'AEK Athens FC',             country: '🇬🇷 Greece',      status: 'draft' },
  { id: '18', type: 'federation',  name: 'UEFA',                      country: '🌍 Europe',        status: 'verified' },
  { id: '19', type: 'club',        name: 'AC Milan',                  country: '🇮🇹 Italy',       status: 'verified' },
  { id: '20', type: 'stadium',     name: 'Santiago Bernabéu',         country: '🇪🇸 Spain',       status: 'verified' },
  { id: '21', type: 'club',        name: 'Bayern Leverkusen',         country: '🇩🇪 Germany',     status: 'verified' },
  { id: '22', type: 'player',      name: 'Harry Kane',                country: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 England',     status: 'verified' },
  { id: '23', type: 'player',      name: 'Robert Lewandowski',        country: '🇵🇱 Poland',      status: 'verified' },
  { id: '24', type: 'club',        name: 'Inter Milan',               country: '🇮🇹 Italy',       status: 'verified' },
  { id: '25', type: 'competition', name: 'Champions League 2025-26',  country: '🌍 Europe',        status: 'published' },
  { id: '26', type: 'club',        name: 'Atletico Madrid',           country: '🇪🇸 Spain',       status: 'verified' },
  { id: '27', type: 'association', name: 'EPAE Greece Amateur',       country: '🇬🇷 Greece',      status: 'mapped' },
  { id: '28', type: 'stadium',     name: 'OAKA Olympic Stadium',      country: '🇬🇷 Greece',      status: 'draft' },
  { id: '29', type: 'club',        name: 'RB Leipzig',                country: '🇩🇪 Germany',     status: 'verified' },
  { id: '30', type: 'federation',  name: 'EPO (Hellenic FA)',         country: '🇬🇷 Greece',      status: 'verified' },
];

const RECENT_SEARCHES = [
  'Panathinaikos', 'Bundesliga', 'Bayern', 'Super League Greece', 'UEFA Champions League',
];

const TRENDING: Entity[] = [
  MOCK_ENTITIES[1],  // Bayern München
  MOCK_ENTITIES[9],  // Bundesliga
  MOCK_ENTITIES[0],  // Panathinaikos
  MOCK_ENTITIES[6],  // Real Madrid
  MOCK_ENTITIES[24], // Champions League
  MOCK_ENTITIES[4],  // Juventus
  MOCK_ENTITIES[14], // Olympiacos
  MOCK_ENTITIES[18], // AC Milan
];

const FILTER_TABS: FilterType[] = ['All', 'Clubs', 'Competitions', 'Associations', 'Federations', 'Stadiums', 'Players'];

const TYPE_TO_FILTER: Record<EntityType, FilterType> = {
  club:        'Clubs',
  competition: 'Competitions',
  association: 'Associations',
  federation:  'Federations',
  stadium:     'Stadiums',
  player:      'Players',
};

const TYPE_BADGE_STYLE: Record<EntityType, string> = {
  club:        'bg-purple-500/20 text-purple-300 border border-purple-500/30',
  competition: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
  association: 'bg-orange-500/20 text-orange-300 border border-orange-500/30',
  federation:  'bg-red-500/20 text-red-300 border border-red-500/30',
  stadium:     'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30',
  player:      'bg-pink-500/20 text-pink-300 border border-pink-500/30',
};

const STATUS_BADGE: Record<string, string> = {
  verified:  'bg-green-500/20 text-green-400 border border-green-500/30',
  published: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  mapped:    'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  draft:     'bg-white/10 text-gray-400 border border-white/10',
};

function TypeBadge({ type }: { type: EntityType }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${TYPE_BADGE_STYLE[type]}`}>
      {type}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cls = STATUS_BADGE[status] ?? 'bg-white/10 text-gray-400 border border-white/10';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${cls}`}>
      {status}
    </span>
  );
}

function EntityRow({ entity }: { entity: Entity }) {
  return (
    <div className="flex items-center gap-3 py-2.5 px-4 border-b border-white/5 last:border-0 hover:bg-white/3 transition-colors">
      <TypeBadge type={entity.type} />
      <span className="flex-1 text-white font-medium text-sm">{entity.name}</span>
      <span className="text-gray-400 text-sm whitespace-nowrap">{entity.country}</span>
      <StatusBadge status={entity.status} />
      <button className="text-green-400 text-sm hover:text-green-300 transition-colors whitespace-nowrap">
        View →
      </button>
    </div>
  );
}

export default function SearchSystem() {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return MOCK_ENTITIES.filter((e) => {
      const matchesQuery = e.name.toLowerCase().includes(q) || e.country.toLowerCase().includes(q);
      const matchesFilter =
        activeFilter === 'All' || TYPE_TO_FILTER[e.type] === activeFilter;
      return matchesQuery && matchesFilter;
    });
  }, [query, activeFilter]);

  const hasQuery = query.trim().length > 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Search input */}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
          </svg>
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search clubs, competitions, associations, players..."
          className="w-full bg-[#111837] border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-500 text-base outline-none focus:border-[#22c55e]/50 focus:ring-1 focus:ring-[#22c55e]/30 transition-all"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveFilter(tab)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
              activeFilter === tab
                ? 'bg-[#22c55e] text-black border-transparent'
                : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Empty state: Recent + Trending */}
      {!hasQuery && (
        <div className="flex flex-col gap-5">
          {/* Recent Searches */}
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Recent Searches</div>
            <div className="flex flex-wrap gap-2">
              {RECENT_SEARCHES.map((s) => (
                <button
                  key={s}
                  onClick={() => setQuery(s)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <svg className="w-3 h-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
                  </svg>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Trending */}
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Trending</div>
            <div className="bg-[#111837] rounded-xl border border-white/10 overflow-hidden">
              {TRENDING.map((entity) => (
                <EntityRow key={entity.id} entity={entity} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {hasQuery && (
        <div>
          <div className="text-sm text-gray-400 mb-3">
            <span className="text-white font-medium">{results.length} results</span>
            {' '}for &lsquo;<span className="text-green-400">{query}</span>&rsquo;
          </div>
          {results.length > 0 ? (
            <div className="bg-[#111837] rounded-xl border border-white/10 overflow-hidden">
              {results.map((entity) => (
                <EntityRow key={entity.id} entity={entity} />
              ))}
            </div>
          ) : (
            <div className="bg-[#111837] rounded-xl border border-white/10 p-10 text-center">
              <div className="text-3xl mb-2">🔍</div>
              <div className="text-gray-400 text-sm">No results found for &ldquo;{query}&rdquo;</div>
              <div className="text-gray-600 text-xs mt-1">Try a different search term or filter</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
