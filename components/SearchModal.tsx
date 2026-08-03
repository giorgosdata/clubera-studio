'use client';
import { useState, useEffect, useRef, useCallback } from 'react';

interface SearchResult {
  id: string;
  type: 'club' | 'competition' | 'association';
  name: string;
  country: string;
  countryCode: string;
  status: string;
}

type ImportStatus = 'idle' | 'loading' | 'success' | 'exists' | 'error';

interface Props {
  onClose: () => void;
  onClubSelect?: (id: string, name: string) => void;
}

const TYPE_ICON: Record<string, string> = {
  club: '⚽',
  competition: '🏆',
  association: '🏛️',
};

const TYPE_LABEL: Record<string, string> = {
  club: 'Club',
  competition: 'Competition',
  association: 'Association',
};

function useDebounce(value: string, ms: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

function ImportButton({ clubId }: { clubId: string }) {
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [msg, setMsg] = useState('');

  async function handleImport(e: React.MouseEvent) {
    e.stopPropagation();
    if (status !== 'idle') return;
    setStatus('loading');
    try {
      const res = await fetch('/api/import-to-clubera', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referenceClubId: clubId }),
      });
      const data = await res.json();
      if (data.exists) {
        setStatus('exists');
        setMsg(data.message ?? 'Υπάρχει ήδη');
      } else if (data.success) {
        setStatus('success');
        setMsg(`Προστέθηκε${data.playersFound ? ` · ${data.playersFound} παίκτες` : ''}`);
      } else {
        setStatus('error');
        setMsg('Σφάλμα');
      }
    } catch {
      setStatus('error');
      setMsg('Σφάλμα');
    }
  }

  if (status === 'success') {
    return (
      <span className="text-[10px] text-green-400 font-semibold flex items-center gap-1 flex-shrink-0">
        ✓ {msg}
      </span>
    );
  }

  if (status === 'exists') {
    return (
      <span className="text-[10px] text-yellow-400 flex-shrink-0 max-w-[140px] text-right leading-tight">
        ⚠ {msg}
      </span>
    );
  }

  if (status === 'error') {
    return (
      <span className="text-[10px] text-red-400 flex-shrink-0">✗ {msg}</span>
    );
  }

  return (
    <button
      onClick={handleImport}
      disabled={status === 'loading'}
      className="flex-shrink-0 flex items-center gap-1 px-2 py-1 text-[10px] font-semibold rounded-lg bg-[#22c55e]/15 text-[#22c55e] hover:bg-[#22c55e]/25 disabled:opacity-50 transition-colors border border-[#22c55e]/20"
    >
      {status === 'loading' ? (
        <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : (
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v12m0 0l-4-4m4 4l4-4M4 20h16" />
        </svg>
      )}
      Import
    </button>
  );
}

export default function SearchModal({ onClose, onClubSelect }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounced = useDebounce(query, 250);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!debounced.trim()) { setResults([]); return; }
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(debounced)}`)
      .then((r) => r.json())
      .then((data) => { setResults(data.results ?? []); setSelectedIndex(0); })
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [debounced]);

  const handleKey = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex((i) => Math.min(i + 1, results.length - 1)); }
      if (e.key === 'ArrowUp')   { e.preventDefault(); setSelectedIndex((i) => Math.max(i - 1, 0)); }
    },
    [results.length, onClose]
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-xl bg-[#111837] border border-white/15 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKey}
      >
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
          <svg className="w-4 h-4 text-white/40 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <circle cx="11" cy="11" r="7" strokeWidth="2" />
            <path strokeLinecap="round" strokeWidth="2" d="M21 21l-4.35-4.35" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clubs, competitions…"
            className="flex-1 bg-transparent text-white text-sm outline-none placeholder-white/30"
          />
          {loading && (
            <svg className="w-4 h-4 animate-spin text-white/30 flex-shrink-0" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          <kbd
            onClick={onClose}
            className="hidden sm:flex items-center px-1.5 py-0.5 rounded border border-white/15 text-[10px] text-white/30 cursor-pointer hover:border-white/25"
          >
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto">
          {results.length > 0 ? (
            <>
              <ul className="py-1">
                {results.map((r, i) => (
                  <li
                    key={r.id}
                    className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
                      i === selectedIndex ? 'bg-white/8' : 'hover:bg-white/5'
                    }`}
                    onMouseEnter={() => setSelectedIndex(i)}
                  >
                    <span className="text-lg flex-shrink-0">{TYPE_ICON[r.type] ?? '📄'}</span>
                    <div
                      className={`flex-1 min-w-0 ${r.type === 'club' ? 'cursor-pointer' : ''}`}
                      onClick={() => {
                        if (r.type === 'club' && onClubSelect) {
                          onClubSelect(r.id, r.name);
                          onClose();
                        }
                      }}
                    >
                      <p className="text-sm text-white truncate">{r.name}</p>
                      <p className="text-xs text-white/40 mt-0.5">{r.country || r.countryCode}</p>
                    </div>

                    {/* Import button only for clubs */}
                    {r.type === 'club' ? (
                      <ImportButton clubId={r.id} />
                    ) : (
                      <span className="text-[10px] text-white/30 bg-white/5 px-2 py-0.5 rounded-full flex-shrink-0">
                        {TYPE_LABEL[r.type] ?? r.type}
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              {/* Footer hint */}
              <div className="px-4 py-2.5 border-t border-white/5 flex items-center gap-2">
                <svg className="w-3 h-3 text-white/20 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v12m0 0l-4-4m4 4l4-4M4 20h16" />
                </svg>
                <p className="text-[10px] text-white/25">
                  Πάτα <span className="text-white/40 font-semibold">Import</span> για να προσθέσεις ομάδα στο Review Queue του Clubera
                </p>
              </div>
            </>
          ) : debounced && !loading ? (
            <div className="px-4 py-8 text-center text-white/30 text-sm">
              No results for &ldquo;{debounced}&rdquo;
            </div>
          ) : !debounced ? (
            <div className="px-4 py-8 text-center text-white/30 text-sm">
              Start typing to search the database
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
