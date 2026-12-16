import type { User } from '../src/types/User';
import type { LoginResponse } from '../src/services/Api/types';

export const user: User = {
  id: 1,
  firstName: 'Test',
  lastName: 'Worker',
  username: 'testworker',
  email: 'test@example.invalid',
  image: 'https://example.invalid/avatar.png',
};

export const otherUser: User = { ...user, id: 2, username: 'otherworker' };
export const loginResponse: LoginResponse = {
  ...user,
  accessToken: 'test-access-token',
};

export function deferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
