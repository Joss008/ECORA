import type {
  ClassificationRecord,
  PaginatedHistoryResponse,
  WasteCategory,
} from '../types/ecora';
import { apiRequest } from './apiClient';

export const historyService = {
  async list(params: {
    category?: WasteCategory | 'all';
    page?: number;
    limit?: number;
    includeDemo?: boolean;
  } = {}): Promise<PaginatedHistoryResponse> {
    const search = new URLSearchParams();
    if (params.category && params.category !== 'all') {
      search.set('category', params.category);
    }
    if (params.page) search.set('page', String(params.page));
    if (params.limit) search.set('limit', String(params.limit));
    if (params.includeDemo !== undefined) {
      search.set('includeDemo', String(params.includeDemo));
    }

    const qs = search.toString();
    return apiRequest<PaginatedHistoryResponse>(
      `/history${qs ? `?${qs}` : ''}`,
      { method: 'GET' },
    );
  },

  async getById(id: string): Promise<ClassificationRecord> {
    return apiRequest<ClassificationRecord>(`/history/${id}`, {
      method: 'GET',
    });
  },
};
