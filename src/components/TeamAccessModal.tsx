import React, { useEffect, useState } from 'react';
import { Check, Copy, Plus, Trash2, Users, X } from 'lucide-react';
import {
  InviteCodeRecord,
  MemberRole,
  WorkspaceMember,
  fetchAllInvitesAndMembers,
  removeMember,
  updateMemberRole,
  upsertInviteCode,
} from '../services/firestoreSync';

interface TeamAccessModalProps {
  open: boolean;
  currentUid: string;
  onClose: () => void;
}

export function TeamAccessModal({ open, currentUid, onClose }: TeamAccessModalProps) {
  const [invites, setInvites] = useState<InviteCodeRecord[]>([]);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [newCode, setNewCode] = useState('');
  const [newRole, setNewRole] = useState<MemberRole>('TKQ');
  const [newEmailHint, setNewEmailHint] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAllInvitesAndMembers();
      setInvites(data.invites);
      setMembers(data.members);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      void loadData();
    }
  }, [open]);

  if (!open) return null;

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    setSaving(true);
    try {
      await upsertInviteCode(
        {
          code: newCode.trim(),
          role: newRole,
          label: `Akses Kepala ${newRole}`,
          emailHint: newEmailHint.trim(),
          active: true,
        },
        currentUid,
        true
      );
      setNewCode('');
      setNewEmailHint('');
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleInviteActive = async (inv: InviteCodeRecord) => {
    await upsertInviteCode({ ...inv, active: !inv.active }, currentUid, false);
    await loadData();
  };

  const handleRoleChange = async (member: WorkspaceMember, role: MemberRole) => {
    await updateMemberRole(member.uid, role, member.displayName);
    await loadData();
  };

  const handleRemoveMember = async (member: WorkspaceMember) => {
    await removeMember(member.uid);
    await loadData();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-teal-800" aria-hidden="true" />
            <div>
              <h2 id="team-modal-title" className="font-display text-base font-semibold text-slate-900">
                Kelola Akses Kepala Lembaga & Tim
              </h2>
              <p className="text-xs text-slate-500">
                Bagikan Kode Akses kepada Kepala TKQ, SDIT, atau MDTU agar mereka dapat mengedit
                data lembaganya secara langsung.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal akses tim"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Invite Codes */}
          <section>
            <h3 className="text-xs font-semibold text-slate-800">
              Kode Akses Lembaga (Untuk Login Pertama Kepala Lembaga)
            </h3>

            <div className="mt-2.5 divide-y divide-slate-200 rounded-lg border border-slate-200">
              {loading && invites.length === 0 ? (
                <div className="px-4 py-4 text-xs text-slate-500">Memuat kode akses...</div>
              ) : (
                invites.map((inv) => (
                  <div
                    key={inv.code}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-slate-900">{inv.code}</span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="font-medium text-teal-800">{inv.role}</span>
                        {inv.emailHint && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="text-slate-500">Khusus: {inv.emailHint}</span>
                          </>
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{inv.label}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(inv.code)}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {copiedCode === inv.code ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleInviteActive(inv)}
                        className={`rounded border px-2.5 py-1 text-[11px] font-medium ${
                          inv.active
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        {inv.active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add New Invite Code */}
            <form
              onSubmit={handleCreateInvite}
              className="mt-3 grid grid-cols-1 gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12"
            >
              <input
                type="text"
                required
                placeholder="Kode baru (cth: TKQ-BARU)"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                className="rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 sm:col-span-4"
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as MemberRole)}
                className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 sm:col-span-3"
              >
                <option value="TKQ">Lembaga TKQ</option>
                <option value="SDIT">Lembaga SDIT</option>
                <option value="MDTU">Lembaga MDTU</option>
              </select>
              <input
                type="email"
                placeholder="Kunci email (opsional)"
                value={newEmailHint}
                onChange={(e) => setNewEmailHint(e.target.value)}
                className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 sm:col-span-3"
              />
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-1 rounded bg-teal-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-900 sm:col-span-2"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Buat</span>
              </button>
            </form>
          </section>

          {/* Registered Members */}
          <section>
            <h3 className="text-xs font-semibold text-slate-800">
              Pengguna Terdaftar ({members.length})
            </h3>
            <div className="mt-2.5 divide-y divide-slate-200 rounded-lg border border-slate-200">
              {members.map((m) => (
                <div
                  key={m.uid}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div>
                    <div className="font-medium text-slate-900">{m.displayName}</div>
                    <div className="text-[11px] text-slate-500">
                      {m.email} · Kode: {m.inviteCode}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Ubah peran ${m.email}`}
                      value={m.role}
                      disabled={m.uid === currentUid}
                      onChange={(e) => handleRoleChange(m, e.target.value as MemberRole)}
                      className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800 disabled:opacity-60"
                    >
                      <option value="ketua">Ketua Yayasan</option>
                      <option value="TKQ">Kepala TKQ</option>
                      <option value="SDIT">Kepala SDIT</option>
                      <option value="MDTU">Kepala MDTU</option>
                    </select>
                    {m.uid !== currentUid && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(m)}
                        aria-label={`Cabut akses ${m.email}`}
                        className="flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
