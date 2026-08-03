'use client';

import { useState, useEffect, useCallback } from 'react';
import ClubPassportModal from './ClubPassportModal';

interface OfficialSource {
  id: string;
  name: string;
  url: string;
  type: string;
  reliability: number;
  status: 'active' | 'inactive' | 'error';
  lastCrawled?: string | null;
  lastClubsFound?: number | null;
  association?: string | null;
  competition?: string | null;
}

interface ProposedData {
  name: string;
  competitionName: string;
  competitionId: string;
  assocName: string;
  gender: string;
  season: string;
  countryCode: string;
  country: string;
  assocId: string;
  city: string | null;
  stadium: string | null;
  logoUrl: string | null;
  website: string | null;
}

interface PendingChange {
  id: string;
  entityType: string;
  changeType: string;
  proposedData: ProposedData;
  confidence: number;
  status: 'pending' | 'approved' | 'rejected';
  reviewNotes: string | null;
  createdAt: string;
}

interface Counts {
  pending: number;
  approved: number;
  rejected: number;
}

type FilterTab = 'all' | 'pending' | 'approved' | 'rejected';

const STATUS_BADGE: Record<PendingChange['status'], string> = {
  pending: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  approved: 'bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30',
  rejected: 'bg-red-500/20 text-red-400 border border-red-500/30',
};

const STATUS_LABEL: Record<PendingChange['status'], string> = {
  pending: 'Εκκρεμεί',
  approved: 'Εγκρίθηκε',
  rejected: 'Απορρίφθηκε',
};

