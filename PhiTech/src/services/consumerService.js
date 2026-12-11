import { http } from '@/core/api/httpClient';
import { ENDPOINTS } from '@/core/api/endpoints';
import { CONSUMER_UPDATE_FIELDS, consumerBody, consumerListBody } from '@/core/api/requestBodies';
import { toList } from '@/core/api/normalize';

export const consumerService = {
  async getByFeeder(feederId) {
    const { data } = await http.post(ENDPOINTS.consumer.listByFeeder, consumerListBody(feederId));
    return toList(data);
  },

  async getByNumber(consumerNumber, dtcName) {
    const { data } = await http.post(ENDPOINTS.consumer.byNumber, consumerBody(consumerNumber, dtcName));
    return toList(data)[0] ?? null;
  },

  async update(consumerNumber, fields, image) {
    const form = new FormData();
    CONSUMER_UPDATE_FIELDS.forEach((name) => form.append(name, fields[name] ?? ''));
    if (image) form.append('Image', image, image.name);

    const { data, message } = await http.put(ENDPOINTS.consumer.update, form, {
      params: { ConsumerNumber: consumerNumber },
    });
    return { data, message };
  },
};
