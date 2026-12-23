import React, { useState, useEffect } from 'react';
import { ArrowRight, RotateCcw, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { FORMATTED_PRIZE_POOL, EVENTS_DATA } from '../data/events';

const SOLVED_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8];
// Clean deterministic starting scramble (solvable in ~5 swaps)
const INITIAL_TILES = [0, 4, 2, 1, 3, 5, 6, 8, 7];

function createShuffledTiles(): number[] {
  const arr = [...SOLVED_ORDER];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((v, idx) => v === idx)) {
    [arr[0], arr[4]] = [arr[4], arr[0]];
  }
  return arr;
}

const TileArtwork: React.FC<{ tileId: number }> = ({ tileId }) => {
  const col = tileId % 3;
  const row = Math.floor(tileId / 3);
  const viewBox = `${col * 100} ${row * 100} 100 100`;

  return (
    <svg viewBox={viewBox} className="w-full h-full block select-none" aria-hidden="true">
      {/* Dark poster base */}
      <rect x="0" y="0" width="300" height="300" fill="#0a0a0a" />

      {/* Subtle architectural grid lines */}
      <path
        d="M100 0V300 M200 0V300 M0 100H300 M0 200H300"
        stroke="#27272a"
        strokeWidth="2"
      />

      {/* Violet diagonal block */}
      <polygon points="0,0 130,0 90,120 0,120" fill="#721199" />

      {/* Acid lime corner frame */}
      <polygon points="210,190 300,190 300,300 180,300" fill="#80ff2c" />

      {/* Outer crisp ring */}
      <circle cx="150" cy="150" r="108" stroke="#a78bfa" strokeWidth="3" fill="none" />
      <circle cx="150" cy="150" r="88" stroke="#27272a" strokeWidth="2" fill="#17171a" />

      {/* Bold geometric 'Y' emblem */}
      <polygon points="94,76 122,76 150,126 178,76 206,76 164,150 164,220 136,220 136,150" fill="#80ff2c" />

      {/* Edition stamp */}
      <rect x="20" y="226" width="84" height="44" fill="#17171a" stroke="#80ff2c" strokeWidth="3" />
      <text
        x="62"
        y="255"
        textAnchor="middle"
        fill="#f4f4f5"
        fontSize="24"
        fontWeight="800"
        fontFamily="Anybody, sans-serif"
      >
        '26
      </text>

      {/* Top right tech mark */}
      <rect x="220" y="24" width="56" height="56" fill="#17171a" stroke="#a78bfa" strokeWidth="3" />
      <circle cx="248" cy="52" r="12" fill="#80ff2c" />
    </svg>
  );
};

