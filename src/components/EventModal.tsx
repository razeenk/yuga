import React, { useEffect } from 'react';
import { X, ArrowRight, CheckCircle2, Phone, Laptop, Smartphone } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Event } from '../types';
import { navigateToRegister } from '../utils/navigation';

interface EventModalProps {
  event: Event | null;
  onClose: () => void;
}

export const EventModal: React.FC<EventModalProps> = ({ event, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (event) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [event, onClose]);

  if (!event) return null;

  const handleRegisterClick = () => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#80ff2c', '#721199', '#a78bfa', '#f4f4f5'],
      });
    } catch {
      // Ignore if blocked
    }
    onClose();
    navigateToRegister(event.id);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6"
    >
      {/* Backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-black/80" />

      {/* Modal Panel */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-[#17171a] border-2 border-[#27272a] border-t-4 border-t-[#80ff2c] shadow-brutal-lg p-6 sm:p-8 max-h-[88vh] overflow-y-auto z-10"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-2 bg-[#0a0a0a] border border-[#27272a] text-[#a1a1aa] hover:text-[#80ff2c] hover:border-[#80ff2c] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-6 pb-5 border-b border-[#27272a] pr-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 bg-[#721199] text-[#f4f4f5]">
              {event.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold px-2 py-0.5 border rounded-[2px] bg-[#141a0d] border-[#80ff2c]/40 text-[#80ff2c]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#80ff2c]" />
              <span>Open Entry</span>
            </span>
          </div>

          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#f4f4f5]">
            {event.title}
          </h2>

          {event.tagline && (
            <p className="font-mono text-xs sm:text-sm text-[#80ff2c] mt-1.5">
              {event.tagline}
            </p>
          )}
        </div>

        {/* Key Metadata Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#27272a] bg-[#0a0a0a] divide-y sm:divide-y-0 sm:divide-x divide-[#27272a] mb-6">
          <div className="p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa] mb-1">
              Date & Time
            </div>
            <div className="font-mono text-xs font-semibold text-[#f4f4f5]">{event.date}</div>
            {event.time && (
              <div className="font-mono text-[11px] text-[#a78bfa] mt-0.5">{event.time}</div>
            )}
          </div>

          <div className="p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa] mb-1">
              Team Size
            </div>
            <div className="font-mono text-xs font-semibold text-[#f4f4f5]">{event.teamSize}</div>
          </div>

          <div className="p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa] mb-1">
              Entry Fee
            </div>
            <div className="font-mono text-xs font-semibold text-[#80ff2c]">
              {event.registrationFee || '₹50 (Students) / ₹150 (Others)'}
            </div>
          </div>

          <div className="p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#a1a1aa] mb-1">
              Venue
            </div>
            <div className="font-mono text-xs font-semibold text-[#f4f4f5]">
              {event.venue || 'Campus'}
            </div>
          </div>
        </div>

        {/* Device Note */}
        {(event.bringLaptop || event.bringPhone) && (
          <div className="mb-6 flex items-center gap-3 p-3.5 bg-[#141a0d] border border-[#80ff2c]/30 text-xs font-mono text-[#f4f4f5]">
            {event.bringPhone ? (
              <>
                <Smartphone className="w-4 h-4 text-[#80ff2c] flex-shrink-0" />
                <span>Try to bring your own phone for hands-on participation.</span>
              </>
            ) : (
              <>
                <Laptop className="w-4 h-4 text-[#80ff2c] flex-shrink-0" />
                <span>Try to bring your own laptop for hands-on participation.</span>
              </>
            )}
          </div>
        )}

        {/* Overview */}
        <div className="mb-6">
          <h4 className="font-mono text-xs uppercase tracking-[0.12em] text-[#a78bfa] mb-2">
            Overview
          </h4>
          <p className="font-sans text-sm text-[#a1a1aa] leading-relaxed bg-[#0a0a0a] p-4 border border-[#27272a]">
            {event.description}
          </p>
        </div>

        {/* Prizes & Deadline */}
        {(event.prizes || event.deadline) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {event.prizes && (
              <div className="bg-[#141a0d] border border-[#80ff2c]/35 p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#80ff2c] mb-1">
                  Prizes
                </div>
                <p className="font-display font-bold text-base text-[#f4f4f5]">{event.prizes}</p>
              </div>
            )}

            {event.deadline && (
              <div className="bg-[#0a0a0a] border border-[#27272a] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#a78bfa] mb-1">
                  Registration Deadline
                </div>
                <p className="font-mono text-xs text-[#f4f4f5]">{event.deadline}</p>
              </div>
            )}
          </div>
        )}

        {/* Rules */}
        {event.rules && event.rules.length > 0 && (
          <div className="mb-6">
            <h4 className="font-mono text-xs uppercase tracking-[0.12em] text-[#a78bfa] mb-3">
              Rules & Guidelines
            </h4>
            <ul className="space-y-2">
              {event.rules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2.5 font-sans text-xs sm:text-sm text-[#a1a1aa]">
                  <CheckCircle2 className="w-4 h-4 text-[#80ff2c] flex-shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Coordinator Contact */}
        {(event.contactPerson || event.contactPhone) && (
          <div className="mb-6 p-3.5 bg-[#0a0a0a] border border-[#27272a] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-[#a1a1aa]">
              Coordinator: <strong className="text-[#f4f4f5]">{event.contactPerson}</strong>
            </span>
            {event.contactPhone && (
              <a
                href={`tel:${event.contactPhone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 text-[#80ff2c] hover:underline"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{event.contactPhone}</span>
              </a>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-5 border-t border-[#27272a]">
          <button
            type="button"
            onClick={handleRegisterClick}
            className="btn-brutal w-full sm:flex-1 py-3.5 text-xs"
          >
            <span>Open Registration Form</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="btn-outline-brutal w-full sm:w-auto px-6 py-3.5 text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
