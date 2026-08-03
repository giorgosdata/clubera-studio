'use client';

import { useState, useEffect, useCallback } from 'react';

interface StandingRow {
  id: string;
  competitionId: string;
  groupName: string;
  season: string;
  clubId: string;
  clubName: string;
  clubLogo?: string | null;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
}

interface Competition { id: string; name: string; season: string; }

export default function StandingsManager() {
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [selectedComp, setSelectedComp] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [groups, setGroups] = useState<Record<string, StandingRow[]>>({});
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editRow, setEditRow] = useState<StandingRow | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    clubName: '', clubId: '', groupName: 'Γενική',
    played: 0, won: 0, drawn: 0, lost: 0,
    goalsFor: 0, goalsAgainst: 0, points: 0,
  });

  useEffect(() => {
    fetch('/api/hierarchy?countryCode=GR')
      .then(r => r.json())
      .then(data => {
        const comps: Competition[] = [];
        for (const fed of data.federations ?? []) {
          for (const assoc of fed.associations ?? []) {
            for (const comp of assoc.competitions ?? []) {
              comps.push({ id: comp.id, name: `${assoc.name} – ${comp.name}`, season: comp.season });
            }
          }
        }
        setCompetitions(comps);
        if (comps.length) setSelectedComp(comps[0].id);
      })
      .catch(() => {});
  }, []);

  const load = useCallback(async () => {
    if (!selectedComp) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/standings?competitionId=${selectedComp}`);
      const data = await res.json();
      setGroups(data.groups ?? {});
      if (!selectedGroup && Object.keys(data.groups ?? {}).length) {
        setSelectedGroup(Object.keys(data.groups)[0]);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedComp, selectedGroup]);

  useEffect(() => { load(); }, [selectedComp]); // eslint-disable-line

  const currentSeason = competitions.find(c => c.id === selectedComp)?.season ?? '2024-2025';
  const groupNames = Object.keys(groups);
  const rows = (selectedGroup ? groups[selectedGroup] : Object.values(groups).flat()) ?? [];

  async function save() {
    if (!form.clubName || !selectedComp) return;
    setSubmitting(true);
    try {
      const body = { ...form, competitionId: selectedComp, season: currentSeason, ...(editRow ? { id: editRow.id } : {}) };
      await fetch('/api/standings', {
        method: editRow ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      setShowForm(false);
      setEditRow(null);
      setForm({ clubName: '', clubId: '', groupName: 'Γενική', played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 });
      load();
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteRow(id: string) {
    if (!confirm('Διαγραφή;')) return;
    await fetch(`/api/standings?id=${id}`, { method: 'DELETE' });
    load();
  }

  function startEdit(row: StandingRow) {
    setEditRow(row);
    setForm({ clubName: row.clubName, clubId: row.clubId, groupName: row.groupName, played: row.played, won: row.won, drawn: row.drawn, lost: row.lost, goalsFor: row.goalsFor, goalsAgainst: row.goalsAgainst, points: row.points });
    setShowForm(true);
  }

  return (
    <div className="space-y-4">
      {/* Competition selector */}
      <div className="flex flex-wrap gap-3 items-center">
        <select
          value={selectedComp}
          onChange={e => { setSelectedComp(e.target.value); setSelectedGroup(''); }}
          className="flex-1 min-w-[200px] bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#22c55e]/50"
        >
          <option value="">— Επιλογή διοργάνωσης —</option>
          {competitions.map(c => (
            <option key={c.id} value={c.id} className="bg-[#0e1628]">{c.name} ({c.season})</option>
          ))}
        </select>

        {/* Group tabs */}
        {groupNames.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            <button
              onClick={() => setSelectedGroup('')}
              className={`px-3 py-1 rounded-full text-xs border transition-colors ${!selectedGroup ? 'bg-[#22c55e] text-black border-[#22c55e]' : 'text-white/50 border-white/10 hover:border-white/30'}`}
            >
              Όλοι
            </button>
            {groupNames.map(g => (
              <button
                key={g}
                onClick={() => setSelectedGroup(g)}
                className={`px-3 py-1 rounded-full text-xs border transition-colors ${selectedGroup === g ? 'bg-[#22c55e] text-black border-[#22c55e]' : 'text-white/50 border-white/10 hover:border-white/30'}`}
              >
                {g}
              </button>
            ))}
          </div>
        )}

        <button
          onClick={() => { setEditRow(null); setForm({ clubName: '', clubId: '', groupName: selectedGroup || 'Γενική', played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }); setShowForm(true); }}
          className="px-3 py-2 rounded-lg bg-[#22c55e] text-black text-xs font-semibold hover:bg-[#16a34a]"
        >
          + Προσθήκη
        </button>
        <button onClick={load} className="px-3 py-2 rounded-lg bg-white/5 text-white/60 hover:text-white text-xs border border-white/10 hover:border-white/20">↻</button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-white/30 text-sm text-center py-8">Φόρτωση...</div>
      ) : rows.length === 0 ? (
        <div className="text-white/30 text-sm text-center py-12">
          <div className="text-3xl mb-3">🏆</div>
          <div>Δεν υπάρχει βαθμολογία για αυτή τη διοργάνωση</div>
          <div className="text-xs text-white/20 mt-1">Χρησιμοποίησε το + για να προσθέσεις ομάδες</div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          {/* Group header */}
          {selectedGroup && (
            <div className="text-xs font-bold text-white/50 uppercase tracking-widest mb-2 px-1">{selectedGroup}</div>
          )}
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] text-white/30 uppercase tracking-wider border-b border-white/5">
                <th className="text-left py-2 px-3 w-8">#</th>
                <th className="text-left py-2 px-3">Ομάδα</th>
                {selectedGroup === '' && <th className="text-left py-2 px-2 hidden sm:table-cell">Όμιλος</th>}
                <th className="py-2 px-2 text-center">Αγ</th>
                <th className="py-2 px-2 text-center text-green-400">Ν</th>
                <th className="py-2 px-2 text-center">Ι</th>
                <th className="py-2 px-2 text-center text-red-400">Η</th>
                <th className="py-2 px-2 text-center">Τ</th>
                <th className="py-2 px-2 text-center">GD</th>
                <th className="py-2 px-2 text-center font-bold text-[#22c55e]">Β</th>
                <th className="py-2 px-2 w-16"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.id} className={`border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors ${i < 2 ? 'border-l-2 border-l-[#22c55e]' : ''}`}>
                  <td className="py-2 px-3 text-white/40 text-xs">{i + 1}</td>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2">
                      {row.clubLogo && <img src={row.clubLogo} alt="" className="w-5 h-5 rounded object-contain" />}
                      <span className="text-white text-xs font-medium">{row.clubName}</span>
                    </div>
                  </td>
                  {selectedGroup === '' && <td className="py-2 px-2 text-white/30 text-xs hidden sm:table-cell">{row.groupName}</td>}
                  <td className="py-2 px-2 text-center text-white/50 text-xs">{row.played}</td>
                  <td className="py-2 px-2 text-center text-green-400 text-xs font-medium">{row.won}</td>
                  <td className="py-2 px-2 text-center text-white/50 text-xs">{row.drawn}</td>
                  <td className="py-2 px-2 text-center text-red-400 text-xs">{row.lost}</td>
                  <td className="py-2 px-2 text-center text-white/50 text-xs">{row.goalsFor}:{row.goalsAgainst}</td>
                  <td className="py-2 px-2 text-center text-white/50 text-xs">{row.goalsFor - row.goalsAgainst > 0 ? '+' : ''}{row.goalsFor - row.goalsAgainst}</td>
                  <td className="py-2 px-2 text-center text-[#22c55e] font-bold text-sm">{row.points}</td>
                  <td className="py-2 px-2">
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => startEdit(row)} className="text-[10px] text-white/40 hover:text-white px-1.5 py-0.5 rounded border border-white/10 hover:border-white/30">✎</button>
                      <button onClick={() => deleteRow(row.id)} className="text-[10px] text-red-400/60 hover:text-red-400 px-1.5 py-0.5 rounded border border-red-400/10 hover:border-red-400/30">✕</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-2 flex items-center gap-3 text-[10px] text-white/20 px-3">
            <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#22c55e]/40 rounded-sm inline-block"/>Άνοδος</span>
            <span>{rows.length} ομάδες</span>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-[#0e1628] border border-white/10 rounded-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h2 className="text-white font-bold text-base mb-4">{editRow ? 'Επεξεργασία' : 'Προσθήκη Ομάδας'}</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Όνομα Ομάδας *</label>
                <input value={form.clubName} onChange={e => setForm(f => ({ ...f, clubName: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#22c55e]/50" />
              </div>
              <div className="col-span-2">
                <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Club ID (προαιρετικό)</label>
                <input value={form.clubId} onChange={e => setForm(f => ({ ...f, clubId: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#22c55e]/50" />
              </div>
              <div className="col-span-2">
                <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Όμιλος</label>
                <input value={form.groupName} onChange={e => setForm(f => ({ ...f, groupName: e.target.value }))}
                  placeholder="π.χ. Όμιλος Α"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#22c55e]/50" />
              </div>
              {([
                ['played', 'Αγ'], ['won', 'Νίκες'], ['drawn', 'Ισοπαλίες'], ['lost', 'Ήττες'],
                ['goalsFor', 'Γκολ Υπέρ'], ['goalsAgainst', 'Γκολ Κατά'],
              ] as [keyof typeof form, string][]).map(([key, label]) => (
                <div key={key}>
                  <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">{label}</label>
                  <input type="number" min={0} value={form[key] as number}
                    onChange={e => setForm(f => ({ ...f, [key]: parseInt(e.target.value) || 0 }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#22c55e]/50" />
                </div>
              ))}
              <div>
                <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Βαθμοί</label>
                <input type="number" min={0} value={form.points}
                  onChange={e => setForm(f => ({ ...f, points: parseInt(e.target.value) || 0 }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-[#22c55e] font-bold text-sm focus:outline-none focus:border-[#22c55e]/50" />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-lg border border-white/10 text-white/50 text-sm hover:text-white hover:border-white/20">Άκυρο</button>
              <button onClick={save} disabled={submitting || !form.clubName}
                className="flex-1 py-2 rounded-lg bg-[#22c55e] text-black text-sm font-semibold disabled:opacity-40">
                {submitting ? 'Αποθήκευση...' : 'Αποθήκευση'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
