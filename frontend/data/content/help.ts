import type { Announcement, HelpContent } from '../schemas/content';

export const helpContent: HelpContent = {
  faqs: [
    {
      question: 'How do I add money to my account?',
      answer: 'Cash deposits and withdrawals are handled by Haleon staff. Transfers from other Haleon customers arrive immediately.',
    },
    {
      question: 'Why was my transfer declined?',
      answer: 'A transfer is declined when the balance is too low or when either account is frozen or closed. No money leaves your account, and the attempt appears in your transactions as failed.',
    },
    {
      question: 'What happens if I press transfer twice?',
      answer: 'Each transfer carries a unique key. If the same request reaches us more than once, it is only paid once.',
    },
    {
      question: 'Do goals move money?',
      answer: 'No. A goal sets aside part of an account balance for tracking. The money stays in the account and remains available to spend.',
    },
    {
      question: 'Why was I signed out?',
      answer: 'Sessions end after seven days without use, when you change your password, or when we detect that a session token was used twice.',
    },
  ],
};

export const announcements: Announcement[] = [
  {
    id: 'statements-csv',
    title: 'Statements can be downloaded as CSV',
    body: 'Choose an account and a period of up to 12 months, then download or print the statement.',
    publishedOn: '2026-12-28',
  },
];
