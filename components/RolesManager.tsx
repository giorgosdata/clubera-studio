'use client';

import { useState, useEffect } from 'react';

type RoleType = 'super_admin' | 'country_admin' | 'assoc_admin' | 'club_admin' | 'academy_admin' | 'fan';

interface UserRole {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: RoleType;
  scopeType?: string | null;
  scopeId?: string | null;
  scopeName?: string | null;
  grantedBy?: string | null;
  grantedAt: string;
  updatedAt: string;
}

const ROLE_LABELS: Record<RoleType, string> = {
  super_admin: 'Super Admin',
  country_admin: 'Country Admin',
  assoc_admin: 'Association Admin',
  club_admin: 'Club Admin',
  academy_admin: 'Academy Admin',
  fan: 'Fan',
};

const ROLE_COLORS: Record<RoleType, string> = {
  super_admin: 'bg-red-500/15 text-red-400 border-red-500/20',
  country_admin: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  assoc_admin: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
  club_admin: 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/20',
  academy_admin: 'bg-orange-500/15 text-orange-400 border-orange-500/20',
  fan: 'bg-white/5 text-white/40 border-white/10',
};

const EMPTY_FORM = { uid: '', email: '', displayName: '', role: 'fan' as RoleType, scopeName: '' };

export default function RolesManager() {
  const [items, setItems] = useState<UserRole[]>([]);
  const [roleCounts, setRoleCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState<RoleType | 'all'>('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  function load(role?: string) {
    setLoading(true);
    const url = role && role !== 'all' ? `/api/roles?role=${role}` : '/api/roles';
    fetch(url)
      .then(r => r.json())
      .then(d => { setItems(d.items ?? []); setRoleCounts(d.roleCounts ?? {}); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  function handleFilterChange(r: RoleType | 'all') {
    setFilterRole(r);
    load(r === 'all' ? undefined : r);
  }

  const filtered = items.filter(item => {
    if (!search) return true;
    const q = search.toLowerCase();
    return item.email.toLowerCase().includes(q) || item.displayName.toLowerCase().includes(q) || (item.scopeName ?? '').toLowerCase().includes(q);
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.uid || !form.email || !form.role) return;
    setSaving(true);
    setSaveMsg('');
    try {
      const res = await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, scopeName: form.scopeName || null }),
      });
      const d = await res.json();
      if (d.ok) {
        setSaveMsg(d.updated ? 'Ο ρόλος ενημερώθηκε.' : 'Ο ρόλος αποθηκεύτηκε.');
        setForm(EMPTY_FORM);
        setShowForm(false);
        load(filterRole === 'all' ? undefined : filterRole);
      } else {
        setSaveMsg(d.error ?? 'Σφάλμα αποθήκευσης.');
      }
    } catch {
      setSaveMsg('Σφάλμα αποθήκευσης.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRevoke(id: string) {
    if (!confirm('Ανάκληση ρόλου;')) return;
    await fetch(`/api/roles?id=${id}`, { method: 'DELETE' });
    load(filterRole === 'all' ? undefined : filterRole);
  }

  const total = Object.values(roleCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      {/* Header stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {(Object.entries(ROLE_LABELS) as [RoleType, string][]).map(([role, label]) => (
          <button
            key={role}
            onClick={() => handleFilterChange(filterRole === role ? 'all' : role)}
            className={`rounded-xl p-3 border text-left transition-all ${
              filterRole === role
                ? ROLE_COLORS[role] + ' ring-1 ring-inset ring-current/30'
                : 'bg-white/[0.03] border-white/5 hover:bg-white/[0.06]'
            }`}
          >
            <div className="text-xl font-bold text-white">{roleCounts[role] ?? 0}</div>
            <div className="text-[10px] text-white/40 mt-1 leading-tight">{label}</div>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-white/40">{total} χρήστες</span>
          {filterRole !== 'all' && (
            <button onClick={() => handleFilterChange('all')} className="text-[10px] text-white/30 hover:text-white/60 underline">εμφάνιση όλων</button>
          )}
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Αναζήτηση email / όνομα…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 sm:w-64 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/25 outline-none focus:border-[#22c55e]/40"
          />
          <button
            onClick={() => setShowForm(v => !v)}
            className="px-3 py-2 rounded-lg bg-[#22c55e] text-black text-xs font-bold hover:bg-[#22c55e]/90 transition-colors shrink-0"
          >
            + Νέος Ρόλος
          </button>
        </div>
      </div>

      {/* New role form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-[#111837] border border-white/10 rounded-xl p-5 space-y-4">
          <div className="text-xs font-bold text-white/50 tracking-widest uppercase">Ανάθεση Ρόλου</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] text-white/30 uppercase tracking-widest block mb-1">Firebase UID *</label>
              <input required value={form.uid} onChange={e => setForm(f => ({ ...f, uid: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white outline-none focus:border-[#22c55e]/40"
                placeholder="uid..." />
            </div>
            <div>
              <label className="text-[10px] text-white/30 uppercase tracking-widest block mb-1">Email *</label>
              <input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white outline-none focus:border-[#22c55e]/40"
                placeholder="user@email.com" />
            </div>
            <div>
              <label className="text-[10px] text-white/30 uppercase tracking-widest block mb-1">Εμφανιζόμενο Όνομα</label>
              <input value={form.displayName} onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white outline-none focus:border-[#22c55e]/40"
                placeholder="Όνομα Επώνυμο" />
            </div>
            <div>
              <label className="text-[10px] text-white/30 uppercase tracking-widest block mb-1">Ρόλος *</label>
              <select required value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as RoleType }))}
                className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white outline-none focus:border-[#22c55e]/40">
                {(Object.entries(ROLE_LABELS) as [RoleType, string][]).map(([r, l]) => (
                  <option key={r} value={r}>{l}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-[10px] text-white/30 uppercase tracking-widest block mb-1">Εύρος (π.χ. ΕΠΣ Αθηνών, ΑΟ Τριφυλία…)</label>
              <input value={form.scopeName} onChange={e => setForm(f => ({ ...f, scopeName: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white outline-none focus:border-[#22c55e]/40"
                placeholder="Προαιρετικά — αφήστε κενό για global" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#22c55e] text-black text-xs font-bold hover:bg-[#22c55e]/90 disabled:opacity-50 transition-colors">
              {saving ? 'Αποθήκευση…' : 'Αποθήκευση Ρόλου'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-white/10 text-xs text-white/50 hover:text-white/80 transition-colors">
              Ακύρωση
            </button>
            {saveMsg && <span className="text-xs text-white/50">{saveMsg}</span>}
          </div>
        </form>
      )}

      {/* Table */}
      <div className="bg-[#0b1020] border border-white/8 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-4 py-3 text-[10px] text-white/30 font-semibold tracking-widest uppercase">Χρήστης</th>
                <th className="text-left px-4 py-3 text-[10px] text-white/30 font-semibold tracking-widest uppercase">Ρόλος</th>
                <th className="text-left px-4 py-3 text-[10px] text-white/30 font-semibold tracking-widest uppercase">Εύρος</th>
                <th className="text-left px-4 py-3 text-[10px] text-white/30 font-semibold tracking-widest uppercase">Ανατέθηκε</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-white/25 text-xs">Φόρτωση…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-white/25 text-xs">Δεν βρέθηκαν εγγραφές</td></tr>
              ) : filtered.map(item => (
                <tr key={item.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{item.displayName || item.email}</div>
                    {item.displayName && <div className="text-[10px] text-white/35 mt-0.5">{item.email}</div>}
                    <div className="text-[9px] text-white/20 font-mono mt-0.5 truncate max-w-[160px]">{item.uid}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full border ${ROLE_COLORS[item.role] ?? 'bg-white/5 text-white/40 border-white/10'}`}>
                      {ROLE_LABELS[item.role] ?? item.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/50">{item.scopeName ?? <span className="text-white/20">Global</span>}</td>
                  <td className="px-4 py-3 text-white/30">{new Date(item.grantedAt).toLocaleDateString('el-GR')}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleRevoke(item.id)}
                      className="text-[10px] text-red-400/60 hover:text-red-400 border border-red-500/15 hover:border-red-500/30 px-2 py-1 rounded transition-colors"
                    >
                      Ανάκληση
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role hierarchy info */}
      <div className="bg-[#0b1020] border border-white/5 rounded-xl p-5">
        <div className="text-[10px] font-bold text-white/30 tracking-widest uppercase mb-4">Ιεραρχία Ρόλων</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {([
            { role: 'super_admin' as RoleType, desc: 'Πλήρης πρόσβαση — διαχείριση ολόκληρης της πλατφόρμας' },
            { role: 'country_admin' as RoleType, desc: 'Διαχείριση δεδομένων μιας χώρας (συλλόγους, ενώσεις, πρωταθλήματα)' },
            { role: 'assoc_admin' as RoleType, desc: 'Διαχείριση δεδομένων μιας ένωσης (ΕΠΣ, ΕΣΚΑ κ.λπ.)' },
            { role: 'club_admin' as RoleType, desc: 'Διαχείριση ενός συγκεκριμένου συλλόγου (Club Passport, παίκτες)' },
            { role: 'academy_admin' as RoleType, desc: 'Διαχείριση ακαδημιών συλλόγου (K6–K18)' },
            { role: 'fan' as RoleType, desc: 'Βασική πρόσβαση — ανάγνωση δεδομένων & παρακολούθηση' },
          ] as { role: RoleType; desc: string }[]).map(({ role, desc }) => (
            <div key={role} className="flex items-start gap-2.5">
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 mt-0.5 ${ROLE_COLORS[role]}`}>
                {ROLE_LABELS[role]}
              </span>
              <p className="text-[11px] text-white/35 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
