import React from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  StyleSheet,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ReactTestRenderer from 'react-test-renderer';
import { version } from '../package.json';
import Profile from '../src/modules/Profile';
import NotificationModal from '../src/components/NotificationModal';
import type { User } from '../src/types/User';
import { theme } from '../src/theme/theme';
import { deferred, user } from '../testUtils/auth';

let mockUser: User = user;
const mockSignOut = jest.fn();
jest.mock('../src/services/Context/AuthContext', () => ({
  useAuth: () => ({ user: mockUser, signOut: mockSignOut }),
}));
let app: ReactTestRenderer.ReactTestRenderer | undefined;
const mount = async (profile: User = user) => {
  mockUser = profile;
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<Profile />);
  });
};
const button = () =>
  app!.root
    .findAll(node => typeof node.props.onPress === 'function')
    .find(node => node.props.accessibilityLabel === 'Log out')!;
const action = (label: string) =>
  app!.root
    .findByType(NotificationModal)
    .findAll(node => typeof node.props.onPress === 'function')
    .find(node => node.props.accessibilityLabel === label)!;
const hasText = (value: string) =>
  app!.root.findAllByType(Text).some(node => node.props.children === value);
const ask = async () => {
  await ReactTestRenderer.act(async () => button().props.onPress());
};
const answer = async (label: string) => {
  await ReactTestRenderer.act(async () => action(label).props.onPress());
};
beforeEach(() => {
  mockUser = user;
  mockSignOut.mockReset().mockResolvedValue(undefined);
});
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app!.unmount());
    app = undefined;
  }
});

test('shows the authenticated identity, circular remote image, app version and login provider', async () => {
  await mount();
  expect(hasText('Test Worker')).toBe(true);
  expect(hasText(user.email)).toBe(true);
  expect(hasText('APP')).toBe(true);
  expect(hasText('Version')).toBe(true);
  expect(hasText(version)).toBe(true);
  expect(hasText('dummyjson.com')).toBe(true);
  const image = app!.root.findByType(Image);
  expect(image.props.source).toEqual({ uri: user.image });
  expect(image.props.accessibilityLabel).toBe("Test Worker's profile photo");
  const circle = StyleSheet.flatten(image.parent!.props.style);
  expect(circle.width).toBe(circle.height);
  expect(circle.borderRadius).toBe(theme.radius.round);
  expect(app!.root.findByType(SafeAreaView).props.edges).toEqual([
    'top',
    'left',
    'right',
  ]);
  const logoutStyle = StyleSheet.flatten(
    button().props.style({ pressed: false }),
  );
  expect(logoutStyle.minHeight).toBeGreaterThanOrEqual(48);
  expect(logoutStyle.borderColor).toBe(theme.colors.danger);
  expect(mockSignOut).not.toHaveBeenCalled();
});

test.each(['', '   '])(
  'uses initials when the saved image URL is blank (%s)',
  async image => {
    await mount({ ...user, image });
    expect(app!.root.findAllByType(Image)).toHaveLength(0);
    expect(hasText('TW')).toBe(true);
  },
);

test('image loading failure falls back to initials and a different image URL can load', async () => {
  await mount();
  await ReactTestRenderer.act(async () =>
    app!.root.findByType(Image).props.onError(),
  );
  expect(hasText('TW')).toBe(true);
  expect(app!.root.findAllByType(Image)).toHaveLength(0);
  mockUser = { ...user, image: 'https://example.invalid/new-avatar.png' };
  await ReactTestRenderer.act(async () => app!.update(<Profile />));
  expect(app!.root.findByType(Image).props.source.uri).toBe(mockUser.image);
});

test('initials trim names, uppercase letters and fall back to username when names are empty', async () => {
  await mount({
    ...user,
    firstName: ' emily ',
    lastName: ' johnson ',
    image: '',
  });
  expect(hasText('EJ')).toBe(true);
  mockUser = { ...user, firstName: '', lastName: '', image: '' };
  await ReactTestRenderer.act(async () => app!.update(<Profile />));
  expect(hasText('T')).toBe(true);
  expect(hasText(user.username)).toBe(true);
});

