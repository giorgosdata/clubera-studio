'use client';

import { useState, useEffect, useCallback } from 'react';

type EventType = 'goal' | 'own_goal' | 'penalty' | 'yellow_card' | 'red_card' | 'yellow_red_card' | 'assist' | 'substitution';

interface MatchEvent {
  id: string;
  type: EventType;
  playerName: string;
  minute: number;
  team: 'home' | 'away';
  notes?: string | null;
}

const EVENT_ICONS: Record<EventType, string> = {
  goal: '⚽', own_goal: '⚽', penalty: '⚽', yellow_card: '🟨', red_card: '🟥', yellow_red_card: '🟧', assist: '🎯', substitution: '🔄',
};
const EVENT_LABELS: Record<EventType, string> = {
  goal: 'Γκολ', own_goal: 'Αυτογκόλ', penalty: 'Πέναλτι', yellow_card: 'Κίτρινη', red_card: 'Κόκκινη', yellow_red_card: 'Κίτρινη+Κόκκινη', assist: 'Ασίστ', substitution: 'Αλλαγή',
};

interface Match {
  id: string;
  homeClubId: string;
  homeClubName: string;
  awayClubId: string;
  awayClubName: string;
  homeScore: number;
  awayScore: number;
  status: 'upcoming' | 'live' | 'halftime' | 'finished';
  minute?: string | null;
  scheduledAt: string;
  league: string;
  competitionId?: string | null;
  venue?: string | null;
}

const STATUS_LABELS: Record<string, string> = {
  upcoming: 'Επερχόμενος',
  live: 'Live',
  halftime: 'Ημίχρονο',
  finished: 'Τελικό',
};

const STATUS_COLORS: Record<string, string> = {
  upcoming: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  live: 'text-green-400 bg-green-400/10 border-green-400/20',
  halftime: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  finished: 'text-white/40 bg-white/5 border-white/10',
};

