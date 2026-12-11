import { http } from '@/core/api/httpClient';
import { ENDPOINTS } from '@/core/api/endpoints';
import { loginBody } from '@/core/api/requestBodies';

export const authService = {
  async login(credentials) {
    const { data, message } = await http.post(ENDPOINTS.auth.login, loginBody(credentials));
    if (!data?.token) throw new Error(message || 'Invalid user ID or password');
    return {
      token: data.token,
      message,
      user: {
        id: data.userId != null ? String(data.userId) : '',
        name: data.userName ?? '',
        role: data.userRole ?? '',
        mobile: data.mobileNo != null ? String(data.mobileNo) : '',
        image: data.user_Image ?? '',
      },
    };
  },
};
