import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, Maximize2, X, ArrowRight } from 'lucide-react';
import { Event, EventCategory } from '../types';
import { EVENTS_DATA } from '../data/events';
import { EventCard } from './EventCard';
import { EventModal } from './EventModal';

interface EventGridProps {
  onViewAllChange?: (isOpen: boolean) => void;
  onModalChange?: (isOpen: boolean) => void;
}

export const EventGrid: React.FC<EventGridProps> = ({
  onViewAllChange,
  onModalChange,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<EventCategory>('All');
  const [activeModalEvent, setActiveModalEvent] = useState<Event | null>(null);
  const [isViewAllOpen, setIsViewAllOpen] = useState(false);

  const [modalCategory, setModalCategory] = useState<EventCategory>('All');
  const [modalSearch, setModalSearch] = useState('');

  const carouselRef = useRef<HTMLDivElement>(null);
  const scrollTickingRef = useRef(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    onViewAllChange?.(isViewAllOpen);
  }, [isViewAllOpen, onViewAllChange]);

  useEffect(() => {
    onModalChange?.(Boolean(activeModalEvent));
  }, [activeModalEvent, onModalChange]);

  const categories: EventCategory[] = ['All', 'Technical', 'Workshop', 'Creative', 'Gaming', 'Other'];

  const carouselEvents = EVENTS_DATA.filter((event) => {
    return selectedCategory === 'All' || event.category === selectedCategory;
  });

  const modalFilteredEvents = EVENTS_DATA.filter((event) => {
    const matchesCat = modalCategory === 'All' || event.category === modalCategory;
    const query = modalSearch.toLowerCase();
    const matchesSearch =
      event.title.toLowerCase().includes(query) ||
      event.description.toLowerCase().includes(query) ||
      (event.tagline && event.tagline.toLowerCase().includes(query));
    return matchesCat && matchesSearch;
  });

  const handleCarouselScroll = () => {
    if (scrollTickingRef.current) return;
    scrollTickingRef.current = true;
    window.requestAnimationFrame(() => {
      const el = carouselRef.current;
      if (el) {
        const { scrollLeft, scrollWidth, clientWidth } = el;
        setCanScrollLeft(scrollLeft > 15);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 15);
        const maxScroll = scrollWidth - clientWidth;
        const nextProgress = maxScroll > 0 ? (scrollLeft / maxScroll) * 100 : 0;
        setScrollProgress((prev) => (Math.abs(prev - nextProgress) >= 2 ? nextProgress : prev));
      }
      scrollTickingRef.current = false;
    });
  };

  useEffect(() => {
    const el = carouselRef.current;
    if (el) {
      handleCarouselScroll();
      el.addEventListener('scroll', handleCarouselScroll, { passive: true });
      return () => el.removeEventListener('scroll', handleCarouselScroll);
    }
  }, [carouselEvents]);

  useEffect(() => {
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, [selectedCategory]);

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const scrollAmount = carouselRef.current.clientWidth * 0.78;
    carouselRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    if (isViewAllOpen) {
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
    }
  }, [isViewAllOpen, activeModalEvent]);

  return (
    <section id="events" className="py-20 sm:py-28 bg-[#0a0a0a]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#a78bfa] mb-2">
              What's On
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#f4f4f5]">
              <span className="section-highlight text-[#80ff2c]">Events</span>{' '}
              <span>& Workshops</span>
            </h2>
          </div>
          <p className="font-sans text-sm sm:text-base text-[#a1a1aa] max-w-md">
            ₹50 per person for competitions (₹50/team for Face Painting). Workshops are ₹50 for
            students and ₹100 for others.
          </p>
        </div>

        {/* Filter Bar + View All + Arrows */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#27272a]">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              const count =
                cat === 'All'
                  ? EVENTS_DATA.length
                  : EVENTS_DATA.filter((e) => e.category === cat).length;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`font-display text-xs font-bold uppercase tracking-[0.06em] px-3.5 py-2 border transition-colors ${
                    isActive
                      ? 'bg-[#80ff2c] text-[#0a0a0a] border-[#80ff2c]'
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
              onClick={() => {
                setModalCategory(selectedCategory);
                setModalSearch('');
                setIsViewAllOpen(true);
              }}
              className="btn-outline-brutal text-xs px-4 py-2.5"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>View All ({EVENTS_DATA.length})</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollCarousel('left')}
                disabled={!canScrollLeft}
                aria-label="Previous events"
                className={`w-10 h-10 border flex items-center justify-center transition-colors ${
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
                aria-label="Next events"
                className={`w-10 h-10 border flex items-center justify-center transition-colors ${
                  canScrollRight
                    ? 'bg-[#17171a] border-[#27272a] text-[#f4f4f5] hover:border-[#80ff2c] hover:text-[#80ff2c]'
                    : 'bg-[#0a0a0a] border-[#27272a] text-[#a1a1aa]/40 cursor-not-allowed'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Carousel */}
        <div className="relative -mx-4 sm:-mx-6 px-4 sm:px-6">
          <div
            ref={carouselRef}
            className="flex gap-6 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-4"
          >
            {carouselEvents.map((event, index) => (
              <div
                key={event.id}
                className="w-[300px] sm:w-[350px] md:w-[370px] flex-shrink-0 snap-start"
              >
                <EventCard
                  event={event}
                  index={index}
                  onSelect={(evt) => setActiveModalEvent(evt)}
                />
              </div>
            ))}

            {/* End of Carousel View-All Card */}
            <div className="w-[280px] sm:w-[320px] flex-shrink-0 snap-start flex">
              <button
                type="button"
                onClick={() => {
                  setModalCategory(selectedCategory);
                  setModalSearch('');
                  setIsViewAllOpen(true);
                }}
                className="w-full bg-[#17171a] border border-dashed border-[#27272a] hover:border-[#80ff2c] p-8 flex flex-col items-center justify-center text-center group transition-colors"
              >
                <div className="w-12 h-12 bg-[#0a0a0a] border border-[#27272a] group-hover:border-[#80ff2c] flex items-center justify-center text-[#80ff2c] mb-4 transition-colors">
                  <Maximize2 className="w-5 h-5" />
                </div>
                <h4 className="font-display font-bold text-base text-[#f4f4f5] group-hover:text-[#80ff2c] mb-2">
                  View All {EVENTS_DATA.length} Events
                </h4>
                <p className="font-sans text-xs text-[#a1a1aa] mb-4">
                  Search and filter the complete YUGA'26 catalog.
                </p>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#80ff2c]">
                  <span>Open Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Scroll Progress Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 pt-4 border-t border-[#27272a]">
          <span className="font-mono text-xs text-[#a1a1aa]">
            Showing {carouselEvents.length} events • Swipe or use arrows
          </span>
          <div className="w-48 sm:w-64 h-1 bg-[#17171a] border border-[#27272a]">
            <div
              className="h-full bg-[#80ff2c] transition-all duration-150"
              style={{ width: `${Math.max(scrollProgress, 12)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Full-Screen Event Catalog Overlay */}
      {isViewAllOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="All Events Catalog"
          className="fixed inset-0 z-50 flex flex-col bg-[#0a0a0a] text-[#f4f4f5] overflow-y-auto"
        >
          <div className="sticky top-0 z-20 bg-[#17171a] border-b border-[#27272a] px-4 sm:px-6 py-4">
            <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#f4f4f5]">
                  All Events ({EVENTS_DATA.length})
                </h3>
                <p className="font-mono text-[11px] text-[#a1a1aa]">
                  Events ₹50/head (Face Painting ₹50/team) • Workshops ₹50 students / ₹100 others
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

            <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mt-4 pt-4 border-t border-[#27272a]">
              <div className="flex flex-wrap items-center gap-1.5">
                {categories.map((cat) => {
                  const isActive = modalCategory === cat;
                  return (
                    <button
                      key={cat}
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
          </div>

          <div className="flex-1 max-w-[1200px] mx-auto px-4 sm:px-6 py-8 w-full">
            {modalFilteredEvents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {modalFilteredEvents.map((event, index) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    index={index}
                    onSelect={(evt) => setActiveModalEvent(evt)}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-[#17171a] border border-[#27272a] p-12 text-center max-w-md mx-auto my-12">
                <h4 className="font-display font-bold text-lg text-[#f4f4f5] mb-2">
                  No matching events
                </h4>
                <p className="font-mono text-xs text-[#a1a1aa] mb-5">
                  Nothing matched "{modalSearch}".
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setModalSearch('');
                    setModalCategory('All');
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
