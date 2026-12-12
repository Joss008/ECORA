import { useState, useEffect, useCallback } from 'react';
import type { DashboardMetrics } from '../types/ecora';
import { dashboardService } from '../services/dashboardService';

export function useDashboard(
  initialScope: 'global' | 'personal' = 'global',
  initialIncludeDemo = false,
) {
  const [scope, setScope] = useState<'global' | 'personal'>(initialScope);
  const [includeDemo, setIncludeDemo] = useState<boolean>(initialIncludeDemo);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await dashboardService.getMetrics({
        scope,
        includeDemo,
      });
      setMetrics(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron obtener las métricas del servidor.',
      );
    } finally {
      setLoading(false);
    }
  }, [includeDemo, scope]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    scope,
    setScope,
    includeDemo,
    setIncludeDemo,
    metrics,
    loading,
    error,
    refresh,
  };
}
