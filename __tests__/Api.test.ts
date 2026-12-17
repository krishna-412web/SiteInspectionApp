import { AxiosHeaders } from 'axios';
import type { AxiosAdapter } from 'axios';
import {
  api,
  isConnectionError,
  isInvalidCredentialsError,
  loginUser,
} from '../src/services/Api';
import { getToken } from '../src/handler/Token';
import { loginResponse } from '../testUtils/auth';

jest.mock('../src/handler/Token', () => ({ getToken: jest.fn() }));
const adapter = jest.fn<ReturnType<AxiosAdapter>, Parameters<AxiosAdapter>>();

beforeEach(() => {
  jest.mocked(getToken).mockReset().mockResolvedValue('test-token');
  adapter.mockReset().mockImplementation(async config => ({
    config,
    data: { ...loginResponse, refreshToken: 'not-retained' },
    headers: {},
    status: 200,
    statusText: 'OK',
  }));
  api.defaults.adapter = adapter;
});

test('uses one configured client and posts exact credentials without attaching an old token', async () => {
  expect(api.defaults.baseURL).toBe('https://dummyjson.com');
  expect(api.defaults.timeout).toBe(10000);
  await expect(loginUser('testworker', ' unchanged ')).resolves.toEqual(
    loginResponse,
  );
  const config = adapter.mock.calls[0][0];
  expect(config.url).toBe('/auth/login');
  expect(JSON.parse(config.data)).toEqual({
    username: 'testworker',
    password: ' unchanged ',
  });
  expect(
    AxiosHeaders.from(config.headers).get('Authorization'),
  ).toBeUndefined();
  expect(getToken).not.toHaveBeenCalled();
});

test.each(['/products', '/auth/me'])(
  'does not automatically read Keychain or inject Authorization for %s',
  async url => {
    await api.get(url);
    expect(
      AxiosHeaders.from(adapter.mock.calls[0][0].headers).get('Authorization'),
    ).toBeUndefined();
    expect(getToken).not.toHaveBeenCalled();
  },
);

test('preserves an Authorization header explicitly supplied by the caller', async () => {
  await api.get('/auth/me', {
    headers: { Authorization: 'Bearer caller-supplied-token' },
  });
  expect(
    AxiosHeaders.from(adapter.mock.calls[0][0].headers).get('Authorization'),
  ).toBe('Bearer caller-supplied-token');
  expect(getToken).not.toHaveBeenCalled();
});

test.each([
  { accessToken: 'token' },
  { ...loginResponse, id: '1' },
  { ...loginResponse, accessToken: '' },
  { ...loginResponse, image: null },
])('rejects an invalid login body without exposing it', async body => {
  adapter.mockImplementationOnce(async config => ({
    config,
    data: body,
    headers: {},
    status: 200,
    statusText: 'OK',
  }));
  await expect(loginUser('testworker', 'password')).rejects.toThrow(
    'Invalid login response.',
  );
});

test('classifies 400 uniformly and distinguishes connection/server errors', () => {
  const invalid = { isAxiosError: true, response: { status: 400 } };
  const offline = { isAxiosError: true, code: 'ERR_NETWORK' };
  expect(isInvalidCredentialsError(invalid)).toBe(true);
  expect(isConnectionError(invalid)).toBe(false);
  expect(isConnectionError(offline)).toBe(true);
  expect(
    isConnectionError({ isAxiosError: true, response: { status: 503 } }),
  ).toBe(true);
  expect(isInvalidCredentialsError(new Error('local'))).toBe(false);
  expect(isConnectionError(new Error('invalid body'))).toBe(false);
});
