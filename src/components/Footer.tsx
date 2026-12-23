import React from 'react';
import { Instagram, MapPin, ArrowUpRight } from 'lucide-react';
import { SOCIAL_LINKS, VENUE_INFO } from '../data/contacts';

export const Footer: React.FC = () => {
  const navLinks = [
    { name: 'About', href: '#overview' },
    { name: 'Events', href: '#events' },
    { name: 'Schedule', href: '#schedule' },
    { name: 'Register', href: '#register' },
    { name: 'Contact', href: '#contact' },
  ];

  const handleNavClick = (href: string) => {
    const el = document.querySelector(href);
    if (el) {
      const top = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#000000] text-[#f4f4f5] border-t border-[#27272a] py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-[#27272a]">
          {/* Brand Info */}
          <div>
            <div className="font-display font-extrabold text-xl tracking-tight text-[#f4f4f5] mb-1">
              YUGA<span className="text-[#80ff2c]">'26</span>
            </div>
            <p className="font-sans text-xs sm:text-sm text-[#a1a1aa]">
              College of Applied Science (IHRD), Vazhakkad • Malappuram, Kerala
            </p>
            <p className="font-mono text-xs text-[#80ff2c] mt-1">
              January 7 – 8, 2027
            </p>
          </div>

          {/* Nav Links */}
          <nav className="flex flex-wrap items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#a1a1aa] hover:text-[#80ff2c] transition-colors"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Circular Social / Action Buttons */}
          <div className="flex items-center gap-3">
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#80ff2c] hover:text-[#0a0a0a] flex items-center justify-center transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href={VENUE_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Google Maps"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#80ff2c] hover:text-[#0a0a0a] flex items-center justify-center transition-colors"
            >
              <MapPin className="w-4 h-4" />
            </a>
            <a
              href={SOCIAL_LINKS.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Registration Form"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#80ff2c] hover:text-[#0a0a0a] flex items-center justify-center transition-colors"
            >
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-xs text-[#a1a1aa]">
          <span>© 2027 YUGA'26 CAS Vazhakkad</span>
          <span>See you on campus, Jan 7–8.</span>
        </div>
      </div>
    </footer>
  );
};
