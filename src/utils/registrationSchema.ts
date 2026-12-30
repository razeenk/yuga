import { z } from 'zod';

export function normalizePhoneDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function normalizeUtrNumber(value: string): string {
  return value.trim().replace(/\s+/g, '').toUpperCase();
}

export function isValidUtrFormat(value: string): boolean {
  return /^[A-Z0-9]{6,32}$/.test(normalizeUtrNumber(value));
}

const isValidIsoDate = (val: string) => /^\d{4}-\d{2}-\d{2}$/.test(val) && !Number.isNaN(Date.parse(val));

export const step1Fields = ['name', 'email', 'dob', 'gender', 'institution', 'contactNumber'] as const;
export const step2Fields = ['participantCategory', 'selectedEvents', 'selectedGames'] as const;
export const step3Fields = ['amountPaidLabel', 'utrNumber'] as const;

export const registrationFormSchema = z
  .object({
    // Step 1 (First Page)
    name: z.string().trim().min(2, 'Please enter your full name.').max(100),
    email: z.string().trim().email('Please enter a valid email address.'),
    dob: z
      .string()
      .trim()
      .refine(isValidIsoDate, 'Please select your date of birth.')
      .refine((val) => val <= new Date().toISOString().slice(0, 10), 'Date of birth cannot be in the future.'),
    gender: z.enum(['Male', 'Female'], {
      error: 'Please select your gender.',
    }),
    institution: z.string().trim().min(2, 'Please enter your institution name.').max(150),
    contactNumber: z
      .string()
      .trim()
      .refine(
        (val) => {
          const digits = normalizePhoneDigits(val);
          return digits.length >= 10 && digits.length <= 13;
        },
        { message: 'Please enter a valid 10-digit contact number.' }
      ),

    // Step 2 (Second Page: Category, Events & Games)
    participantCategory: z.enum(['student', 'faculty_or_others']),
    selectedEvents: z.array(z.string()),
    selectedGames: z.array(z.string()),

    // Step 3 (Payment Details)
    amountPaidLabel: z.enum(['For Students - ₹50', 'For Faculty - ₹150']),
    utrNumber: z
      .string()
      .trim()
      .refine(
        (val) => isValidUtrFormat(val),
        { message: 'Please enter a valid UPI Transaction / UTR ID (min 6 alphanumeric characters).' }
      ),
  })
  .superRefine((data, ctx) => {
    if (data.selectedEvents.length + data.selectedGames.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['selectedEvents'],
        message: 'Please choose at least one event or game.',
      });
    }
  });

export type RegistrationFormValues = z.infer<typeof registrationFormSchema>;
