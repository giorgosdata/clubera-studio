'use client';

import { useState, useEffect, useCallback } from 'react';

// ── Types ──────────────────────────────────────────────────────────────────

interface RoleRecord {
  role: string;
  entityType: 'club' | 'association' | 'federation';
  entityId: string;
  entityName: string;
  seasonStart: string;
  seasonEnd: string | null;
  isCurrent: boolean;
}

interface Person {
  id: string;
  name: string;
  nameAlternate?: string | null;
  photo?: string | null;
  nationality?: string | null;
  dateOfBirth?: string | null;
  notes?: string | null;
  roles: RoleRecord[];
}

// ── Constants ──────────────────────────────────────────────────────────────

const ROLE_LABELS: Record<string, string> = {
  president: 'Πρόεδρος',
  owner: 'Ιδιοκτήτης',
  vicePresident: 'Αντιπρόεδρος',
  gm: 'Γεν. Διευθυντής',
  sportingDirector: 'Αθλητικός Διευθυντής',
  coach: 'Προπονητής',
  assistantCoach: 'Βοηθός Προπονητή',
  player: 'Παίκτης',
  captain: 'Αρχηγός',
  secretary: 'Γραμματέας',
  treasurer: 'Ταμίας',
  boardMember: 'Μέλος ΔΣ',
  referee: 'Διαιτητής',
};

const ROLE_COLORS: Record<string, string> = {
  president: 'bg-purple-500/15 text-purple-300 border-purple-500/25',
  owner: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25',
  vicePresident: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  gm: 'bg-blue-500/15 text-blue-300 border-blue-500/25',
  sportingDirector: 'bg-blue-500/12 text-blue-400 border-blue-500/20',
  coach: 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/25',
  assistantCoach: 'bg-[#22c55e]/10 text-[#22c55e]/80 border-[#22c55e]/20',
  player: 'bg-teal-500/15 text-teal-300 border-teal-500/25',
  captain: 'bg-teal-500/20 text-teal-200 border-teal-500/30',
  secretary: 'bg-orange-500/15 text-orange-300 border-orange-500/25',
  treasurer: 'bg-orange-500/12 text-orange-400 border-orange-500/20',
  boardMember: 'bg-orange-500/10 text-orange-400/70 border-orange-500/15',
  referee: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/25',
};

const FILTER_TABS = [
  { key: '', label: 'Όλοι' },
  { key: 'president', label: 'Πρόεδροι' },
  { key: 'owner', label: 'Ιδιοκτήτες' },
  { key: 'coach', label: 'Προπονητές' },
  { key: 'player', label: 'Παίκτες' },
];

const ENTITY_TYPE_LABELS: Record<string, string> = {
  club: 'Σύλλογος',
  association: 'Ένωση',
  federation: 'Ομοσπονδία',
};

const SEASONS = ['2024-2025', '2023-2024', '2022-2023', '2021-2022', '2020-2021'];

// ── Add Person Modal ───────────────────────────────────────────────────────

function AddPersonModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState('');
  const [nationality, setNationality] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [notes, setNotes] = useState('');

  const [addRole, setAddRole] = useState(false);
  const [role, setRole] = useState('president');
  const [entityType, setEntityType] = useState<'club' | 'association' | 'federation'>('club');
  const [entityName, setEntityName] = useState('');
  const [entityId, setEntityId] = useState('');
  const [seasonStart, setSeasonStart] = useState('2024-2025');
  const [seasonEnd, setSeasonEnd] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    if (!name.trim()) { setError('Το όνομα είναι υποχρεωτικό'); return; }
    if (addRole && !entityName.trim()) { setError('Βάλε όνομα οντότητας'); return; }
    setSaving(true);
    setError('');
    try {
      const body: Record<string, unknown> = { name: name.trim(), nationality: nationality || null, dateOfBirth: dateOfBirth || null, notes: notes || null };
      if (addRole) {
        body.role = {
          role, entityType,
          entityId: entityId || entityName.toLowerCase().replace(/\s+/g, '-'),
          entityName: entityName.trim(),
          seasonStart,
          seasonEnd,
        };
      }
      const res = await fetch('/api/people', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error('Σφάλμα αποθήκευσης');
      onSaved();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Σφάλμα');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative bg-[#111837] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Νέο Πρόσωπο</h3>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded text-white/40 hover:text-white">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="text-[10px] font-bold text-white/30 tracking-widest uppercase block mb-1.5">Όνομα *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="π.χ. Γιώργης Παπαδόπουλος" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/25 outline-none focus:border-white/25" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-white/30 tracking-widest uppercase block mb-1.5">Εθνικότητα</label>
              <input value={nationality} onChange={(e) => setNationality(e.target.value)} placeholder="π.χ. GR" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/25 outline-none focus:border-white/25" />
            </div>
            <div>
              <label className="text-[10px] font-bold text-white/30 tracking-widest uppercase block mb-1.5">Ημ. Γέννησης</label>
              <input value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} placeholder="π.χ. 1975-03-12" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/25 outline-none focus:border-white/25" />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold text-white/30 tracking-widest uppercase block mb-1.5">Σημειώσεις</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Προαιρετικό..." className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/25 outline-none focus:border-white/25 resize-none" />
          </div>

          {/* Add first role */}
          <div className="border-t border-white/5 pt-4">
            <button onClick={() => setAddRole((v) => !v)} className="flex items-center gap-2 text-xs text-[#22c55e] hover:text-[#22c55e]/80 transition-colors font-semibold">
              <svg className={`w-4 h-4 transition-transform ${addRole ? 'rotate-45' : ''}`} fill="none" viewBox="0 0 16 16"><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              {addRole ? 'Χωρίς ρόλο αρχικά' : 'Πρόσθεσε ρόλο'}
            </button>
          </div>

          {addRole && (
            <div className="space-y-3 bg-white/[0.02] rounded-xl p-4 border border-white/5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-white/30 tracking-widest uppercase block mb-1.5">Ρόλος</label>
                  <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-[#0b1020] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-white/25">
                    {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-white/30 tracking-widest uppercase block mb-1.5">Είδος</label>
                  <select value={entityType} onChange={(e) => setEntityType(e.target.value as 'club' | 'association' | 'federation')} className="w-full bg-[#0b1020] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-white/25">
                    {Object.entries(ENTITY_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-white/30 tracking-widest uppercase block mb-1.5">Όνομα {ENTITY_TYPE_LABELS[entityType]}</label>
                <input value={entityName} onChange={(e) => setEntityName(e.target.value)} placeholder="π.χ. ΠΑΣ Γιάννινα" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/25 outline-none focus:border-white/25" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-white/30 tracking-widest uppercase block mb-1.5">Σεζόν έναρξης</label>
                  <select value={seasonStart} onChange={(e) => setSeasonStart(e.target.value)} className="w-full bg-[#0b1020] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none">
                    {SEASONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-white/30 tracking-widest uppercase block mb-1.5">Σεζόν λήξης</label>
                  <select value={seasonEnd ?? ''} onChange={(e) => setSeasonEnd(e.target.value || null)} className="w-full bg-[#0b1020] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none">
                    <option value="">Τρέχουσα</option>
                    {SEASONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}

          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>

        <div className="px-6 py-4 border-t border-white/5 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-xs text-white/40 hover:text-white/70 transition-colors">Ακύρωση</button>
          <button onClick={handleSave} disabled={saving} className="px-4 py-2 text-xs font-semibold bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30 rounded-lg hover:bg-[#22c55e]/30 transition-colors disabled:opacity-50">
            {saving ? 'Αποθήκευση…' : 'Αποθήκευση'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Add Role Form (inside PersonDetail) ────────────────────────────────────

function AddRoleForm({ personId, onSaved }: { personId: string; onSaved: () => void }) {
  const [role, setRole] = useState('president');
  const [entityType, setEntityType] = useState<'club' | 'association' | 'federation'>('club');
  const [entityName, setEntityName] = useState('');
  const [seasonStart, setSeasonStart] = useState('2024-2025');
  const [seasonEnd, setSeasonEnd] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!entityName.trim()) return;
    setSaving(true);
    await fetch(`/api/people/${personId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        addRole: {
          role, entityType,
          entityId: entityName.toLowerCase().replace(/\s+/g, '-'),
          entityName: entityName.trim(),
          seasonStart,
          seasonEnd,
        },
      }),
    });
    setSaving(false);
    setEntityName('');
    onSaved();
  }

  return (
    <div className="bg-white/[0.03] rounded-xl p-4 border border-white/8 space-y-3">
      <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase">Νέος Ρόλος</div>
      <div className="grid grid-cols-2 gap-2">
        <select value={role} onChange={(e) => setRole(e.target.value)} className="bg-[#0b1020] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white outline-none col-span-2">
          {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={entityType} onChange={(e) => setEntityType(e.target.value as 'club' | 'association' | 'federation')} className="bg-[#0b1020] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white outline-none">
          {Object.entries(ENTITY_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <input value={entityName} onChange={(e) => setEntityName(e.target.value)} placeholder="Όνομα..." className="bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white placeholder-white/25 outline-none focus:border-white/25" />
        <select value={seasonStart} onChange={(e) => setSeasonStart(e.target.value)} className="bg-[#0b1020] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white outline-none">
          {SEASONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={seasonEnd ?? ''} onChange={(e) => setSeasonEnd(e.target.value || null)} className="bg-[#0b1020] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white outline-none">
          <option value="">Τρέχουσα</option>
          {SEASONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <button onClick={handleSave} disabled={saving || !entityName.trim()} className="w-full py-1.5 text-xs font-semibold bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/25 rounded-lg hover:bg-[#22c55e]/25 transition-colors disabled:opacity-40">
        {saving ? 'Αποθήκευση…' : 'Προσθήκη'}
      </button>
    </div>
  );
}

// ── Person Detail Panel ────────────────────────────────────────────────────

function PersonDetailPanel({ personId, onClose, onUpdate }: { personId: string; onClose: () => void; onUpdate: () => void }) {
  const [person, setPerson] = useState<Person | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddRole, setShowAddRole] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    fetch(`/api/people/${personId}`)
      .then((r) => r.json())
      .then((d: Person) => setPerson(d))
      .finally(() => setLoading(false));
  }, [personId]);

  useEffect(() => { void load(); }, [load]);

  async function removeRole(index: number) {
    await fetch(`/api/people/${personId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ removeRole: index }),
    });
    load();
    onUpdate();
  }

  async function deletePerson() {
    if (!confirm(`Διαγραφή του ${person?.name};`)) return;
    await fetch(`/api/people/${personId}`, { method: 'DELETE' });
    onClose();
    onUpdate();
  }

  const currentRoles = person?.roles.filter((r) => r.isCurrent) ?? [];
  const pastRoles = person?.roles.filter((r) => !r.isCurrent) ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative h-full w-full max-w-md bg-[#0b1020] border-l border-white/8 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-4 px-6 py-5 border-b border-white/5 shrink-0">
          {person?.photo ? (
            <img src={person.photo} alt={person.name} className="w-12 h-12 rounded-full object-cover bg-white/5" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-white/8 flex items-center justify-center text-xl text-white/30">👤</div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold text-white">{loading ? '…' : person?.name ?? '—'}</h2>
            {person?.nameAlternate && <p className="text-xs text-white/40">{person.nameAlternate}</p>}
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center text-white/30 text-sm">Φόρτωση…</div>
        ) : person ? (
          <div className="flex-1 overflow-y-auto">
            {/* Bio */}
            <div className="px-6 py-4 grid grid-cols-2 gap-3 border-b border-white/5">
              {[
                { label: 'Εθνικότητα', value: person.nationality },
                { label: 'Ημ. Γέννησης', value: person.dateOfBirth },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                  <div className="text-[9px] text-white/30 font-bold tracking-widest uppercase mb-1">{label}</div>
                  <div className="text-xs text-white">{value ?? '—'}</div>
                </div>
              ))}
            </div>

            {/* Current roles */}
            <div className="px-6 py-4 border-b border-white/5">
              <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-3">
                Τρέχοντες Ρόλοι ({currentRoles.length})
              </div>
              {currentRoles.length === 0 ? (
                <p className="text-xs text-white/25">Κανένας τρέχων ρόλος</p>
              ) : (
                <div className="space-y-2">
                  {currentRoles.map((r, i) => (
                    <div key={i} className="flex items-center gap-2 bg-white/[0.03] rounded-lg p-3 border border-white/5">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${ROLE_COLORS[r.role] ?? 'bg-white/10 text-white/60 border-white/10'}`}>
                            {ROLE_LABELS[r.role] ?? r.role}
                          </span>
                          <span className="text-xs text-white font-medium truncate">{r.entityName}</span>
                        </div>
                        <p className="text-[10px] text-white/30 mt-1">
                          {ENTITY_TYPE_LABELS[r.entityType] ?? r.entityType} · από {r.seasonStart}
                        </p>
                      </div>
                      <button onClick={() => removeRole(person.roles.indexOf(r))} className="text-white/20 hover:text-red-400 transition-colors shrink-0">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add role */}
            <div className="px-6 py-4 border-b border-white/5">
              <button
                onClick={() => setShowAddRole((v) => !v)}
                className="flex items-center gap-2 text-xs text-[#22c55e] font-semibold hover:text-[#22c55e]/80 transition-colors mb-3"
              >
                <svg className={`w-4 h-4 transition-transform ${showAddRole ? 'rotate-45' : ''}`} fill="none" viewBox="0 0 16 16">
                  <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                Προσθήκη Ρόλου
              </button>
              {showAddRole && (
                <AddRoleForm
                  personId={person.id}
                  onSaved={() => { load(); onUpdate(); setShowAddRole(false); }}
                />
              )}
            </div>

            {/* Past roles */}
            {pastRoles.length > 0 && (
              <div className="px-6 py-4 border-b border-white/5">
                <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-3">Ιστορικό Ρόλων</div>
                <div className="space-y-2">
                  {pastRoles.map((r, i) => (
                    <div key={i} className="flex items-center gap-2 opacity-50">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/8 text-white/50 border border-white/10">
                            {ROLE_LABELS[r.role] ?? r.role}
                          </span>
                          <span className="text-xs text-white/60 truncate">{r.entityName}</span>
                        </div>
                        <p className="text-[10px] text-white/25 mt-1">
                          {r.seasonStart}{r.seasonEnd ? ` → ${r.seasonEnd}` : ''}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {person.notes && (
              <div className="px-6 py-4 border-b border-white/5">
                <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-2">Σημειώσεις</div>
                <p className="text-xs text-white/50 leading-relaxed">{person.notes}</p>
              </div>
            )}

            {/* Delete */}
            <div className="px-6 py-4">
              <button onClick={deletePerson} className="text-xs text-red-400/60 hover:text-red-400 transition-colors">
                Διαγραφή προσώπου
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ── Main PeopleGraph ───────────────────────────────────────────────────────

export default function PeopleGraph() {
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const fetchPeople = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (roleFilter) params.set('role', roleFilter);
    fetch(`/api/people?${params}`)
      .then((r) => r.json())
      .then((d: { people: Person[] }) => setPeople(d.people ?? []))
      .finally(() => setLoading(false));
  }, [search, roleFilter]);

  useEffect(() => {
    const t = setTimeout(fetchPeople, 200);
    return () => clearTimeout(t);
  }, [fetchPeople]);

  const primaryRole = (p: Person) => p.roles.find((r) => r.isCurrent) ?? p.roles[0] ?? null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">People Graph</h2>
          <p className="text-sm text-white/50">Πρόσωπα & ρόλοι στην ιεραρχία του ποδοσφαίρου</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/25 text-sm font-semibold hover:bg-[#22c55e]/25 transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          Νέο Πρόσωπο
        </button>
      </div>

      {/* Search + filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" viewBox="0 0 16 16">
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Αναζήτηση ατόμου…"
            className="w-full bg-[#111837] border border-white/8 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/25 outline-none focus:border-white/20"
          />
        </div>
        <div className="flex gap-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setRoleFilter(tab.key)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                roleFilter === tab.key
                  ? 'bg-white/10 text-white'
                  : 'text-white/40 hover:text-white/70 hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-4 text-sm text-white/40">
        <span><span className="text-white font-semibold">{people.length}</span> πρόσωπα</span>
        <span><span className="text-white font-semibold">{people.filter((p) => p.roles.some((r) => r.isCurrent)).length}</span> με ενεργό ρόλο</span>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-white/30 text-sm">Φόρτωση…</div>
      ) : people.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-white/25 gap-3">
          <span className="text-4xl">👤</span>
          <span className="text-sm">
            {search || roleFilter ? 'Δεν βρέθηκαν αποτελέσματα' : 'Δεν έχεις προσθέσει ακόμα πρόσωπα'}
          </span>
          {!search && !roleFilter && (
            <button onClick={() => setShowAdd(true)} className="mt-2 text-xs text-[#22c55e] hover:underline">
              Πρόσθεσε το πρώτο →
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {people.map((person) => {
            const pr = primaryRole(person);
            return (
              <button
                key={person.id}
                onClick={() => setSelectedId(person.id)}
                className="flex items-center gap-3 p-4 rounded-xl bg-[#111837] border border-white/5 hover:border-white/15 hover:bg-[#1a2448] transition-all text-left group"
              >
                {person.photo ? (
                  <img src={person.photo} alt={person.name} className="w-10 h-10 rounded-full object-cover bg-white/5 shrink-0" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-white/8 flex items-center justify-center text-lg shrink-0">👤</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-semibold truncate group-hover:text-[#22c55e] transition-colors">{person.name}</p>
                  {pr ? (
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${ROLE_COLORS[pr.role] ?? 'bg-white/10 text-white/50 border-white/10'}`}>
                        {ROLE_LABELS[pr.role] ?? pr.role}
                      </span>
                      <span className="text-[10px] text-white/40 truncate">{pr.entityName}</span>
                    </div>
                  ) : (
                    <p className="text-[10px] text-white/25 mt-1">Χωρίς ρόλο</p>
                  )}
                </div>
                {person.roles.length > 1 && (
                  <span className="shrink-0 text-[10px] text-white/20 bg-white/5 px-1.5 py-0.5 rounded-full">
                    +{person.roles.length - 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {showAdd && (
        <AddPersonModal
          onClose={() => setShowAdd(false)}
          onSaved={fetchPeople}
        />
      )}

      {selectedId && (
        <PersonDetailPanel
          personId={selectedId}
          onClose={() => setSelectedId(null)}
          onUpdate={fetchPeople}
        />
      )}
    </div>
  );
}
