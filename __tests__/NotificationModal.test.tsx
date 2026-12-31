import React from 'react';
import { Modal, ScrollView, StyleSheet, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import NotificationModal from '../src/components/NotificationModal';
import type { Notification } from '../src/components/NotificationModal';
import { theme } from '../src/theme/theme';

let app: ReactTestRenderer.ReactTestRenderer;
const onAction = jest.fn();
const onDismiss = jest.fn();
beforeEach(() => {
  onAction.mockReset();
  onDismiss.mockReset();
});
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app.unmount());
  }
});
const mount = async (notification: Notification | null) => {
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(
      <NotificationModal
        notification={notification}
        onAction={onAction}
        onDismiss={onDismiss}
      />,
    );
  });
};

test('no notification creates no native modal window or hidden actions', async () => {
  await mount(null);
  expect(app.toJSON()).toBeNull();
  expect(app.root.findAllByType(Modal)).toHaveLength(0);
});

test('custom confirmation exposes its title, accessible48dp actions and hardware-back cancellation', async () => {
  await mount({
    title: 'Remove this photo?',
    message: 'Remove it from this inspection?',
    actions: [
      { text: 'Cancel', variant: 'secondary' },
      { text: 'Remove', variant: 'danger' },
    ],
  });
  const modal = app.root.findByType(Modal);
  expect(modal.props.visible).toBe(true);
  expect(modal.props.transparent).toBe(true);
  expect(app.root.findByType(ScrollView).props.accessibilityViewIsModal).toBe(
    true,
  );
  expect(
    app.root
      .findAllByType(Text)
      .some(
        node =>
          node.props.accessibilityRole === 'header' &&
          node.props.children === 'Remove this photo?',
      ),
  ).toBe(true);
  const actions = app.root.findAll(
    node => typeof node.props.onPress === 'function',
  );
  expect(actions.map(node => node.props.accessibilityLabel)).toEqual([
    'Cancel',
    'Remove',
  ]);
  for (const node of actions) {
    const style = StyleSheet.flatten(node.props.style);
    expect(style.minHeight).toBeGreaterThanOrEqual(theme.size.touchTarget);
    expect(style.minWidth).toBeGreaterThanOrEqual(theme.size.touchTarget);
  }
  await ReactTestRenderer.act(async () => actions[1].props.onPress());
  expect(onAction).toHaveBeenCalledWith(1);
  await ReactTestRenderer.act(async () => modal.props.onRequestClose());
  expect(onDismiss).toHaveBeenCalledTimes(1);
});

test('all three unsaved-change actions remain available in scrollable modal content', async () => {
  await mount({
    title: 'Save this inspection?',
    message: 'Save your progress or discard these changes.',
    actions: [
      { text: 'Keep editing', variant: 'secondary' },
      { text: 'Discard', variant: 'danger' },
      { text: 'Save as draft' },
    ],
  });
  const actions = app.root.findAll(
    node => typeof node.props.onPress === 'function',
  );
  expect(actions.map(node => node.props.accessibilityLabel)).toEqual([
    'Keep editing',
    'Discard',
    'Save as draft',
  ]);
  expect(app.root.findByType(ScrollView).props.keyboardShouldPersistTaps).toBe(
    'handled',
  );
  await ReactTestRenderer.act(async () => actions[2].props.onPress());
  expect(onAction).toHaveBeenCalledWith(2);
});

test('success and cleanup warnings use the same acknowledgement presentation', async () => {
  await mount({
    title: 'Changes saved',
    message:
      "Your inspection was saved, but an unused photo file couldn't be removed.",
    icon: 'warning',
    actions: [{ text: 'OK' }],
  });
  expect(
    app.root.findAll(node => typeof node.props.onPress === 'function'),
  ).toHaveLength(1);
  await ReactTestRenderer.act(async () =>
    app.root
      .findAll(node => typeof node.props.onPress === 'function')[0]
      .props.onPress(),
  );
  expect(onAction).toHaveBeenCalledWith(0);
});

test('queued submission information uses the shared blue info icon and accent surface', async () => {
  await mount({
    title: 'Inspection saved on this phone',
    message: 'Waiting to upload. We will try when you are back online.',
    icon: 'info',
    actions: [{ text: 'OK' }],
  });
  const icon = app.root.findByType(Ionicons);
  expect(icon.props.name).toBe('information-circle-outline');
  expect(icon.props.color).toBe(theme.colors.primary);
  expect(icon.props.accessible).toBe(false);
  expect(StyleSheet.flatten(icon.parent?.props.style).backgroundColor).toBe(
    theme.colors.accentSurface,
  );
  await ReactTestRenderer.act(async () =>
    app.root
      .findAll(node => typeof node.props.onPress === 'function')[0]
      .props.onPress(),
  );
  expect(onAction).toHaveBeenCalledWith(0);
  await ReactTestRenderer.act(async () =>
    app.root.findByType(Modal).props.onRequestClose(),
  );
  expect(onDismiss).toHaveBeenCalledTimes(1);
});

test('duplicate visible titles use distinct action keys and keep their selection after reordering', async () => {
  const notification: Notification = {
    title: 'Choose a saved stopwatch session',
    message: 'Choose the session for this inspection.',
    actions: [
      { key: 'session-a', text: 'Site visit' },
      { key: 'session-b', text: 'Site visit' },
    ],
  };
  await mount(notification);
  const actions = app.root.findAll(
    node => typeof node.props.onPress === 'function',
  );
  expect(actions).toHaveLength(2);
  expect(actions.map(node => node.props.accessibilityLabel)).toEqual([
    'Site visit',
    'Site visit',
  ]);
  await ReactTestRenderer.act(async () => actions[0].props.onPress());
  await ReactTestRenderer.act(async () => actions[1].props.onPress());
  expect(onAction.mock.calls).toEqual([[0], [1]]);
  await ReactTestRenderer.act(async () => {
    app.update(
      <NotificationModal
        notification={{
          ...notification,
          actions: [...notification.actions].reverse(),
        }}
        onAction={onAction}
        onDismiss={onDismiss}
      />,
    );
  });
  const reordered = app.root.findAll(
    node => typeof node.props.onPress === 'function',
  );
  expect(reordered[0]).toBe(actions[1]);
  expect(reordered[1]).toBe(actions[0]);
  onAction.mockClear();
  await ReactTestRenderer.act(async () => reordered[0].props.onPress());
  expect(onAction).toHaveBeenCalledWith(0);
});
