import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import { SCHEDULE_DATA } from '../data/schedule';

export const Schedule: React.FC = () => {
  const [activeDay, setActiveDay] = useState<number>(1);

  const dayTabs = [
    { day: 1, label: 'DAY 1', date: 'JAN 07, 2027', desc: 'Inauguration, Workshops & Creative Events' },
    { day: 2, label: 'DAY 2', date: 'JAN 08, 2027', desc: 'Hackathon, Competitions & Closing' },
  ];

  const currentSchedule = SCHEDULE_DATA.filter((item) => item.day === activeDay);

  return (
    <section
      id="schedule"
      className="py-20 sm:py-28 bg-[#141a0d] border-y border-[#80ff2c]/20"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#a78bfa] mb-2">
              When & Where
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#f4f4f5]">
              The <span className="section-highlight text-[#80ff2c]">Schedule</span>
            </h2>
          </div>
          <p className="font-sans text-sm sm:text-base text-[#a1a1aa] max-w-md">
            Switch between Day 1 and Day 2 to see what's happening and where to show up.
          </p>
        </div>

        {/* Day Selector Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 border border-[#27272a] bg-[#0a0a0a] max-w-2xl mb-14 divide-y sm:divide-y-0 sm:divide-x divide-[#27272a]">
          {dayTabs.map((tab) => {
            const isActive = activeDay === tab.day;
            return (
              <button
                key={tab.day}
                type="button"
                onClick={() => setActiveDay(tab.day)}
                className={`p-4 sm:p-5 text-left transition-colors ${
                  isActive
                    ? 'bg-[#80ff2c] text-[#0a0a0a]'
                    : 'bg-[#17171a] text-[#f4f4f5] hover:bg-[#17171a]/80'
                }`}
              >
                <div className="flex items-center justify-between font-display font-extrabold text-sm">
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-xs ${
                      isActive ? 'text-[#0a0a0a]' : 'text-[#80ff2c]'
                    }`}
                  >
                    {tab.date}
                  </span>
                </div>
                <p
                  className={`font-sans text-xs mt-1 ${
                    isActive ? 'text-[#0a0a0a]/80 font-medium' : 'text-[#a1a1aa]'
                  }`}
                >
                  {tab.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Clean Vertical Timeline */}
        <div className="relative pl-7 sm:pl-10 border-l border-[#27272a] space-y-6 max-w-4xl">
          {currentSchedule.map((item) => (
            <div key={item.id} className="relative">
              {/* Crisp Square Node */}
              <span
                aria-hidden="true"
                className="absolute -left-[33px] sm:-left-[45px] top-6 w-2.5 h-2.5 bg-[#80ff2c] border border-[#0a0a0a]"
              />

              <article className="bg-[#17171a] border border-[#27272a] hover:border-[#80ff2c] chamfer-br-sm p-5 sm:p-6 transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs font-bold text-[#80ff2c]">
                    {item.time}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] px-2.5 py-1 bg-[#0a0a0a] border border-[#27272a] text-[#a78bfa]">
                    {item.category}
                  </span>
                </div>

                <h3 className="font-display font-bold text-lg text-[#f4f4f5] mb-1.5">
                  {item.title}
                </h3>

                <p className="font-sans text-sm text-[#a1a1aa] leading-relaxed mb-4">
                  {item.description}
                </p>

                <div className="pt-3 border-t border-[#27272a] flex items-center gap-1.5 font-mono text-xs text-[#a1a1aa]">
                  <MapPin className="w-3.5 h-3.5 text-[#80ff2c]" />
                  <span>{item.venue}</span>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
