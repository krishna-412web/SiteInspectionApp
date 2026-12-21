import React from 'react';
import { ActivityIndicator, FlatList, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import * as Keychain from 'react-native-keychain';
import App from '../App';
import Login from '../src/modules/Login';
import Home from '../src/modules/Home';
import Profile from '../src/modules/Profile';
import NotificationModal from '../src/components/NotificationModal';
import InspectionList from '../src/modules/InspectionList';
import InspectionRow from '../src/components/InspectionRow';
import ChecklistForm from '../src/modules/ChecklistForm';
import { launchImageLibrary } from 'react-native-image-picker';
import { unlink } from '@dr.pogodin/react-native-fs';
import StaticVariables from '../src/preference/StaticVariables';
import { readInspections } from '../src/handler/Inspection';
import TabStack from '../src/services/Navigation/TabStack';
import { loginUser } from '../src/services/Api';
import { getSavedUser, saveUser, storage } from '../src/handler/Storage';
import { getToken, saveToken } from '../src/handler/Token';
import { deferred, loginResponse, otherUser, user } from '../testUtils/auth';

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
const button = (label: string) => {
  const node =
    app.root.findAll(
      candidate =>
        candidate.props.accessibilityLabel === label &&
        typeof candidate.props.onPress === 'function',
    )[0] ??
    app.root
      .findAll(control => typeof control.props.onPress === 'function')
      .find(candidate =>
        candidate
          .findAllByType(Text)
          .some(
            text =>
              typeof text.props.children === 'string' &&
              text.props.children.includes(label),
          ),
      );
  if (!node) {
    throw new Error('Missing action: ' + label);
  }
  return node;
};
const press = async (label: string) => {
  await ReactTestRenderer.act(async () =>
    button(label).props.onPress({ preventDefault: jest.fn() }),
  );
};
const confirmLogout = async () => {
  await ReactTestRenderer.act(async () =>
    app.root
      .findByType(NotificationModal)
      .findAll(control => typeof control.props.onPress === 'function')
      .find(node => node.props.accessibilityLabel === 'Log out')!
      .props.onPress(),
  );
};
const loginAs = async (username: string) => {
  await ReactTestRenderer.act(async () => {
    const fields = app.root.findAllByType(TextInput);
    fields
      .find(node => node.props.accessibilityLabel === 'Username')!
      .props.onChangeText(username);
    fields
      .find(node => node.props.accessibilityLabel === 'Password')!
      .props.onChangeText('test-password');
  });
  await press('Log in');
};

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
  expect(app.root.findAllByType(Login)).toHaveLength(0);
  expect(getSavedUser()).toEqual(user);
  await confirmLogout();
  expect(app.root.findAllByType(Login)).toHaveLength(1);
  expect(app.root.findAllByType(TabStack)).toHaveLength(0);
  expect(getSavedUser()).toBeNull();
});

test('confirmed logout preserves a UI-created draft/photo while the next user sees an empty list', async () => {
  const emily = {
    ...user,
    username: 'emilys',
    firstName: 'Emily',
    lastName: 'Johnson',
  };
  const michael = {
    ...otherUser,
    username: 'michaelw',
    firstName: 'Michael',
    lastName: 'Williams',
  };
  jest
    .mocked(loginUser)
    .mockResolvedValueOnce({ ...emily, accessToken: 'emily-token' })
    .mockResolvedValueOnce({ ...michael, accessToken: 'michael-token' })
    .mockResolvedValueOnce({ ...emily, accessToken: 'emily-return-token' });
  await mount();
  await loginAs('emilys');
  await press('Start new inspection');
  await ReactTestRenderer.act(async () =>
    app.root
      .findByType(ChecklistForm)
      .findAllByType(TextInput)
      .find(node => node.props.accessibilityLabel === 'Site')!
      .props.onChangeText('Emily retained draft'),
  );
  jest.mocked(launchImageLibrary).mockResolvedValueOnce({
    assets: [{ uri: 'file:///cache/site.jpg', fileName: 'site.jpg' }],
  });
  await press('From gallery');
  await press('Save as draft');
  await press('OK');
  const records = readInspections(emily.id);
  expect(records).toHaveLength(1);
  expect(records[0].photos).toHaveLength(1);
  const saved = storage.getString(StaticVariables.STORAGE_KEY_INSPECTIONS);
  await press('Profile tab');
  await press('Log out');
  await ReactTestRenderer.act(async () =>
    app.root
      .findByType(NotificationModal)
      .findAll(control => typeof control.props.onPress === 'function')
      .find(node => node.props.accessibilityLabel === 'Cancel')!
      .props.onPress(),
  );
  expect(getSavedUser()).toEqual(emily);
  await expect(getToken()).resolves.toBe('emily-token');
  expect(storage.getString(StaticVariables.STORAGE_KEY_INSPECTIONS)).toBe(
    saved,
  );
  await press('Log out');
  await confirmLogout();
  expect(getSavedUser()).toBeNull();
  await expect(getToken()).resolves.toBeNull();
  expect(app.root.findAllByType(Profile)).toHaveLength(0);
  expect(storage.getString(StaticVariables.STORAGE_KEY_INSPECTIONS)).toBe(
    saved,
  );
  await loginAs('michaelw');
  expect(app.root.findByType(Home).findByType(FlatList).props.data).toEqual([]);
  await press('Inspections tab');
  expect(
    app.root.findByType(InspectionList).findAllByType(InspectionRow),
  ).toHaveLength(0);
  expect(readInspections(michael.id)).toEqual([]);
  await press('Profile tab');
  await press('Log out');
  await confirmLogout();
  await loginAs('emilys');
  expect(app.root.findByType(Home).findByType(FlatList).props.data).toEqual(
    records,
  );
  await press('Inspections tab');
  expect(
    app.root.findByType(InspectionList).findByType(InspectionRow).props
      .inspection,
  ).toEqual(records[0]);
  expect(storage.getString(StaticVariables.STORAGE_KEY_INSPECTIONS)).toBe(
    saved,
  );
  expect(unlink).not.toHaveBeenCalled();
  expect(storage.clearAll).not.toHaveBeenCalled();
});