export default function PilotDashboard() {
  const [items, setItems] = useState<PendingChange[]>([]);
  const [counts, setCounts] = useState<Counts>({ pending: 0, approved: 0, rejected: 0 });
  const [filter, setFilter] = useState<FilterTab>('all');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedClubId, setSelectedClubId] = useState<string | null>(null);
  const [sources, setSources] = useState<OfficialSource[]>([]);
  const [sourcesLoading, setSourcesLoading] = useState(false);
  const [seedLoading, setSeedLoading] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'queue' | 'sources' | 'n8n'>('queue');

  const fetchData = useCallback(async (tab: FilterTab) => {
    setLoading(true);
    setError(null);
    try {
      const url =
        tab === 'all'
          ? '/api/pending-changes'
          : `/api/pending-changes?status=${tab}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { items: PendingChange[]; counts: Counts };
      setItems(json.items);
      // Always fetch total counts from all
      if (tab !== 'all') {
        const allRes = await fetch('/api/pending-changes');
        if (allRes.ok) {
          const allJson = (await allRes.json()) as { counts: Counts };
          setCounts(allJson.counts);
        }
      } else {
        setCounts(json.counts);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Σφάλμα φόρτωσης');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData(filter);
  }, [filter, fetchData]);

  const fetchSources = useCallback(async () => {
    setSourcesLoading(true);
    try {
      const res = await fetch('/api/source-registry?mode=sources&countryCode=GR');
      const d = await res.json();
      setSources(d.sources ?? []);
    } finally {
      setSourcesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'sources') void fetchSources();
  }, [activeTab, fetchSources]);

  const EPSATH_SOURCES = [
    { name: 'ΕΠΣ Αθηνών - Α\' Κατηγορία', url: 'https://epsath.gr', competition: "Α' Κατηγορία" },
    { name: 'ΕΠΣ Αθηνών - Β\'1 Κατηγορία', url: 'https://epsath.gr', competition: "Β'1 Κατηγορία" },
    { name: 'ΕΠΣ Αθηνών - Β\'2 Κατηγορία', url: 'https://epsath.gr', competition: "Β'2 Κατηγορία" },
    { name: 'ΕΠΣ Αθηνών - Γ\'1 Κατηγορία', url: 'https://epsath.gr', competition: "Γ'1 Κατηγορία" },
    { name: 'ΕΠΣ Αθηνών - Γ\'2 Κατηγορία', url: 'https://epsath.gr', competition: "Γ'2 Κατηγορία" },
    { name: 'ΕΠΣ Αθηνών - Γυναικών', url: 'https://epsath.gr', competition: "Γυναικών" },
  ];

  async function seedSources() {
    setSeedLoading(true);
    setSeedMessage(null);
    try {
      let created = 0;
      for (const s of EPSATH_SOURCES) {
        await fetch('/api/source-registry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: s.name, url: s.url, country: 'Greece', countryCode: 'GR',
            association: 'ΕΠΣ Αθηνών', competition: s.competition, season: '2024-25',
            type: 'official', reliability: 90, crawlFrequency: 'weekly',
          }),
        });
        created++;
      }
      setSeedMessage(`✅ ${created} πηγές δημιουργήθηκαν`);
      void fetchSources();
    } catch {
      setSeedMessage('❌ Σφάλμα δημιουργίας πηγών');
    } finally {
      setSeedLoading(false);
    }
  }

  async function triggerCrawl(source: OfficialSource) {
    setSeedMessage(null);
    try {
      const res = await fetch('/api/webhooks/n8n', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country: 'Greece', countryCode: 'GR',
          association: source.association ?? 'ΕΠΣ Αθηνών',
          competition: source.competition ?? '',
          season: '2024-25',
          sourceUrl: source.url,
        }),
      });
      const d = await res.json();
      setSeedMessage(`✅ Crawl ολοκληρώθηκε · ${d.clubsFound ?? 0} σύλλογοι`);
      void fetchSources();
    } catch {
      setSeedMessage('❌ Σφάλμα crawl');
    }
  }

  async function handleAction(id: string, status: 'approved' | 'rejected') {
    setActionLoading(id);
    // Optimistic update
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
    try {
      const res = await fetch(`/api/pending-changes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // Refresh counts
      const allRes = await fetch('/api/pending-changes');
      if (allRes.ok) {
        const allJson = (await allRes.json()) as { counts: Counts };
        setCounts(allJson.counts);
      }
    } catch (e) {
      // Revert optimistic update on failure
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 'pending' } : item))
      );
      setError(e instanceof Error ? e.message : 'Σφάλμα ενημέρωσης');
    } finally {
      setActionLoading(null);
    }
  }

  const tabs: { key: FilterTab; label: string; count?: number }[] = [
    { key: 'all', label: 'Όλα', count: counts.pending + counts.approved + counts.rejected },
    { key: 'pending', label: 'Εκκρεμή', count: counts.pending },
    { key: 'approved', label: 'Εγκεκριμένα', count: counts.approved },
    { key: 'rejected', label: 'Απορριφθέντα', count: counts.rejected },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-white">Pilot — ΕΠΣ Αθηνών</h2>
          <p className="text-sm text-white/50">Δοκιμαστικό mapping για την ΕΠΣ Αθηνών · 2024-2025</p>
        </div>
        <div className="flex gap-1 bg-white/5 rounded-lg p-1">
          {(['queue', 'sources', 'n8n'] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${activeTab === t ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'}`}>
              {t === 'queue' ? '📋 Ουρά' : t === 'sources' ? '🔗 Πηγές' : '⚙️ n8n / Cron'}
            </button>
          ))}
        </div>
      </div>

      {seedMessage && (
        <div className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white/80">{seedMessage}</div>
      )}

      {/* ===== TAB: QUEUE ===== */}
      {activeTab === 'queue' && (<>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-[#111837] rounded-xl p-4 border border-white/5">
          <div className="text-2xl font-bold text-yellow-400">{counts.pending}</div>
          <div className="text-xs text-white/50 mt-1">Εκκρεμή</div>
        </div>
        <div className="bg-[#111837] rounded-xl p-4 border border-white/5">
          <div className="text-2xl font-bold text-[#22c55e]">{counts.approved}</div>
          <div className="text-xs text-white/50 mt-1">Εγκεκριμένα</div>
        </div>
        <div className="bg-[#111837] rounded-xl p-4 border border-white/5">
          <div className="text-2xl font-bold text-red-400">{counts.rejected}</div>
          <div className="text-xs text-white/50 mt-1">Απορριφθέντα</div>
        </div>
      </div>

      {/* Association info card */}
      <div className="bg-[#111837] rounded-xl p-5 border border-white/5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="text-sm font-semibold text-white mb-3">Πληροφορίες Ένωσης</div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
              <div>
                <span className="text-white/40">Όνομα:</span>{' '}
                <span className="text-white">ΕΠΣ Αθηνών</span>
              </div>
              <div>
                <span className="text-white/40">Περιοχή:</span>{' '}
                <span className="text-white">Αττική</span>
              </div>
              <div>
                <span className="text-white/40">Ομοσπονδία:</span>{' '}
                <span className="text-white">ΕΠΟ</span>
              </div>
              <div>
                <span className="text-white/40">Χώρα:</span>{' '}
                <span className="text-white">Greece</span>
              </div>
            </div>
          </div>
          <div className="shrink-0">
            <div className="text-white/40 text-xs mb-2">Πρωταθλήματα (6)</div>
            <div className="flex flex-wrap gap-1.5">
              {["Α'", "Β'1", "Β'2", "Γ'1", "Γ'2", "Γυναικών"].map((cat) => (
                <span
                  key={cat}
                  className="px-2 py-0.5 rounded text-xs bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/20"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Review Queue */}
      <div className="bg-[#111837] rounded-xl border border-white/5 overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between flex-wrap gap-3">
          <div className="text-sm font-semibold text-white">Ουρά Αξιολόγησης</div>
          {/* Filter tabs */}
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={[
                  'px-3 py-1 rounded text-xs font-medium transition-colors',
                  filter === tab.key
                    ? 'bg-white/10 text-white'
                    : 'text-white/40 hover:text-white/70',
                ].join(' ')}
              >
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="ml-1.5 text-[10px] text-white/30">({tab.count})</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="px-5 py-3 text-sm text-red-400 bg-red-500/5 border-b border-red-500/10">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16 text-white/30 text-sm">
            Φόρτωση...
          </div>
        ) : items.length === 0 ? (
          <div className="flex items-center justify-center py-16 text-white/30 text-sm">
            Δεν βρέθηκαν εγγραφές
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-5 py-3 text-white/40 font-medium text-xs">Σύλλογος</th>
                  <th className="text-left px-4 py-3 text-white/40 font-medium text-xs">Πρωτάθλημα</th>
                  <th className="text-left px-4 py-3 text-white/40 font-medium text-xs">Βεβαιότητα</th>
                  <th className="text-left px-4 py-3 text-white/40 font-medium text-xs">Κατάσταση</th>
                  <th className="text-right px-5 py-3 text-white/40 font-medium text-xs">Ενέργειες</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const isActing = actionLoading === item.id;
                  return (
                    <tr
                      key={item.id}
                      className={[
                        'border-b border-white/5 transition-colors',
                        idx % 2 === 0 ? 'bg-transparent' : 'bg-white/[0.015]',
                        'hover:bg-white/[0.03]',
                      ].join(' ')}
                    >
                      <td className="px-5 py-3">
                        <button
                          onClick={() => setSelectedClubId(item.id)}
                          className="text-white font-medium hover:text-[#22c55e] transition-colors text-left"
                        >
                          {item.proposedData?.name ?? '—'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-white/60">
                        {item.proposedData?.competitionName ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-white/60">
                        {item.confidence != null
                          ? `${Math.round(item.confidence * 100)}%`
                          : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={[
                            'px-2 py-0.5 rounded-full text-xs font-medium',
                            STATUS_BADGE[item.status],
                          ].join(' ')}
                        >
                          {STATUS_LABEL[item.status]}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        {item.status === 'pending' ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              disabled={isActing}
                              onClick={() => void handleAction(item.id, 'approved')}
                              className="px-3 py-1 rounded text-xs font-medium bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/20 hover:bg-[#22c55e]/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isActing ? '...' : 'Έγκριση'}
                            </button>
                            <button
                              disabled={isActing}
                              onClick={() => void handleAction(item.id, 'rejected')}
                              className="px-3 py-1 rounded text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isActing ? '...' : 'Απόρριψη'}
                            </button>
                          </div>
                        ) : (
                          <span className="text-white/20 text-xs">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedClubId && (
        <ClubPassportModal
          pendingId={selectedClubId}
          onClose={() => setSelectedClubId(null)}
        />
      )}

      </>)}

      {/* ===== TAB: SOURCES ===== */}
      {activeTab === 'sources' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="text-sm font-semibold text-white">Εγκεκριμένες Πηγές — ΕΠΣ Αθηνών</div>
            <div className="flex gap-2">
              <button onClick={() => void fetchSources()} className="px-3 py-1.5 rounded text-xs border border-white/10 text-white/50 hover:text-white">↻ Ανανέωση</button>
              {sources.length === 0 && (
                <button onClick={() => void seedSources()} disabled={seedLoading}
                  className="px-3 py-1.5 rounded text-xs bg-[#22c55e] text-black font-semibold disabled:opacity-40">
                  {seedLoading ? 'Δημιουργία...' : '+ Δημιουργία Πηγών ΕΠΣ Αθηνών'}
                </button>
              )}
            </div>
          </div>

          <div className="bg-[#111837] rounded-xl border border-white/5 overflow-hidden">
            {sourcesLoading ? (
              <div className="text-white/40 text-sm text-center py-10">Φόρτωση...</div>
            ) : sources.length === 0 ? (
              <div className="text-center py-10">
                <div className="text-white/30 text-sm mb-3">Δεν έχουν οριστεί πηγές για αυτό το pilot</div>
                <div className="text-white/20 text-xs">Πατήστε «Δημιουργία Πηγών ΕΠΣ Αθηνών» για να δημιουργήσετε τις 6 κατηγορίες</div>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left px-5 py-3 text-white/40 font-medium text-xs">Πηγή</th>
                    <th className="text-left px-4 py-3 text-white/40 font-medium text-xs">Διοργάνωση</th>
                    <th className="text-left px-4 py-3 text-white/40 font-medium text-xs">Αξιοπιστία</th>
                    <th className="text-left px-4 py-3 text-white/40 font-medium text-xs">Τελ. Crawl</th>
                    <th className="text-right px-5 py-3 text-white/40 font-medium text-xs">Ενέργεια</th>
                  </tr>
                </thead>
                <tbody>
                  {sources.map((s, i) => (
                    <tr key={s.id} className={`border-b border-white/5 ${i % 2 === 0 ? '' : 'bg-white/[0.015]'}`}>
                      <td className="px-5 py-3">
                        <div className="text-white text-xs font-medium">{s.name}</div>
                        <div className="text-white/30 text-[10px]">{s.url}</div>
                      </td>
                      <td className="px-4 py-3 text-white/60 text-xs">{s.competition ?? '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
                            <div style={{ width: `${s.reliability}%` }} className="h-full bg-[#22c55e] rounded-full" />
                          </div>
                          <span className="text-[10px] text-white/40">{s.reliability}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-white/40 text-xs">
                        {s.lastCrawled ? new Date(s.lastCrawled).toLocaleDateString('el-GR') : '—'}
                        {s.lastClubsFound != null && <span className="ml-1 text-white/30">({s.lastClubsFound} σύλλογοι)</span>}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button onClick={() => void triggerCrawl(s)}
                          className="px-2 py-1 rounded text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-colors">
                          ▶ Crawl
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ===== TAB: n8n / CRON ===== */}
      {activeTab === 'n8n' && (
        <div className="space-y-4">
          <div className="text-sm font-semibold text-white">Αυτοματοποίηση — n8n & Vercel Cron</div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* n8n webhook */}
            <div className="bg-[#111837] rounded-xl border border-white/5 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">⚙️</span>
                <span className="text-white font-semibold text-sm">n8n Webhook</span>
              </div>
              <p className="text-white/50 text-xs leading-relaxed">
                Στο n8n δημιουργήστε ένα HTTP Request node που κάνει POST στο παρακάτω endpoint. Το Clubera θα τρέξει discovery αυτόματα.
              </p>
              <div className="bg-black/30 rounded-lg px-3 py-2 font-mono text-xs text-[#22c55e] break-all">
                POST /api/webhooks/n8n?secret=N8N_WEBHOOK_SECRET
              </div>
              <div className="text-white/40 text-xs">Body (JSON):</div>
              <div className="bg-black/30 rounded-lg px-3 py-2 font-mono text-xs text-blue-300 whitespace-pre">
{`{
  "country": "Greece",
  "countryCode": "GR",
  "association": "ΕΠΣ Αθηνών",
  "competition": "Α' Κατηγορία",
  "season": "2024-25",
  "sourceUrl": "https://epsath.gr"
}`}
              </div>
              <div className="text-white/30 text-xs">
                Ορίστε env var <span className="text-white/50 font-mono">N8N_WEBHOOK_SECRET</span> στο Vercel για ασφάλεια.
              </div>
            </div>

            {/* Vercel Cron */}
            <div className="bg-[#111837] rounded-xl border border-white/5 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">🕒</span>
                <span className="text-white font-semibold text-sm">Vercel Cron</span>
              </div>
              <p className="text-white/50 text-xs leading-relaxed">
                Τρέχει αυτόματα κάθε Δευτέρα στις 03:00 UTC. Σαρώνει όλες τις ενεργές πηγές από το Source Registry.
              </p>
              <div className="bg-black/30 rounded-lg px-3 py-2 font-mono text-xs text-[#22c55e]">
                GET /api/cron/crawl
              </div>
              <div className="text-white/40 text-xs">Πρόγραμμα (vercel.json):</div>
              <div className="bg-black/30 rounded-lg px-3 py-2 font-mono text-xs text-blue-300 whitespace-pre">
{`{
  "crons": [{
    "path": "/api/cron/crawl",
    "schedule": "0 3 * * 1"
  }]
}`}
              </div>
              <div className="text-white/30 text-xs">
                Ορίστε env var <span className="text-white/50 font-mono">CRON_SECRET</span> στο Vercel για ασφάλεια.
              </div>
            </div>
          </div>

          {/* Firecrawl info */}
          <div className="bg-[#111837] rounded-xl border border-white/5 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">🕷️</span>
              <span className="text-white font-semibold text-sm">Firecrawl (Προαιρετικό)</span>
            </div>
            <p className="text-white/50 text-xs leading-relaxed">
              Αν οριστεί <span className="font-mono text-white/70">FIRECRAWL_API_KEY</span> στο Vercel, το discovery θα σαρώνει πρώτα την επίσημη πηγή (π.χ. epsath.gr) και στη συνέχεια θα περνά το περιεχόμενο στο AI για εξαγωγή δεδομένων. Χωρίς αυτό, το AI χρησιμοποιεί τις γνώσεις του για τη συγκεκριμένη διοργάνωση.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-[#22c55e]/5 border border-[#22c55e]/15 rounded-lg px-3 py-2">
                <div className="text-[#22c55e] font-medium mb-1">Με Firecrawl</div>
                <div className="text-white/40">Δεδομένα από πραγματικές σελίδες · Υψηλότερη ακρίβεια</div>
              </div>
              <div className="bg-white/3 border border-white/5 rounded-lg px-3 py-2">
                <div className="text-white/60 font-medium mb-1">Χωρίς Firecrawl</div>
                <div className="text-white/40">AI από training knowledge · Χαμηλότερη εμπιστοσύνη</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
