import { http } from '@/core/api/httpClient';
import { ENDPOINTS } from '@/core/api/endpoints';
import { toCountedList } from '@/core/api/normalize';

const load = (url) => async () => toCountedList((await http.get(url)).data);

export const statsService = {
  getTotal: load(ENDPOINTS.stats.total),
  getCompleted: load(ENDPOINTS.stats.completed),
  getPending: load(ENDPOINTS.stats.pending),
};
