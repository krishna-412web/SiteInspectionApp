import { AxiosHeaders } from 'axios';
import type { AxiosAdapter } from 'axios';
import {
  api,
  isConnectionError,
  isInvalidCredentialsError,
  loginUser,
  uploadInspection,
} from '../src/services/Api';
import { getToken } from '../src/handler/Token';
import { submitted } from '../testUtils/inspections';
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

test('practice upload sends a summary without private file paths, token or photo bytes and accepts a matching acknowledgment', async () => {
  adapter.mockImplementationOnce(async config => ({
    config,
    data: { id: 252, userId: submitted.userId, title: submitted.site },
    headers: {},
    status: 201,
    statusText: 'Created',
  }));
  const controller = new AbortController();
  await expect(uploadInspection(submitted, controller.signal)).resolves.toEqual(
    { id: 252 },
  );
  const config = adapter.mock.calls[0][0];
  expect(config.url).toBe('/posts/add');
  expect(config.signal).toBe(controller.signal);
  const payload = JSON.parse(config.data);
  expect(payload).toMatchObject({ title: submitted.site, userId: 1 });
  expect(JSON.parse(payload.body)).toEqual({
    inspectionId: submitted.id,
    site: submitted.site,
    safe: false,
    photoCount: 1,
    updatedAt: submitted.updatedAt,
  });
  expect(config.data).not.toContain('/documents');
  expect(getToken).not.toHaveBeenCalled();
});
test.each([
  { id: 0, userId: 1, title: submitted.site },
  { id: 252, userId: 2, title: submitted.site },
  { id: 252, userId: 1, title: 'Wrong record' },
])(
  'invalid upload acknowledgment is never reported as Uploaded: %p',
  async data => {
    adapter.mockImplementationOnce(async config => ({
      config,
      data,
      headers: {},
      status: 201,
      statusText: 'Created',
    }));
    await expect(uploadInspection(submitted)).rejects.toThrow(
      'Invalid upload response.',
    );
  },
);

test('upload includes optional inspection seconds without attaching a stopwatch session or private paths', async () => {
  adapter.mockImplementationOnce(async config => ({
    config,
    data: { id: 252, userId: submitted.userId, title: submitted.site },
    headers: {},
    status: 201,
    statusText: 'Created',
  }));
  await uploadInspection({ ...submitted, timeTakenSeconds: 3723 });
  expect(
    JSON.parse(JSON.parse(adapter.mock.calls[0][0].data).body),
  ).toMatchObject({ timeTakenSeconds: 3723 });
});
