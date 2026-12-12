import type { DashboardMetrics } from '../types/ecora';
import { apiRequest } from './apiClient';

export const dashboardService = {
  async getMetrics(params: {
    scope?: 'global' | 'personal';
    includeDemo?: boolean;
  } = {}): Promise<DashboardMetrics> {
    const search = new URLSearchParams();
    const scope = params.scope ?? 'global';
    search.set('scope', scope);
    if (params.includeDemo !== undefined) {
      search.set('includeDemo', String(params.includeDemo));
    }

    return apiRequest<DashboardMetrics>(
      `/dashboard/metrics?${search.toString()}`,
      {
        method: 'GET',
        requiresAuth: scope === 'personal',
      },
    );
  },
};
