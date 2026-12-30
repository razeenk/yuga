export type EventCategory = 'All' | 'Technical' | 'Workshop' | 'Creative' | 'Gaming' | 'Other';

export type ParticipantCategory = 'student' | 'faculty_or_others';
export type GenderOption = 'Male' | 'Female';

export interface Event {
  id: string;
  title: string;
  category: 'Technical' | 'Workshop' | 'Creative' | 'Gaming' | 'Other';
  tagline: string;
  description: string;
  date: string;
  time: string;
  teamSize: string;
  icon: string;
  registrationUrl: string;
  venue: string;
  deadline: string;
  prizes: string;
  eligibility: string;
  contactPerson: string;
  contactPhone: string;
  rules: string[];
  registrationFee?: string;
  slots?: string;
  bringLaptop?: boolean;
}

export interface ScheduleItem {
  id: string;
  day: number; // 1, 2
  dayTitle: string; // "DAY 1 — JAN 07"
  time: string;
  title: string;
  description: string;
  venue: string;
  category: 'Ceremony' | 'Competition' | 'Workshop' | 'Session' | 'Gaming';
  icon: string;
}

export interface ContactPerson {
  name: string;
  role: string;
  phone: string;
  email?: string;
  avatarIcon?: string;
}

export type SlotAvailabilityStatus = 'available' | 'low' | 'full' | 'unlimited' | 'unknown';

export interface EventSlotInfo {
  eventId: string;
  status: SlotAvailabilityStatus;
  availableSlots: number | null;
  totalSlots?: number | null;
  registeredCount?: number | null;
  label: string;
}

export interface SlotAvailabilityContextValue {
  slotsByEventId: Record<string, EventSlotInfo>;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  lastUpdated: Date | null;
  hasData: boolean;
  refresh: () => Promise<void>;
  getEventSlot: (eventId: string) => EventSlotInfo | undefined;
}

export interface RegistrationSubmission {
  name: string;
  email: string;
  dob: string;
  gender: GenderOption;
  institution: string;
  contactNumber: string;
  participantCategory: ParticipantCategory;
  selectedEvents: string[];
  selectedGames: string[];
  amountPaidLabel: string;
  utrNumber: string;
  paymentProofFile?: File | null;
}

export type RegistrationStatus = 'pending_verification' | 'verified' | 'rejected';

export interface RegistrationReceipt {
  registration_id: string;
  registration_code: string;
  fee_per_event: number;
  total_amount: number;
  selected_events: string[];
  selected_games: string[];
  utr_number: string;
  status: RegistrationStatus;
  created_at: string;
}

export interface AdminRegistrationRecord {
  id: string;
  registration_code: string;
  name: string;
  email: string;
  dob: string;
  gender: GenderOption;
  institution: string;
  contact_number: string;
  participant_category: ParticipantCategory;
  selected_events: string[];
  selected_games: string[];
  fee_per_event: number;
  total_amount: number;
  amount_paid_label: string;
  utr_number: string;
  payment_proof_path: string | null;
  status: RegistrationStatus;
  attended_events: string[];
  verified_at: string | null;
  checked_in_at: string | null;
  created_at: string;
}