test('the first tap only opens the shared themed confirmation with a red Log out action', async () => {
  await mount();
  await ask();
  expect(hasText('Log out?')).toBe(true);
  expect(app!.root.findByType(Modal).props.visible).toBe(true);
  expect(mockSignOut).not.toHaveBeenCalled();
  const confirmStyle = StyleSheet.flatten(action('Log out').props.style);
  expect(confirmStyle.backgroundColor).toBe(theme.colors.danger);
  expect(confirmStyle.minHeight).toBeGreaterThanOrEqual(48);
  expect(confirmStyle.minWidth).toBeGreaterThanOrEqual(48);
});

test.each(['Cancel', 'Android Back'])(
  '%s closes the question without touching the session',
  async choice => {
    await mount();
    await ask();
    const staleConfirm = action('Log out').props.onPress;
    if (choice === 'Cancel') {
      await answer('Cancel');
    } else {
      await ReactTestRenderer.act(async () =>
        app!.root.findByType(Modal).props.onRequestClose(),
      );
    }
    expect(app!.root.findAllByType(Modal)).toHaveLength(0);
    await ReactTestRenderer.act(async () => staleConfirm());
    expect(mockSignOut).not.toHaveBeenCalled();
    expect(hasText('Test Worker')).toBe(true);
  },
);

test('confirmation is consumed once; logout remains locked until the async operation finishes', async () => {
  await mount();
  const pending = deferred<void>();
  mockSignOut.mockReturnValueOnce(pending.promise);
  await ask();
  const confirm = action('Log out').props.onPress;
  const askAgain = button().props.onPress;
  let operation!: Promise<void>;
  await ReactTestRenderer.act(async () => {
    operation = confirm();
    confirm();
    askAgain();
  });
  expect(mockSignOut).toHaveBeenCalledTimes(1);
  expect(app!.root.findAllByType(Modal)).toHaveLength(0);
  expect(button().props.disabled).toBe(true);
  expect(app!.root.findByType(ActivityIndicator).props.accessibilityLabel).toBe(
    'Logging out',
  );
  await ReactTestRenderer.act(async () => {
    pending.resolve();
    await operation;
  });
  expect(button().props.disabled).toBe(false);
});

test('failed logout shows a friendly error and requires a new confirmation before retry', async () => {
  await mount();
  mockSignOut.mockRejectedValueOnce(new Error('native storage'));
  await ask();
  await answer('Log out');
  expect(hasText("Couldn't log out. Please try again.")).toBe(true);
  expect(hasText('Test Worker')).toBe(true);
  expect(button().props.disabled).toBe(false);
  await ask();
  expect(mockSignOut).toHaveBeenCalledTimes(1);
  await answer('Log out');
  expect(mockSignOut).toHaveBeenCalledTimes(2);
  expect(hasText("Couldn't log out. Please try again.")).toBe(false);
});

test('confirmation callbacks captured before unmount cannot start logout', async () => {
  await mount();
  await ask();
  const confirm = action('Log out').props.onPress;
  await ReactTestRenderer.act(async () => app!.unmount());
  app = undefined;
  await ReactTestRenderer.act(async () => confirm());
  expect(mockSignOut).not.toHaveBeenCalled();
});

test('a logout finishing after unmount does not restart actions or reopen a dialog', async () => {
  await mount();
  const pending = deferred<void>();
  mockSignOut.mockReturnValueOnce(pending.promise);
  await ask();
  const confirm = action('Log out').props.onPress;
  let operation!: Promise<void>;
  await ReactTestRenderer.act(async () => {
    operation = confirm();
  });
  await ReactTestRenderer.act(async () => app!.unmount());
  app = undefined;
  await ReactTestRenderer.act(async () => {
    pending.reject(new Error('late failure'));
    await operation;
    confirm();
  });
  expect(mockSignOut).toHaveBeenCalledTimes(1);
});
