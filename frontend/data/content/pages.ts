import type { PagesContent } from '../schemas/content';

export const pagesContent: PagesContent = {
  accounts: { title: 'Accounts', description: 'Balances, details and activity for each account you hold.' },
  transfers: { title: 'Transfers', description: 'Move money between your accounts or to a beneficiary.' },
  transactions: { title: 'Transactions', description: 'Every payment in and out, with filters to find one quickly.' },
  beneficiaries: { title: 'Beneficiaries', description: 'People and businesses you send money to.' },
  statements: { title: 'Statements', description: 'Review a period, then print it or download it as CSV.' },
  notifications: { title: 'Notifications', description: 'Payments and account changes, newest first.' },
  profile: { title: 'Profile', description: 'Your details, password and sign-in history.' },
  help: { title: 'Help', description: 'Announcements and answers to common questions.' },
  adminOverview: { title: 'Overview', description: 'Customers, accounts and money movement today.' },
  adminUsers: { title: 'Users', description: 'Find customers and staff, and manage their access.' },
  adminAccounts: { title: 'Accounts', description: 'Process cash and manage account status.' },
  adminTransactions: { title: 'Transactions', description: 'Monitor payments across every account.' },
  adminAudit: { title: 'Audit log', description: 'Who did what, when and from where.' },
};
