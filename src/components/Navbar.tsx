import React, { useState, useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { SOCIAL_LINKS } from '../data/contacts';

interface NavbarProps {
  activeSection: string;
  hidden?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection, hidden }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  if (hidden) return null;

  const navLinks = [
    { name: 'ABOUT', href: '#overview', id: 'overview' },
    { name: 'EVENTS', href: '#events', id: 'events' },
    { name: 'SCHEDULE', href: '#schedule', id: 'schedule' },
    { name: 'REGISTER', href: '#register', id: 'register' },
    { name: 'CONTACT', href: '#contact', id: 'contact' },
  ];

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) {
      const top = element.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 h-20 bg-[#17171a] border-b border-[#27272a]">
        <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between">
          {/* Brand Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#home');
            }}
            className="flex items-center gap-3 group"
          >
            <svg
              width="34"
              height="34"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
              className="flex-shrink-0"
            >
              <rect width="32" height="32" fill="#0a0a0a" stroke="#27272a" strokeWidth="1.5" />
              <rect x="6" y="6" width="8" height="8" fill="#80ff2c" />
              <rect x="18" y="6" width="8" height="8" fill="#80ff2c" />
              <rect x="12" y="18" width="8" height="8" fill="#a78bfa" />
              <rect x="20" y="20" width="6" height="6" fill="#721199" />
            </svg>

            <div className="flex flex-col leading-none">
              <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-[#f4f4f5] group-hover:text-[#80ff2c] transition-colors">
                YUGA<span className="text-[#80ff2c]">'26</span>
              </span>
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#a1a1aa] uppercase mt-1">
                CAS VAZHAKKAD
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-9">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  data-active={isActive}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className={`nav-link-underline font-display text-[13px] font-bold tracking-[0.08em] transition-colors ${
                    isActive ? 'text-[#80ff2c]' : 'text-[#f4f4f5] hover:text-[#80ff2c]'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}

            <a
              href={SOCIAL_LINKS.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-brutal text-xs px-4 py-2.5"
            >
              <span>REGISTER</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </nav>

          {/* Profsummit-inspired 3-line Lime Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden group w-10 h-10 flex flex-col items-end justify-center gap-1.5 p-1.5 border border-[#27272a] bg-[#0a0a0a] rounded-[2px]"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-[#80ff2c] mx-auto" />
            ) : (
              <>
                <span className="h-[2px] w-1/2 bg-[#80ff2c] transition-all duration-300 group-hover:w-full" />
                <span className="h-[2px] w-full bg-[#80ff2c] transition-all duration-300" />
                <span className="h-[2px] w-3/4 bg-[#80ff2c] transition-all duration-300 group-hover:w-full" />
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Slide-In Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/75"
          />

          <aside className="relative z-10 w-full max-w-[420px] h-full bg-[#17171a] border-l border-[#27272a] flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-5 mb-6 border-b border-[#27272a]">
                <span className="font-display font-extrabold text-lg text-[#f4f4f5]">
                  YUGA<span className="text-[#80ff2c]">'26</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 border border-[#27272a] bg-[#0a0a0a] text-[#f4f4f5] hover:border-[#80ff2c] hover:text-[#80ff2c]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#a78bfa] mb-3">
                  Explore
                </p>
                <div className="flex flex-col border-t border-[#27272a]">
                  {navLinks.map((link) => {
                    const isActive = activeSection === link.id;
                    return (
                      <button
                        key={link.id}
                        type="button"
                        onClick={() => handleNavClick(link.href)}
                        className={`w-full text-left font-display font-bold text-lg tracking-[0.04em] py-4 px-3 border-b border-[#27272a] flex items-center justify-between transition-colors ${
                          isActive
                            ? 'bg-[#721199] text-[#f4f4f5]'
                            : 'text-[#f4f4f5] hover:bg-[#721199]/60'
                        }`}
                      >
                        <span>{link.name}</span>
                        <span className="font-mono text-xs text-[#80ff2c]">→</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#a78bfa] mb-3">
                  Participation
                </p>
                <a
                  href={SOCIAL_LINKS.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-brutal w-full py-3.5 text-sm"
                >
                  <span>REGISTER NOW</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="pt-6 border-t border-[#27272a] font-mono text-xs text-[#a1a1aa] space-y-1">
              <div className="text-[#f4f4f5] font-semibold">January 7–8, 2027</div>
              <div>College of Applied Science, Vazhakkad</div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
