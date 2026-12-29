import { z } from 'zod';
import { iconNameSchema } from './icons';

const navigationItemSchema = z.object({
  label: z.string().min(1),
  href: z.string().startsWith('/'),
  icon: iconNameSchema,
  roles: z.array(z.enum(['ROLE_ADMIN', 'ROLE_CUSTOMER', 'ROLE_EMPLOYEE'])).min(1),
});

export const navigationSchema = z.object({
  customer: z.array(navigationItemSchema),
  staff: z.array(navigationItemSchema),
  profileMenu: z.array(navigationItemSchema),
});

export type NavigationItem = z.infer<typeof navigationItemSchema>;
export type Navigation = z.infer<typeof navigationSchema>;
