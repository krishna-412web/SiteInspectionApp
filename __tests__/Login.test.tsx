import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import Login from '../src/modules/Login';
import {
  isConnectionError,
  isInvalidCredentialsError,
  loginUser,
} from '../src/services/Api';
import type { LoginResponse } from '../src/services/Api/types';
import { deferred, loginResponse, user } from '../testUtils/auth';

const mockSignIn = jest.fn();
jest.mock('../src/services/Context/AuthContext', () => ({
  useAuth: () => ({ signIn: mockSignIn, restoreError: null }),
}));
jest.mock('../src/services/Api', () => ({
  loginUser: jest.fn(),
  isInvalidCredentialsError: jest.fn(),
  isConnectionError: jest.fn(),
}));
let app: ReactTestRenderer.ReactTestRenderer;

beforeEach(async () => {
  mockSignIn.mockReset().mockResolvedValue(undefined);
  jest.mocked(loginUser).mockReset().mockResolvedValue(loginResponse);
  jest.mocked(isInvalidCredentialsError).mockReset().mockReturnValue(false);
  jest.mocked(isConnectionError).mockReset().mockReturnValue(false);
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<Login />);
  });
});
afterEach(async () => {
  await ReactTestRenderer.act(async () => app.unmount());
});
function input(label: string) {
  return app.root
    .findAllByType(TextInput)
    .find(node => node.props.accessibilityLabel === label)!;
}
function button(label = 'Log in') {
  return app.root.findAll(
    node =>
      node.props.accessibilityLabel === label &&
      typeof node.props.onPress === 'function',
  )[0];
}
function hasText(value: string) {
  return app.root
    .findAllByType(Text)
    .some(node => node.props.children === value);
}
async function enter(username = ' testworker ', password = ' unchanged ') {
  await ReactTestRenderer.act(async () => {
    input('Username').props.onChangeText(username);
    input('Password').props.onChangeText(password);
  });
}

test('starts empty, disables capitalization/autocorrect and masks the password', () => {
  expect(input('Username').props.value).toBe('');
  expect(input('Username').props.placeholder).toBe('Username');
  expect(JSON.stringify(app.toJSON())).not.toMatch(
    /Practice users|dummyjson\.com|emilyspass/,
  );
  expect(input('Password').props.value).toBe('');
  expect(input('Username').props.autoCapitalize).toBe('none');
  expect(input('Username').props.autoCorrect).toBe(false);
  expect(input('Password').props.secureTextEntry).toBe(true);
});

test('eye toggle changes visibility without changing the typed password', async () => {
  await enter();
  await ReactTestRenderer.act(async () =>
    button('Show password').props.onPress(),
  );
  expect(input('Password').props.secureTextEntry).toBe(false);
  expect(input('Password').props.value).toBe(' unchanged ');
  await ReactTestRenderer.act(async () =>
    button('Hide password').props.onPress(),
  );
  expect(input('Password').props.secureTextEntry).toBe(true);
});

test.each([
  ['', '', true, true],
  ['   ', 'x', true, false],
  ['worker', ' \n ', false, true],
] as const)(
  'checks both fields before calling the API (%s)',
  async (username, password, usernameInvalid, passwordInvalid) => {
    await enter(username, password);
    await ReactTestRenderer.act(async () => button().props.onPress());
    expect(hasText('Enter your username')).toBe(usernameInvalid);
    expect(hasText('Enter your password')).toBe(passwordInvalid);
    expect(loginUser).not.toHaveBeenCalled();
    expect(mockSignIn).not.toHaveBeenCalled();
  },
);

test('trims the username, preserves password bytes and sends the whitelisted user to context', async () => {
  await enter();
  await ReactTestRenderer.act(async () => button().props.onPress());
  expect(loginUser).toHaveBeenCalledWith('testworker', ' unchanged ');
  expect(mockSignIn).toHaveBeenCalledWith(user, 'test-access-token');
});

