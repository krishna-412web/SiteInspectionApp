import React from 'react';
import { Modal, ScrollView, StyleSheet, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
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
