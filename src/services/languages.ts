import { api } from './api';
import { Language } from '../types';

export const languageService = {
  getLanguages: async (): Promise<Language[]> => {
    const response = await api.get('/languages');
    return response.data;
  },

  getLanguage: async (id: number): Promise<Language> => {
    const response = await api.get(`/languages/${id}`);
    return response.data;
  }
};
