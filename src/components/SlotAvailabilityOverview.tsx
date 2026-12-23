import React, { useMemo } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { EVENTS_DATA } from '../data/events';
import { Event } from '../types';
import { useSlotAvailability } from '../context/SlotAvailabilityContext';
import { SlotBadge } from './SlotBadge';

const CATEGORY_ORDER: Event['category'][] = [
  'Technical',
  'Workshop',
  'Creative',
  'Gaming',
  'Other',
];

export const SlotAvailabilityOverview: React.FC = () => {
  const {
    slotsByEventId,
    isLoading,
    isRefreshing,
    error,
    lastUpdated,
    hasData,
    refresh,
  } = useSlotAvailability();

  const groupedEvents = useMemo(() => {
    return CATEGORY_ORDER.map((category) => ({
      category,
      events: EVENTS_DATA.filter((event) => event.category === category),
    })).filter((group) => group.events.length > 0);
  }, []);

  const formattedUpdatedTime = useMemo(() => {
    if (!lastUpdated) return null;
    return lastUpdated.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }, [lastUpdated]);

  return (
    <div className="mt-10 bg-[#0a0a0a] border border-[#27272a] p-6 sm:p-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#27272a]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#a78bfa] mb-1">
            Updated Every Minute
          </p>
          <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#f4f4f5]">
            Open Seats
          </h3>
          <p className="font-sans text-xs sm:text-sm text-[#a1a1aa] mt-0.5">
            Check which workshops and competitions still have room before you sign up.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {formattedUpdatedTime && (
            <span className="font-mono text-xs text-[#a1a1aa] bg-[#17171a] border border-[#27272a] px-3 py-2">
              Updated {formattedUpdatedTime}
            </span>
          )}

          <button
            type="button"
            onClick={() => void refresh()}
            disabled={isLoading || isRefreshing}
            className="btn-outline-brutal px-4 py-2 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading || isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isLoading || isRefreshing ? 'Syncing' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div
          className={`mb-6 p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono ${
            hasData
              ? 'bg-[#17171a] border-[#facc15]/50 text-[#facc15]'
              : 'bg-[#17171a] border-[#f87171]/50 text-[#f87171]'
          }`}
        >
          <div className="flex items-start sm:items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 sm:mt-0" />
            <span>
              {hasData
                ? `Refresh failed (${error}). Showing the most recent seat counts.`
                : `Unable to load live seat counts (${error}).`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={isLoading || isRefreshing}
            className="self-start sm:self-auto px-3 py-1 bg-[#0a0a0a] border border-current text-[11px] font-bold hover:opacity-80"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton or Category Grid */}
      {isLoading && !hasData ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groupedEvents.map(({ category, events }) => (
            <div
              key={category}
              className="bg-[#17171a] border border-[#27272a] p-4 animate-pulse"
            >
              <div className="h-4 w-24 bg-[#27272a] mb-4" />
              <div className="space-y-3">
                {events.map((evt) => (
                  <div key={evt.id} className="flex items-center justify-between gap-2">
                    <div className="h-3 w-32 bg-[#27272a]" />
                    <div className="h-4 w-16 bg-[#27272a]" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {groupedEvents.map(({ category, events }) => {
            const openCount = events.filter((evt) => {
              const info = slotsByEventId[evt.id];
              return (
                info &&
                (info.status === 'available' ||
                  info.status === 'low' ||
                  info.status === 'unlimited')
              );
            }).length;

            return (
              <div
                key={category}
                className="bg-[#17171a] border border-[#27272a] border-t-[3px] border-t-[#a78bfa] p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#27272a]">
                  <span className="font-display font-bold text-sm uppercase tracking-wider text-[#f4f4f5]">
                    {category}
                  </span>
                  <span className="font-mono text-xs text-[#a1a1aa]">
                    {hasData ? (
                      <>
                        <span className="text-[#80ff2c] font-bold">{openCount}</span>/{events.length}{' '}
                        Open
                      </>
                    ) : (
                      `${events.length} Events`
                    )}
                  </span>
                </div>

                <ul className="space-y-2.5">
                  {events.map((evt) => (
                    <li
                      key={evt.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-sans text-[#f4f4f5] truncate" title={evt.title}>
                        {evt.title}
                      </span>
                      <div className="flex-shrink-0">
                        <SlotBadge
                          slotInfo={slotsByEventId[evt.id]}
                          isLoading={isLoading}
                          hasData={hasData}
                          error={error}
                          compact
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
