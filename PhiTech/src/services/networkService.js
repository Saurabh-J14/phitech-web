import { http } from '@/core/api/httpClient';
import { ENDPOINTS } from '@/core/api/endpoints';
import { addDtNameBody, dtNameBody, feederIdBody } from '@/core/api/requestBodies';
import { toList } from '@/core/api/normalize';

export const networkService = {
  async getSubstations() {
    const { data } = await http.get(ENDPOINTS.network.substations);
    return toList(data);
  },

  async getFeeders(substationName) {
    const { data } = await http.post(ENDPOINTS.network.feedersBySubstation, feederIdBody(substationName));
    return toList(data);
  },

  async getDts(feederId) {
    const { data } = await http.post(ENDPOINTS.network.dtsByFeeder, dtNameBody(feederId));
    return toList(data);
  },

  async createDt(input) {
    const { message } = await http.post(ENDPOINTS.network.createDt, addDtNameBody(input));
    return message;
  },

  async deleteDt(dtcName) {
    const { data, message } = await http.delete(ENDPOINTS.network.deleteDt, { params: { DTCNAME: dtcName } });
    return data?.data ?? message;
  },
};
