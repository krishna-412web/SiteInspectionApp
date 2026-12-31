import axios from 'axios';
import ConfigSettings from '../../preference/ConfigSettings';
import { getUser } from '../../types/User';
import type { LoginResponse } from './types';
import type { Inspection } from '../../types/Inspection';

export const api = axios.create({
  baseURL: ConfigSettings.baseUrl,
  timeout: 10000,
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

export const uploadInspection = async (
  inspection: Inspection,
  signal?: AbortSignal,
): Promise<{ id: number }> => {
  const { data } = await api.post(
    '/posts/add',
    {
      title: inspection.site,
      userId: inspection.userId,
      body: JSON.stringify({
        inspectionId: inspection.id,
        site: inspection.site,
        safe: inspection.safe,
        photoCount: inspection.photos.length,
        updatedAt: inspection.updatedAt,
        ...(inspection.timeTakenSeconds === undefined
          ? {}
          : { timeTakenSeconds: inspection.timeTakenSeconds }),
      }),
    },
    { signal },
  );
  if (
    !data ||
    !Number.isSafeInteger(data.id) ||
    data.id <= 0 ||
    data.userId !== inspection.userId ||
    data.title !== inspection.site
  ) {
    throw new Error('Invalid upload response.');
  }
  return { id: data.id };
};
