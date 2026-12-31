import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ArrowRight,
  CalendarDays,
} from 'lucide-react';
import { Event, EventCategory, EventDayFilter } from '../types';
import { EVENTS_DATA } from '../data/events';
import { EventCard } from './EventCard';
import { EventModal } from './EventModal';

interface EventGridProps {
  onViewAllChange?: (isOpen: boolean) => void;
  onModalChange?: (isOpen: boolean) => void;
}

interface DayMeta {
  day: 1 | 2;
  label: string;
  date: string;
  shortDate: string;
  desc: string;
  accent: string;
}

const DAY_META: DayMeta[] = [
  {
    day: 1,
    label: 'Day 1',
    date: 'Jan 07, 2027',
    shortDate: 'JAN 07',
    desc: 'Workshops, Debugging & Creative Events',
    accent: '#80ff2c',
  },
  {
    day: 2,
    label: 'Day 2',
    date: 'Jan 08, 2027',
    shortDate: 'JAN 08',
    desc: 'Project Expo, Workshops, Hackathon, Output Prediction, Gaming & Treasure Hunt',
    accent: '#a78bfa',
  },
];

const CATEGORIES: EventCategory[] = [
  'All',
  'Technical',
  'Workshop',
  'Creative',
  'Gaming',
  'Other',
];