function fmt(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('el-GR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function MatchesManager() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterClub, setFilterClub] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editScore, setEditScore] = useState<Match | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    homeClubName: '',
    homeClubId: '',
    awayClubName: '',
    awayClubId: '',
    scheduledAt: '',
    league: '',
    competitionId: '',
    venue: '',
  });

  const [scoreForm, setScoreForm] = useState({ homeScore: 0, awayScore: 0, status: 'upcoming', minute: '' });
  const [eventsMatch, setEventsMatch] = useState<Match | null>(null);
  const [events, setEvents] = useState<MatchEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [newEvent, setNewEvent] = useState<{ type: EventType; playerName: string; minute: string; team: 'home' | 'away'; notes: string }>({ type: 'goal', playerName: '', minute: '', team: 'home', notes: '' });
  const [submittingEvent, setSubmittingEvent] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set('status', filterStatus);
      if (filterClub) params.set('clubId', filterClub);
      const res = await fetch(`/api/matches?${params}`);
      const data = await res.json();
      setMatches(data.items ?? []);
    } catch {
      setMatches([]);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterClub]);

  useEffect(() => { load(); }, [load]);

  async function createMatch() {
    if (!form.homeClubName || !form.awayClubName || !form.scheduledAt || !form.league) return;
    setSubmitting(true);
    try {
      await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          homeClubId: form.homeClubId || form.homeClubName,
          awayClubId: form.awayClubId || form.awayClubName,
        }),
      });
      setShowForm(false);
      setForm({ homeClubName: '', homeClubId: '', awayClubName: '', awayClubId: '', scheduledAt: '', league: '', competitionId: '', venue: '' });
      load();
    } finally {
      setSubmitting(false);
    }
  }

  async function updateScore() {
    if (!editScore) return;
    setSubmitting(true);
    try {
      await fetch('/api/matches', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editScore.id,
          homeScore: scoreForm.homeScore,
          awayScore: scoreForm.awayScore,
          status: scoreForm.status,
          minute: scoreForm.minute || null,
        }),
      });
      setEditScore(null);
      load();
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteMatch(id: string) {
    if (!confirm('Διαγραφή αγώνα;')) return;
    await fetch(`/api/matches?id=${id}`, { method: 'DELETE' });
    load();
  }

  async function openEvents(m: Match) {
    setEventsMatch(m);
    setEventsLoading(true);
    setEvents([]);
    try {
      const res = await fetch(`/api/match-events?matchId=${m.id}`);
      const d = await res.json();
      setEvents(d.events ?? []);
    } finally {
      setEventsLoading(false);
    }
  }

  async function addEvent() {
    if (!eventsMatch || !newEvent.playerName || !newEvent.minute) return;
    setSubmittingEvent(true);
    try {
      await fetch('/api/match-events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId: eventsMatch.id, ...newEvent, minute: Number(newEvent.minute) }),
      });
      setNewEvent({ type: 'goal', playerName: '', minute: '', team: 'home', notes: '' });
      const res = await fetch(`/api/match-events?matchId=${eventsMatch.id}`);
      const d = await res.json();
      setEvents(d.events ?? []);
    } finally {
      setSubmittingEvent(false);
    }
  }

  async function deleteEvent(eventId: string) {
    if (!eventsMatch) return;
    await fetch(`/api/match-events?matchId=${eventsMatch.id}&id=${eventId}`, { method: 'DELETE' });
    const res = await fetch(`/api/match-events?matchId=${eventsMatch.id}`);
    const d = await res.json();
    setEvents(d.events ?? []);
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-2 flex-wrap">
          {['', 'upcoming', 'live', 'finished'].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={[
                'px-3 py-1 rounded-full text-xs border transition-colors',
                filterStatus === s
                  ? 'bg-[#22c55e] text-black border-[#22c55e]'
                  : 'text-white/50 border-white/10 hover:border-white/30',
              ].join(' ')}
            >
              {s === '' ? 'Όλοι' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>
        <div className="flex-1 min-w-[180px]">
          <input
            value={filterClub}
            onChange={e => setFilterClub(e.target.value)}
            placeholder="Φιλτράρισμα κατά club ID..."
            className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-1.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-[#22c55e]/50"
            onKeyDown={e => e.key === 'Enter' && load()}
          />
        </div>
        <button onClick={load} className="px-3 py-1.5 rounded-md bg-white/5 text-white/60 hover:text-white text-xs border border-white/10 hover:border-white/20">
          ↻ Ανανέωση
        </button>
        <button
          onClick={() => setShowForm(true)}
          className="px-3 py-1.5 rounded-md bg-[#22c55e] text-black text-xs font-semibold hover:bg-[#16a34a]"
        >
          + Νέος Αγώνας
        </button>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-4 gap-3">
        {(['upcoming', 'live', 'halftime', 'finished'] as const).map(s => (
          <div key={s} className="bg-white/3 border border-white/5 rounded-lg p-3">
            <div className="text-white/40 text-[10px] uppercase tracking-wider">{STATUS_LABELS[s]}</div>
            <div className="text-white font-bold text-xl mt-1">{matches.filter(m => m.status === s).length}</div>
          </div>
        ))}
      </div>

      {/* Match list */}
      {loading ? (
        <div className="text-white/40 text-sm text-center py-8">Φόρτωση...</div>
      ) : matches.length === 0 ? (
        <div className="text-white/30 text-sm text-center py-8">Δεν βρέθηκαν αγώνες</div>
      ) : (
        <div className="space-y-2">
          {matches.map(m => (
            <div key={m.id} className="bg-white/3 border border-white/5 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              {/* Teams + score */}
              <div className="flex-1 flex items-center gap-3">
                <div className="text-right flex-1">
                  <div className="text-white font-semibold text-sm">{m.homeClubName}</div>
                  <div className="text-white/30 text-[10px]">{m.homeClubId}</div>
                </div>
                <button
                  onClick={() => { setEditScore(m); setScoreForm({ homeScore: m.homeScore, awayScore: m.awayScore, status: m.status, minute: m.minute ?? '' }); }}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <span className="text-white font-mono font-bold text-lg">{m.homeScore}</span>
                  <span className="text-white/30 text-sm">–</span>
                  <span className="text-white font-mono font-bold text-lg">{m.awayScore}</span>
                </button>
                <div className="flex-1">
                  <div className="text-white font-semibold text-sm">{m.awayClubName}</div>
                  <div className="text-white/30 text-[10px]">{m.awayClubId}</div>
                </div>
              </div>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-2 text-[10px]">
                <span className={`px-2 py-0.5 rounded-full border font-semibold ${STATUS_COLORS[m.status]}`}>
                  {STATUS_LABELS[m.status]}{m.minute ? ` ${m.minute}'` : ''}
                </span>
                <span className="text-white/40">{m.league}</span>
                <span className="text-white/30">{fmt(m.scheduledAt)}</span>
                {m.venue && <span className="text-white/30">{m.venue}</span>}
              </div>

              {/* Actions */}
              <div className="flex gap-1">
                <button
                  onClick={() => openEvents(m)}
                  className="px-2 py-1 text-[10px] text-blue-400 hover:text-blue-300 border border-blue-400/20 hover:border-blue-400/40 rounded transition-colors"
                >
                  ⚽ Γεγονότα
                </button>
                <button
                  onClick={() => deleteMatch(m.id)}
                  className="px-2 py-1 text-[10px] text-red-400 hover:text-red-300 border border-red-400/20 hover:border-red-400/40 rounded transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Match Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-[#0e1628] border border-white/10 rounded-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h2 className="text-white font-bold text-base mb-4">Νέος Αγώνας</h2>
            <div className="space-y-3">
              {[
                { label: 'Γηπεδούχος (Όνομα)', key: 'homeClubName', required: true },
                { label: 'Γηπεδούχος (Club ID)', key: 'homeClubId', required: false },
                { label: 'Φιλοξενούμενος (Όνομα)', key: 'awayClubName', required: true },
                { label: 'Φιλοξενούμενος (Club ID)', key: 'awayClubId', required: false },
                { label: 'Γκρόπ / League', key: 'league', required: true },
                { label: 'Competition ID', key: 'competitionId', required: false },
                { label: 'Γήπεδο', key: 'venue', required: false },
              ].map(({ label, key, required }) => (
                <div key={key}>
                  <label className="text-white/50 text-[10px] uppercase tracking-wider block mb-1">{label}{required && ' *'}</label>
                  <input
                    value={form[key as keyof typeof form]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#22c55e]/50"
                  />
                </div>
              ))}
              <div>
                <label className="text-white/50 text-[10px] uppercase tracking-wider block mb-1">Ημερομηνία & Ώρα *</label>
                <input
                  type="datetime-local"
                  value={form.scheduledAt}
                  onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#22c55e]/50"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-lg border border-white/10 text-white/50 text-sm hover:text-white hover:border-white/20">Άκυρο</button>
              <button
                onClick={createMatch}
                disabled={submitting || !form.homeClubName || !form.awayClubName || !form.scheduledAt || !form.league}
                className="flex-1 py-2 rounded-lg bg-[#22c55e] text-black text-sm font-semibold disabled:opacity-40"
              >
                {submitting ? 'Αποθήκευση...' : 'Αποθήκευση'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Score Modal */}
      {editScore && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setEditScore(null)}>
          <div className="bg-[#0e1628] border border-white/10 rounded-2xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <h2 className="text-white font-bold text-base mb-1">Ενημέρωση Αποτελέσματος</h2>
            <p className="text-white/40 text-xs mb-4">{editScore.homeClubName} vs {editScore.awayClubName}</p>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1 text-center">
                <div className="text-white/50 text-[10px] mb-1">{editScore.homeClubName}</div>
                <input
                  type="number" min={0}
                  value={scoreForm.homeScore}
                  onChange={e => setScoreForm(f => ({ ...f, homeScore: parseInt(e.target.value) || 0 }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-3 text-white text-2xl font-bold text-center focus:outline-none focus:border-[#22c55e]/50"
                />
              </div>
              <div className="text-white/30 text-xl">–</div>
              <div className="flex-1 text-center">
                <div className="text-white/50 text-[10px] mb-1">{editScore.awayClubName}</div>
                <input
                  type="number" min={0}
                  value={scoreForm.awayScore}
                  onChange={e => setScoreForm(f => ({ ...f, awayScore: parseInt(e.target.value) || 0 }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-3 text-white text-2xl font-bold text-center focus:outline-none focus:border-[#22c55e]/50"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="text-white/50 text-[10px] uppercase tracking-wider block mb-1">Κατάσταση</label>
                <select
                  value={scoreForm.status}
                  onChange={e => setScoreForm(f => ({ ...f, status: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-white text-sm focus:outline-none"
                >
                  {Object.entries(STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k} className="bg-[#0e1628]">{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-white/50 text-[10px] uppercase tracking-wider block mb-1">Λεπτό</label>
                <input
                  value={scoreForm.minute}
                  onChange={e => setScoreForm(f => ({ ...f, minute: e.target.value }))}
                  placeholder="π.χ. 67"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditScore(null)} className="flex-1 py-2 rounded-lg border border-white/10 text-white/50 text-sm hover:text-white hover:border-white/20">Άκυρο</button>
              <button
                onClick={updateScore}
                disabled={submitting}
                className="flex-1 py-2 rounded-lg bg-[#22c55e] text-black text-sm font-semibold disabled:opacity-40"
              >
                {submitting ? 'Αποθήκευση...' : 'Αποθήκευση'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Match Events Modal */}
      {eventsMatch && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setEventsMatch(null)}>
          <div className="bg-[#0e1628] border border-white/10 rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-white font-bold text-base">Γεγονότα Αγώνα</h2>
                <p className="text-white/40 text-xs mt-0.5">{eventsMatch.homeClubName} {eventsMatch.homeScore}–{eventsMatch.awayScore} {eventsMatch.awayClubName}</p>
              </div>
              <button onClick={() => setEventsMatch(null)} className="text-white/30 hover:text-white text-lg">✕</button>
            </div>

            {/* Timeline */}
            {eventsLoading ? (
              <div className="text-white/40 text-sm text-center py-6">Φόρτωση...</div>
            ) : events.length === 0 ? (
              <div className="text-white/30 text-sm text-center py-6">Δεν υπάρχουν γεγονότα</div>
            ) : (
              <div className="relative pl-6 mb-6 space-y-2">
                <div className="absolute left-2 top-0 bottom-0 w-px bg-white/10" />
                {events.map(ev => (
                  <div key={ev.id} className="relative flex items-start gap-3 group">
                    <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-[#0e1628] border border-white/20 flex items-center justify-center text-[9px]">
                      {EVENT_ICONS[ev.type]}
                    </div>
                    <div className="flex-1 bg-white/[0.03] rounded-lg px-3 py-2 border border-white/5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-white font-medium">{ev.playerName}</span>
                          <span className="text-[10px] text-white/40">{EVENT_LABELS[ev.type]}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${ev.team === 'home' ? 'text-blue-400 bg-blue-400/10 border-blue-400/20' : 'text-orange-400 bg-orange-400/10 border-orange-400/20'}`}>
                            {ev.team === 'home' ? eventsMatch.homeClubName : eventsMatch.awayClubName}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] text-white/40">{ev.minute}&apos;</span>
                          <button onClick={() => deleteEvent(ev.id)} className="text-red-400/40 hover:text-red-400 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
                        </div>
                      </div>
                      {ev.notes && <div className="text-[10px] text-white/30 mt-0.5">{ev.notes}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add event form */}
            <div className="border-t border-white/10 pt-4">
              <div className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-3">Προσθήκη Γεγονότος</div>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <div>
                  <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Τύπος</label>
                  <select value={newEvent.type} onChange={e => setNewEvent(f => ({ ...f, type: e.target.value as EventType }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-white text-xs focus:outline-none">
                    {(Object.entries(EVENT_LABELS) as [EventType, string][]).map(([k, v]) => (
                      <option key={k} value={k} className="bg-[#0e1628]">{EVENT_ICONS[k]} {v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Ομάδα</label>
                  <select value={newEvent.team} onChange={e => setNewEvent(f => ({ ...f, team: e.target.value as 'home' | 'away' }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-white text-xs focus:outline-none">
                    <option value="home" className="bg-[#0e1628]">{eventsMatch.homeClubName}</option>
                    <option value="away" className="bg-[#0e1628]">{eventsMatch.awayClubName}</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <div>
                  <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Παίκτης *</label>
                  <input value={newEvent.playerName} onChange={e => setNewEvent(f => ({ ...f, playerName: e.target.value }))}
                    placeholder="Όνομα παίκτη"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-[#22c55e]/50" />
                </div>
                <div>
                  <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Λεπτό *</label>
                  <input type="number" min={1} max={120} value={newEvent.minute} onChange={e => setNewEvent(f => ({ ...f, minute: e.target.value }))}
                    placeholder="π.χ. 45"
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-[#22c55e]/50" />
                </div>
              </div>
              <input value={newEvent.notes} onChange={e => setNewEvent(f => ({ ...f, notes: e.target.value }))}
                placeholder="Σημειώσεις (προαιρετικό)"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-[#22c55e]/50 mb-3" />
              <button onClick={addEvent} disabled={submittingEvent || !newEvent.playerName || !newEvent.minute}
                className="w-full py-2 rounded-lg bg-[#22c55e] text-black text-sm font-semibold disabled:opacity-40">
                {submittingEvent ? 'Αποθήκευση...' : '+ Προσθήκη'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
