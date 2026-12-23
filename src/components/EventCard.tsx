import React from 'react';
import {
  ArrowUpRight, Laptop, Binary, Cpu, Bug, Palette, Camera, Video,
  Gamepad2, Swords, Crosshair, Trophy, Compass, Shield, GitBranch,
  Bot, Search, HelpCircle, Music, Flame, Gauge, Mic, Film, PartyPopper, Rocket
} from 'lucide-react';
import { Event } from '../types';
import { useSlotAvailability } from '../context/SlotAvailabilityContext';
import { SlotBadge } from './SlotBadge';

interface EventCardProps {
  event: Event;
  index: number;
  onSelect: (event: Event) => void;
}

const getEventIcon = (iconName: string) => {
  const cls = 'w-4 h-4 text-[#80ff2c]';
  switch (iconName) {
    case 'Crosshair': return <Crosshair className={cls} />;
    case 'Trophy': return <Trophy className={cls} />;
    case 'Swords': return <Swords className={cls} />;
    case 'Cpu': return <Cpu className={cls} />;
    case 'Binary': return <Binary className={cls} />;
    case 'Palette': return <Palette className={cls} />;
    case 'Search': return <Search className={cls} />;
    case 'HelpCircle': return <HelpCircle className={cls} />;
    case 'Bug': return <Bug className={cls} />;
    case 'Music': return <Music className={cls} />;
    case 'Flame': return <Flame className={cls} />;
    case 'Compass': return <Compass className={cls} />;
    case 'Gauge': return <Gauge className={cls} />;
    case 'Mic': return <Mic className={cls} />;
    case 'Film': return <Film className={cls} />;
    case 'PartyPopper': return <PartyPopper className={cls} />;
    case 'Rocket': return <Rocket className={cls} />;
    case 'Camera': return <Camera className={cls} />;
    case 'Video': return <Video className={cls} />;
    case 'Shield': return <Shield className={cls} />;
    case 'GitBranch': return <GitBranch className={cls} />;
    case 'Bot': return <Bot className={cls} />;
    default: return <Gamepad2 className={cls} />;
  }
};

export const EventCard: React.FC<EventCardProps> = ({ event, onSelect }) => {
  const { getEventSlot, isLoading, hasData, error } = useSlotAvailability();
  const slotInfo = getEventSlot(event.id);

  const isWorkshop = event.category === 'Workshop';
  const topBorderColor = isWorkshop ? 'border-t-[#a78bfa]' : 'border-t-[#80ff2c]';

  return (
    <article
      onClick={() => onSelect(event)}
      className={`group bg-[#17171a] border border-[#27272a] border-t-[3px] ${topBorderColor} hover:border-[#80ff2c] chamfer-br-sm p-6 flex flex-col justify-between cursor-pointer transition-colors h-full`}
    >
      <div>
        {/* Top Row: Category Eyebrow + Prize */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="inline-flex items-center gap-2">
            <span className="w-7 h-7 bg-[#0a0a0a] border border-[#27272a] flex items-center justify-center">
              {getEventIcon(event.icon)}
            </span>
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#a78bfa]">
              {event.category}
            </span>
          </div>

          {event.prizes ? (
            <span className="font-mono text-[11px] font-bold px-2.5 py-1 bg-[#141a0d] border border-[#80ff2c]/40 text-[#80ff2c]">
              {event.prizes}
            </span>
          ) : (
            <span className="font-mono text-[11px] px-2.5 py-1 bg-[#0a0a0a] border border-[#27272a] text-[#a1a1aa]">
              Hands-on
            </span>
          )}
        </div>

        {/* Title & Tagline */}
        <h3 className="font-display font-bold text-lg text-[#f4f4f5] group-hover:text-[#80ff2c] transition-colors mb-1.5">
          {event.title}
        </h3>

        {event.tagline && (
          <p className="font-mono text-xs text-[#a1a1aa] mb-3">
            {event.tagline}
          </p>
        )}

        <p className="font-sans text-xs sm:text-sm text-[#a1a1aa] line-clamp-2 leading-relaxed mb-5">
          {event.description}
        </p>

        {/* Clean Tabular Metadata */}
        <div className="border-t border-[#27272a] pt-3.5 space-y-2 text-xs font-mono mb-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#a1a1aa]">Date</span>
            <span className="text-[#f4f4f5] text-right">{event.date}</span>
          </div>

          {event.time && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#a1a1aa]">Time</span>
              <span className="text-[#f4f4f5] text-right">{event.time}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#a1a1aa]">Format</span>
            <span className="text-[#f4f4f5] text-right">{event.teamSize}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#a1a1aa]">Fee</span>
            <span className="text-[#80ff2c] font-semibold text-right">
              {event.registrationFee || '₹50 / Head'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#a1a1aa]">Seats</span>
            <SlotBadge
              slotInfo={slotInfo}
              isLoading={isLoading}
              hasData={hasData}
              error={error}
            />
          </div>

          {event.venue && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#a1a1aa]">Venue</span>
              <span className="text-[#f4f4f5] truncate max-w-[160px] text-right">
                {event.venue}
              </span>
            </div>
          )}

          {event.bringLaptop && (
            <div className="flex items-center justify-between gap-2 pt-1 text-[#a78bfa]">
              <span className="inline-flex items-center gap-1.5">
                <Laptop className="w-3.5 h-3.5" />
                <span>Device</span>
              </span>
              <span>Bring laptop</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Actions */}
      <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#27272a]">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(event);
          }}
          className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#a1a1aa] hover:text-[#f4f4f5] transition-colors"
        >
          View Details
        </button>

        <a
          href={event.registrationUrl || 'https://forms.gle/uTT3CkMsFMK68Pve9'}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0a0a0a] border border-[#27272a] hover:border-[#80ff2c] hover:text-[#80ff2c] text-[#f4f4f5] font-display text-xs font-bold uppercase tracking-[0.06em] transition-colors"
        >
          <span>Register</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </article>
  );
};
