'use client';
import { useState, useEffect, useRef } from 'react';

type FilterType = 'All' | 'Clubs' | 'Competitions' | 'Associations' | 'Federations' | 'Stadiums' | 'Players';
type EntityType = 'club' | 'competition' | 'association' | 'federation' | 'stadium' | 'player';

interface SearchResult {
  id: string;
  type: EntityType;
  name: string;
  country: string;
  countryCode: string;
  status: string;
}

const FILTER_TABS: FilterType[] = ['All', 'Clubs', 'Competitions', 'Associations', 'Federations', 'Stadiums', 'Players'];

const FILTER_TO_API: Record<FilterType, string> = {
  All:          'all',
  Clubs:        'club',
  Competitions: 'competition',
  Associations: 'association',
  Federations:  'federation',
  Stadiums:     'stadium',
  Players:      'player',
};

const TYPE_BADGE_STYLE: Record<string, string> = {
  club:        'bg-purple-500/20 text-purple-300 border border-purple-500/30',
  competition: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
  association: 'bg-orange-500/20 text-orange-300 border border-orange-500/30',
  federation:  'bg-red-500/20 text-red-300 border border-red-500/30',
  stadium:     'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30',
  player:      'bg-pink-500/20 text-pink-300 border border-pink-500/30',
};

const STATUS_BADGE_STYLE: Record<string, string> = {
  verified:  'bg-green-500/20 text-green-400 border border-green-500/30',
  published: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  mapped:    'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  active:    'bg-green-500/20 text-green-400 border border-green-500/30',
  draft:     'bg-white/10 text-gray-400 border border-white/10',
};

function TypeBadge({ type }: { type: string }) {
  const cls = TYPE_BADGE_STYLE[type] ?? 'bg-white/10 text-gray-300 border border-white/10';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${cls}`}>
      {type}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cls = STATUS_BADGE_STYLE[status] ?? 'bg-white/10 text-gray-400 border border-white/10';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${cls}`}>
      {status}
    </span>
  );
}

function ResultRow({ result }: { result: SearchResult }) {
  return (
    <div className="flex items-center gap-3 py-2.5 px-4 border-b border-white/5 last:border-0 hover:bg-white/3 transition-colors">
      <TypeBadge type={result.type} />
      <span className="flex-1 text-white font-medium text-sm truncate">{result.name}</span>
      <span className="text-gray-400 text-sm whitespace-nowrap">{result.country}</span>
      <StatusBadge status={result.status} />
      <div className="w-14" />
    </div>
  );
}

export default function SearchSystem() {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const q = query.trim();
    if (!q) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(() => {
      const apiType = FILTER_TO_API[activeFilter];
      fetch(`/api/search?q=${encodeURIComponent(q)}&type=${apiType}`)
        .then((r) => r.json())
        .then((data) => {
          setResults(data.results ?? []);
          setLoading(false);
        })
        .catch(() => {
          setResults([]);
          setLoading(false);
        });
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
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
          placeholder="Search clubs, competitions, associations..."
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

      {/* Empty prompt */}
      {!hasQuery && (
        <div className="text-center py-20 text-white/30">
          <p className="text-5xl mb-3">🔍</p>
          <p className="text-lg font-medium text-white/50">Search the Clubera database</p>
          <p className="text-sm mt-2">Search for clubs, competitions, associations and more</p>
        </div>
      )}

      {/* Results */}
      {hasQuery && (
        <div>
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="flex items-center gap-3 text-gray-400">
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span className="text-sm">Searching…</span>
              </div>
            </div>
          ) : results.length > 0 ? (
            <>
              <div className="text-sm text-gray-400 mb-3">
                <span className="text-white font-medium">{results.length} result{results.length !== 1 ? 's' : ''}</span>
                {' '}for &lsquo;<span className="text-green-400">{query.trim()}</span>&rsquo;
              </div>
              <div className="bg-[#111837] rounded-xl border border-white/10 overflow-hidden">
                {results.map((r) => (
                  <ResultRow key={r.id} result={r} />
                ))}
              </div>
            </>
          ) : (
            <div className="bg-[#111837] rounded-xl border border-white/10 p-12 text-center">
              <div className="text-3xl mb-3">🔍</div>
              <div className="text-white font-medium text-base mb-1">
                No results for &ldquo;{query.trim()}&rdquo;
              </div>
              <div className="text-gray-500 text-sm">Try a different search term or filter</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
