import type { NavigationItem } from '@/data';
import type { RoleName } from '@/types/api';
import type { User } from '@/types/user';

const STAFF_ROLES: RoleName[] = ['ROLE_EMPLOYEE', 'ROLE_ADMIN'];

export function hasAnyRole(user: User, roles: RoleName[]): boolean {
  return roles.some((role) => user.roles.includes(role));
}

export function isStaff(user: User): boolean {
  return hasAnyRole(user, STAFF_ROLES);
}

export function isAdmin(user: User): boolean {
  return user.roles.includes('ROLE_ADMIN');
}

export function homePath(user: User): string {
  return user.roles.includes('ROLE_CUSTOMER') ? '/dashboard' : '/admin';
}

export function visibleItems(items: NavigationItem[], user: User): NavigationItem[] {
  return items.filter((item) => hasAnyRole(user, item.roles));
}
