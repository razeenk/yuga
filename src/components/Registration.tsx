import React, { useState } from 'react';
import { ExternalLink, Maximize2, X, CheckCircle2, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { FORMATTED_PRIZE_POOL } from '../data/events';
import { SOCIAL_LINKS } from '../data/contacts';
import { SlotAvailabilityOverview } from './SlotAvailabilityOverview';

export const Registration: React.FC = () => {
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const handleRegisterClick = () => {
    try {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#80ff2c', '#721199', '#a78bfa', '#f4f4f5'],
      });
    } catch {
      // Ignore if blocked
    }
    window.open(SOCIAL_LINKS.registrationUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="register" className="py-20 sm:py-28 bg-[#17171a] border-b border-[#27272a]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Main 2-Column CTA & QR Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-12 items-stretch">
          {/* Left: Registration Details */}
          <div className="flex flex-col justify-between bg-[#0a0a0a] border border-[#27272a] border-t-4 border-t-[#80ff2c] p-6 sm:p-9">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#a78bfa] mb-2">
                Sign Up
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#f4f4f5] mb-3">
                Grab Your <span className="text-[#80ff2c]">Spot.</span>
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#a1a1aa] leading-relaxed mb-6">
                Come solo or bring your crew. Online registration stays open until{' '}
                <strong className="text-[#f4f4f5]">January 6, 2027</strong> — and if you decide
                last minute, you can still sign up at the campus desk on festival days.
              </p>

              {/* Fee & Key Facts Grid */}
              <div className="grid grid-cols-2 border border-[#27272a] bg-[#17171a] divide-x divide-y divide-[#27272a] mb-6">
                <div className="p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa]">
                    Events Fee
                  </div>
                  <div className="font-display font-bold text-base text-[#80ff2c] mt-1">
                    ₹50 / Head
                  </div>
                  <div className="font-mono text-[11px] text-[#a1a1aa] mt-0.5">
                    Face Painting ₹50 / Team
                  </div>
                </div>

                <div className="p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa]">
                    Workshops Fee
                  </div>
                  <div className="font-display font-bold text-base text-[#f4f4f5] mt-1">
                    ₹50 / ₹100
                  </div>
                  <div className="font-mono text-[11px] text-[#a1a1aa] mt-0.5">
                    ₹50 Students • ₹100 Others
                  </div>
                </div>

                <div className="p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa]">
                    Online Deadline
                  </div>
                  <div className="font-display font-bold text-base text-[#f4f4f5] mt-1">
                    Jan 6, 2027
                  </div>
                  <div className="font-mono text-[11px] text-[#80ff2c] mt-0.5">
                    Spot Reg Available
                  </div>
                </div>

                <div className="p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa]">
                    Total Cash Pool
                  </div>
                  <div className="font-display font-bold text-base text-[#f4f4f5] mt-1">
                    {FORMATTED_PRIZE_POOL}
                  </div>
                  <div className="font-mono text-[11px] text-[#a1a1aa] mt-0.5">
                    Across competitions
                  </div>
                </div>
              </div>

              {/* Perks */}
              <ul className="space-y-2 mb-8 font-sans text-sm text-[#a1a1aa]">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#80ff2c] flex-shrink-0" />
                  <span>Participation certificates for everyone who joins</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#80ff2c] flex-shrink-0" />
                  <span>Open to students from any college</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#80ff2c] flex-shrink-0" />
                  <span>Spot registration desk open on Jan 7 & 8</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleRegisterClick}
                className="btn-brutal flex-1 py-4 px-6 text-xs sm:text-sm"
              >
                <span>Register Now</span>
                <ExternalLink className="w-4 h-4" />
              </button>

              <a
                href="#events"
                className="btn-outline-brutal py-4 px-6 text-xs sm:text-sm"
              >
                <span>Pick Events</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right: Clean QR Code Card */}
          <div className="bg-[#000000] border-2 border-[#27272a] shadow-brutal p-6 sm:p-9 flex flex-col items-center justify-between text-center">
            <div className="w-full">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#a78bfa] mb-2">
                Phone Scan
              </p>
              <h3 className="font-display font-extrabold text-2xl text-[#f4f4f5] mb-2">
                Scan on Your Phone
              </h3>
              <p className="font-sans text-xs sm:text-sm text-[#a1a1aa] mb-6">
                Point your camera at the code to open the Google registration form directly.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              aria-label="Expand registration QR code"
              className="group relative bg-white p-4 border-2 border-[#27272a] hover:border-[#80ff2c] transition-colors mb-6"
            >
              <img
                src={`${import.meta.env.BASE_URL}registration-qr.png`}
                alt="YUGA'26 Registration QR Code"
                width="176"
                height="176"
                loading="lazy"
                decoding="async"
                className="w-40 h-40 sm:w-44 sm:h-44 object-contain"
              />
              <span className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#0a0a0a]">
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Click to enlarge</span>
              </span>
            </button>

            <div className="w-full grid grid-cols-3 border border-[#27272a] bg-[#17171a] divide-x divide-[#27272a] font-mono text-[11px] text-left">
              <div className="p-3">
                <span className="text-[#80ff2c] font-bold block">01. Scan</span>
                <span className="text-[#a1a1aa]">QR or link</span>
              </div>
              <div className="p-3">
                <span className="text-[#a78bfa] font-bold block">02. Select</span>
                <span className="text-[#a1a1aa]">Your events</span>
              </div>
              <div className="p-3">
                <span className="text-[#80ff2c] font-bold block">03. Confirm</span>
                <span className="text-[#a1a1aa]">₹50 / ₹100</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Seat Availability */}
        <SlotAvailabilityOverview />
      </div>

      {/* Enlarged QR Modal */}
      {qrModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Registration QR Code"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={() => setQrModalOpen(false)}
            className="fixed inset-0 bg-black/80"
          />
          <div className="relative z-10 bg-[#17171a] border-2 border-[#27272a] shadow-brutal p-6 sm:p-8 max-w-sm w-full text-center">
            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              aria-label="Close QR modal"
              className="absolute top-4 right-4 p-1.5 bg-[#0a0a0a] border border-[#27272a] text-[#a1a1aa] hover:text-[#80ff2c]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-display font-extrabold text-lg text-[#f4f4f5] mb-4">
              Registration QR
            </h3>

            <div className="bg-white p-4 border-2 border-[#27272a] inline-block mb-5">
              <img
                src={`${import.meta.env.BASE_URL}registration-qr.png`}
                alt="YUGA'26 Registration QR Code"
                className="w-60 h-60 object-contain mx-auto"
              />
            </div>

            <button
              type="button"
              onClick={handleRegisterClick}
              className="btn-brutal w-full py-3 text-xs"
            >
              <span>Open Google Form</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