test('pending HTTP and persistence keep the spinner/disabled controls and reject same-tick double taps', async () => {
  const request = deferred<LoginResponse>();
  const saved = deferred<void>();
  jest.mocked(loginUser).mockReturnValueOnce(request.promise);
  mockSignIn.mockReturnValueOnce(saved.promise);
  await enter();
  let submission!: Promise<void>;
  await ReactTestRenderer.act(async () => {
    submission = button().props.onPress();
    button().props.onPress();
  });
  expect(loginUser).toHaveBeenCalledTimes(1);
  expect(button().props.disabled).toBe(true);
  expect(input('Username').props.editable).toBe(false);
  expect(input('Password').props.editable).toBe(false);
  expect(button('Show password').props.disabled).toBe(true);
  expect(app.root.findAllByType(ActivityIndicator)).toHaveLength(1);
  await ReactTestRenderer.act(async () => request.resolve(loginResponse));
  expect(mockSignIn).toHaveBeenCalledTimes(1);
  expect(button().props.disabled).toBe(true);
  await ReactTestRenderer.act(async () => {
    saved.resolve();
    await submission;
  });
  expect(button().props.disabled).toBe(false);
});

test('HTTP400 shows one credential message and never starts persistence', async () => {
  jest.mocked(loginUser).mockRejectedValueOnce(new Error('bad credentials'));
  jest.mocked(isInvalidCredentialsError).mockReturnValue(true);
  await enter();
  await ReactTestRenderer.act(async () => button().props.onPress());
  expect(hasText('Username or password is wrong')).toBe(true);
  expect(mockSignIn).not.toHaveBeenCalled();
  expect(input('Password').props.value).toBe('');
  expect(input('Username').props.value).toBe(' testworker ');
});

test('network failure shows the exact no-signal box and clears after editing', async () => {
  jest.mocked(loginUser).mockRejectedValueOnce(new Error('network'));
  jest.mocked(isConnectionError).mockReturnValueOnce(true);
  await enter();
  await ReactTestRenderer.act(async () => button().props.onPress());
  expect(
    hasText("Can't reach the server. Check your internet connection."),
  ).toBe(true);
  expect(input('Password').props.value).toBe(' unchanged ');
  await enter('retry-worker', 'password');
  expect(
    hasText("Can't reach the server. Check your internet connection."),
  ).toBe(false);
});

test('failed persistence stays on Login and permits retry', async () => {
  mockSignIn.mockRejectedValueOnce(new Error('native storage'));
  await enter();
  await ReactTestRenderer.act(async () => button().props.onPress());
  expect(hasText("Couldn't save your login. Please try again.")).toBe(true);
  expect(input('Password').props.value).toBe(' unchanged ');
  await ReactTestRenderer.act(async () => button().props.onPress());
  expect(mockSignIn).toHaveBeenCalledTimes(2);
});

test('a response after unmount does not persist the abandoned login', async () => {
  const request = deferred<LoginResponse>();
  jest.mocked(loginUser).mockReturnValueOnce(request.promise);
  await enter();
  let submission!: Promise<void>;
  await ReactTestRenderer.act(async () => {
    submission = button().props.onPress();
  });
  await ReactTestRenderer.act(async () => app.unmount());
  await ReactTestRenderer.act(async () => {
    request.resolve(loginResponse);
    await submission;
  });
  expect(mockSignIn).not.toHaveBeenCalled();
});

test('invalid fields have the required red outline and clear their own errors when edited', async () => {
  await ReactTestRenderer.act(async () => button().props.onPress());
  expect(StyleSheet.flatten(input('Username').props.style).borderColor).toBe(
    '#B91C1C',
  );
  expect(
    StyleSheet.flatten(input('Password').parent!.props.style).borderColor,
  ).toBe('#B91C1C');
  await enter('worker', 'password');
  expect(hasText('Enter your username')).toBe(false);
  expect(hasText('Enter your password')).toBe(false);
  expect(StyleSheet.flatten(input('Username').props.style).borderColor).toBe(
    '#E3E7ED',
  );
});

test('failed auth never logs the password, token or request/response objects', async () => {
  const log = jest.spyOn(console, 'log');
  const warn = jest.spyOn(console, 'warn');
  const error = jest.spyOn(console, 'error');
  const failure = {
    config: { data: 'synthetic-password' },
    response: { accessToken: 'synthetic-token' },
  };
  try {
    jest.mocked(loginUser).mockRejectedValueOnce(failure);
    await enter('worker', 'synthetic-password');
    await ReactTestRenderer.act(async () => button().props.onPress());
    for (const spy of [log, warn, error]) {
      expect(JSON.stringify(spy.mock.calls)).not.toMatch(
        /synthetic-password|synthetic-token/,
      );
    }
  } finally {
    log.mockRestore();
    warn.mockRestore();
    error.mockRestore();
  }
});
