import React from 'react';
import { ArrowRight } from 'lucide-react';
import { EVENTS_DATA, FORMATTED_PRIZE_POOL } from '../data/events';
import { getRegisterHash, navigateToHome, navigateToRegister } from '../utils/navigation';

const MILESTONES = [
  { value: `${EVENTS_DATA.length}`, label: 'Events & Sessions' },
  { value: '5', label: 'Tracks' },
  { value: '2', label: 'Days on Campus' },
  { value: '1,000+', label: 'Participants Expected' },
  { value: FORMATTED_PRIZE_POOL, label: 'Cash Prizes' },
];

const TRACK_PILLARS = [
  {
    index: '01',
    title: 'Coding & Hackathons',
    description:
      'Six hours to build a working prototype in the Hackathon, fix broken code in Debugging, or trace tricky snippets in Output Prediction.',
  },
  {
    index: '02',
    title: 'Practical Workshops',
    description:
      'Sit with a laptop and learn MERN Stack, clearer AI prompting, Git & GitHub teamwork, and how password & phishing attacks really work.',
  },
  {
    index: '03',
    title: 'Creative & Gaming',
    description:
      'Run across campus in the Treasure Hunt, shoot photos and reels, paint with a partner, or jump into BGMI, PES, and Mini Militia.',
  },
];

export const FestivalOverview: React.FC = () => {
  return (
    <section
      id="overview"
      className="py-20 sm:py-28 border-y border-[#80ff2c]/20"
      style={{
        background: 'linear-gradient(180deg, #17142a 0%, #0a0a0a 58%)',
      }}
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-20">
        {/* TOP SPLIT: About + Chamfered Statement Card */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full border border-[#80ff2c]/40 bg-[#17171a] flex items-center justify-center flex-shrink-0">
                <span className="font-display font-extrabold text-sm text-[#80ff2c]">
                  '26
                </span>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#a78bfa]">
                  What's Happening
                </p>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#f4f4f5] mt-1">
                  <span className="section-highlight">Inside YUGA'26</span>
                </h2>
              </div>
            </div>

            <p className="font-sans text-base text-[#a1a1aa] leading-relaxed mb-4">
              Hosted at College of Applied Science (IHRD), Vazhakkad, YUGA'26 brings students,
              faculty, and guests together for two days of coding, workshops, creative contests,
              and games.
            </p>
            <p className="font-sans text-base text-[#a1a1aa] leading-relaxed mb-6">
              Entry is ₹50 per event for students and ₹150 per event for faculty &amp; others—open
              to everyone with no participant caps. Online sign-ups stay open until January 6, 2027
              with an instant QR pass, and spot registration is available at the campus desk.
            </p>

            <div className="flex flex-wrap items-center gap-6">
              <a
                href={getRegisterHash()}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToRegister();
                }}
                className="nav-link-underline inline-flex items-center gap-2 font-display font-bold text-sm uppercase tracking-[0.08em] text-[#80ff2c]"
              >
                <span>Register Now</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#events"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToHome('events');
                }}
                className="nav-link-underline inline-flex items-center gap-2 font-display font-bold text-sm uppercase tracking-[0.08em] text-[#a78bfa]"
              >
                <span>See All Events</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Statement Card */}
          <div className="lg:border-l lg:border-[#27272a] lg:pl-12">
            <div className="bg-[#17171a] border border-[#27272a] border-l-4 border-l-[#80ff2c] shadow-brutal chamfer-br p-7 sm:p-9">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#a78bfa] mb-3">
                January 7 – 8, 2027
              </p>
              <blockquote className="font-display font-bold text-xl sm:text-2xl leading-snug text-[#f4f4f5] mb-5">
                Most college days blur together. YUGA'26 is two days to step out of routine
                lectures—sit beside friends in a lab, build something before the clock runs out,
                and cheer on your squad.
              </blockquote>
              <div className="pt-4 border-t border-[#27272a] flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#a1a1aa]">
                <span>CAS Vazhakkad (IHRD)</span>
                <span className="text-[#80ff2c]">Certificates for all participants</span>
              </div>
            </div>
          </div>
        </div>

        {/* NUMBERS STRIP + TRACK PILLARS */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#a78bfa] mb-2">
                At a Glance
              </p>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[#f4f4f5]">
                <span className="text-[#a1a1aa] font-normal">Two Days, </span>
                <span className="section-highlight text-[#80ff2c]">Five Tracks</span>
              </h3>
            </div>
            <p className="font-mono text-xs text-[#a1a1aa]">
              Open to students, faculty &amp; guests
            </p>
          </div>

          {/* 5-Cell Metric Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-5 border border-[#27272a] bg-[#17171a] divide-y sm:divide-y-0 sm:divide-x divide-[#27272a] mb-10">
            {MILESTONES.map((item) => (
              <div key={item.label} className="p-5 sm:p-6">
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#80ff2c]">
                  {item.value}
                </div>
                <div className="font-mono text-xs text-[#a1a1aa] mt-1">{item.label}</div>
              </div>
            ))}
          </div>

          {/* 3 Chamfered Pillar Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TRACK_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="bg-[#17171a] border border-[#27272a] border-t-[3px] border-t-[#80ff2c] chamfer-br p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-sm font-bold text-[#a78bfa] block mb-3">
                    {pillar.index}
                  </span>
                  <h4 className="font-display font-bold text-lg text-[#f4f4f5] mb-2.5">
                    {pillar.title}
                  </h4>
                  <p className="font-sans text-sm text-[#a1a1aa] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
