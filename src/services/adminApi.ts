import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AdminRegistrationRecord, EventBookingLimit, RegistrationStatus } from '../types';

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

export function extractPassCodeFromQr(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as { pass?: unknown; code?: unknown };
      const candidate =
        typeof parsed.pass === 'string'
          ? parsed.pass
          : typeof parsed.code === 'string'
          ? parsed.code
          : '';
      if (candidate.trim()) {
        return candidate.trim().toUpperCase();
      }
    } catch {
      // Fall back to regex/raw extraction
    }
  }

  const match = trimmed.match(/YUGA26-[A-Z0-9]+/i);
  if (match) {
    return match[0].toUpperCase();
  }

  return trimmed.toUpperCase();
}

export async function checkIsAdmin(): Promise<boolean> {
  const client = requireSupabase();
  const { data: userData } = await client.auth.getUser();
  if (!userData.user) return false;

  const { data, error } = await client.rpc('is_admin');
  if (error) return false;
  return Boolean(data);
}

export async function signInAdmin(email: string, password: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw new Error(error.message || 'Invalid login credentials.');
  }

  const isAdmin = await checkIsAdmin();
  if (!isAdmin) {
    await client.auth.signOut();
    throw new Error('This account is not authorized as an organizer in public.admin_users.');
  }
}

export async function signOutAdmin(): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.auth.signOut();
}

export async function fetchAllRegistrations(): Promise<AdminRegistrationRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('registrations')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Unable to load registrations.');
  }

  return (data ?? []) as AdminRegistrationRecord[];
}

export async function fetchEventBookingLimits(): Promise<EventBookingLimit[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('event_booking_limits')
    .select('event_key, event_label, max_slots, match_names')
    .order('event_label', { ascending: true });

  if (error || !data) {
    return [];
  }

  return data as EventBookingLimit[];
}

export async function fetchRegistrationByPassCode(
  rawCodeOrQr: string
): Promise<AdminRegistrationRecord> {
  const client = requireSupabase();
  const code = extractPassCodeFromQr(rawCodeOrQr);
  if (!code) {
    throw new Error('Enter or scan a valid Pass ID.');
  }

  const { data, error } = await client
    .from('registrations')
    .select('*')
    .eq('registration_code', code)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || 'Failed to look up pass.');
  }

  if (!data) {
    throw new Error(`No registration found for Pass ID "${code}".`);
  }

  return data as AdminRegistrationRecord;
}

export async function getPaymentProofSignedUrl(path: string): Promise<string> {
  const client = requireSupabase();
  const { data, error } = await client.storage
    .from('payment-proofs')
    .createSignedUrl(path, 300);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message || 'Unable to load payment proof screenshot.');
  }

  return data.signedUrl;
}

export async function updatePaymentStatus(
  registrationId: string,
  status: RegistrationStatus
): Promise<AdminRegistrationRecord> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('admin_update_registration', {
    p_registration_id: registrationId,
    p_status: status,
  });

  if (error || !data) {
    throw new Error(error?.message || 'Unable to update payment status.');
  }

  return data as AdminRegistrationRecord;
}

export async function setEventAttendance(
  registrationId: string,
  eventName: string,
  attended: boolean
): Promise<AdminRegistrationRecord> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('admin_update_registration', {
    p_registration_id: registrationId,
    p_event_name: eventName,
    p_attended: attended,
  });

  if (error || !data) {
    throw new Error(error?.message || 'Unable to update attendance.');
  }

  return data as AdminRegistrationRecord;
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildRegistrationsCsv(records: AdminRegistrationRecord[]): string {
  const headers = [
    'Pass ID',
    'Name',
    'Gender',
    'DOB',
    'Institution',
    'Category',
    'Email',
    'Contact Number',
    'Selected Events',
    'Selected Games',
    'Hackathon Team',
    'Hackathon Members',
    'Project Expo Team',
    'Project Expo Category',
    'Project Expo Members',
    'Attended Events',
    'Total Amount (INR)',
    'UTR Number',
    'Payment Status',
    'Registered At',
  ];

  const rows = records.map((r) => [
    r.registration_code,
    r.name,
    r.gender,
    r.dob,
    r.institution,
    r.participant_category === 'student' ? 'Student' : 'Faculty or others',
    r.email,
    r.contact_number,
    r.selected_events.join(' | '),
    r.selected_games.join(' | '),
    r.hackathon_team_name || '',
    (r.hackathon_members || [])
      .map((m) => `${m.name} (${m.phone})`)
      .join(' | '),
    r.project_expo_team_name || '',
    r.project_expo_category
      ? r.project_expo_category === 'hardware'
        ? 'Hardware'
        : 'Software'
      : '',
    (r.project_expo_members || [])
      .map((m) => `${m.name} (${m.phone})`)
      .join(' | '),
    (r.attended_events || []).join(' | '),
    r.total_amount,
    r.utr_number,
    r.status,
    r.created_at,
  ]);

  return [headers, ...rows]
    .map((line) => line.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\r\n');
}
