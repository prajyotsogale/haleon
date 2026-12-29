import type { Page } from '@/types/api';
import type {
  Beneficiary,
  BeneficiaryDetails,
  CashFlowReport,
  Goal,
  GoalRequest,
  NewBeneficiary,
  Notification,
  NotificationFilter,
} from '@/types/banking';
import { http } from './http';

export const beneficiaryService = {
  list: async () => (await http.get<Beneficiary[]>('/beneficiaries')).data,
  add: async (beneficiary: NewBeneficiary) => (await http.post<Beneficiary>('/beneficiaries', beneficiary)).data,
  update: async (id: number, details: BeneficiaryDetails) =>
    (await http.put<Beneficiary>(`/beneficiaries/${id}`, details)).data,
  remove: async (id: number) => {
    await http.delete(`/beneficiaries/${id}`);
  },
};

export const goalService = {
  list: async () => (await http.get<Goal[]>('/goals')).data,
  create: async (goal: GoalRequest) => (await http.post<Goal>('/goals', goal)).data,
  update: async (id: number, goal: GoalRequest) => (await http.put<Goal>(`/goals/${id}`, goal)).data,
  remove: async (id: number) => {
    await http.delete(`/goals/${id}`);
  },
};

export const notificationService = {
  search: async (params: NotificationFilter) =>
    (await http.get<Page<Notification>>('/notifications', { params })).data,
  countUnread: async () => (await http.get<{ count: number }>('/notifications/unread-count')).data.count,
  markRead: async (id: number) => (await http.post<Notification>(`/notifications/${id}/read`)).data,
  markAllRead: async () => {
    await http.post('/notifications/read-all');
  },
};

export const analyticsService = {
  getCashFlow: async (month?: string) =>
    (await http.get<CashFlowReport>('/analytics/cash-flow', { params: { month } })).data,
};
