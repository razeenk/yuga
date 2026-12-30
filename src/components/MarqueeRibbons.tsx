import React from 'react';
import { FORMATTED_PRIZE_POOL, EVENTS_DATA } from '../data/events';

const ITEMS = [
  'YUGA\'26 AT CAS VAZHAKKAD',
  `${FORMATTED_PRIZE_POOL} IN PRIZES`,
  `${EVENTS_DATA.length} EVENTS & WORKSHOPS`,
  'JANUARY 7–8, 2027',
  'OPEN TO EVERYONE',
  'ONLINE REG ENDS JAN 6',
  'INSTANT DIGITAL QR PASS',
  'SPOT REGISTRATION ON CAMPUS',
];

export const MarqueeRibbons: React.FC = () => {
  const repeated = [...ITEMS, ...ITEMS, ...ITEMS, ...ITEMS];

  return (
    <div className="relative py-8 overflow-hidden bg-[#0a0a0a] select-none" aria-hidden="true">
      {/* Violet Band */}
      <div className="w-[106%] -ml-[3%] -rotate-[1.8deg] bg-[#721199] border-y border-[#27272a] py-2.5 overflow-hidden">
        <div className="flex w-max animate-marquee">
          {repeated.map((text, idx) => (
            <span
              key={`v-${idx}`}
              className="font-display font-bold text-xs sm:text-sm uppercase tracking-[0.12em] text-[#f4f4f5] px-5 whitespace-nowrap"
            >
              {text} <span className="text-[#80ff2c] ml-4">/</span>
            </span>
          ))}
        </div>
      </div>

      {/* Acid Lime Crossing Band */}
      <div className="w-[106%] -ml-[3%] rotate-[1.4deg] -mt-3 bg-[#80ff2c] border-y-2 border-[#0a0a0a] py-2.5 overflow-hidden">
        <div className="flex w-max animate-marquee-reverse">
          {repeated.map((text, idx) => (
            <span
              key={`l-${idx}`}
              className="font-display font-extrabold text-xs sm:text-sm uppercase tracking-[0.12em] text-[#0a0a0a] px-5 whitespace-nowrap"
            >
              {text} <span className="text-[#721199] ml-4">/</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
