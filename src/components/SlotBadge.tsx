import React from 'react';
import { EventSlotInfo } from '../types';

interface SlotBadgeProps {
  slotInfo?: EventSlotInfo;
  isLoading: boolean;
  hasData: boolean;
  error: string | null;
  compact?: boolean;
}

export const SlotBadge: React.FC<SlotBadgeProps> = ({
  slotInfo,
  isLoading,
  hasData,
  error,
  compact = false,
}) => {
  if (isLoading && !hasData) {
    return (
      <span className={`font-mono text-[#a1a1aa] ${compact ? 'text-[10px]' : 'text-xs'}`}>
        Checking...
      </span>
    );
  }

  if ((!hasData && error) || !slotInfo || slotInfo.status === 'unknown') {
    return (
      <span
        className={`inline-flex items-center font-mono text-[#a1a1aa] ${
          compact ? 'text-[10px] px-2 py-0.5 bg-[#0a0a0a] border border-[#27272a]' : 'text-xs'
        }`}
      >
        Unavailable
      </span>
    );
  }

  const styleByStatus: Record<EventSlotInfo['status'], { text: string; pill: string; dot: string }> = {
    full: {
      text: 'text-[#f87171]',
      pill: 'bg-[#f87171]/10 border-[#f87171]/40 text-[#f87171]',
      dot: 'bg-[#f87171]',
    },
    low: {
      text: 'text-[#facc15]',
      pill: 'bg-[#facc15]/10 border-[#facc15]/40 text-[#facc15]',
      dot: 'bg-[#facc15]',
    },
    unlimited: {
      text: 'text-[#4ade80]',
      pill: 'bg-[#4ade80]/10 border-[#4ade80]/40 text-[#4ade80]',
      dot: 'bg-[#4ade80]',
    },
    available: {
      text: 'text-[#80ff2c]',
      pill: 'bg-[#141a0d] border-[#80ff2c]/40 text-[#80ff2c]',
      dot: 'bg-[#80ff2c]',
    },
    unknown: {
      text: 'text-[#a1a1aa]',
      pill: 'bg-[#0a0a0a] border-[#27272a] text-[#a1a1aa]',
      dot: 'bg-[#a1a1aa]',
    },
  };

  const styles = styleByStatus[slotInfo.status];

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold px-2 py-0.5 border rounded-[2px] ${styles.pill}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} />
        <span>{slotInfo.label}</span>
      </span>
    );
  }

  return (
    <span className={`font-semibold ${styles.text}`}>
      {slotInfo.label}
    </span>
  );
};
