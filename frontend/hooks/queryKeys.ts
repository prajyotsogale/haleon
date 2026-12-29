export const queryKeys = {
  accounts: ['accounts'],
  transactions: ['transactions'],
  statements: ['statements'],
  beneficiaries: ['beneficiaries'],
  goals: ['goals'],
  cashFlow: ['cash-flow'],
  notifications: ['notifications'],
  loginHistory: ['login-history'],
  users: ['users'],
  admin: ['admin'],
} as const;

/** Everything that changes when money moves. */
export const balanceKeys = [
  queryKeys.accounts,
  queryKeys.transactions,
  queryKeys.statements,
  queryKeys.cashFlow,
  queryKeys.notifications,
  queryKeys.admin,
];
