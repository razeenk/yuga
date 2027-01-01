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
export const step2Fields = [
  'participantCategory',
  'selectedEvents',
  'selectedGames',
  'hackathonTeamName',
  'hackathonMembers',
  'projectExpoTeamName',
  'projectExpoCategory',
  'projectExpoMembers',
] as const;
export const step3Fields = ['amountPaidLabel', 'utrNumber'] as const;

const hackathonMemberInputSchema = z.object({
  name: z.string(),
  phone: z.string(),
});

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
    hackathonTeamName: z.string().optional(),
    hackathonMembers: z.array(hackathonMemberInputSchema).optional(),
    projectExpoTeamName: z.string().optional(),
    projectExpoCategory: z.enum(['software', 'hardware']).optional(),
    projectExpoMembers: z.array(hackathonMemberInputSchema).optional(),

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

    if (data.selectedEvents.includes('HACKATHON')) {
      const teamName = (data.hackathonTeamName ?? '').trim();
      if (teamName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['hackathonTeamName'],
          message: 'Please enter your Hackathon group / team name.',
        });
      }

      const members = data.hackathonMembers ?? [];
      for (let i = 0; i < 3; i += 1) {
        const m = members[i] ?? { name: '', phone: '' };
        const mName = m.name.trim();
        const mPhone = m.phone.trim();
        const mPhoneDigits = normalizePhoneDigits(mPhone);

        // Additional members are optional; validate only if partially filled
        if (!mName && !mPhone) continue;

        if (mName.length < 2) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['hackathonMembers', i, 'name'],
            message: `Enter Member ${i + 2}'s full name.`,
          });
        }

        if (mPhoneDigits.length < 10 || mPhoneDigits.length > 13) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['hackathonMembers', i, 'phone'],
            message: `Enter a valid 10-digit phone number for Member ${i + 2}.`,
          });
        }
      }
    }

    if (data.selectedEvents.includes('PROJECT EXPO')) {
      const teamName = (data.projectExpoTeamName ?? '').trim();
      if (teamName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['projectExpoTeamName'],
          message: 'Please enter your Project Expo team / project name.',
        });
      }

      if (!data.projectExpoCategory) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['projectExpoCategory'],
          message: 'Please select Hardware or Software for your Project Expo entry.',
        });
      }

      const members = data.projectExpoMembers ?? [];
      for (let i = 0; i < 3; i += 1) {
        const m = members[i] ?? { name: '', phone: '' };
        const mName = m.name.trim();
        const mPhone = m.phone.trim();
        const mPhoneDigits = normalizePhoneDigits(mPhone);
        const isRequired = i === 0; // Member 2 is required (min 2 people total)

        if (!isRequired && !mName && !mPhone) continue;

        if (mName.length < 2) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['projectExpoMembers', i, 'name'],
            message: isRequired
              ? 'Member 2 full name is required (minimum 2 members).'
              : `Enter Member ${i + 2}'s full name.`,
          });
        }

        if (mPhoneDigits.length < 10 || mPhoneDigits.length > 13) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['projectExpoMembers', i, 'phone'],
            message: isRequired
              ? 'Member 2 phone number is required (minimum 2 members).'
              : `Enter a valid 10-digit phone number for Member ${i + 2}.`,
          });
        }
      }
    }
  });

export type RegistrationFormValues = z.infer<typeof registrationFormSchema>;
