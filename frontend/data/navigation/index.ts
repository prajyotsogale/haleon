import type { Navigation } from '../schemas/navigation';

export const navigation: Navigation = {
  customer: [
    { label: 'Dashboard', href: '/dashboard', icon: 'dashboard', roles: ['ROLE_CUSTOMER'] },
    { label: 'Accounts', href: '/accounts', icon: 'accounts', roles: ['ROLE_CUSTOMER'] },
    { label: 'Transfers', href: '/transfers', icon: 'transfers', roles: ['ROLE_CUSTOMER'] },
    { label: 'Transactions', href: '/transactions', icon: 'transactions', roles: ['ROLE_CUSTOMER'] },
    { label: 'Beneficiaries', href: '/beneficiaries', icon: 'beneficiaries', roles: ['ROLE_CUSTOMER'] },
    { label: 'Statements', href: '/statements', icon: 'statements', roles: ['ROLE_CUSTOMER'] },
  ],
  staff: [
    { label: 'Overview', href: '/admin', icon: 'dashboard', roles: ['ROLE_EMPLOYEE', 'ROLE_ADMIN'] },
    { label: 'Users', href: '/admin/users', icon: 'users', roles: ['ROLE_EMPLOYEE', 'ROLE_ADMIN'] },
    { label: 'Accounts', href: '/admin/accounts', icon: 'accounts', roles: ['ROLE_EMPLOYEE', 'ROLE_ADMIN'] },
    { label: 'Transactions', href: '/admin/transactions', icon: 'transactions', roles: ['ROLE_EMPLOYEE', 'ROLE_ADMIN'] },
    { label: 'Audit log', href: '/admin/audit', icon: 'audit', roles: ['ROLE_ADMIN'] },
  ],
  profileMenu: [
    { label: 'Banking', href: '/dashboard', icon: 'dashboard', roles: ['ROLE_CUSTOMER'] },
    { label: 'Administration', href: '/admin', icon: 'audit', roles: ['ROLE_EMPLOYEE', 'ROLE_ADMIN'] },
    { label: 'Profile', href: '/profile', icon: 'profile', roles: ['ROLE_CUSTOMER', 'ROLE_EMPLOYEE', 'ROLE_ADMIN'] },
    { label: 'Notifications', href: '/notifications', icon: 'notifications', roles: ['ROLE_CUSTOMER', 'ROLE_EMPLOYEE', 'ROLE_ADMIN'] },
    { label: 'Help', href: '/help', icon: 'help', roles: ['ROLE_CUSTOMER', 'ROLE_EMPLOYEE', 'ROLE_ADMIN'] },
  ],
};
