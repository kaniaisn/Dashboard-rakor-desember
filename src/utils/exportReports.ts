import writeXlsxFile from 'write-excel-file/browser';
import type { Cell, CellObject, Row, Sheet } from 'write-excel-file/browser';
import { INDICATORS, STATUS_META, makeCellKey } from '../data/monitoringData';
import { IndicatorStatus, InstitutionId, MonitoringState } from '../types/monitoring';

const INSTITUTION_IDS: InstitutionId[] = ['TKQ', 'SDIT', 'MDTU'];

const STATUS_STYLE: Record<
  IndicatorStatus,
  { bg: string; text: string; label: string }
> = {
  hijau: { bg: '#DCFCE7', text: '#166534', label: 'HIJAU (Selesai / Sesuai Target)' },
  kuning: { bg: '#FEF3C7', text: '#92400E', label: 'KUNING (Sedang Berjalan / Perlu Perhatian)' },
  merah: { bg: '#FEE2E2', text: '#991B1B', label: 'MERAH (Belum Berjalan / Kendala Serius)' },
};

function cleanSingleLine(value: string): string {
  return value.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

function span(cell: CellObject, columnSpan: number): Cell[] {
  if (columnSpan <= 1) return [cell];
  return [
    { ...cell, columnSpan },
    ...Array<null>(columnSpan - 1).fill(null),
  ];
}

export function exportMatrixToCsv(state: MonitoringState): void {
  // Using `sep=;` ensures Microsoft Excel (including Indonesian locale) splits columns cleanly.
  const sep = ';';
  const escapeCsv = (val: string) => `"${cleanSingleLine(val).replace(/"/g, '""')}"`;
  const rowLine = (cols: string[]) => cols.map(escapeCsv).join(sep);

  const allCells = Object.values(state.cells);
  const hijau = allCells.filter((c) => c.status === 'hijau').length;
  const kuning = allCells.filter((c) => c.status === 'kuning').length;
  const merah = allCells.filter((c) => c.status === 'merah').length;

  const lines: string[] = [
    'sep=;',
    rowLine(['DASHBOARD PEMANTAUAN JARAK JAUH — YAYASAN LEBAH SENTOLO (YALESEN)']),
    rowLine(['Dasar: Pembahasan RAKOR 5 Desember 2026 | Ketua Yayasan: Yati Supriati, SKM., M.Pd.']),
    rowLine([`Ringkasan Status: Hijau = ${hijau}`, `Kuning = ${kuning}`, `Merah = ${merah}`, `Total = ${allCells.length}`]),
    '',
    rowLine(['BAGIAN A. MATRIKS RINGKAS 8 INDIKATOR (TKQ | SDIT | MDTU)']),
    rowLine([
      'No',
      'Indikator yang Dipantau',
      'TKQ - Status',
      'TKQ - Ringkasan, PIC & Tenggat',
      'SDIT - Status',
      'SDIT - Ringkasan, PIC & Tenggat',
      'MDTU - Status',
      'MDTU - Ringkasan, PIC & Tenggat',
    ]),
  ];

  for (const indicator of INDICATORS) {
    const tkq = state.cells[makeCellKey('TKQ', indicator.id)];
    const sdit = state.cells[makeCellKey('SDIT', indicator.id)];
    const mdtu = state.cells[makeCellKey('MDTU', indicator.id)];

    const formatCell = (cell?: typeof tkq) => {
      if (!cell) return { status: '-', detail: '-' };
      return {
        status: `${STATUS_META[cell.status].label} (${STATUS_META[cell.status].shortText})`,
        detail: `${cell.summary} | PIC: ${cell.pic} | Tenggat: ${cell.deadline}`,
      };
    };

    const tkqF = formatCell(tkq);
    const sditF = formatCell(sdit);
    const mdtuF = formatCell(mdtu);

    lines.push(
      rowLine([
        String(indicator.order),
        indicator.label,
        tkqF.status,
        tkqF.detail,
        sditF.status,
        sditF.detail,
        mdtuF.status,
        mdtuF.detail,
      ])
    );
  }

  lines.push('');
  lines.push(rowLine(['BAGIAN B. RINCIAN LENGKAP PER LEMBAGA & INDIKATOR']));
  lines.push(
    rowLine([
      'No',
      'Lembaga',
      'Indikator',
      'Status',
      'Kondisi Saat Ini',
      'Tindak Lanjut',
      'PIC',
      'Tenggat',
      'Bukti Pelaksanaan',
      'Catatan Penelaahan',
      'Pembaruan Terakhir',
    ])
  );

  for (const instId of INSTITUTION_IDS) {
    for (const indicator of INDICATORS) {
      const cell = state.cells[makeCellKey(instId, indicator.id)];
      if (!cell) continue;
      lines.push(
        rowLine([
          String(indicator.order),
          state.institutions[instId].fullName,
          indicator.label,
          STATUS_META[cell.status].label,
          cell.summary,
          cell.actionRequired,
          cell.pic,
          cell.deadline,
          cell.evidence,
          cell.reviewerNote,
          cell.lastUpdated,
        ])
      );
    }
  }

  if (state.additionalNotes.length > 0) {
    lines.push('');
    lines.push(rowLine(['BAGIAN C. CATATAN & LAMPIRAN TAMBAHAN LEMBAGA']));
    lines.push(rowLine(['Lembaga', 'Judul Tambahan', 'Isi / Keterangan', 'Tanggal']));
    for (const note of state.additionalNotes) {
      lines.push(
        rowLine([
          state.institutions[note.institutionId]?.fullName ?? note.institutionId,
          note.title,
          note.content,
          note.updatedAt,
        ])
      );
    }
  }

  const csvContent = lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'yalesen-matriks-pemantauan-desember-2026.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportMatrixToExcel(state: MonitoringState): Promise<void> {
  const headerStyle: Partial<CellObject> = {
    fontWeight: 'bold',
    backgroundColor: '#0F766E',
    textColor: '#FFFFFF',
    borderColor: '#CBD5E1',
    borderStyle: 'thin',
    alignVertical: 'center',
    wrap: true,
  };

  const sectionStyle: Partial<CellObject> = {
    fontWeight: 'bold',
    fontSize: 11,
    backgroundColor: '#F1F5F9',
    textColor: '#0F172A',
    borderColor: '#CBD5E1',
    borderStyle: 'thin',
    alignVertical: 'center',
    wrap: true,
  };

  const labelStyle: Partial<CellObject> = {
    fontWeight: 'bold',
    backgroundColor: '#F8FAFC',
    textColor: '#334155',
    borderColor: '#CBD5E1',
    borderStyle: 'thin',
    alignVertical: 'top',
    wrap: true,
  };

  const titleStyle: Partial<CellObject> = {
    fontWeight: 'bold',
    fontSize: 13,
    textColor: '#0F172A',
  };

  const subtitleStyle: Partial<CellObject> = {
    fontSize: 10,
    textColor: '#475569',
  };

  const baseCellStyle: Partial<CellObject> = {
    borderColor: '#CBD5E1',
    borderStyle: 'thin',
    alignVertical: 'top',
    wrap: true,
  };

  const allCells = Object.values(state.cells);
  const hijau = allCells.filter((c) => c.status === 'hijau').length;
  const kuning = allCells.filter((c) => c.status === 'kuning').length;
  const merah = allCells.filter((c) => c.status === 'merah').length;

  // Sheet 1: Ringkasan 3 Lembaga (Matriks 8 Indikator x 3 Lembaga)
  const matrixRows: Row[] = [
    span(
      {
        value: 'RINGKASAN PEMANTAUAN 3 LEMBAGA — YAYASAN LEBAH SENTOLO (YALESEN)',
        ...titleStyle,
      },
      8
    ),
    span(
      {
        value: `RAKOR Desember 2026 · Total ${hijau} Hijau · ${kuning} Kuning · ${merah} Merah (${allCells.length} sel). Buka tab TKQ, SDIT, atau MDTU di bawah untuk rincian lengkap tiap lembaga.`,
        ...subtitleStyle,
      },
      8
    ),
    [],
    [
      { value: 'No', align: 'center', ...headerStyle },
      { value: 'Indikator yang Dipantau', ...headerStyle },
      { value: 'TKQ · Status', ...headerStyle },
      { value: 'TKQ · Kondisi, PIC & Tenggat', ...headerStyle },
      { value: 'SDIT · Status', ...headerStyle },
      { value: 'SDIT · Kondisi, PIC & Tenggat', ...headerStyle },
      { value: 'MDTU · Status', ...headerStyle },
      { value: 'MDTU · Kondisi, PIC & Tenggat', ...headerStyle },
    ],
  ];

  for (const indicator of INDICATORS) {
    const tkq = state.cells[makeCellKey('TKQ', indicator.id)];
    const sdit = state.cells[makeCellKey('SDIT', indicator.id)];
    const mdtu = state.cells[makeCellKey('MDTU', indicator.id)];

    const buildStatusCell = (cell?: typeof tkq): CellObject => {
      if (!cell) return { value: '-', ...baseCellStyle };
      const st = STATUS_STYLE[cell.status];
      return {
        value: st.label,
        fontWeight: 'bold',
        backgroundColor: st.bg,
        textColor: st.text,
        ...baseCellStyle,
      };
    };

    const buildDetailCell = (cell?: typeof tkq): CellObject => {
      if (!cell) return { value: '-', ...baseCellStyle };
      return {
        value: `${cell.summary}\nPIC: ${cell.pic} · Tenggat: ${cell.deadline}`,
        ...baseCellStyle,
      };
    };

    matrixRows.push([
      { value: indicator.order, type: Number, align: 'center', ...baseCellStyle },
      {
        value: `${indicator.label}\n${indicator.description}`,
        fontWeight: 'bold',
        ...baseCellStyle,
      },
      buildStatusCell(tkq),
      buildDetailCell(tkq),
      buildStatusCell(sdit),
      buildDetailCell(sdit),
      buildStatusCell(mdtu),
      buildDetailCell(mdtu),
    ]);
  }

  const sheets: Sheet<File>[] = [
    {
      sheet: 'Ringkasan 3 Lembaga',
      orientation: 'landscape',
      stickyRowsCount: 4,
      columns: [
        { width: 6 },
        { width: 32 },
        { width: 22 },
        { width: 36 },
        { width: 22 },
        { width: 36 },
        { width: 22 },
        { width: 36 },
      ],
      data: matrixRows,
    },
  ];

  // Sheet 2–4: Dedicated Sheet per Lembaga (TKQ, SDIT, MDTU)
  for (const instId of INSTITUTION_IDS) {
    const inst = state.institutions[instId];
    const instCells = INDICATORS.map((ind) => ({
      indicator: ind,
      cell: state.cells[makeCellKey(instId, ind.id)],
    }));
    const instHijau = instCells.filter((x) => x.cell?.status === 'hijau').length;
    const instKuning = instCells.filter((x) => x.cell?.status === 'kuning').length;
    const instMerah = instCells.filter((x) => x.cell?.status === 'merah').length;

    const instActions = state.actionPlans.filter((a) => a.institutionId === instId);
    const instSupports = state.supportRequests.filter((s) => s.institutionId === instId);
    const instNotes = state.additionalNotes.filter((n) => n.institutionId === instId);
    const instUpdates = state.weeklyUpdates.filter((w) => w.institutionId === instId);

    const rows: Row[] = [
      span(
        {
          value: `LAPORAN PEMANTAUAN LEMBAGA — ${inst.fullName.toUpperCase()}`,
          ...titleStyle,
        },
        9
      ),
      span(
        {
          value: `Kepala Sekolah: ${inst.headName} · Kehadiran/RAKOR: ${inst.rakorAttendance} · Tanggal Laporan: ${inst.reportDate ?? '14 Desember 2026'}`,
          ...subtitleStyle,
        },
        9
      ),
      span(
        {
          value: `Ringkasan 8 Indikator: ${instHijau} Hijau · ${instKuning} Kuning · ${instMerah} Merah · Fokus SPMB: ${inst.focusSpmb}`,
          ...subtitleStyle,
        },
        9
      ),
      [],
      // Bagian I: 8 Indikator
      span(
        {
          value: 'BAGIAN I. EVALUASI 8 INDIKATOR PEMANTAUAN',
          ...sectionStyle,
        },
        9
      ),
      [
        { value: 'No', align: 'center', ...headerStyle },
        { value: 'Indikator yang Dipantau', ...headerStyle },
        { value: 'Status', ...headerStyle },
        { value: 'Kondisi Saat Ini', ...headerStyle },
        { value: 'Tindak Lanjut yang Diperlukan', ...headerStyle },
        { value: 'PIC', ...headerStyle },
        { value: 'Tenggat', ...headerStyle },
        { value: 'Bukti Pelaksanaan', ...headerStyle },
        { value: 'Catatan Ketua Yayasan', ...headerStyle },
      ],
    ];

    for (const { indicator, cell } of instCells) {
      if (!cell) continue;
      const st = STATUS_STYLE[cell.status];
      rows.push([
        { value: indicator.order, type: Number, align: 'center', ...baseCellStyle },
        { value: indicator.label, fontWeight: 'bold', ...baseCellStyle },
        {
          value: st.label,
          fontWeight: 'bold',
          backgroundColor: st.bg,
          textColor: st.text,
          ...baseCellStyle,
        },
        { value: cell.summary || '-', ...baseCellStyle },
        { value: cell.actionRequired || '-', ...baseCellStyle },
        { value: cell.pic || '-', ...baseCellStyle },
        { value: cell.deadline || '-', ...baseCellStyle },
        { value: cell.evidence || '-', ...baseCellStyle },
        { value: cell.reviewerNote || '-', ...baseCellStyle },
      ]);
    }

    // Bagian II & III: Evaluasi Mutu & Keunggulan SPMB
    rows.push([]);
    rows.push(
      span(
        {
          value: 'BAGIAN II & III. EVALUASI MUTU & KEUNGGULAN SPMB TA 2027/2028',
          ...sectionStyle,
        },
        9
      )
    );
    const formatBullets = (items: string[]) =>
      items.length > 0 ? items.map((item, i) => `${i + 1}. ${item}`).join('\n') : '-';
    rows.push([
      ...span({ value: 'Kekuatan Utama Lembaga', ...labelStyle }, 2),
      ...span({ value: formatBullets(inst.strengths), ...baseCellStyle }, 7),
    ]);
    rows.push([
      ...span({ value: 'Permasalahan / Tantangan Utama', ...labelStyle }, 2),
      ...span({ value: formatBullets(inst.challenges), ...baseCellStyle }, 7),
    ]);
    rows.push([
      ...span({ value: 'Prioritas Perbaikan', ...labelStyle }, 2),
      ...span({ value: formatBullets(inst.priorities), ...baseCellStyle }, 7),
    ]);
    rows.push([
      ...span({ value: 'Keunggulan Siap Ditampilkan SPMB', ...labelStyle }, 2),
      ...span({ value: formatBullets(inst.advantagesForSpmb), ...baseCellStyle }, 7),
    ]);

    // Bagian IV: Rencana Aksi Tindak Lanjut
    rows.push([]);
    rows.push(
      span(
        {
          value: 'BAGIAN IV. RENCANA AKSI TINDAK LANJUT',
          ...sectionStyle,
        },
        9
      )
    );
    rows.push([
      { value: 'No', align: 'center', ...headerStyle },
      ...span({ value: 'Program / Kegiatan', ...headerStyle }, 2),
      ...span({ value: 'Langkah Nyata', ...headerStyle }, 2),
      { value: 'PIC', ...headerStyle },
      { value: 'Tenggat', ...headerStyle },
      { value: 'Indikator / Bukti', ...headerStyle },
      { value: 'Status', ...headerStyle },
    ]);

    if (instActions.length === 0) {
      rows.push(
        span({ value: 'Belum ada rencana aksi tercatat.', ...baseCellStyle }, 9)
      );
    } else {
      instActions.forEach((plan, idx) => {
        const st = STATUS_STYLE[plan.status];
        rows.push([
          { value: idx + 1, type: Number, align: 'center', ...baseCellStyle },
          ...span({ value: plan.program, fontWeight: 'bold', ...baseCellStyle }, 2),
          ...span({ value: plan.steps, ...baseCellStyle }, 2),
          { value: plan.pic, ...baseCellStyle },
          { value: plan.deadline, ...baseCellStyle },
          { value: plan.evidenceTarget, ...baseCellStyle },
          {
            value: st.label,
            fontWeight: 'bold',
            backgroundColor: st.bg,
            textColor: st.text,
            ...baseCellStyle,
          },
        ]);
      });
    }

    // Bagian V: Kendala & Kebutuhan Dukungan Yayasan
    rows.push([]);
    rows.push(
      span(
        {
          value: 'BAGIAN V. KENDALA DAN KEBUTUHAN DUKUNGAN YAYASAN',
          ...sectionStyle,
        },
        9
      )
    );
    rows.push([
      { value: 'No', align: 'center', ...headerStyle },
      ...span({ value: 'Permasalahan / Kendala', ...headerStyle }, 2),
      ...span({ value: 'Dampak', ...headerStyle }, 2),
      ...span({ value: 'Solusi yang Diusulkan', ...headerStyle }, 2),
      { value: 'Dukungan Yayasan', ...headerStyle },
      { value: 'Status', ...headerStyle },
    ]);

    if (instSupports.length === 0) {
      rows.push(
        span({ value: 'Belum ada permohonan dukungan tercatat.', ...baseCellStyle }, 9)
      );
    } else {
      instSupports.forEach((sup, idx) => {
        rows.push([
          { value: idx + 1, type: Number, align: 'center', ...baseCellStyle },
          ...span({ value: sup.issue, fontWeight: 'bold', ...baseCellStyle }, 2),
          ...span({ value: sup.impact, ...baseCellStyle }, 2),
          ...span({ value: sup.proposedSolution, ...baseCellStyle }, 2),
          { value: sup.foundationSupport, ...baseCellStyle },
          {
            value: sup.resolved ? 'Selesai Ditangani' : 'Menunggu Dukungan',
            fontWeight: 'bold',
            backgroundColor: sup.resolved ? '#DCFCE7' : '#FEF3C7',
            textColor: sup.resolved ? '#166534' : '#92400E',
            ...baseCellStyle,
          },
        ]);
      });
    }

    // Catatan & Lampiran Tambahan Lembaga (Bagian I Asli, Bagian III 7 Aspek, dll.)
    if (instNotes.length > 0) {
      rows.push([]);
      rows.push(
        span(
          {
            value: 'LAMPIRAN & CATATAN TAMBAHAN LAPORAN LEMBAGA',
            ...sectionStyle,
          },
          9
        )
      );
      rows.push([
        { value: 'No', align: 'center', ...headerStyle },
        ...span({ value: 'Judul Lampiran / Bagian', ...headerStyle }, 2),
        ...span({ value: 'Isi Lengkap', ...headerStyle }, 5),
        { value: 'Tanggal', ...headerStyle },
      ]);
      instNotes.forEach((note, idx) => {
        rows.push([
          { value: idx + 1, type: Number, align: 'center', ...baseCellStyle },
          ...span({ value: note.title, fontWeight: 'bold', ...baseCellStyle }, 2),
          ...span({ value: note.content, ...baseCellStyle }, 5),
          { value: note.updatedAt, ...baseCellStyle },
        ]);
      });
    }

    // Pembaruan Mingguan Lembaga
    if (instUpdates.length > 0) {
      rows.push([]);
      rows.push(
        span(
          {
            value: 'PEMBARUAN PROGRES MINGGUAN LEMBAGA',
            ...sectionStyle,
          },
          9
        )
      );
      rows.push([
        { value: 'Tanggal', ...headerStyle },
        ...span({ value: 'Pelapor', ...headerStyle }, 2),
        ...span({ value: 'Progres Pelaksanaan', ...headerStyle }, 3),
        ...span({ value: 'Kendala / Perhatian', ...headerStyle }, 3),
      ]);
      for (const upd of instUpdates) {
        rows.push([
          { value: upd.date, ...baseCellStyle },
          ...span({ value: upd.author, fontWeight: 'bold', ...baseCellStyle }, 2),
          ...span({ value: upd.progress, ...baseCellStyle }, 3),
          ...span({ value: upd.blocker || '-', ...baseCellStyle }, 3),
        ]);
      }
    }

    sheets.push({
      sheet: inst.shortName,
      orientation: 'landscape',
      stickyRowsCount: 6,
      columns: [
        { width: 6 },
        { width: 24 },
        { width: 20 },
        { width: 32 },
        { width: 32 },
        { width: 22 },
        { width: 16 },
        { width: 28 },
        { width: 28 },
      ],
      data: rows,
    });
  }

  await writeXlsxFile(sheets, {
    fontFamily: 'Calibri',
    fontSize: 10,
  }).toFile('yalesen-laporan-3-lembaga-desember-2026.xlsx');
}
