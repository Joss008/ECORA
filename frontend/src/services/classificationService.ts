import type {
  ClassificationRecord,
  DemoScenarioId,
  EngineStatus,
  Locale,
} from '../types/ecora';
import { apiRequest } from './apiClient';

export const classificationService = {
  async getStatus(): Promise<EngineStatus> {
    return apiRequest<EngineStatus>('/classifications/status', {
      method: 'GET',
      requiresAuth: false,
    });
  },

  async classifyWaste(params: {
    file: File;
    locale: Locale;
    demoScenario?: DemoScenarioId;
  }): Promise<ClassificationRecord> {
    const formData = new FormData();
    formData.append('image', params.file);
    formData.append('locale', params.locale);
    if (params.demoScenario) {
      formData.append('demoScenario', params.demoScenario);
    }

    return apiRequest<ClassificationRecord>('/classifications', {
      method: 'POST',
      body: formData,
    });
  },
};
