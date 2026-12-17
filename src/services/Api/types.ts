import type { User } from '../../types/User';

export type LoginResponse = User & {
  accessToken: string;
};
