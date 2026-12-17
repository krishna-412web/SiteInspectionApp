import React from 'react';
import { ActivityIndicator, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import * as Keychain from 'react-native-keychain';
import App from '../App';
import Login from '../src/modules/Login';
import Home from '../src/modules/Home';
import Profile from '../src/modules/Profile';
import TabStack from '../src/services/Navigation/TabStack';
import { loginUser } from '../src/services/Api';
import { getSavedUser, saveUser } from '../src/handler/Storage';
import { saveToken } from '../src/handler/Token';
import { deferred, loginResponse, user } from '../testUtils/auth';

jest.mock('../src/services/Api', () => ({
  loginUser: jest.fn(),
  isInvalidCredentialsError: jest.fn(() => false),
  isConnectionError: jest.fn(() => false),
}));
let app: ReactTestRenderer.ReactTestRenderer;
beforeEach(() => {
  jest.mocked(loginUser).mockReset();
});
async function mount() {
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<App />);
  });
}
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app.unmount());
  }
});
function button(label: string) {
  return app.root.findAll(
    node =>
      node.props.accessibilityLabel === label &&
      typeof node.props.onPress === 'function',
  )[0];
}

test('session bootstrap shows the logo and activity indicator until checks finish', async () => {
  const restored = deferred<false>();
  jest
    .mocked(Keychain.getGenericPassword)
    .mockReturnValueOnce(restored.promise);
  await mount();
  expect(
    app.root.findAll(node => node.props.accessibilityLabel === 'SiteCheck logo')
      .length,
  ).toBeGreaterThan(0);
  expect(app.root.findByType(ActivityIndicator).props.accessibilityLabel).toBe(
    'Checking saved login',
  );
  expect(app.root.findAllByType(Login)).toHaveLength(0);
  expect(app.root.findAllByType(TabStack)).toHaveLength(0);
  await ReactTestRenderer.act(async () => restored.resolve(false));
  expect(app.root.findAllByType(ActivityIndicator)).toHaveLength(0);
  expect(app.root.findAllByType(Login)).toHaveLength(1);
  expect(app.root.findAllByType(TabStack)).toHaveLength(0);
});

test('matching saved credentials open Home directly after restoration', async () => {
  saveUser(user);
  await saveToken('token');
  await mount();
  expect(app.root.findAllByType(Login)).toHaveLength(0);
  expect(app.root.findAllByType(Home)).toHaveLength(1);
});

test('login changes the auth tree to Home and logout returns to Login without navigate calls', async () => {
  jest.mocked(loginUser).mockResolvedValueOnce(loginResponse);
  await mount();
  const fields = app.root.findAllByType(TextInput);
  await ReactTestRenderer.act(async () => {
    fields
      .find(node => node.props.accessibilityLabel === 'Username')!
      .props.onChangeText('testworker');
    fields
      .find(node => node.props.accessibilityLabel === 'Password')!
      .props.onChangeText('test-password');
  });
  await ReactTestRenderer.act(async () => button('Log in').props.onPress());
  expect(app.root.findAllByType(Login)).toHaveLength(0);
  expect(app.root.findAllByType(Home)).toHaveLength(1);
  expect(getSavedUser()).toEqual(user);
  await ReactTestRenderer.act(async () =>
    button('Profile tab').props.onPress({ preventDefault: jest.fn() }),
  );
  expect(app.root.findAllByType(Profile)).toHaveLength(1);
  await ReactTestRenderer.act(async () => button('Log out').props.onPress());
  expect(app.root.findAllByType(Login)).toHaveLength(1);
  expect(app.root.findAllByType(TabStack)).toHaveLength(0);
  expect(getSavedUser()).toBeNull();
});
