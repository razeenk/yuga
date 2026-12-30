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
    id: 'WORKSHOP - MERN STACK (ZOOPLE)',
    label: 'WORKSHOP - MERN STACK (ZOOPLE)',
    eventRef: 'workshop-mern-stack',
  },
  {
    id: 'WORKSHOP - MARKETING STRATEGIC PROMPTING',
    label: 'WORKSHOP - MARKETING STRATEGIC PROMPTING',
    eventRef: 'workshop-strategic-prompting',
  },
  {
    id: 'FACE PAINTING',
    label: 'FACE PAINTING',
    note: 'Please bring all necessary materials for the Face Painting Competition',
    eventRef: 'face-painting',
  },
  { id: 'MOBILE PHOTOGRAPHY', label: 'MOBILE PHOTOGRAPHY', eventRef: 'mobile-photography' },
  { id: 'WORKSHOP - GIT & GITHUB', label: 'WORKSHOP - GIT & GITHUB', eventRef: 'workshop-git-github' },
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

export function getFeePerEvent(category: ParticipantCategory): number {
  return category === 'student' ? 50 : 150;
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