export const Hero: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const [tiles, setTiles] = useState<number[]>(INITIAL_TILES);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const isSolved = tiles.every((val, idx) => val === idx);

  useEffect(() => {
    const targetDate = new Date('2027-01-07T09:00:00+05:30').getTime();

    const updateCountdown = () => {
      const difference = targetDate - Date.now();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };

    updateCountdown();
    const interval = setInterval(() => {
      if (!document.hidden) updateCountdown();
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleTileClick = (idx: number) => {
    if (isSolved) return;
    if (selectedIndex === null) {
      setSelectedIndex(idx);
      return;
    }
    if (selectedIndex === idx) {
      setSelectedIndex(null);
      return;
    }

    const next = [...tiles];
    [next[selectedIndex], next[idx]] = [next[idx], next[selectedIndex]];
    setTiles(next);
    setSelectedIndex(null);
    setMoves((m) => m + 1);

    if (next.every((val, i) => val === i)) {
      try {
        confetti({
          particleCount: 55,
          spread: 65,
          origin: { y: 0.55 },
          colors: ['#80ff2c', '#721199', '#a78bfa', '#f4f4f5'],
        });
      } catch {
        // Ignore if canvas blocked
      }
    }
  };

  const handleResetPuzzle = () => {
    setTiles(createShuffledTiles());
    setSelectedIndex(null);
    setMoves(0);
  };

  const scrollToSection = (id: string) => {
    const el = document.querySelector(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="home"
      className="relative min-h-[calc(100vh-5rem)] flex items-center bg-[#0a0a0a] bg-subtle-grid py-14 sm:py-20 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 w-full grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-12 lg:gap-14 items-center">
        {/* LEFT: Editorial Typography + CTAs + Countdown */}
        <div className="flex flex-col items-start">
          {/* Skewed Violet Edition Badge */}
          <div className="mb-6 -skew-x-12 bg-[#721199] border border-[#27272a] px-4 py-1.5 inline-block">
            <span className="block skew-x-12 font-mono text-[11px] sm:text-xs font-semibold tracking-[0.12em] uppercase text-[#f4f4f5]">
              JAN 7–8, 2027 &nbsp;|&nbsp; CAS VAZHAKKAD, MALAPPURAM
            </span>
          </div>

          {/* Tri-Tone Stacked Neo-Brutalist H1 */}
          <h1 className="font-display font-extrabold uppercase tracking-[-0.015em] leading-[0.98] text-[clamp(2.65rem,6vw,4.9rem)] mb-6">
            <span className="block text-[#f4f4f5]">BUILD.</span>
            <span className="block text-[#a78bfa]">COMPETE.</span>
            <span className="inline-block mt-1.5 border-2 border-[#27272a] bg-[#17171a] px-3.5 py-1 text-[#80ff2c]">
              YUGA'26
            </span>
          </h1>

          <p className="font-sans text-base sm:text-lg text-[#a1a1aa] max-w-[30rem] leading-relaxed mb-8">
            Two days on campus at College of Applied Science, Vazhakkad — coding sprints,
            practical workshops, photography, treasure hunts, and gaming with friends.
          </p>

          {/* Primary & Secondary Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 mb-10 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => scrollToSection('#register')}
              className="btn-brutal text-xs sm:text-sm px-6 py-4 w-full sm:w-auto"
            >
              <span>SAVE YOUR SPOT</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('#events')}
              className="btn-outline-brutal text-xs sm:text-sm px-6 py-4 w-full sm:w-auto"
            >
              <span>SEE ALL {EVENTS_DATA.length} EVENTS</span>
            </button>
          </div>

          {/* Crisp Tabular Countdown + Key Facts */}
          <div className="w-full max-w-lg border border-[#27272a] bg-[#17171a]">
            <div className="px-4 py-2 border-b border-[#27272a] flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#a1a1aa]">
              <span>Starts Jan 7, 2027</span>
              <span className="text-[#80ff2c] font-semibold">{FORMATTED_PRIZE_POOL} Prize Pool</span>
            </div>
            <div className="grid grid-cols-4 divide-x divide-[#27272a]">
              {[
                { label: 'DAYS', value: timeLeft.days },
                { label: 'HRS', value: timeLeft.hours },
                { label: 'MIN', value: timeLeft.minutes },
                { label: 'SEC', value: timeLeft.seconds },
              ].map((unit) => (
                <div key={unit.label} className="py-3 px-2 text-center">
                  <div className="font-mono font-bold text-xl sm:text-2xl text-[#f4f4f5] tabular-nums">
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div className="font-mono text-[10px] tracking-[0.14em] text-[#a1a1aa] mt-0.5">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Profsummit-inspired Interactive 3x3 Logo Puzzle Widget */}
        <div className="flex justify-center lg:justify-end">
          <div className="w-full max-w-[350px] bg-[#000000] border-2 border-[#27272a] shadow-brutal-lg p-5 lg:-rotate-2 transition-transform duration-300">
            {/* Status Header */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="inline-flex items-center gap-2 bg-[#721199] px-2.5 py-1">
                <span className="w-2 h-2 rounded-full bg-[#80ff2c]" />
                <span className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase text-[#f4f4f5]">
                  {isSolved ? 'EMBLEM COMPLETE' : 'REGISTRATIONS OPEN'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleResetPuzzle}
                title="Shuffle puzzle"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-[#a1a1aa] hover:text-[#80ff2c] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isSolved ? 'Replay' : 'Shuffle'}</span>
              </button>
            </div>

            <div className="mb-4">
              <h2 className="font-display font-extrabold text-sm sm:text-base uppercase tracking-tight text-[#f4f4f5]">
                Put YUGA'26 Back Together
              </h2>
              <p className="font-mono text-[11px] text-[#a1a1aa] mt-0.5">
                {isSolved ? (
                  <span className="text-[#80ff2c] inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    Done in {moves} {moves === 1 ? 'swap' : 'swaps'}. See you on campus!
                  </span>
                ) : (
                  'Tap any two tiles to swap them.'
                )}
              </p>
            </div>

            {/* 3x3 Swappable Grid */}
            <div className="grid grid-cols-3 gap-1.5 bg-[#17171a] p-1.5 border border-[#27272a]">
              {tiles.map((tileId, idx) => {
                const isSelected = selectedIndex === idx;
                const isCorrectSpot = tileId === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleTileClick(idx)}
                    aria-label={`Puzzle tile ${idx + 1}`}
                    className={`aspect-square overflow-hidden transition-transform duration-150 focus:outline-none ${
                      isSelected
                        ? 'ring-2 ring-[#80ff2c] scale-95 z-10'
                        : isSolved
                        ? 'ring-1 ring-[#80ff2c]/50'
                        : isCorrectSpot
                        ? 'ring-1 ring-[#a78bfa]/40 hover:ring-[#80ff2c]/60'
                        : 'ring-1 ring-[#27272a] hover:ring-[#a78bfa]'
                    }`}
                  >
                    <TileArtwork tileId={tileId} />
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-[#a1a1aa] uppercase tracking-wider">
              <span>Swaps: {moves}</span>
              <span>Online Reg Ends Jan 6</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
