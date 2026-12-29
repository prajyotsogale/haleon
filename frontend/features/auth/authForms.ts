import { z } from 'zod';
import { appConfig } from '@/data';
import { toIsoDate } from '@/lib/format';

const PHONE_PATTERN = /^\+?\d{10,14}$/;
const BCRYPT_MAX_BYTES = 72;

export const passwordSchema = z
  .string()
  .min(10, 'Use at least 10 characters')
  .refine((value) => new TextEncoder().encode(value).length <= BCRYPT_MAX_BYTES, 'Use a shorter password')
  .refine((value) => /\p{L}/u.test(value) && /\d/.test(value), 'Include a letter and a number');

const phoneSchema = z.string().trim().regex(PHONE_PATTERN, 'Enter 10 to 14 digits, optionally starting with +');

export const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

export const personSchema = z.object({
  name: z.string().trim().min(1, 'Enter a full name').max(120, 'Use 120 characters or fewer'),
  email: z.email('Enter a valid email address'),
  phoneNumber: phoneSchema,
  dob: z
    .string()
    .min(1, 'Enter a date of birth')
    .refine((value) => value < toIsoDate(new Date()), 'Enter a date in the past'),
  password: passwordSchema,
});

export type LoginValues = z.infer<typeof loginSchema>;
export type PersonValues = z.infer<typeof personSchema>;

export const emptyPerson: PersonValues = { name: '', email: '', phoneNumber: '', dob: '', password: '' };

/** Only paths inside the application are accepted, so a crafted link cannot redirect to another site. */
export function safeNextPath(next: string | undefined): string | null {
  if (!next?.startsWith('/')) {
    return null;
  }
  const base = `https://${appConfig.name.toLowerCase()}.invalid`;
  const target = new URL(next, base);
  return target.origin === base ? `${target.pathname}${target.search}` : null;
}
