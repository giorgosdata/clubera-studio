'use client';
import { useEffect } from 'react';
import { DiscoveredClub } from '@/lib/types';

interface Props {
  club: DiscoveredClub;
  onClose: () => void;
}

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex gap-3">
      <span className="text-white/40 text-xs w-28 flex-shrink-0 pt-0.5">{label}</span>
      <span className="text-white/80 text-sm break-all">{value}</span>
    </div>
  );
}

function Tags({ label, items }: { label: string; items?: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="flex gap-3">
      <span className="text-white/40 text-xs w-28 flex-shrink-0 pt-1">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span key={item} className="text-xs px-2 py-0.5 bg-white/10 rounded-full text-white/70">{item}</span>
        ))}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5">
      <p className="text-[10px] font-bold tracking-widest text-white/30 uppercase">{title}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

export default function ClubDetailModal({ club, onClose }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const confidencePct = Math.round(club.confidence * 100);
  const confColor = confidencePct >= 80 ? '#22c55e' : confidencePct >= 50 ? '#eab308' : '#f87171';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg bg-[#111837] border border-white/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-4 px-5 pt-5 pb-4 border-b border-white/10 flex-shrink-0">
          {club.logoUrl ? (
            <img
              src={club.logoUrl}
              alt={club.name}
              className="w-14 h-14 rounded-xl object-contain bg-white/5 p-1 flex-shrink-0"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center text-2xl font-black text-white/20 flex-shrink-0">
              {club.name[0]}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-white truncate">{club.name}</h2>
            {club.shortName && <p className="text-sm text-white/40">{club.shortName}</p>}
            <div className="flex items-center gap-2 mt-1">
              {club.city && <span className="text-xs text-white/50">📍 {club.city}</span>}
              <span className="text-xs font-bold" style={{ color: confColor }}>{confidencePct}% confidence</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors text-lg"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-5">

          {/* Identity */}
          <Section title="Identity">
            <Row label="Clubera ID"     value={club.cluberaId} />
            <Row label="Foundation"     value={club.foundationYear} />
            <Row label="Competition"    value={club.currentCompetition} />
            <Tags label="Colors"        items={club.colors} />
          </Section>

          {/* Stadium */}
          {(club.stadium || club.stadiumAddress || club.coordinates) && (
            <Section title="Stadium">
              <Row label="Name"         value={club.stadium} />
              <Row label="Address"      value={club.stadiumAddress} />
              <Row label="Coordinates"  value={club.coordinates} />
            </Section>
          )}

          {/* Management */}
          {(club.president || club.coach) && (
            <Section title="Management">
              <Row label="President"    value={club.president} />
              <Row label="Coach"        value={club.coach} />
            </Section>
          )}

          {/* Academies & Teams */}
          {((club.academyTeams && club.academyTeams.length > 0) || (club.womenTeams && club.womenTeams.length > 0)) && (
            <Section title="Academies & Teams">
              <Tags label="Academy"     items={club.academyTeams} />
              <Tags label="Women"       items={club.womenTeams} />
            </Section>
          )}

          {/* Contact */}
          {(club.email || club.phone || club.website) && (
            <Section title="Contact">
              <Row label="Email"        value={club.email} />
              <Row label="Phone"        value={club.phone} />
              <Row label="Website"      value={club.website} />
            </Section>
          )}

          {/* Social */}
          {club.socialLinks && club.socialLinks.length > 0 && (
            <Section title="Social Media">
              {club.socialLinks.map((link) => (
                <Row key={link} label="" value={link} />
              ))}
            </Section>
          )}

          {/* History */}
          {club.history && club.history.length > 0 && (
            <Section title="History">
              <Tags label="Past leagues" items={club.history} />
            </Section>
          )}

          {/* Sources */}
          <Section title="Data Sources">
            <Row label="Status"         value={club.verificationStatus} />
            <Row label="Last updated"   value={club.lastUpdated} />
            {club.sources.length > 0 && (
              <div className="flex gap-3">
                <span className="text-white/40 text-xs w-28 flex-shrink-0 pt-1">Sources</span>
                <div className="space-y-1">
                  {club.sources.map((s) => (
                    <p key={s} className="text-xs text-white/50 break-all">{s}</p>
                  ))}
                </div>
              </div>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}
