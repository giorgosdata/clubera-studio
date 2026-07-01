'use client';
import { COUNTRIES } from '@/lib/data';

type MapStatus = 'completed' | 'in_progress' | 'low_quality' | 'not_started';

const COMPLETED_CODES = new Set([
  'DE', 'FR', 'IT', 'ES', 'PT', 'NL', 'BE', 'AT', 'CH',
  'BR', 'AR', 'MX', 'JP', 'AU', 'ZA', 'EG', 'NG', 'GR',
  'ENG', 'SE', 'NO', 'PL',
]);

const IN_PROGRESS_CODES = new Set([
  'TR', 'RO', 'CZ', 'HU', 'RS', 'UA', 'RU',
  'CO', 'CL', 'PE', 'US', 'CA', 'CN', 'IN', 'KR', 'MA', 'DZ',
]);

const LOW_QUALITY_CODES = new Set([
  'AL', 'MK', 'ME', 'BA', 'XK', 'BY', 'GE', 'AM', 'AZ',
]);

function getStatus(code: string): MapStatus {
  if (COMPLETED_CODES.has(code)) return 'completed';
  if (IN_PROGRESS_CODES.has(code)) return 'in_progress';
  if (LOW_QUALITY_CODES.has(code)) return 'low_quality';
  return 'not_started';
}

const STATUS_STYLE: Record<MapStatus, { bg: string; border: string; text: string }> = {
  completed:   { bg: 'bg-green-900/40',  border: 'border-green-500/40',  text: 'text-green-300' },
  in_progress: { bg: 'bg-yellow-900/40', border: 'border-yellow-500/40', text: 'text-yellow-300' },
  low_quality: { bg: 'bg-red-900/40',    border: 'border-red-500/40',    text: 'text-red-300' },
  not_started: { bg: 'bg-white/5',       border: 'border-white/10',      text: 'text-gray-500' },
};

const CONFEDERATIONS = ['UEFA', 'CAF', 'AFC', 'CONMEBOL', 'CONCACAF', 'OFC'] as const;

interface CountryEntry {
  code: string;
  name: string;
  flag: string;
  confederation: string;
}

function CountryCard({ country, onClick }: { country: CountryEntry; onClick: () => void }) {
  const status = getStatus(country.code);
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

export default function GlobalMap() {
  const countryList = COUNTRIES as CountryEntry[];

  const total = countryList.length;
  const completedCount = countryList.filter(c => getStatus(c.code) === 'completed').length;
  const inProgressCount = countryList.filter(c => getStatus(c.code) === 'in_progress').length;
  const lowQualityCount = countryList.filter(c => getStatus(c.code) === 'low_quality').length;
  const notStartedCount = total - completedCount - inProgressCount - lowQualityCount;

  const byConfederation: Record<string, CountryEntry[]> = {};
  for (const conf of CONFEDERATIONS) {
    byConfederation[conf] = countryList.filter(c => c.confederation === conf);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Legend + stats */}
      <div className="flex items-center justify-between bg-[#111837] rounded-xl px-4 py-3 border border-white/10 flex-wrap gap-3">
        <div className="flex items-center gap-4 text-sm">
          {([
            ['bg-green-500',  `${completedCount} Completed`],
            ['bg-yellow-500', `${inProgressCount} In Progress`],
            ['bg-red-500',    `${lowQualityCount} Low Quality`],
            ['bg-gray-600',   `${notStartedCount} Not Started`],
          ] as [string, string][]).map(([dot, label]) => (
            <span key={label} className="flex items-center gap-1.5 text-gray-300">
              <span className={`h-2 w-2 rounded-full ${dot}`} />
              {label}
            </span>
          ))}
        </div>
        <span className="text-xs text-gray-500">{total} countries total</span>
      </div>

      {/* Confederation grids */}
      <div className="flex flex-col gap-6">
        {CONFEDERATIONS.map((conf) => {
          const countries = byConfederation[conf] ?? [];
          if (countries.length === 0) return null;
          const confCompleted = countries.filter(c => getStatus(c.code) === 'completed').length;
          return (
            <div key={conf} className="bg-[#111837] rounded-xl border border-white/10 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-white">{conf}</h3>
                  <span className="text-xs text-gray-500">({countries.length} members)</span>
                </div>
                <span className="text-xs text-gray-400">
                  {confCompleted}/{countries.length} completed
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {countries.map((country) => (
                  <CountryCard
                    key={country.code}
                    country={country}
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
