import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { KeyRound, LogIn, LogOut, X } from 'lucide-react';

interface AuthGateProps {
  mode: 'login' | 'activate';
  user: User | null;
  loading: boolean;
  authError: string | null;
  onGoogleLogin: () => Promise<void>;
  onRedeemCode: (code: string) => Promise<string | null>;
  onLogout: () => Promise<void>;
  onClose?: () => void;
}

export function AuthGate({
  mode,
  user,
  loading,
  authError,
  onGoogleLogin,
  onRedeemCode,
  onLogout,
  onClose,
}: AuthGateProps) {
  const [inviteCode, setInviteCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);

  const handleSubmitCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setSubmitting(true);
    setCodeError(null);
    const err = await onRedeemCode(inviteCode.trim());
    if (err) setCodeError(err);
    setSubmitting(false);
  };

  return (
    <div
      className={
        onClose
          ? 'fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 px-4 py-6'
          : 'flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12'
      }
      onClick={(e) => {
        if (onClose && e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-lg border border-slate-200 bg-white p-7 shadow-xl">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog akses"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <div className="border-b border-slate-100 pb-4">
          <div className="text-xs font-medium text-teal-800">
            Yayasan Lebah Sentolo (YALESEN)
          </div>
          <h1 className="mt-1 font-display text-xl font-bold tracking-tight text-slate-900">
            YALESEN Monitor
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Dashboard pemantauan jarak jauh 8 indikator kinerja TKQ, SDIT, dan MDTU secara
            real-time.
          </p>
        </div>

        {mode === 'login' ? (
          <div className="mt-5 space-y-4">
            <p className="text-xs leading-relaxed text-slate-600">
              Masuk dengan akun Google untuk mengakses dan memperbarui data pemantauan bersama
              Ketua Yayasan dan Kepala Lembaga.
            </p>

            {authError && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {authError}
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={onGoogleLogin}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-teal-800 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-teal-900 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? 'Memproses...' : 'Masuk dengan Google'}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitCode} className="mt-5 space-y-4">
            <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs">
              <div className="text-slate-500">Akun Google aktif:</div>
              <div className="mt-0.5 font-medium text-slate-900">{user?.email}</div>
            </div>

            <div>
              <label
                htmlFor="invite-code"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                <KeyRound className="h-3.5 w-3.5 text-teal-800" aria-hidden="true" />
                <span>Kode Akses Lembaga</span>
              </label>
              <input
                id="invite-code"
                type="text"
                required
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Masukkan kode dari Ketua Yayasan (cth: TKQ-2026)"
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
              />
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                Minta Kode Akses Lembaga kepada Ketua Yayasan agar Anda dapat mengedit laporan
                lembaga Anda (TKQ, SDIT, atau MDTU).
              </p>
            </div>

            {(codeError || authError) && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {codeError || authError}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center rounded-md bg-teal-800 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-teal-900 disabled:opacity-60"
              >
                {submitting ? 'Memverifikasi Kode...' : 'Aktifkan Akses Lembaga'}
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ganti Akun Google</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
