'use client';
import { useState, useEffect } from 'react';

interface Player {
  id: number;
  name: string;
  age: number;
  number: number;
  position: string;
  photo: string;
}

interface ClubData {
  id: string;
  name?: string;
  fullName?: string;
  city?: string;
  country?: string;
  countryCode?: string;
  stadium?: string;
  stadiumAddress?: string;
  foundationYear?: string;
  logoUrl?: string;
  website?: string;
  phone?: string;
  colors?: string[];
  president?: string;
  coach?: string;
  verificationStatus?: string;
  source?: string;
}

interface ApiFootball {
  team: {
    id: number;
    name: string;
    country: string;
    logo: string;
    founded: number;
    national: boolean;
  };
  venue: {
    id: number;
    name: string;
    address: string;
    city: string;
    capacity: number;
    surface: string;
    image: string;
  };
  players: Player[];
}

interface Props {
  clubId: string;
  clubName: string;
  onClose: () => void;
}

const POSITION_ORDER: Record<string, number> = { Goalkeeper: 0, Defender: 1, Midfielder: 2, Attacker: 3 };
const POSITION_EMOJI: Record<string, string> = { Goalkeeper: '🧤', Defender: '🛡️', Midfielder: '⚙️', Attacker: '⚡' };

function PlayerCard({ player }: { player: Player }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-lg">
      {player.photo ? (
        <img src={player.photo} alt={player.name} className="w-7 h-7 rounded-full object-cover bg-white/10 flex-shrink-0"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
      ) : (
        <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white/40 flex-shrink-0">
          {player.name[0]}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-white truncate">{player.name}</p>
        <p className="text-[10px] text-white/40">{player.age ? `Age ${player.age}` : ''}</p>
      </div>
      {player.number > 0 && (
        <span className="text-[10px] font-bold text-white/30 flex-shrink-0">#{player.number}</span>
      )}
    </div>
  );
}

export default function SearchClubModal({ clubId, clubName, onClose }: Props) {
  const [club, setClub] = useState<ClubData | null>(null);
  const [apiData, setApiData] = useState<ApiFootball | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/club-detail?id=${encodeURIComponent(clubId)}`)
      .then((r) => r.json())
      .then((data) => {
        setClub(data.club ?? null);
        setApiData(data.apiFootball ?? null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [clubId]);

  const squadByPosition = apiData?.players
    ? apiData.players.reduce<Record<string, Player[]>>((acc, p) => {
        const pos = p.position || 'Unknown';
        if (!acc[pos]) acc[pos] = [];
        acc[pos].push(p);
        return acc;
      }, {})
    : {};

  const sortedPositions = Object.keys(squadByPosition).sort(
    (a, b) => (POSITION_ORDER[a] ?? 99) - (POSITION_ORDER[b] ?? 99)
  );

  const displayName = club?.name ?? clubName;
  const logoUrl = club?.logoUrl ?? apiData?.team?.logo;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg bg-[#111837] border border-white/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-4 px-5 pt-5 pb-4 border-b border-white/10 flex-shrink-0">
          {logoUrl ? (
            <img src={logoUrl} alt={displayName} className="w-14 h-14 rounded-xl object-contain bg-white/5 p-1 flex-shrink-0"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center text-2xl font-black text-white/20 flex-shrink-0">
              {displayName[0]}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-white truncate">{displayName}</h2>
            {club?.fullName && club.fullName !== displayName && (
              <p className="text-sm text-white/40 truncate">{club.fullName}</p>
            )}
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {club?.city && <span className="text-xs text-white/50">📍 {club.city}</span>}
              {club?.country && <span className="text-xs text-white/40">{club.country}</span>}
              {club?.foundationYear && <span className="text-xs text-white/40">Est. {club.foundationYear}</span>}
            </div>
          </div>
          <button onClick={onClose} className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors text-lg">
            ×
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-5">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <svg className="w-6 h-6 animate-spin text-white/30" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
          ) : (
            <>
              {/* Club Info */}
              {(club?.stadium || club?.president || club?.coach || club?.website) && (
                <div className="space-y-2.5">
                  <p className="text-[10px] font-bold tracking-widest text-white/30 uppercase">Club Info</p>
                  <div className="space-y-2">
                    {club?.stadium && (
                      <div className="flex gap-3">
                        <span className="text-white/40 text-xs w-28 flex-shrink-0 pt-0.5">Stadium</span>
                        <span className="text-white/80 text-sm">{club.stadium}</span>
                      </div>
                    )}
                    {apiData?.venue?.capacity && (
                      <div className="flex gap-3">
                        <span className="text-white/40 text-xs w-28 flex-shrink-0 pt-0.5">Capacity</span>
                        <span className="text-white/80 text-sm">{apiData.venue.capacity.toLocaleString()}</span>
                      </div>
                    )}
                    {club?.president && (
                      <div className="flex gap-3">
                        <span className="text-white/40 text-xs w-28 flex-shrink-0 pt-0.5">President</span>
                        <span className="text-white/80 text-sm">{club.president}</span>
                      </div>
                    )}
                    {club?.coach && (
                      <div className="flex gap-3">
                        <span className="text-white/40 text-xs w-28 flex-shrink-0 pt-0.5">Coach</span>
                        <span className="text-white/80 text-sm">{club.coach}</span>
                      </div>
                    )}
                    {club?.website && (
                      <div className="flex gap-3">
                        <span className="text-white/40 text-xs w-28 flex-shrink-0 pt-0.5">Website</span>
                        <a href={club.website} target="_blank" rel="noopener noreferrer"
                          className="text-[#22c55e] text-sm hover:underline break-all"
                          onClick={(e) => e.stopPropagation()}>
                          {club.website}
                        </a>
                      </div>
                    )}
                    {club?.colors && club.colors.length > 0 && (
                      <div className="flex gap-3">
                        <span className="text-white/40 text-xs w-28 flex-shrink-0 pt-1">Colors</span>
                        <div className="flex flex-wrap gap-1.5">
                          {club.colors.map((c) => (
                            <span key={c} className="text-xs px-2 py-0.5 bg-white/10 rounded-full text-white/70">{c}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* API Football venue image */}
              {apiData?.venue?.image && (
                <div className="rounded-xl overflow-hidden">
                  <img src={apiData.venue.image} alt={apiData.venue.name} className="w-full h-32 object-cover opacity-70" />
                </div>
              )}

              {/* Squad */}
              {sortedPositions.length > 0 ? (
                <div className="space-y-4">
                  <p className="text-[10px] font-bold tracking-widest text-white/30 uppercase">
                    Squad ({apiData?.players?.length ?? 0} players)
                  </p>
                  {sortedPositions.map((pos) => (
                    <div key={pos} className="space-y-1.5">
                      <p className="text-xs font-semibold text-white/50 flex items-center gap-1.5">
                        <span>{POSITION_EMOJI[pos] ?? '👤'}</span>
                        {pos}s <span className="text-white/25">({squadByPosition[pos].length})</span>
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {squadByPosition[pos].map((p) => (
                          <PlayerCard key={p.id} player={p} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white/5 rounded-xl px-4 py-6 text-center">
                  <p className="text-2xl mb-2">👥</p>
                  <p className="text-sm text-white/40">Squad data not available</p>
                  <p className="text-xs text-white/25 mt-1">Enable API_FOOTBALL_KEY to load players</p>
                </div>
              )}

              {/* Source badge */}
              {club?.source && (
                <div className="flex items-center gap-2 text-xs text-white/25">
                  <span>Source: {club.source}</span>
                  {club.verificationStatus && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      club.verificationStatus === 'verified'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-yellow-500/20 text-yellow-400'
                    }`}>{club.verificationStatus}</span>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
