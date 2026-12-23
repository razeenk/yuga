import React, { useState, useEffect } from 'react';
import { ChevronUp, MapPin } from 'lucide-react';
import { VENUE_INFO } from '../data/contacts';

interface ScrollToTopProps {
  hidden?: boolean;
}

export const ScrollToTop: React.FC<ScrollToTopProps> = ({ hidden }) => {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 450);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (hidden) return null;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-center gap-2.5">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#17171a] border border-[#27272a] text-[#f4f4f5] hover:border-[#80ff2c] hover:text-[#80ff2c] flex items-center justify-center transition-colors shadow-lg"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      )}

      {/* Profsummit-inspired Lime Venue Map FAB */}
      <a
        href={VENUE_INFO.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open campus venue in Google Maps"
        title="Campus Directions (CAS Vazhakkad)"
        className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#80ff2c] hover:bg-[#bef264] text-[#0a0a0a] border-2 border-[#0a0a0a] shadow-brutal-sm flex items-center justify-center transition-transform hover:-translate-y-0.5"
      >
        <MapPin className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
      </a>
    </div>
  );
};
