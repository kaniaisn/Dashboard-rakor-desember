import { IndicatorStatus } from '../types/monitoring';
import { STATUS_META } from '../data/monitoringData';

interface StatusIndicatorProps {
  status: IndicatorStatus;
  compact?: boolean;
  showText?: boolean;
}

export function StatusIndicator({
  status,
  compact = false,
  showText = true,
}: StatusIndicatorProps) {
  const meta = STATUS_META[status];

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
      <span
        className={`h-2 w-2 rounded-full shrink-0 ${meta.dotColor}`}
        aria-hidden="true"
      />
      {showText && (
        <span className={`text-xs font-semibold ${meta.badgeText}`}>
          {compact ? meta.label : `${meta.label} · ${meta.shortText}`}
        </span>
      )}
    </span>
  );
}
