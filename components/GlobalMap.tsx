'use client';
import { useEffect, useState } from 'react';
import { COUNTRIES } from '@/lib/data';

// ── Types ────────────────────────────────────────────────────────────────────

type MapStatus = 'in_progress' | 'not_started';

const STATUS_STYLE: Record<MapStatus, { bg: string; border: string; text: string }> = {
  in_progress: { bg: 'bg-yellow-900/40', border: 'border-yellow-500/40', text: 'text-yellow-300' },
  not_started: { bg: 'bg-white/5',       border: 'border-white/10',      text: 'text-gray-500'   },
};

const CONFEDERATIONS = ['UEFA', 'CAF', 'AFC', 'CONMEBOL', 'CONCACAF', 'OFC'] as const;

interface CountryEntry {
  code: string;
  name: string;
  flag: string;
  confederation: string;
}

// ── Country Card ─────────────────────────────────────────────────────────────

function CountryCard({
  country,
  status,
  onClick,
}: {
  country: CountryEntry;
  status: MapStatus;
  onClick: () => void;
}) {
  const style = STATUS_STYLE[status];
  return (
    <button
      onClick={onClick}
      title={country.name}
      className={`flex flex-col items-center justify-center w-[60px] h-[40px] rounded border text-center transition-all hover:scale-105 hover:brightness-125 ${style.bg} ${style.border}`}
    >
      <span className="text-base leading-none">{country.flag}</span>
      <span className={`text-[9px] font-mono mt-0.5 ${style.text}`}>
        {country.code.length > 3 ? country.code.slice(0, 3) : country.code}
      </span>
    </button>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function GlobalMap() {
  const countryList = COUNTRIES as CountryEntry[];
  const [countriesWithData, setCountriesWithData] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/map-status')
      .then(r => r.json())
      .then(data => {
        setCountriesWithData(new Set(data.countriesWithData ?? []));
      })
      .catch(() => {
        setCountriesWithData(new Set());
      })
      .finally(() => setLoading(false));
  }, []);

  const getStatus = (code: string): MapStatus =>
    countriesWithData.has(code) ? 'in_progress' : 'not_started';

  const withDataCount = countriesWithData.size;
  const total = countryList.length;

  const byConfederation: Record<string, CountryEntry[]> = {};
  for (const conf of CONFEDERATIONS) {
    byConfederation[conf] = countryList.filter(c => c.confederation === conf);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48 text-white/30 text-sm">
        Loading map...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Legend + summary */}
      <div className="flex items-center justify-between bg-[#111837] rounded-xl px-4 py-3 border border-white/10 flex-wrap gap-3">
        <div className="flex items-center gap-4 text-sm">
          {([
            ['bg-yellow-500', `${withDataCount} Has Data`],
            ['bg-gray-600',   `${total - withDataCount} Not Started`],
          ] as [string, string][]).map(([dot, label]) => (
            <span key={label} className="flex items-center gap-1.5 text-gray-300">
              <span className={`h-2 w-2 rounded-full ${dot}`} />
              {label}
            </span>
          ))}
        </div>
        <span className="text-xs text-gray-500">
          {withDataCount} countries with data · {total - withDataCount} not started
        </span>
      </div>

      {/* Confederation grids */}
      <div className="flex flex-col gap-6">
        {CONFEDERATIONS.map(conf => {
          const countries = byConfederation[conf] ?? [];
          if (countries.length === 0) return null;
          const confWithData = countries.filter(c => countriesWithData.has(c.code)).length;
          return (
            <div key={conf} className="bg-[#111837] rounded-xl border border-white/10 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-white">{conf}</h3>
                  <span className="text-xs text-gray-500">({countries.length} members)</span>
                </div>
                <span className="text-xs text-gray-400">
                  {confWithData}/{countries.length} with data
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {countries.map(country => (
                  <CountryCard
                    key={country.code}
                    country={country}
                    status={getStatus(country.code)}
                    onClick={() => console.log('Country selected:', country.code, country.name)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
