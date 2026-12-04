import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { IndicatorStatus } from '../types/monitoring';
import { STATUS_META } from '../data/monitoringData';

interface StatusIndicatorProps {
  status: IndicatorStatus;
  compact?: boolean;
}

export function StatusIndicator({ status, compact = false }: StatusIndicatorProps) {
  const meta = STATUS_META[status];

  const Icon =
    status === 'hijau' ? CheckCircle2 : status === 'kuning' ? Clock : AlertTriangle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{compact ? meta.label : `${meta.label} · ${meta.shortText}`}</span>
    </span>
  );
}
