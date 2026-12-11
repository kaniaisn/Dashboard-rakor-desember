import { IndicatorStatus } from '../types/monitoring';
import { STATUS_META } from '../data/monitoringData';

interface StatusIndicatorProps {
  status: IndicatorStatus;
  compact?: boolean;
  showText?: boolean;
}

const COMPACT_LABELS: Record<IndicatorStatus, string> = {
  hijau: 'Selesai (Hijau)',
  kuning: 'Sedang Berjalan / Perlu Perhatian',
  merah: 'Kendala Serius (Merah)',
};

export function StatusIndicator({
  status,
  compact = false,
  showText = true,
}: StatusIndicatorProps) {
  const meta = STATUS_META[status];

  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`h-2.5 w-2.5 rounded-full shrink-0 ${meta.dotColor}`}
        aria-hidden="true"
      />
      {showText && (
        <span className={`text-[13px] font-semibold leading-snug ${meta.badgeText}`}>
          {compact ? COMPACT_LABELS[status] : `${meta.label} · ${meta.shortText}`}
        </span>
      )}
    </span>
  );
}
