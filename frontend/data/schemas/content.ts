import { z } from 'zod';

const text = z.string().min(1);

export const authContentSchema = z.object({
  tagline: text,
  highlights: z.array(text).min(1),
  disclaimer: text,
});

export const dashboardContentSchema = z.object({
  recentTransactions: text,
  goals: text,
  addGoal: text,
  balance: text,
  addAccount: text,
  income: text,
  spending: text,
  breakdown: text,
  quickTransfer: text,
  trends: text,
  viewAll: text,
});

const pageIntroSchema = z.object({ title: text, description: text });

export const pagesContentSchema = z.object({
  accounts: pageIntroSchema,
  transfers: pageIntroSchema,
  transactions: pageIntroSchema,
  beneficiaries: pageIntroSchema,
  statements: pageIntroSchema,
  notifications: pageIntroSchema,
  profile: pageIntroSchema,
  help: pageIntroSchema,
  adminOverview: pageIntroSchema,
  adminUsers: pageIntroSchema,
  adminAccounts: pageIntroSchema,
  adminTransactions: pageIntroSchema,
  adminAudit: pageIntroSchema,
});

export const helpContentSchema = z.object({
  faqs: z.array(z.object({ question: text, answer: text })),
});

const announcementSchema = z.object({
  id: text,
  title: text,
  body: text,
  publishedOn: z.iso.date(),
});

export const announcementsSchema = z.array(announcementSchema);

export type AuthContent = z.infer<typeof authContentSchema>;
export type DashboardContent = z.infer<typeof dashboardContentSchema>;
export type PageIntro = z.infer<typeof pageIntroSchema>;
export type PagesContent = z.infer<typeof pagesContentSchema>;
export type HelpContent = z.infer<typeof helpContentSchema>;
export type Announcement = z.infer<typeof announcementSchema>;
