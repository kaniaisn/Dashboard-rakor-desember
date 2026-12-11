import React, { useEffect, useState } from 'react';
import { X, Check, Calendar, User, FileText, MessageSquare } from 'lucide-react';
import { CellRecord, IndicatorDefinition, IndicatorStatus, InstitutionInfo } from '../types/monitoring';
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
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-xl">
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-medium text-teal-800">{institution.shortName}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{institution.fullName}</span>
            </div>
            <h2
              id="drawer-title"
              className="mt-1 font-display text-lg font-semibold text-slate-900"
            >
              {String(indicator.order).padStart(2, '0')}. {indicator.label}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
              {indicator.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel detail"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto px-6 py-6">
          {!canEditCell && (
            <div className="mb-5 rounded-md border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
              Mode pemantauan langsung (hanya baca). Hanya Kepala {institution.shortName} atau
              Admin IT yang dapat mengubah data indikator lembaga ini.
            </div>
          )}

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
                      disabled={!canEditCell}
                      onClick={() => setDraft({ ...draft, status: option })}
                      className={`flex flex-col items-start gap-1 rounded-lg border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-75 ${
                        active
                          ? `${meta.badgeBg} ${meta.badgeBorder} ring-1 ring-inset ring-slate-900/10`
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <StatusIndicator status={option} compact />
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
                disabled={!canEditCell}
                value={draft.summary}
                onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 disabled:bg-slate-50 disabled:text-slate-600"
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
                disabled={!canEditCell}
                value={draft.actionRequired}
                onChange={(e) => setDraft({ ...draft, actionRequired: e.target.value })}
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 disabled:bg-slate-50 disabled:text-slate-600"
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
                  <span>Penanggung Jawab (PIC)</span>
                </label>
                <input
                  id="cell-pic"
                  type="text"
                  disabled={!canEditCell}
                  value={draft.pic}
                  onChange={(e) => setDraft({ ...draft, pic: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 disabled:bg-slate-50 disabled:text-slate-600"
                />
              </div>
              <div>
                <label
                  htmlFor="cell-deadline"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                >
                  <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Tenggat Waktu</span>
                </label>
                <input
                  id="cell-deadline"
                  type="text"
                  disabled={!canEditCell}
                  value={draft.deadline}
                  onChange={(e) => setDraft({ ...draft, deadline: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 disabled:bg-slate-50 disabled:text-slate-600"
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
                disabled={!canEditCell}
                value={draft.evidence}
                onChange={(e) => setDraft({ ...draft, evidence: e.target.value })}
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 disabled:bg-slate-50 disabled:text-slate-600"
              />
              <p className="mt-1 text-xs text-slate-500">
                Acuan standar: {indicator.expectedEvidence}
              </p>
            </div>

            {/* Chairman Review Note */}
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
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700 disabled:cursor-not-allowed disabled:text-slate-600"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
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
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                Tutup
              </button>
              {canEditCell && (
                <button
                  type="submit"
                  className="rounded-md bg-teal-800 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-900 whitespace-nowrap shrink-0"
                >
                  Simpan Perubahan
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
