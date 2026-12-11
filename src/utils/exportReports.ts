import writeXlsxFile from 'write-excel-file/browser';
import type { CellObject, Row, Sheet } from 'write-excel-file/browser';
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

  // Sheet 1: Matriks 8 Indikator (8 x 3)
  const matrixRows: Row[] = [
    [
      {
        value: 'MATRIKS PEMANTAUAN JARAK JAUH — YAYASAN LEBAH SENTOLO (YALESEN)',
        columnSpan: 8,
        ...titleStyle,
      },
    ],
    [
      {
        value: `RAKOR 5 Desember 2026 · Ringkasan: ${hijau} Hijau · ${kuning} Kuning · ${merah} Merah (Total ${allCells.length} sel)`,
        columnSpan: 8,
        ...subtitleStyle,
      },
    ],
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

  // Sheet 2: Rincian Lengkap 24 Baris
  const detailRows: Row[] = [
    [
      {
        value: 'RINCIAN INDIKATOR, TINDAK LANJUT & BUKTI PELAKSANAAN',
        columnSpan: 10,
        ...titleStyle,
      },
    ],
    [],
    [
      { value: 'No', align: 'center', ...headerStyle },
      { value: 'Lembaga', ...headerStyle },
      { value: 'Indikator', ...headerStyle },
      { value: 'Status', ...headerStyle },
      { value: 'Kondisi Saat Ini', ...headerStyle },
      { value: 'Tindak Lanjut', ...headerStyle },
      { value: 'PIC', ...headerStyle },
      { value: 'Tenggat', ...headerStyle },
      { value: 'Bukti Pelaksanaan', ...headerStyle },
      { value: 'Catatan Penelaahan', ...headerStyle },
    ],
  ];

  for (const instId of INSTITUTION_IDS) {
    for (const indicator of INDICATORS) {
      const cell = state.cells[makeCellKey(instId, indicator.id)];
      if (!cell) continue;
      const st = STATUS_STYLE[cell.status];
      detailRows.push([
        { value: indicator.order, type: Number, align: 'center', ...baseCellStyle },
        { value: state.institutions[instId].fullName, fontWeight: 'bold', ...baseCellStyle },
        { value: indicator.label, fontWeight: 'bold', ...baseCellStyle },
        {
          value: STATUS_META[cell.status].label,
          fontWeight: 'bold',
          backgroundColor: st.bg,
          textColor: st.text,
          ...baseCellStyle,
        },
        { value: cell.summary, ...baseCellStyle },
        { value: cell.actionRequired, ...baseCellStyle },
        { value: cell.pic, ...baseCellStyle },
        { value: cell.deadline, ...baseCellStyle },
        { value: cell.evidence, ...baseCellStyle },
        { value: cell.reviewerNote, ...baseCellStyle },
      ]);
    }
  }

  // Sheet 3: Rencana Aksi (Bagian IV)
  const actionRows: Row[] = [
    [
      {
        value: 'MATRIKS RENCANA AKSI TINDAK LANJUT (BAGIAN IV)',
        columnSpan: 6,
        ...titleStyle,
      },
    ],
    [],
    [
      { value: 'Lembaga', ...headerStyle },
      { value: 'Program / Kegiatan', ...headerStyle },
      { value: 'Langkah Nyata', ...headerStyle },
      { value: 'PIC', ...headerStyle },
      { value: 'Tenggat', ...headerStyle },
      { value: 'Status', ...headerStyle },
    ],
  ];

  for (const plan of state.actionPlans) {
    const st = STATUS_STYLE[plan.status];
    actionRows.push([
      { value: plan.institutionId, fontWeight: 'bold', ...baseCellStyle },
      { value: `${plan.program}\nBukti: ${plan.evidenceTarget}`, ...baseCellStyle },
      { value: plan.steps, ...baseCellStyle },
      { value: plan.pic, ...baseCellStyle },
      { value: plan.deadline, ...baseCellStyle },
      {
        value: STATUS_META[plan.status].label,
        fontWeight: 'bold',
        backgroundColor: st.bg,
        textColor: st.text,
        ...baseCellStyle,
      },
    ]);
  }

  const sheets: Sheet<File>[] = [
    {
      sheet: 'Matriks 8 Indikator',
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
    {
      sheet: 'Rincian Indikator',
      orientation: 'landscape',
      stickyRowsCount: 3,
      columns: [
        { width: 6 },
        { width: 24 },
        { width: 24 },
        { width: 12 },
        { width: 34 },
        { width: 34 },
        { width: 20 },
        { width: 16 },
        { width: 28 },
        { width: 30 },
      ],
      data: detailRows,
    },
    {
      sheet: 'Rencana Aksi',
      orientation: 'landscape',
      stickyRowsCount: 3,
      columns: [
        { width: 12 },
        { width: 34 },
        { width: 40 },
        { width: 22 },
        { width: 16 },
        { width: 14 },
      ],
      data: actionRows,
    },
  ];

  if (state.additionalNotes.length > 0) {
    const noteRows: Row[] = [
      [
        {
          value: 'CATATAN & LAMPIRAN TAMBAHAN LAPORAN LEMBAGA',
          columnSpan: 4,
          ...titleStyle,
        },
      ],
      [],
      [
        { value: 'Lembaga', ...headerStyle },
        { value: 'Judul Bagian Tambahan', ...headerStyle },
        { value: 'Isi / Keterangan', ...headerStyle },
        { value: 'Pembaruan', ...headerStyle },
      ],
    ];
    for (const note of state.additionalNotes) {
      noteRows.push([
        { value: note.institutionId, fontWeight: 'bold', ...baseCellStyle },
        { value: note.title, fontWeight: 'bold', ...baseCellStyle },
        { value: note.content, ...baseCellStyle },
        { value: note.updatedAt, ...baseCellStyle },
      ]);
    }
    sheets.push({
      sheet: 'Catatan Tambahan',
      orientation: 'landscape',
      stickyRowsCount: 3,
      columns: [{ width: 12 }, { width: 34 }, { width: 58 }, { width: 18 }],
      data: noteRows,
    });
  }

  await writeXlsxFile(sheets, {
    fontFamily: 'Calibri',
    fontSize: 10,
  }).toFile('yalesen-matriks-pemantauan-desember-2026.xlsx');
}
