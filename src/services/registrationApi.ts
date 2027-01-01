import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { RegistrationReceipt, RegistrationSubmission } from '../types';
import { isValidUtrFormat, normalizeUtrNumber } from '../utils/registrationSchema';

const ALLOWED_PROOF_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PROOF_BYTES = 3 * 1024 * 1024; // 3 MB

export const DUPLICATE_UTR_ERROR_MESSAGE =
  'This UPI Transaction / UTR ID has already been used for another registration. Reuse of UTR is not allowed.';

export function isDuplicateUtrError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const errObj = error as { code?: unknown; message?: unknown; details?: unknown };
  const message = typeof errObj.message === 'string' ? errObj.message.toLowerCase() : '';
  const details = typeof errObj.details === 'string' ? errObj.details.toLowerCase() : '';
  const code = typeof errObj.code === 'string' ? errObj.code : '';

  if (
    message.includes('already been used') ||
    message.includes('reuse of utr') ||
    message.includes('idx_registrations_utr_number_unique') ||
    details.includes('idx_registrations_utr_number_unique')
  ) {
    return true;
  }

  if (code === '23505' && (message.includes('utr') || details.includes('utr'))) {
    return true;
  }

  return false;
}

export async function checkUtrAvailability(utrNumber: string): Promise<boolean | null> {
  const normalizedUtr = normalizeUtrNumber(utrNumber);
  if (!isValidUtrFormat(normalizedUtr)) {
    return false;
  }

  if (!isSupabaseConfigured || !supabase) {
    return null;
  }

  const { data, error } = await supabase.rpc('check_utr_availability', {
    p_utr_number: normalizedUtr,
  });

  if (error || typeof data !== 'boolean') {
    return null;
  }

  return data;
}

export async function uploadPaymentProof(file: File): Promise<string> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }

  if (!ALLOWED_PROOF_TYPES.has(file.type)) {
    throw new Error('Payment proof must be a JPG, PNG, or WebP image.');
  }

  if (file.size > MAX_PROOF_BYTES) {
    throw new Error('Payment proof image must be 3 MB or smaller.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const filePath = `proofs/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

  const { error } = await supabase.storage
    .from('payment-proofs')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (error) {
    throw new Error(`Failed to upload payment proof: ${error.message}`);
  }

  return filePath;
}

export async function submitRegistration(
  submission: RegistrationSubmission
): Promise<RegistrationReceipt> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Registration backend is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.'
    );
  }

  const normalizedUtr = normalizeUtrNumber(submission.utrNumber);
  const utrAvailable = await checkUtrAvailability(normalizedUtr);
  if (utrAvailable === false) {
    throw new Error(DUPLICATE_UTR_ERROR_MESSAGE);
  }

  if (!submission.paymentProofFile) {
    throw new Error('Please upload your payment proof screenshot.');
  }

  const proofPath = await uploadPaymentProof(submission.paymentProofFile);

  const payload = {
    name: submission.name.trim(),
    email: submission.email.trim().toLowerCase(),
    dob: submission.dob,
    gender: submission.gender,
    institution: submission.institution.trim(),
    contact_number: submission.contactNumber.trim(),
    participant_category: submission.participantCategory,
    selected_events: submission.selectedEvents,
    selected_games: submission.selectedGames,
    hackathon_team_name: submission.hackathonTeamName?.trim() || null,
    hackathon_members: (submission.hackathonMembers ?? [])
      .map((m) => ({
        name: m.name.trim(),
        phone: m.phone.trim(),
      }))
      .filter((m) => m.name.length > 0 || m.phone.length > 0),
    project_expo_team_name: submission.projectExpoTeamName?.trim() || null,
    project_expo_category: submission.projectExpoCategory ?? null,
    project_expo_members: (submission.projectExpoMembers ?? [])
      .map((m) => ({
        name: m.name.trim(),
        phone: m.phone.trim(),
      }))
      .filter((m) => m.name.length > 0 || m.phone.length > 0),
    amount_paid_label: submission.amountPaidLabel,
    utr_number: normalizedUtr,
    payment_proof_path: proofPath,
  };

  const { data, error } = await supabase.rpc('submit_yuga_registration', {
    p_payload: payload,
  });

  if (error) {
    if (isDuplicateUtrError(error)) {
      throw new Error(DUPLICATE_UTR_ERROR_MESSAGE);
    }
    throw new Error(error.message || 'Unable to complete registration. Please try again.');
  }

  if (!data || typeof data !== 'object') {
    throw new Error('Unexpected response from registration server.');
  }

  return data as RegistrationReceipt;
}
