import React, { useState } from 'react';
import { Phone, ExternalLink, Instagram, MapPin, Plus, Minus } from 'lucide-react';
import {
  FACULTY_COORDINATORS,
  STUDENT_COORDINATORS,
  VENUE_INFO,
  SOCIAL_LINKS,
} from '../data/contacts';

const FAQS = [
  {
    q: 'Who can join YUGA\'26?',
    a: 'Everyone is welcome—students from any college, faculty members, and external guests can join any competition, workshop, or gaming event with no seat caps.',
  },
  {
    q: 'How much is the entry fee?',
    a: 'Registration is ₹50 per event for students and ₹150 per event for faculty and other participants across all competitions, workshops, and games.',
  },
  {
    q: 'Can I register at the campus on the day of the fest?',
    a: 'Yes. Online sign-ups close on January 6, 2027, and our spot registration desk will be open on campus on January 7 and 8.',
  },
  {
    q: 'Should I bring a laptop?',
    a: 'Yes, if you can—especially for the Hackathon, Debugging, and the MERN Stack, Git & GitHub, and Python Basics & Flutter workshops. A phone is enough for the Strategic Prompting workshop.',
  },
  {
    q: 'Will we get certificates?',
    a: 'Yes, everyone who registers and attends receives a participation certificate, plus an instant digital QR event pass right after online registration.',
  },
  {
    q: 'How do I reach the college?',
    a: 'We are at College of Applied Science (IHRD), Vazhakkad, Malappuram (PIN 673640). Tap the Google Maps link above or the green map pin button for directions.',
  },
];

export const Contact: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <>
      {/* CONTACT & COORDINATORS SECTION */}
      <section id="contact" className="py-20 sm:py-28 bg-[#0a0a0a]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#a78bfa] mb-2">
                Need Help?
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#f4f4f5]">
                Talk to <span className="section-highlight text-[#80ff2c]">Us</span>
              </h2>
            </div>
            <p className="font-sans text-sm sm:text-base text-[#a1a1aa] max-w-md">
              Questions about rules, teams, or getting to campus? Call our coordinators or message
              us on Instagram.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Faculty Coordinators */}
            <div className="bg-[#17171a] border border-[#27272a] border-t-[3px] border-t-[#a78bfa] p-6">
              <h3 className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[#a78bfa] pb-3 mb-4 border-b border-[#27272a]">
                Faculty Coordinators
              </h3>
              <div className="space-y-4">
                {FACULTY_COORDINATORS.map((faculty) => (
                  <div key={faculty.name} className="bg-[#0a0a0a] border border-[#27272a] p-3.5">
                    <div className="font-display font-bold text-sm text-[#f4f4f5]">
                      {faculty.name}
                    </div>
                    <div className="font-mono text-[11px] text-[#a1a1aa] mt-0.5 mb-2">
                      {faculty.role}
                    </div>
                    <a
                      href={`tel:${faculty.phone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-[#80ff2c] hover:underline"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{faculty.phone}</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Student Convenors */}
            <div className="bg-[#17171a] border border-[#27272a] border-t-[3px] border-t-[#80ff2c] p-6">
              <h3 className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[#80ff2c] pb-3 mb-4 border-b border-[#27272a]">
                Student Convenors
              </h3>
              <div className="space-y-4">
                {STUDENT_COORDINATORS.map((student) => (
                  <div key={student.name} className="bg-[#0a0a0a] border border-[#27272a] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm text-[#f4f4f5]">
                        {student.name}
                      </span>
                      <span className="font-mono text-[10px] px-2 py-0.5 bg-[#721199] text-[#f4f4f5]">
                        {student.role}
                      </span>
                    </div>
                    <a
                      href={`tel:${student.phone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-[#80ff2c] hover:underline mt-3"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>{student.phone}</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Instagram */}
            <div className="bg-[#17171a] border border-[#27272a] border-t-[3px] border-t-[#a78bfa] p-6 flex flex-col justify-between">
              <div>
                <h3 className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[#a78bfa] pb-3 mb-4 border-b border-[#27272a]">
                  Follow Along
                </h3>
                <p className="font-sans text-xs sm:text-sm text-[#a1a1aa] leading-relaxed mb-5">
                  We share event announcements, room updates, and campus highlights on Instagram.
                </p>

                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3.5 bg-[#0a0a0a] border border-[#27272a] hover:border-[#80ff2c] transition-colors group"
                >
                  <div className="w-10 h-10 bg-[#721199] flex items-center justify-center text-[#f4f4f5] flex-shrink-0">
                    <Instagram className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase text-[#a1a1aa]">
                      Instagram
                    </div>
                    <div className="font-display font-bold text-sm text-[#f4f4f5] group-hover:text-[#80ff2c] transition-colors">
                      @{SOCIAL_LINKS.instagramHandle}
                    </div>
                  </div>
                </a>
              </div>

              <div className="pt-4 mt-6 border-t border-[#27272a] font-mono text-[11px] text-[#a1a1aa]">
                Message us anytime for queries
              </div>
            </div>

            {/* Venue */}
            <div className="bg-[#17171a] border border-[#27272a] border-t-[3px] border-t-[#80ff2c] p-6 flex flex-col justify-between">
              <div>
                <h3 className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[#80ff2c] pb-3 mb-4 border-b border-[#27272a]">
                  Venue
                </h3>
                <h4 className="font-display font-bold text-base text-[#f4f4f5] mb-2">
                  {VENUE_INFO.name}
                </h4>
                <p className="font-sans text-xs sm:text-sm text-[#a1a1aa] leading-relaxed mb-4">
                  {VENUE_INFO.address}
                </p>
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#f4f4f5] bg-[#0a0a0a] border border-[#27272a] px-2.5 py-1.5 mb-6">
                  <MapPin className="w-3.5 h-3.5 text-[#80ff2c]" />
                  <span>{VENUE_INFO.landmark}</span>
                </div>
              </div>

              <a
                href={VENUE_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-brutal w-full py-3 text-xs"
              >
                <span>Open Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* PROFSUMMIT-INSPIRED OLIVE-TINTED 2-COLUMN FAQ SECTION */}
      <section className="py-20 sm:py-24 bg-[#141a0d] border-t border-[#80ff2c]/20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#a78bfa] mb-2">
              Common Questions
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#f4f4f5]">
              Frequently Asked <span className="section-highlight text-[#80ff2c]">Questions</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.q}
                  className="bg-[#17171a] border border-[#27272a] self-start"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full p-5 text-left flex items-center justify-between gap-4"
                  >
                    <span
                      className={`font-display font-bold text-sm sm:text-base transition-colors ${
                        isOpen ? 'text-[#80ff2c]' : 'text-[#f4f4f5]'
                      }`}
                    >
                      {item.q}
                    </span>
                    <span className="w-7 h-7 bg-[#0a0a0a] border border-[#27272a] flex items-center justify-center flex-shrink-0 text-[#80ff2c]">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-2 border-t border-[#27272a] font-sans text-sm text-[#a1a1aa] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
