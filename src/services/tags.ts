import { api } from './api';
import { ProblemTag, TagWithCountResponse } from '@/types';

export const tagService = {
  getTags: async (): Promise<ProblemTag[]> => {
    const response = await api.get('/tags');
    return response.data;
  },

  getTagsWithCount: async (): Promise<TagWithCountResponse[]> => {
    const response = await api.get('/tags/with-count');
    return response.data;
  }
};
