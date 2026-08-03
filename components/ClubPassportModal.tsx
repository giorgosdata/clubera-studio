'use client';

import { useState, useEffect, useCallback } from 'react';

interface Player {
  name: string;
  position?: string;
  number?: number;
  age?: number;
  nationality?: string;
  photo?: string;
}

interface Squad {
  season: string;
  coach?: string | null;
  players: Player[];
}

interface Squads {
  men?: Squad | null;
  women?: Squad | null;
  academies?: Record<string, Squad>;
}

interface Competition {
  competitionId: string;
  competitionName: string;
  season: string;
  division?: string;
}

interface SocialMedia {
  instagram?: string | null;
  facebook?: string | null;
  twitter?: string | null;
  youtube?: string | null;
  tiktok?: string | null;
}

interface Gps {
  lat: number;
  lng: number;
}

interface Staff {
  coach?: string | null;
  assistantCoach?: string | null;
  physio?: string | null;
  teamManager?: string | null;
  boardMembers?: string[];
}

interface SeasonEntry {
  season: string;
  competitionId?: string;
  competitionName?: string;
  assocName?: string;
  gender?: string;
  approvedAt?: string;
}

interface ClubPassport {
  id: string;
  name: string;
  fullName?: string;
  logoUrl?: string | null;
  colors?: string[];
  countryCode?: string;
  country?: string;
  federationName?: string;
  assocName?: string;
  competitionName?: string;
  city?: string | null;
  municipality?: string | null;
  region?: string | null;
  stadium?: string | null;
  stadiumCapacity?: number | null;
  stadiumAddress?: string | null;
  foundationYear?: string | null;
  website?: string | null;
  phone?: string | null;
  president?: string | null;
  owner?: string | null;
  description?: string | null;
  staff?: Staff | null;
  currentSeason?: string;
  squads?: Squads;
  competitions?: Competition[];
  seasonHistory?: SeasonEntry[];
  verificationStatus?: string;
  pendingStatus?: string;
  confidence?: number;
  apiFootballId?: number | null;
  discoverySources?: string[];
  gps?: Gps | null;
  socialMedia?: SocialMedia | null;
  cluberaId?: string | null;
}

interface GalleryItem {
  id: string;
  url: string;
  caption: string;
  type: 'photo' | 'video';
}

interface DetailedSeasonEntry {
  id: string;
  season: string;
  competitionName?: string | null;
  assocName?: string | null;
  groupName?: string | null;
  finalPosition?: number | null;
  promoted: boolean;
  relegated: boolean;
  notes?: string | null;
}

const POSITION_ORDER: Record<string, number> = { GK: 0, Goalkeeper: 0, D: 1, Defender: 1, M: 2, Midfielder: 2, F: 3, Forward: 3, A: 3, Attacker: 3 };
const POSITION_LABEL: Record<string, string> = { GK: 'Τερματοφύλακες', Goalkeeper: 'Τερματοφύλακες', D: 'Αμυντικοί', Defender: 'Αμυντικοί', M: 'Μεσοεπιθετικοί', Midfielder: 'Μεσοεπιθετικοί', F: 'Επιθετικοί', Forward: 'Επιθετικοί', A: 'Επιθετικοί', Attacker: 'Επιθετικοί' };

function groupByPosition(players: Player[]) {
  const groups: Record<string, Player[]> = {};
  for (const p of players) {
    const pos = p.position ?? 'Unknown';
    if (!groups[pos]) groups[pos] = [];
    groups[pos].push(p);
  }
  return Object.entries(groups).sort(([a], [b]) => {
    const oa = POSITION_ORDER[a] ?? 99;
    const ob = POSITION_ORDER[b] ?? 99;
    return oa - ob;
  });
}

