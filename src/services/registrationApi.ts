import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { RegistrationReceipt, RegistrationSubmission } from '../types';

const ALLOWED_PROOF_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PROOF_BYTES = 3 * 1024 * 1024; // 3 MB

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

  let proofPath: string | null = null;
  if (submission.paymentProofFile) {
    proofPath = await uploadPaymentProof(submission.paymentProofFile);
  }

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
    amount_paid_label: submission.amountPaidLabel,
    utr_number: submission.utrNumber.replace(/\s+/g, ''),
    payment_proof_path: proofPath,
  };

  const { data, error } = await supabase.rpc('submit_yuga_registration', {
    p_payload: payload,
  });

  if (error) {
    throw new Error(error.message || 'Unable to complete registration. Please try again.');
  }

  if (!data || typeof data !== 'object') {
    throw new Error('Unexpected response from registration server.');
  }

  return data as RegistrationReceipt;
}
