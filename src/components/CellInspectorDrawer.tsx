import React, { useEffect, useState } from 'react';
import { X, Check, Calendar, User, FileText, MessageSquare } from 'lucide-react';
import {
  CellRecord,
  IndicatorDefinition,
  IndicatorStatus,
  InstitutionInfo,
} from '../types/monitoring';
import { STATUS_META } from '../data/monitoringData';
import { StatusIndicator } from './StatusBadge';

interface CellInspectorDrawerProps {
  cell: CellRecord | null;
  indicator: IndicatorDefinition | null;
  institution: InstitutionInfo | null;
  canEditCell?: boolean;
  canEditReviewerNote?: boolean;
  onClose: () => void;
  onSave: (updated: CellRecord) => void | Promise<void>;
}

const STATUS_OPTIONS: IndicatorStatus[] = ['hijau', 'kuning', 'merah'];

export function CellInspectorDrawer({
  cell,
  indicator,
  institution,
  canEditCell = true,
  canEditReviewerNote = true,
  onClose,
  onSave,
}: CellInspectorDrawerProps) {
  const [draft, setDraft] = useState<CellRecord | null>(cell);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(cell);
    setSavedNotice(false);
  }, [cell]);

  useEffect(() => {
    if (!cell) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cell, onClose]);

  if (!cell || !draft || !indicator || !institution) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditCell) return;
    const todayFormatted = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date());

    await onSave({
      ...draft,
      lastUpdated: todayFormatted,
    });
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
    }, 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-slate-900/35 backdrop-blur-[1px] sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full flex-col rounded-t-2xl border-t border-slate-200 bg-white shadow-xl sm:h-full sm:max-h-full sm:max-w-xl sm:rounded-none sm:border-l sm:border-t-0">
        <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-slate-300 sm:hidden" aria-hidden="true" />
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-teal-800">{institution.shortName}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{institution.fullName}</span>
            </div>
            <h2
              id="drawer-title"
              className="mt-1 font-display text-lg font-semibold text-slate-900 sm:text-xl"
            >
              {String(indicator.order).padStart(2, '0')}. {indicator.label}
            </h2>
            <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600 sm:mt-1.5 sm:text-sm">
              {indicator.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel detail"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Read-Only Clean Executive View (for Ketua Yayasan) */}
        {!canEditCell ? (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-4 py-5 pb-safe sm:px-6 sm:py-6">
            <div className="divide-y divide-slate-200/80">
              <div className="pb-5">
                <div className="text-xs font-semibold text-slate-500">Status Saat Ini</div>
                <div className="mt-2">
                  <StatusIndicator status={cell.status} />
                </div>
              </div>

              <div className="py-5">
                <div className="text-xs font-semibold text-slate-500">
                  Kondisi Saat Ini & Hasil Rapat
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-900">{cell.summary}</p>
              </div>

              <div className="py-5">
                <div className="text-xs font-semibold text-slate-500">
                  Langkah Tindak Lanjut
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-800">
                  {cell.actionRequired}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 py-5 sm:grid-cols-2">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <User className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>Penanggung Jawab</span>
                  </div>
                  <p className="mt-1.5 text-[15px] font-medium text-slate-900">{cell.pic}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>Batas Waktu</span>
                  </div>
                  <p className="mt-1.5 font-mono text-[15px] font-medium text-slate-900 tabular-nums">
                    {cell.deadline}
                  </p>
                </div>
              </div>

              <div className="py-5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Bukti Pelaksanaan</span>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-800">{cell.evidence}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  Acuan bukti yang diharapkan: {indicator.expectedEvidence}
                </p>
              </div>

              {cell.reviewerNote && (
                <div className="pt-5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-800">
                    <MessageSquare className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    <span>Catatan Penelaahan</span>
                  </div>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-800">
                    {cell.reviewerNote}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-4 pb-2">
              <span className="text-xs text-slate-500 tabular-nums">
                Diperbarui: {cell.lastUpdated}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-md bg-slate-900 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : (
          /* Editable Form View (for Admin IT / Kepala Lembaga) */
          <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto px-4 py-5 pb-safe sm:px-6 sm:py-6">
            <div className="space-y-6">
              {/* Status Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Status Pemantauan
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {STATUS_OPTIONS.map((option) => {
                    const meta = STATUS_META[option];
                    const active = draft.status === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setDraft({ ...draft, status: option })}
                        className={`flex flex-col items-start gap-1 rounded-lg border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 ${
                          active
                            ? `${meta.badgeBg} ${meta.badgeBorder} ring-1 ring-inset ring-slate-900/10`
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <StatusIndicator status={option} showText={false} />
                        <span className={`text-xs font-semibold ${meta.badgeText}`}>
                          {meta.label}
                        </span>
                        <span className="text-[11px] leading-snug text-slate-600">
                          {meta.shortText}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Summary */}
              <div>
                <label
                  htmlFor="cell-summary"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Kondisi Saat Ini & Temuan RAKOR
                </label>
                <textarea
                  id="cell-summary"
                  rows={3}
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 sm:text-sm"
                />
              </div>

              {/* Action Required */}
              <div>
                <label
                  htmlFor="cell-action"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Tindak Lanjut yang Harus Dikerjakan
                </label>
                <textarea
                  id="cell-action"
                  rows={2}
                  value={draft.actionRequired}
                  onChange={(e) => setDraft({ ...draft, actionRequired: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 sm:text-sm"
                />
              </div>

              {/* PIC & Deadline */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cell-pic"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                  >
                    <User className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>Penanggung Jawab</span>
                  </label>
                  <input
                    id="cell-pic"
                    type="text"
                    value={draft.pic}
                    onChange={(e) => setDraft({ ...draft, pic: e.target.value })}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 sm:text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cell-deadline"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                  >
                    <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>Batas Waktu</span>
                  </label>
                  <input
                    id="cell-deadline"
                    type="text"
                    value={draft.deadline}
                    onChange={(e) => setDraft({ ...draft, deadline: e.target.value })}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 sm:text-sm"
                  />
                </div>
              </div>

              {/* Evidence */}
              <div>
                <label
                  htmlFor="cell-evidence"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                >
                  <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Bukti Pelaksanaan / Dokumen Terverifikasi</span>
                </label>
                <input
                  id="cell-evidence"
                  type="text"
                  value={draft.evidence}
                  onChange={(e) => setDraft({ ...draft, evidence: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 sm:text-sm"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Acuan standar: {indicator.expectedEvidence}
                </p>
              </div>

              {/* Admin IT Review Note */}
              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="cell-reviewer"
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    <span>Catatan Penelaahan Admin IT</span>
                  </label>
                  {!canEditReviewerNote && (
                    <span className="text-[11px] text-slate-400">Khusus Admin IT</span>
                  )}
                </div>
                <textarea
                  id="cell-reviewer"
                  rows={2}
                  disabled={!canEditReviewerNote}
                  value={draft.reviewerNote}
                  onChange={(e) => setDraft({ ...draft, reviewerNote: e.target.value })}
                  placeholder={
                    canEditReviewerNote
                      ? 'Tambahkan catatan penelaahan atau tindak lanjut untuk kepala lembaga...'
                      : 'Belum ada catatan penelaahan.'
                  }
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-slate-50/70 px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700 disabled:cursor-not-allowed disabled:text-slate-600 sm:text-sm"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 pb-2">
              <div className="text-xs text-slate-500 tabular-nums">
                {savedNotice ? (
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Perubahan tersimpan
                  </span>
                ) : (
                  <span>Pembaruan terakhir: {draft.lastUpdated}</span>
                )}
              </div>
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] flex-1 rounded-md border border-slate-300 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap sm:min-h-[40px] sm:flex-none sm:text-xs"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] flex-1 rounded-md bg-teal-800 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-teal-900 whitespace-nowrap sm:min-h-[40px] sm:flex-none sm:text-xs"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
