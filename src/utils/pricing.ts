import { ParticipantCategory } from '../types';

export interface FormOption {
  id: string;
  label: string;
  note?: string;
  eventRef?: string;
}

export const FORM_EVENTS: FormOption[] = [
  { id: 'OUTPUT PREDICTION', label: 'OUTPUT PREDICTION', eventRef: 'output-prediction' },
  {
    id: 'WORKSHOP - MERN STACK',
    label: 'WORKSHOP - MERN STACK',
    eventRef: 'workshop-mern-stack',
  },
  {
    id: 'WORKSHOP - MASTERING STRATEGIC PROMPTING',
    label: 'WORKSHOP - MASTERING STRATEGIC PROMPTING',
    eventRef: 'workshop-strategic-prompting',
  },
  {
    id: 'FACE PAINTING',
    label: 'FACE PAINTING',
    note: 'Please bring all necessary materials for the Face Painting Competition',
    eventRef: 'face-painting',
  },
  { id: 'MOBILE PHOTOGRAPHY', label: 'MOBILE PHOTOGRAPHY', eventRef: 'mobile-photography' },
  { id: 'REEL MAKING', label: 'REEL MAKING', eventRef: 'reel-making' },
  { id: 'WORKSHOP - GIT & GITHUB', label: 'WORKSHOP - GIT & GITHUB', eventRef: 'workshop-git-github' },
  {
    id: 'WORKSHOP - PYTHON BASICS & FLUTTER',
    label: 'WORKSHOP - PYTHON BASICS & FLUTTER',
    eventRef: 'workshop-python-flutter',
  },
  { id: 'DEBUGGING', label: 'DEBUGGING', eventRef: 'debugging' },
  { id: 'HACKATHON', label: 'HACKATHON', eventRef: 'hackathon' },
  { id: 'TREASURE HUNT', label: 'TREASURE HUNT', eventRef: 'treasure-hunt' },
];

export const FORM_GAMES: FormOption[] = [
  { id: 'PES', label: 'PES', eventRef: 'pes' },
  { id: 'MINI MILITIA', label: 'MINI MILITIA', eventRef: 'mini-militia' },
  { id: 'BGMI', label: 'BGMI', eventRef: 'bgmi' },
];

export const AMOUNT_PAID_OPTIONS: Record<ParticipantCategory, 'For Students - ₹50' | 'For Faculty - ₹150'> = {
  student: 'For Students - ₹50',
  faculty_or_others: 'For Faculty - ₹150',
};

export const HACKATHON_EVENT_ID = 'HACKATHON';
export const HACKATHON_TEAM_FEE = 200;
export const HACKATHON_TOTAL_MEMBERS = 4;
export const HACKATHON_EXTRA_MEMBERS = HACKATHON_TOTAL_MEMBERS - 1;

export function getFeePerEvent(category: ParticipantCategory): number {
  return category === 'student' ? 50 : 150;
}

export interface RegistrationPriceBreakdown {
  hasHackathon: boolean;
  otherItemCount: number;
  feePerEvent: number;
  hackathonFee: number;
  totalAmount: number;
}

export function calculateRegistrationBreakdown(
  category: ParticipantCategory,
  selectedEvents: string[],
  selectedGames: string[]
): RegistrationPriceBreakdown {
  const hasHackathon = selectedEvents.includes(HACKATHON_EVENT_ID);
  const otherEventsCount = selectedEvents.filter((id) => id !== HACKATHON_EVENT_ID).length;
  const otherItemCount = Math.max(0, otherEventsCount + selectedGames.length);
  const feePerEvent = getFeePerEvent(category);
  const hackathonFee = hasHackathon ? HACKATHON_TEAM_FEE : 0;
  return {
    hasHackathon,
    otherItemCount,
    feePerEvent,
    hackathonFee,
    totalAmount: otherItemCount * feePerEvent + hackathonFee,
  };
}

export function calculateRegistrationTotal(
  category: ParticipantCategory,
  selectedCount: number
): number {
  const safeCount = Math.max(0, Math.floor(selectedCount));
  return getFeePerEvent(category) * safeCount;
}

export function mapEventIdToFormSelection(eventId?: string): {
  events: string[];
  games: string[];
} {
  if (!eventId) return { events: [], games: [] };

  const matchedEvent = FORM_EVENTS.find((opt) => opt.eventRef === eventId);
  if (matchedEvent) {
    return { events: [matchedEvent.id], games: [] };
  }

  const matchedGame = FORM_GAMES.find((opt) => opt.eventRef === eventId);
  if (matchedGame) {
    return { events: [], games: [matchedGame.id] };
  }

  return { events: [], games: [] };
}