function parseTimeMinutes(value: string | undefined): number {
  if (!value) return Number.MAX_SAFE_INTEGER;
  const match = value.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return Number.MAX_SAFE_INTEGER;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function parseTimeRange(timeRange: string): [number, number] {
  const [startPart, endPart] = timeRange.split(/[–-]/);
  const start = parseTimeMinutes(startPart);
  const end = parseTimeMinutes(endPart);
  return [start, end];
}

function sortByStartTime(list: Event[]): Event[] {
  return [...list].sort((a, b) => {
    const [aStart, aEnd] = parseTimeRange(a.time);
    const [bStart, bEnd] = parseTimeRange(b.time);
    if (aStart !== bStart) return aStart - bStart;
    return aEnd - bEnd;
  });
}

interface DayCarouselRowProps {
  meta: DayMeta;
  events: Event[];
  layout: 'carousel' | 'grid';
  onSelectEvent: (event: Event) => void;
  onFocusDay?: () => void;
  onOpenCatalog?: () => void;
}

const DayCarouselRow: React.FC<DayCarouselRowProps> = ({
  meta,
  events,
  layout,
  onSelectEvent,
  onFocusDay,
  onOpenCatalog,
}) => {
  const carouselRef = useRef<HTMLDivElement>(null);
  const scrollTickingRef = useRef(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const updateScrollState = () => {
    const el = carouselRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const hasOverflow = scrollWidth > clientWidth + 4;
    setCanScrollLeft(scrollLeft > 15);
    setCanScrollRight(hasOverflow && scrollLeft < scrollWidth - clientWidth - 15);
    const maxScroll = scrollWidth - clientWidth;
    const nextProgress = maxScroll > 0 ? (scrollLeft / maxScroll) * 100 : 100;
    setScrollProgress((prev) => (Math.abs(prev - nextProgress) >= 2 ? nextProgress : prev));
  };

  useEffect(() => {
    if (layout !== 'carousel') return;
    const el = carouselRef.current;
    if (!el) return;

    const handleScroll = () => {
      if (scrollTickingRef.current) return;
      scrollTickingRef.current = true;
      window.requestAnimationFrame(() => {
        updateScrollState();
        scrollTickingRef.current = false;
      });
    };

    el.scrollTo({ left: 0, behavior: 'auto' });
    updateScrollState();
    el.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [events, layout]);

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const scrollAmount = carouselRef.current.clientWidth * 0.78;
    carouselRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const isDayOne = meta.day === 1;
  const badgeClasses = isDayOne
    ? 'bg-[#80ff2c] text-[#0a0a0a] border-[#80ff2c]'
    : 'bg-[#a78bfa] text-[#0a0a0a] border-[#a78bfa]';
  const progressBarClass = isDayOne ? 'bg-[#80ff2c]' : 'bg-[#a78bfa]';

  return (
    <div className="space-y-6">
      {/* Day Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#27272a]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`font-display text-xs font-extrabold uppercase tracking-[0.08em] px-2.5 py-1 border ${badgeClasses}`}
            >
              {meta.label}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#f4f4f5]">
              <CalendarDays
                className="w-3.5 h-3.5"
                style={{ color: meta.accent }}
              />
              <span>{meta.date}</span>
            </span>
            <span className="font-mono text-xs text-[#a1a1aa]">
              • {events.length} {events.length === 1 ? 'program' : 'programs'}
            </span>
          </div>
          <p className="font-sans text-sm text-[#a1a1aa]">{meta.desc}</p>
        </div>

        {layout === 'carousel' && (
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-end">
            {onFocusDay && (
              <button
                type="button"
                onClick={onFocusDay}
                className="font-mono text-xs text-[#a1a1aa] hover:text-[#f4f4f5] px-3 py-2 border border-[#27272a] bg-[#17171a] hover:border-[#80ff2c] transition-colors sm:mr-1"
              >
                View as Grid
              </button>
            )}
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              disabled={!canScrollLeft}
              aria-label={`Previous ${meta.label} events`}
              className={`w-9 h-9 sm:w-10 sm:h-10 border flex items-center justify-center transition-colors ${
                canScrollLeft
                  ? 'bg-[#17171a] border-[#27272a] text-[#f4f4f5] hover:border-[#80ff2c] hover:text-[#80ff2c]'
                  : 'bg-[#0a0a0a] border-[#27272a] text-[#a1a1aa]/40 cursor-not-allowed'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              disabled={!canScrollRight}
              aria-label={`Next ${meta.label} events`}
              className={`w-9 h-9 sm:w-10 sm:h-10 border flex items-center justify-center transition-colors ${
                canScrollRight
                  ? 'bg-[#17171a] border-[#27272a] text-[#f4f4f5] hover:border-[#80ff2c] hover:text-[#80ff2c]'
                  : 'bg-[#0a0a0a] border-[#27272a] text-[#a1a1aa]/40 cursor-not-allowed'
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Cards: Carousel (All Days overview) or Responsive Grid (Single Day focus) */}
      {layout === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event, index) => (
            <EventCard
              key={event.id}
              event={event}
              index={index}
              onSelect={onSelectEvent}
            />
          ))}
        </div>
      ) : (
        <>
          <div className="relative -mx-4 sm:-mx-6 px-4 sm:px-6">
            <div
              ref={carouselRef}
              className="flex gap-6 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-4"
            >
              {events.map((event, index) => (
                <div
                  key={event.id}
                  className="w-[calc(100vw-3rem)] max-w-[350px] sm:w-[350px] md:w-[370px] flex-shrink-0 snap-start"
                >
                  <EventCard
                    event={event}
                    index={index}
                    onSelect={onSelectEvent}
                  />
                </div>
              ))}

              {onOpenCatalog && (
                <div className="w-[calc(100vw-4rem)] max-w-[300px] sm:w-[300px] flex-shrink-0 snap-start flex">
                  <button
                    type="button"
                    onClick={onOpenCatalog}
                    className="w-full bg-[#17171a] border border-dashed border-[#27272a] hover:border-[#80ff2c] p-8 flex flex-col items-center justify-center text-center group transition-colors"
                  >
                    <div className="w-12 h-12 bg-[#0a0a0a] border border-[#27272a] group-hover:border-[#80ff2c] flex items-center justify-center text-[#80ff2c] mb-4 transition-colors">
                      <Maximize2 className="w-5 h-5" />
                    </div>
                    <h4 className="font-display font-bold text-base text-[#f4f4f5] group-hover:text-[#80ff2c] mb-2">
                      See All {meta.label}
                    </h4>
                    <p className="font-sans text-xs text-[#a1a1aa] mb-4">
                      Browse {meta.label} ({meta.shortDate}) in full catalog view.
                    </p>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#80ff2c]">
                      <span>Open Catalog</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <span className="font-mono text-xs text-[#a1a1aa]">
              {meta.label}: {events.length} {events.length === 1 ? 'program' : 'programs'} • Swipe or use arrows
            </span>
            <div className="w-48 sm:w-64 h-1 bg-[#17171a] border border-[#27272a]">
              <div
                className={`h-full transition-all duration-150 ${progressBarClass}`}
                style={{ width: `${Math.max(scrollProgress, 18)}%` }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export const EventGrid: React.FC<EventGridProps> = ({
  onViewAllChange,
  onModalChange,
}) => {
  const [selectedDay, setSelectedDay] = useState<EventDayFilter>('All');
  const [selectedCategory, setSelectedCategory] = useState<EventCategory>('All');
  const [activeModalEvent, setActiveModalEvent] = useState<Event | null>(null);
  const [isViewAllOpen, setIsViewAllOpen] = useState(false);

  const [modalDay, setModalDay] = useState<EventDayFilter>('All');
  const [modalCategory, setModalCategory] = useState<EventCategory>('All');
  const [modalSearch, setModalSearch] = useState('');

  useEffect(() => {
    onViewAllChange?.(isViewAllOpen);
  }, [isViewAllOpen, onViewAllChange]);

  useEffect(() => {
    onModalChange?.(Boolean(activeModalEvent));
  }, [activeModalEvent, onModalChange]);

  const eventsByDay = useMemo(
    () => ({
      1: sortByStartTime(EVENTS_DATA.filter((e) => e.day === 1)),
      2: sortByStartTime(EVENTS_DATA.filter((e) => e.day === 2)),
    }),
    []
  );

  const scopedForCategoryCounts = useMemo(
    () => (selectedDay === 'All' ? EVENTS_DATA : eventsByDay[selectedDay]),
    [selectedDay, eventsByDay]
  );

  const visibleDayGroups = useMemo(() => {
    const targetDays = selectedDay === 'All' ? DAY_META : DAY_META.filter((d) => d.day === selectedDay);
    return targetDays
      .map((meta) => ({
        meta,
        events: eventsByDay[meta.day].filter(
          (e) => selectedCategory === 'All' || e.category === selectedCategory
        ),
      }))
      .filter((group) => group.events.length > 0);
  }, [selectedDay, selectedCategory, eventsByDay]);

  const modalFilteredGroups = useMemo(() => {
    const query = modalSearch.trim().toLowerCase();
    const targetDays = modalDay === 'All' ? DAY_META : DAY_META.filter((d) => d.day === modalDay);
    return targetDays
      .map((meta) => ({
        meta,
        events: eventsByDay[meta.day].filter((event) => {
          const matchesCat = modalCategory === 'All' || event.category === modalCategory;
          const matchesSearch =
            !query ||
            event.title.toLowerCase().includes(query) ||
            event.description.toLowerCase().includes(query) ||
            event.category.toLowerCase().includes(query) ||
            (event.tagline && event.tagline.toLowerCase().includes(query));
          return matchesCat && matchesSearch;
        }),
      }))
      .filter((group) => group.events.length > 0);
  }, [modalDay, modalCategory, modalSearch, eventsByDay]);

  const openCatalog = (day: EventDayFilter = selectedDay, category: EventCategory = selectedCategory) => {
    setModalDay(day);
    setModalCategory(category);
    setModalSearch('');
    setIsViewAllOpen(true);
  };

  useEffect(() => {
    if (!isViewAllOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !activeModalEvent) {
        setIsViewAllOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isViewAllOpen, activeModalEvent]);

  const dayTabs: {
    value: EventDayFilter;
    label: string;
    sublabel: string;
    count: number;
  }[] = [
    {
      value: 'All',
      label: 'All Days',
      sublabel: 'Jan 07 – 08',
      count: EVENTS_DATA.length,
    },
    {
      value: 1,
      label: 'Day 1',
      sublabel: 'Jan 07, 2027',
      count: eventsByDay[1].length,
    },
    {
      value: 2,
      label: 'Day 2',
      sublabel: 'Jan 08, 2027',
      count: eventsByDay[2].length,
    },
  ];

  const otherDay: 1 | 2 | null =
    selectedDay === 1 ? 2 : selectedDay === 2 ? 1 : null;

  return (
    <section id="events" className="py-20 sm:py-28 bg-[#0a0a0a]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#a78bfa] mb-2">
              Day-by-Day Lineup
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#f4f4f5]">
              <span className="section-highlight text-[#80ff2c]">Events</span>{' '}
              <span>&amp; Workshops</span>
            </h2>
          </div>
          <p className="font-sans text-sm sm:text-base text-[#a1a1aa] max-w-md">
            Browse all {EVENTS_DATA.length} programs split across Day 1 and Day 2. ₹50 per event for students and ₹150 for faculty &amp; others.
          </p>
        </div>

        {/* Day Selector Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#27272a] bg-[#0a0a0a] mb-6 divide-y sm:divide-y-0 sm:divide-x divide-[#27272a]">
          {dayTabs.map((tab) => {
            const isActive = selectedDay === tab.value;
            return (
              <button
                key={String(tab.value)}
                type="button"
                onClick={() => setSelectedDay(tab.value)}
                className={`p-3.5 sm:p-5 text-left transition-colors ${
                  isActive
                    ? 'bg-[#80ff2c] text-[#0a0a0a]'
                    : 'bg-[#17171a] text-[#f4f4f5] hover:bg-[#17171a]/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-display font-extrabold text-sm uppercase tracking-[0.04em]">
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-xs ${
                      isActive ? 'text-[#0a0a0a]' : 'text-[#80ff2c]'
                    }`}
                  >
                    {tab.count} {tab.count === 1 ? 'Event' : 'Events'}
                  </span>
                </div>
                <p
                  className={`font-mono text-xs mt-1 ${
                    isActive ? 'text-[#0a0a0a]/80 font-semibold' : 'text-[#a1a1aa]'
                  }`}
                >
                  {tab.sublabel}
                </p>
              </button>
            );
          })}
        </div>

        {/* Category Filter Bar + View All */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-12 pb-6 border-b border-[#27272a]">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              const count =
                cat === 'All'
                  ? scopedForCategoryCounts.length
                  : scopedForCategoryCounts.filter((e) => e.category === cat).length;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`font-display text-[11px] sm:text-xs font-bold uppercase tracking-[0.06em] px-3 sm:px-3.5 py-1.5 sm:py-2 border transition-colors ${
                    isActive
                      ? 'bg-[#80ff2c] text-[#0a0a0a] border-[#80ff2c]'
                      : count === 0
                        ? 'bg-[#0a0a0a] text-[#a1a1aa]/50 border-[#27272a] hover:text-[#a1a1aa] hover:border-[#27272a]'
                        : 'bg-[#17171a] text-[#a1a1aa] border-[#27272a] hover:text-[#f4f4f5] hover:border-[#a78bfa]'
                  }`}
                >
                  {cat} <span className="font-mono opacity-75 ml-1">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <button
              type="button"
              onClick={() => openCatalog(selectedDay, selectedCategory)}
              className="btn-outline-brutal text-xs px-4 py-2.5"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>View All ({EVENTS_DATA.length})</span>
            </button>
          </div>
        </div>

        {/* Day-Based Program Groups */}
        {visibleDayGroups.length > 0 ? (
          <div className="space-y-16">
            {visibleDayGroups.map(({ meta, events }) => (
              <DayCarouselRow
                key={meta.day}
                meta={meta}
                events={events}
                layout={selectedDay === 'All' ? 'carousel' : 'grid'}
                onSelectEvent={(evt) => setActiveModalEvent(evt)}
                onFocusDay={
                  selectedDay === 'All' ? () => setSelectedDay(meta.day) : undefined
                }
                onOpenCatalog={
                  selectedDay === 'All'
                    ? () => openCatalog(meta.day, selectedCategory)
                    : undefined
                }
              />
            ))}
          </div>
        ) : (
          <div className="bg-[#17171a] border border-[#27272a] p-10 text-center max-w-lg mx-auto">
            <h3 className="font-display font-bold text-lg text-[#f4f4f5] mb-2">
              No {selectedCategory} programs on {selectedDay === 'All' ? 'either day' : `Day ${selectedDay}`}
            </h3>
            <p className="font-sans text-sm text-[#a1a1aa] mb-6">
              {otherDay && eventsByDay[otherDay].some((e) => e.category === selectedCategory)
                ? `${selectedCategory} programs are scheduled on Day ${otherDay}.`
                : 'Try switching days or resetting the category filter.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {otherDay && eventsByDay[otherDay].some((e) => e.category === selectedCategory) && (
                <button
                  type="button"
                  onClick={() => setSelectedDay(otherDay)}
                  className="btn-brutal text-xs px-5 py-2.5"
                >
                  View Day {otherDay}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedDay('All');
                }}
                className="btn-outline-brutal text-xs px-5 py-2.5"
              >
                Show All Programs
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Full-Screen Event Catalog Overlay */}
      {isViewAllOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="All Events Catalog"
          className="fixed inset-0 z-50 flex flex-col bg-[#0a0a0a] text-[#f4f4f5] overflow-y-auto"
        >
          <div className="sticky top-0 z-20 bg-[#17171a] border-b border-[#27272a] px-4 sm:px-6 py-3 sm:py-4">
            <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#f4f4f5]">
                  All Events ({EVENTS_DATA.length})
                </h3>
                <p className="font-mono text-[11px] text-[#a1a1aa]">
                  Day 1: Jan 07 • Day 2: Jan 08 • Students ₹50 / event • Faculty &amp; Others ₹150 / event
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsViewAllOpen(false)}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#0a0a0a] border border-[#27272a] hover:border-[#80ff2c] hover:text-[#80ff2c] font-mono text-xs transition-colors"
              >
                <span className="hidden sm:inline">Close</span>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-w-[1200px] mx-auto flex flex-col gap-3 mt-4 pt-4 border-t border-[#27272a]">
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Day Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {dayTabs.map((tab) => {
                    const isActive = modalDay === tab.value;
                    return (
                      <button
                        key={`modal-day-${String(tab.value)}`}
                        type="button"
                        onClick={() => setModalDay(tab.value)}
                        className={`font-display text-xs font-bold uppercase px-3 py-1.5 border flex-shrink-0 transition-colors ${
                          isActive
                            ? 'bg-[#a78bfa] text-[#0a0a0a] border-[#a78bfa]'
                            : 'bg-[#0a0a0a] text-[#a1a1aa] border-[#27272a] hover:text-[#f4f4f5]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Search */}
                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-[#a1a1aa] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search events..."
                    value={modalSearch}
                    onChange={(e) => setModalSearch(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 bg-[#0a0a0a] border border-[#27272a] focus:border-[#80ff2c] focus:outline-none font-mono text-xs text-[#f4f4f5] placeholder-[#a1a1aa]"
                  />
                  {modalSearch && (
                    <button
                      type="button"
                      onClick={() => setModalSearch('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#a1a1aa] hover:text-[#f4f4f5]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Category Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {CATEGORIES.map((cat) => {
                  const isActive = modalCategory === cat;
                  return (
                    <button
                      key={`modal-cat-${cat}`}
                      type="button"
                      onClick={() => setModalCategory(cat)}
                      className={`font-display text-xs font-bold uppercase px-3 py-1.5 border flex-shrink-0 transition-colors ${
                        isActive
                          ? 'bg-[#80ff2c] text-[#0a0a0a] border-[#80ff2c]'
                          : 'bg-[#0a0a0a] text-[#a1a1aa] border-[#27272a] hover:text-[#f4f4f5]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex-1 max-w-[1200px] mx-auto px-4 sm:px-6 py-8 w-full">
            {modalFilteredGroups.length > 0 ? (
              <div className="space-y-12">
                {modalFilteredGroups.map(({ meta, events }) => (
                  <div key={`modal-group-${meta.day}`} className="space-y-5">
                    <div className="flex flex-wrap items-center gap-2.5 pb-3 border-b border-[#27272a]">
                      <span
                        className={`font-display text-xs font-extrabold uppercase tracking-[0.08em] px-2.5 py-1 border ${
                          meta.day === 1
                            ? 'bg-[#80ff2c] text-[#0a0a0a] border-[#80ff2c]'
                            : 'bg-[#a78bfa] text-[#0a0a0a] border-[#a78bfa]'
                        }`}
                      >
                        {meta.label}
                      </span>
                      <span className="font-mono text-xs text-[#f4f4f5]">
                        {meta.date}
                      </span>
                      <span className="font-mono text-xs text-[#a1a1aa]">
                        • {events.length} {events.length === 1 ? 'program' : 'programs'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {events.map((event, index) => (
                        <EventCard
                          key={event.id}
                          event={event}
                          index={index}
                          onSelect={(evt) => setActiveModalEvent(evt)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#17171a] border border-[#27272a] p-12 text-center max-w-md mx-auto my-12">
                <h4 className="font-display font-bold text-lg text-[#f4f4f5] mb-2">
                  No matching events
                </h4>
                <p className="font-mono text-xs text-[#a1a1aa] mb-5">
                  {modalSearch
                    ? `Nothing matched "${modalSearch}".`
                    : 'No events matched the selected day and category.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setModalSearch('');
                    setModalCategory('All');
                    setModalDay('All');
                  }}
                  className="btn-brutal text-xs px-5 py-2.5"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <EventModal
        event={activeModalEvent}
        onClose={() => setActiveModalEvent(null)}
      />
    </section>
  );
};
