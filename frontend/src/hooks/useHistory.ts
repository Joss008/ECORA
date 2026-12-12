import { useState, useEffect, useCallback } from 'react';
import type {
  ClassificationRecord,
  PaginatedHistoryResponse,
  WasteCategory,
} from '../types/ecora';
import { historyService } from '../services/historyService';

export function useHistory() {
  const [category, setCategory] = useState<WasteCategory | 'all'>('all');
  const [page, setPage] = useState<number>(1);
  const [data, setData] = useState<PaginatedHistoryResponse | null>(null);
  const [selectedItem, setSelectedItem] =
    useState<ClassificationRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await historyService.list({
        category,
        page,
        limit: 12,
      });
      setData(response);
      setSelectedItem((current) => {
        if (
          current &&
          response.items.some((item) => item.id === current.id)
        ) {
          return current;
        }
        return response.items[0] ?? null;
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo cargar el historial de clasificaciones.',
      );
    } finally {
      setLoading(false);
    }
  }, [category, page]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleCategoryChange = (next: WasteCategory | 'all') => {
    setCategory(next);
    setPage(1);
  };

  return {
    category,
    setCategory: handleCategoryChange,
    page,
    setPage,
    data,
    selectedItem,
    setSelectedItem,
    loading,
    error,
    refresh: fetchHistory,
  };
}
