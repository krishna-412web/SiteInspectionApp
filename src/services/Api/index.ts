import axios from 'axios';
import ConfigSettings from '../../preference/ConfigSettings';
import { getToken } from '../../handler/Token';
import { getUser } from '../../types/User';
import type { LoginResponse } from './types';

export const api = axios.create({
  baseURL: ConfigSettings.baseUrl,
  timeout: 10000,
});

api.interceptors.request.use(async config => {
  if (config.url !== '/auth/login') {
    const saved = await getToken();
    if (saved) {
      config.headers.set('Authorization', `Bearer ${saved.token}`);
    }
  }
  return config;
});

export async function loginUser(
  username: string,
  password: string,
): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', {
    username,
    password,
  });
  const user = getUser(data);
  if (
    !user ||
    typeof data.accessToken !== 'string' ||
    !data.accessToken.trim()
  ) {
    throw new Error('Invalid login response.');
  }
  return { ...user, accessToken: data.accessToken };
}

export const isInvalidCredentialsError = (error: unknown): boolean =>
  axios.isAxiosError(error) && error.response?.status === 400;

export const isConnectionError = (error: unknown): boolean =>
  axios.isAxiosError(error) &&
  (!error.response || error.response.status >= 500);
