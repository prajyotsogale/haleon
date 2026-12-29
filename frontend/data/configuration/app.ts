export const appConfig = {
  name: 'Haleon',
  description: 'Digital banking for everyday money, savings goals and transfers.',
  locale: 'en-IN',
  timeZone: 'Asia/Kolkata',
  pageSize: 12,
  dashboard: {
    recentTransactions: 4,
    goals: 5,
    quickPayees: 4,
    breakdownCategories: 5,
    trends: 5,
  },
} as const;