function PlayerGrid({ players }: { players: Player[] }) {
  const groups = groupByPosition(players);
  if (!groups.length) return <p className="text-sm text-white/30 py-4">Δεν βρέθηκαν παίκτες</p>;

  return (
    <div className="space-y-5">
      {groups.map(([pos, ps]) => (
        <div key={pos}>
          <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-2">
            {POSITION_LABEL[pos] ?? pos}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ps.map((p, i) => (
              <div key={i} className="flex items-center gap-2 bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                {p.photo ? (
                  <img src={p.photo} alt={p.name} className="w-7 h-7 rounded-full object-cover bg-white/5 flex-shrink-0" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center text-[10px] text-white/30 flex-shrink-0 font-bold">
                    {p.number ?? '?'}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs text-white font-medium truncate">{p.name}</p>
                  {p.age && <p className="text-[10px] text-white/30">{p.age} ετών</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

type SquadTab = 'men' | 'women' | 'academies';

interface Props {
  pendingId: string;
  onClose: () => void;
}

export default function ClubPassportModal({ pendingId, onClose }: Props) {
  const [club, setClub] = useState<ClubPassport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [squadTab, setSquadTab] = useState<SquadTab>('men');
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const [detailedHistory, setDetailedHistory] = useState<DetailedSeasonEntry[]>([]);

  const fetchGallery = useCallback((clubId: string) => {
    fetch(`/api/gallery?clubId=${clubId}`)
      .then(r => r.json())
      .then(d => setGallery(d.items ?? []))
      .catch(() => {});
  }, []);

  const fetchSeasonHistory = useCallback((clubId: string) => {
    fetch(`/api/season-history?clubId=${clubId}`)
      .then(r => r.json())
      .then(d => setDetailedHistory(d.entries ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setGallery([]);
    setDetailedHistory([]);
    fetch(`/api/club-passport?id=${encodeURIComponent(pendingId)}&source=pending`)
      .then((r) => r.json())
      .then((data: ClubPassport) => {
        setClub(data);
        if (data.cluberaId) {
          fetchGallery(data.cluberaId);
          fetchSeasonHistory(data.cluberaId);
        }
      })
      .catch(() => setError('Σφάλμα φόρτωσης'))
      .finally(() => setLoading(false));
  }, [pendingId, fetchGallery]);

  const statusLabel = club?.pendingStatus === 'approved' ? 'Εγκεκριμένη' : club?.pendingStatus === 'rejected' ? 'Απορρίφθηκε' : 'Σε αναθεώρηση';
  const statusColor = club?.pendingStatus === 'approved' ? 'text-[#22c55e] bg-[#22c55e]/10 border-[#22c55e]/20' : club?.pendingStatus === 'rejected' ? 'text-red-400 bg-red-500/10 border-red-500/20' : 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';

  const menSquad = club?.squads?.men;
  const womenSquad = club?.squads?.women;
  const academiesSquads = club?.squads?.academies;
  const hasWomen = !!womenSquad?.players?.length;
  const hasAcademies = !!Object.keys(academiesSquads ?? {}).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      <div
        className="relative h-full w-full max-w-xl bg-[#0b1020] border-l border-white/8 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-4 px-6 py-5 border-b border-white/5 shrink-0">
          {club?.logoUrl ? (
            <img src={club.logoUrl} alt={club.name} className="w-12 h-12 rounded-xl object-contain bg-white/5" />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-xl">⚽</div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold text-white truncate">{loading ? '…' : club?.name ?? '—'}</h2>
            {club?.fullName && club.fullName !== club.name && (
              <p className="text-xs text-white/40 truncate">{club.fullName}</p>
            )}
          </div>
          {club && (
            <span className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusColor}`}>
              {statusLabel}
            </span>
          )}
          <button onClick={onClose} className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center text-white/30 text-sm">Φόρτωση…</div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center text-red-400 text-sm">{error}</div>
        ) : club ? (
          <div className="flex-1 overflow-y-auto">
            {/* Breadcrumb */}
            <div className="px-6 py-3 border-b border-white/5">
              <div className="flex items-center gap-1.5 text-[11px] text-white/40 flex-wrap">
                <span>{club.country ?? club.countryCode}</span>
                {club.federationName && <><span className="text-white/20">›</span><span>{club.federationName}</span></>}
                {club.assocName && <><span className="text-white/20">›</span><span>{club.assocName}</span></>}
                {club.competitionName && <><span className="text-white/20">›</span><span className="text-white/70">{club.competitionName}</span></>}
              </div>
            </div>

            {/* Info cards */}
            <div className="px-6 py-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'Πόλη', value: club.city },
                { label: 'Δήμος', value: club.municipality },
                { label: 'Περιφέρεια', value: club.region },
                { label: 'Γήπεδο', value: club.stadium },
                { label: 'Χωρητικότητα', value: club.stadiumCapacity?.toLocaleString('el') },
                { label: 'Ίδρυση', value: club.foundationYear },
              ].filter(({ value }) => value != null).map(({ label, value }) => (
                <div key={label} className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                  <div className="text-[9px] text-white/30 font-semibold tracking-widest uppercase mb-1">{label}</div>
                  <div className="text-xs text-white font-medium">{value ?? '—'}</div>
                </div>
              ))}
            </div>

            {/* People */}
            {(club.president || club.owner) && (
              <div className="px-6 pb-4">
                <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-2">Άνθρωποι</div>
                <div className="flex gap-3 flex-wrap">
                  {club.president && (
                    <div className="flex items-center gap-2 bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                      <span className="text-white/30 text-xs">Πρόεδρος:</span>
                      <span className="text-white text-xs font-medium">{club.president}</span>
                    </div>
                  )}
                  {club.owner && (
                    <div className="flex items-center gap-2 bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                      <span className="text-white/30 text-xs">Ιδιοκτήτης:</span>
                      <span className="text-white text-xs font-medium">{club.owner}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Full Staff */}
            {club.staff && (club.staff.coach || club.staff.assistantCoach || club.staff.physio || club.staff.teamManager || (club.staff.boardMembers?.length ?? 0) > 0) && (
              <div className="px-6 pb-4">
                <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-2">Τεχνικό Τιμ</div>
                <div className="flex flex-wrap gap-2">
                  {club.staff.coach && (
                    <div className="flex items-center gap-2 bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                      <span className="text-white/30 text-xs">Προπονητής:</span>
                      <span className="text-white text-xs font-medium">{club.staff.coach}</span>
                    </div>
                  )}
                  {club.staff.assistantCoach && (
                    <div className="flex items-center gap-2 bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                      <span className="text-white/30 text-xs">Βοηθός:</span>
                      <span className="text-white text-xs font-medium">{club.staff.assistantCoach}</span>
                    </div>
                  )}
                  {club.staff.physio && (
                    <div className="flex items-center gap-2 bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                      <span className="text-white/30 text-xs">Φυσιοθεραπευτής:</span>
                      <span className="text-white text-xs font-medium">{club.staff.physio}</span>
                    </div>
                  )}
                  {club.staff.teamManager && (
                    <div className="flex items-center gap-2 bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                      <span className="text-white/30 text-xs">Team Manager:</span>
                      <span className="text-white text-xs font-medium">{club.staff.teamManager}</span>
                    </div>
                  )}
                </div>
                {(club.staff.boardMembers?.length ?? 0) > 0 && (
                  <div className="mt-2">
                    <div className="text-[9px] text-white/25 uppercase tracking-widest mb-1">Διοικητικό Συμβούλιο</div>
                    <div className="flex flex-wrap gap-1.5">
                      {club.staff.boardMembers!.map((m, i) => (
                        <span key={i} className="text-[11px] bg-white/[0.04] text-white/60 px-2 py-1 rounded border border-white/8">{m}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            {/* Coach fallback — show from squad if no staff object */}
            {!club.staff?.coach && menSquad?.coach && (
              <div className="px-6 pb-4">
                <div className="flex items-center gap-2 bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5 inline-flex">
                  <span className="text-white/30 text-xs">Προπονητής:</span>
                  <span className="text-white text-xs font-medium">{menSquad.coach}</span>
                </div>
              </div>
            )}

            {/* Description */}
            {club.description && (
              <div className="px-6 pb-4">
                <p className="text-xs text-white/50 leading-relaxed">{club.description}</p>
              </div>
            )}

            {/* Squads section */}
            <div className="px-6 pb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase">Ομάδα {club.currentSeason}</div>
                <div className="flex gap-1">
                  {[
                    { key: 'men' as const, label: 'Ανδρών' },
                    ...(hasWomen ? [{ key: 'women' as const, label: 'Γυναικών' }] : []),
                    ...(hasAcademies ? [{ key: 'academies' as const, label: 'Ακαδημίες' }] : []),
                  ].map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => setSquadTab(key)}
                      className={`text-[10px] px-2 py-1 rounded font-semibold transition-colors ${
                        squadTab === key
                          ? 'bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30'
                          : 'text-white/30 hover:text-white/60 border border-transparent'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {squadTab === 'men' && (
                <PlayerGrid players={menSquad?.players ?? []} />
              )}
              {squadTab === 'women' && womenSquad && (
                <PlayerGrid players={womenSquad.players ?? []} />
              )}
              {squadTab === 'academies' && academiesSquads && (
                <div className="space-y-6">
                  {Object.entries(academiesSquads).map(([level, squad]) => (
                    <div key={level}>
                      <div className="text-xs text-white/50 font-semibold mb-3 uppercase tracking-widest">{level}</div>
                      <PlayerGrid players={squad.players ?? []} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Competitions */}
            {(club.competitions?.length ?? 0) > 0 && (
              <div className="px-6 pb-6 border-t border-white/5 pt-4">
                <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-3">Συμμετοχές</div>
                <div className="space-y-1.5">
                  {club.competitions!.map((c, i) => (
                    <div key={i} className="flex items-center justify-between bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                      <span className="text-xs text-white">{c.competitionName}</span>
                      <span className="text-[10px] text-white/40">{c.season}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Season History */}
            {((club.seasonHistory?.length ?? 0) > 0 || detailedHistory.length > 0) && (
              <div className="px-6 pb-6 border-t border-white/5 pt-4">
                <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-3">Ιστορικό Σεζόν</div>
                <div className="relative pl-4">
                  <div className="absolute left-0 top-0 bottom-0 w-px bg-white/10" />
                  <div className="space-y-3">
                    {/* Detailed entries from season_history collection (richer data) */}
                    {detailedHistory.map((entry) => (
                      <div key={entry.id} className="relative">
                        <div className="absolute -left-4 top-1.5 w-2 h-2 rounded-full bg-[#22c55e]/60 border border-[#22c55e]" style={{ transform: 'translateX(-50%)' }} />
                        <div className="bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-white font-medium">{entry.competitionName ?? '—'}</span>
                            <span className="text-[10px] text-white/40 shrink-0">{entry.season}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            {entry.assocName && <span className="text-[10px] text-white/30">{entry.assocName}</span>}
                            {entry.groupName && <span className="text-[10px] text-white/30">• {entry.groupName}</span>}
                            {entry.finalPosition != null && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/50">#{entry.finalPosition}</span>
                            )}
                            {entry.promoted && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/20">▲ Άνοδος</span>
                            )}
                            {entry.relegated && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/20">▼ Υποβιβασμός</span>
                            )}
                          </div>
                          {entry.notes && <div className="text-[10px] text-white/30 mt-1 italic">{entry.notes}</div>}
                        </div>
                      </div>
                    ))}
                    {/* Fallback: basic entries from club-passport (no detailed data) */}
                    {detailedHistory.length === 0 && [...(club.seasonHistory ?? [])].sort((a, b) => b.season.localeCompare(a.season)).map((entry, i) => (
                      <div key={i} className="relative">
                        <div className="absolute -left-4 top-1.5 w-2 h-2 rounded-full bg-white/20 border border-white/30" style={{ transform: 'translateX(-50%)' }} />
                        <div className="bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-white font-medium">{entry.competitionName ?? '—'}</span>
                            <span className="text-[10px] text-white/40 shrink-0">{entry.season}</span>
                          </div>
                          {entry.assocName && <div className="text-[10px] text-white/30 mt-0.5">{entry.assocName}</div>}
                          {entry.gender === 'women' && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-pink-500/15 text-pink-400 border border-pink-500/20">Γυναικείο</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Gallery */}
            {gallery.length > 0 && (
              <div className="px-6 pb-6 border-t border-white/5 pt-4">
                <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-3">Γκαλερί ({gallery.length})</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {gallery.slice(0, 9).map(item => (
                    <button key={item.id} onClick={() => setLightbox(item)}
                      className="aspect-square rounded-lg overflow-hidden bg-white/5 hover:opacity-80 transition-opacity relative">
                      {item.type === 'video' ? (
                        <div className="w-full h-full flex items-center justify-center bg-white/5">
                          <span className="text-2xl">▶</span>
                        </div>
                      ) : (
                        <img src={item.url} alt={item.caption} className="w-full h-full object-cover" />
                      )}
                    </button>
                  ))}
                </div>
                {gallery.length > 9 && (
                  <div className="text-[10px] text-white/30 mt-2 text-center">+{gallery.length - 9} ακόμη</div>
                )}
              </div>
            )}

            {/* Contact */}
            {(club.website || club.phone) && (
              <div className="px-6 pb-6 border-t border-white/5 pt-4">
                <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-3">Επικοινωνία</div>
                <div className="flex flex-wrap gap-2">
                  {club.website && (
                    <a href={club.website} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-[#22c55e]/80 hover:text-[#22c55e] underline underline-offset-2">
                      {club.website}
                    </a>
                  )}
                  {club.phone && <span className="text-xs text-white/50">{club.phone}</span>}
                </div>
              </div>
            )}

            {/* Social Media */}
            {club.socialMedia && Object.values(club.socialMedia).some(Boolean) && (
              <div className="px-6 pb-6 border-t border-white/5 pt-4">
                <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-3">Social Media</div>
                <div className="flex flex-wrap gap-2">
                  {club.socialMedia.instagram && (
                    <a href={`https://instagram.com/${club.socialMedia.instagram.replace('@','')}`} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-lg bg-pink-500/10 text-pink-400 border border-pink-500/20 hover:bg-pink-500/20 transition-colors">
                      <span>📸</span> @{club.socialMedia.instagram.replace('@','')}
                    </a>
                  )}
                  {club.socialMedia.facebook && (
                    <a href={club.socialMedia.facebook.startsWith('http') ? club.socialMedia.facebook : `https://facebook.com/${club.socialMedia.facebook}`} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-colors">
                      <span>👍</span> Facebook
                    </a>
                  )}
                  {club.socialMedia.twitter && (
                    <a href={`https://x.com/${club.socialMedia.twitter.replace('@','')}`} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20 hover:bg-sky-500/20 transition-colors">
                      <span>𝕏</span> @{club.socialMedia.twitter.replace('@','')}
                    </a>
                  )}
                  {club.socialMedia.youtube && (
                    <a href={club.socialMedia.youtube.startsWith('http') ? club.socialMedia.youtube : `https://youtube.com/${club.socialMedia.youtube}`} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors">
                      <span>▶</span> YouTube
                    </a>
                  )}
                  {club.socialMedia.tiktok && (
                    <a href={`https://tiktok.com/@${club.socialMedia.tiktok.replace('@','')}`} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-lg bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 transition-colors">
                      <span>🎵</span> @{club.socialMedia.tiktok.replace('@','')}
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* GPS */}
            {club.gps?.lat && club.gps?.lng && (
              <div className="px-6 pb-6 border-t border-white/5 pt-4">
                <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-3">Τοποθεσία</div>
                <a
                  href={`https://maps.google.com/?q=${club.gps.lat},${club.gps.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs text-[#22c55e]/80 hover:text-[#22c55e] transition-colors"
                >
                  <span>📍</span>
                  <span>{club.stadium ?? club.city ?? 'Δες στο Google Maps'}</span>
                  <span className="text-white/20 text-[10px]">({club.gps.lat.toFixed(4)}, {club.gps.lng.toFixed(4)})</span>
                </a>
                {club.stadiumAddress && (
                  <p className="text-[10px] text-white/30 mt-1 ml-5">{club.stadiumAddress}</p>
                )}
              </div>
            )}

            {/* Meta / confidence */}
            <div className="px-6 pb-6 border-t border-white/5 pt-4">
              <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-2">Πηγές Δεδομένων</div>
              <div className="flex flex-wrap gap-2">
                {club.confidence != null && (
                  <span className="text-[10px] bg-white/5 text-white/40 px-2 py-1 rounded border border-white/8">
                    Βεβαιότητα: {Math.round(club.confidence * 100)}%
                  </span>
                )}
                {club.apiFootballId && (
                  <span className="text-[10px] bg-white/5 text-white/40 px-2 py-1 rounded border border-white/8">
                    API-Football #{club.apiFootballId}
                  </span>
                )}
                {(club.discoverySources ?? []).map((s, i) => (
                  <span key={i} className="text-[10px] bg-white/5 text-white/40 px-2 py-1 rounded border border-white/8">{s}</span>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
          <div className="max-w-2xl w-full" onClick={e => e.stopPropagation()}>
            {lightbox.type === 'video' ? (
              <video src={lightbox.url} controls className="w-full rounded-xl" />
            ) : (
              <img src={lightbox.url} alt={lightbox.caption} className="w-full rounded-xl object-contain max-h-[80vh]" />
            )}
            {lightbox.caption && <p className="text-white/60 text-sm text-center mt-3">{lightbox.caption}</p>}
            <button onClick={() => setLightbox(null)} className="absolute top-4 right-4 text-white/60 hover:text-white text-2xl">✕</button>
          </div>
        </div>
      )}
    </div>
  );
}
