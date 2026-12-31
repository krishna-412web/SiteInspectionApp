import React from 'react';
import {
  Dimensions,
  Keyboard,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import type { KeyboardEvent } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import StopwatchPicker from '../src/components/StopwatchPicker';
import type { StopwatchPickerState } from '../src/components/StopwatchPicker';
import { theme } from '../src/theme/theme';
import styles from '../src/components/StopwatchPicker/style';
import type { StopwatchSession } from '../src/types/Stopwatch';

const sessions: StopwatchSession[] = Array.from({ length: 5 }, (_, index) => ({
  id: `session-${index}`,
  userId: 1,
  title: index < 2 ? 'Site visit' : `Inspection ${index}`,
  elapsedMs: (index + 1) * 61000,
  startedAt: '2026-12-24T08:00:00.000Z',
  stoppedAt: '2026-12-24T09:00:00.000Z',
  savedAt: '2026-12-24T09:01:00.000Z',
}));
const onSelect = jest.fn();
const onClose = jest.fn();
const onRetry = jest.fn();
let app: ReactTestRenderer.ReactTestRenderer;
const originalWindow = Dimensions.get('window');
const originalScreen = Dimensions.get('screen');
const resize = (height: number, fontScale = 1) => {
  const size = { width: 390, height, scale: 1, fontScale };
  Dimensions.set({ window: size, screen: size });
};
const mount = async (
  picker: StopwatchPickerState | null = { sessions, error: null },
) => {
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(
      <StopwatchPicker
        picker={picker}
        onSelect={onSelect}
        onClose={onClose}
        onRetry={onRetry}
      />,
    );
  });
};
const actions = () =>
  app.root.findAll(
    node =>
      node.props.accessibilityRole === 'button' &&
      typeof node.props.onPress === 'function',
  );
const action = (label: string) =>
  actions().find(
    node =>
      node.props.accessibilityLabel === label ||
      node.props.accessibilityLabel?.startsWith(`${label} · Started at `),
  )!;
const text = () =>
  app.root.findAllByType(Text).map(node => node.props.children);
const listHeight = () =>
  StyleSheet.flatten(app.root.findByType(FlashList).parent!.props.style).height;
const measure = async (headerHeight: number, footerHeight: number) => {
  await ReactTestRenderer.act(async () => {
    app.root
      .findAllByType(ScrollView)
      .find(node => node.props.contentContainerStyle === styles.headerContent)!
      .props.onLayout({
        nativeEvent: { layout: { height: headerHeight } },
      });
    action('Cancel').parent!.props.onLayout({
      nativeEvent: { layout: { height: footerHeight } },
    });
  });
};

beforeEach(() => {
  onSelect.mockReset();
  onClose.mockReset();
  onRetry.mockReset();
  resize(800);
  jest.mocked(useSafeAreaInsets).mockReturnValue({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  });
});
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app.unmount());
  }
  Dimensions.set({ window: originalWindow, screen: originalScreen });
  jest.restoreAllMocks();
});

test('a closed picker creates no native modal or hidden controls', async () => {
  await mount(null);
  expect(app.toJSON()).toBeNull();
  expect(app.root.findAllByType(Modal)).toHaveLength(0);
  expect(onSelect).not.toHaveBeenCalled();
});

test('one FlashList keeps every session and stable owner/id keys; a row returns only its ID', async () => {
  const data = [
    ...sessions,
    { ...sessions[0], userId: 2, title: 'Another owner' },
  ];
  await mount({ sessions: data, error: null });
  const list = app.root.findByType(FlashList);
  expect(app.root.findAllByType(FlashList)).toHaveLength(1);
  expect(list.props.data).toBe(data);
  expect(list.props.showsVerticalScrollIndicator).toBe(true);
  expect(list.props.keyboardShouldPersistTaps).toBe('handled');
  expect(data.map(list.props.keyExtractor)).toEqual([
    '1:session-0',
    '1:session-1',
    '1:session-2',
    '1:session-3',
    '1:session-4',
    '2:session-0',
  ]);
  expect([...data].reverse().map(list.props.keyExtractor)).toEqual(
    data.map(list.props.keyExtractor).reverse(),
  );
  const row = action('Site visit · 00:02:02');
  expect(row).toBeDefined();
  expect(
    row.findAllByType(Text).filter(node => node.props.numberOfLines === 1),
  ).toHaveLength(4);
  await ReactTestRenderer.act(async () => row.props.onPress());
  expect(onSelect.mock.calls).toEqual([['session-1']]);
  expect(onClose).not.toHaveBeenCalled();
  expect(data).toEqual([
    ...sessions,
    { ...sessions[0], userId: 2, title: 'Another owner' },
  ]);
});

test('the accessible fade dialog supports Cancel and Android Back without selecting', async () => {
  await mount();
  const modal = app.root.findByType(Modal);
  expect(modal.props.transparent).toBe(true);
  expect(modal.props.animationType).toBe('fade');
  expect(modal.props.visible).toBe(true);
  expect(
    app.root.findByProps({ accessibilityViewIsModal: true }),
  ).toBeDefined();
  expect(
    app.root
      .findAllByType(Text)
      .some(
        node =>
          node.props.accessibilityRole === 'header' &&
          node.props.children === 'Use a saved stopwatch',
      ),
  ).toBe(true);
  await ReactTestRenderer.act(async () => modal.props.onRequestClose());
  await ReactTestRenderer.act(async () => action('Cancel').props.onPress());
  expect(onClose).toHaveBeenCalledTimes(2);
  expect(onSelect).not.toHaveBeenCalled();
  expect(onRetry).not.toHaveBeenCalled();
  for (const button of actions()) {
    const style = StyleSheet.flatten(button.props.style);
    expect(style.minHeight).toBeGreaterThanOrEqual(theme.size.touchTarget);
    expect(style.minWidth).toBeGreaterThanOrEqual(theme.size.touchTarget);
  }
});

test('empty history explains where to save a session and offers Retry plus Cancel', async () => {
  await mount({ sessions: [], error: null });
  expect(app.root.findAllByType(FlashList)).toHaveLength(0);
  expect(text()).toContain('No saved stopwatch sessions');
  expect(text()).toContain(
    'Save a session in More → Stopwatch, then try again.',
  );
  expect(actions().map(node => node.props.accessibilityLabel)).toEqual([
    'Try again',
    'Cancel',
  ]);
  await ReactTestRenderer.act(async () => action('Try again').props.onPress());
  expect(onRetry).toHaveBeenCalledTimes(1);
  expect(onSelect).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
});

test('an error hides stale sessions and announces a retryable alert', async () => {
  const error = "Couldn't read your saved stopwatch sessions.";
  await mount({ sessions, error });
  expect(app.root.findAllByType(FlashList)).toHaveLength(0);
  expect(
    app.root
      .findAllByType(Text)
      .some(
        node =>
          node.props.accessibilityRole === 'alert' &&
          node.props.children === error,
      ),
  ).toBe(true);
  expect(text()).not.toContain('No saved stopwatch sessions');
  await ReactTestRenderer.act(async () => action('Try again').props.onPress());
  expect(onRetry).toHaveBeenCalledTimes(1);
  expect(onSelect).not.toHaveBeenCalled();
  expect(action('Cancel')).toBeDefined();
});

test('at normal font size the viewport holds exactly three128dp rows without truncating data', async () => {
  await mount();
  await measure(110, 80);
  expect(listHeight()).toBe(384);
  expect(app.root.findByType(FlashList).props.data).toHaveLength(5);
  expect(
    StyleSheet.flatten(action('Site visit · 00:01:01').props.style).height,
  ).toBe(128);
});

test.each([1, 2])(
  'only %i saved sessions use only the necessary row height',
  async count => {
    await mount({ sessions: sessions.slice(0, count), error: null });
    await measure(110, 80);
    expect(listHeight()).toBe(128 * count);
  },
);

test('a short screen subtracts safe areas and measured header/footer while the list can shrink', async () => {
  resize(360);
  jest.mocked(useSafeAreaInsets).mockReturnValue({
    top: 24,
    bottom: 24,
    left: 0,
    right: 0,
  });
  await mount();
  await measure(100, 80);
  const available = 360 - 24 - 24 - theme.spacing.section * 2;
  expect(listHeight()).toBe(available - 100 - 80 - 2);
  const listStyle = StyleSheet.flatten(
    app.root.findByType(FlashList).parent!.props.style,
  );
  expect(listStyle.flexShrink).toBe(1);
  expect(listStyle.minHeight).toBe(0);
  expect(
    StyleSheet.flatten(
      app.root.findByProps({ accessibilityViewIsModal: true }).props.style,
    ).maxHeight,
  ).toBe(available);
  expect(
    StyleSheet.flatten(action('Cancel').parent!.props.style).flexShrink,
  ).toBe(0);
  await ReactTestRenderer.act(async () => resize(280));
  expect(listHeight()).toBe(Math.max(0, available - 80 - 100 - 80 - 2));
  expect(action('Cancel')).toBeDefined();
});

test('large fonts scale row height and preserve three full rows when space permits', async () => {
  resize(1200, 1.75);
  await mount();
  await measure(180, 100);
  expect(listHeight()).toBe(672);
  expect(
    StyleSheet.flatten(action('Site visit · 00:01:01').props.style).height,
  ).toBe(224);
});

test('small font preferences do not reduce the normal row or touch-target height', async () => {
  resize(800, 0.8);
  await mount();
  await measure(110, 80);
  expect(listHeight()).toBe(384);
  expect(
    StyleSheet.flatten(action('Site visit · 00:01:01').props.style).height,
  ).toBe(128);
});

const search = async (value: string) => {
  await ReactTestRenderer.act(async () =>
    app.root.findByType(TextInput).props.onChangeText(value),
  );
};
const update = async (picker: StopwatchPickerState | null) => {
  await ReactTestRenderer.act(async () =>
    app.update(
      <StopwatchPicker
        picker={picker}
        onSelect={onSelect}
        onClose={onClose}
        onRetry={onRetry}
      />,
    ),
  );
};

test('rows expose first-start and latest-end local timestamps alongside title and duration', async () => {
  await mount();
  const row = action('Site visit · 00:01:01');
  const lines = row
    .findAllByType(Text)
    .filter(node => node.props.numberOfLines === 1);
  const started = new Date(sessions[0].startedAt).toLocaleString();
  const ended = new Date(sessions[0].stoppedAt).toLocaleString();
  expect(
    lines.map(node => React.Children.toArray(node.props.children).join('')),
  ).toEqual([
    'Site visit',
    '00:01:01',
    `Started at ${started}`,
    `Ended at ${ended}`,
  ]);
  expect(row.props.accessibilityLabel).toContain(
    `Started at ${started} · Ended at ${ended}`,
  );
  const lineHeights = lines.map(
    node => StyleSheet.flatten(node.props.style).lineHeight,
  );
  const rowStyle = StyleSheet.flatten(row.props.style);
  expect(rowStyle.height).toBeGreaterThanOrEqual(
    lineHeights.reduce((total, line) => total + line, 0) +
      theme.spacing.xs * 3 +
      theme.spacing.lg * 2,
  );
});

test('search trims query, matches title substrings case-insensitively and selects original IDs after filtering', async () => {
  await mount();
  const before = JSON.stringify(sessions);
  const input = app.root.findByType(TextInput);
  expect(input.props.autoFocus).not.toBe(true);
  expect(input.props.autoCorrect).toBe(false);
  expect(input.props.accessibilityLabel).toBe('Search saved stopwatch titles');
  await search('   PECTION 3   ');
  const list = app.root.findByType(FlashList);
  expect(list.props.data).toEqual([sessions[3]]);
  expect(list.props.keyExtractor(list.props.data[0])).toBe('1:session-3');
  await ReactTestRenderer.act(async () =>
    action('Inspection 3 · 00:04:04').props.onPress(),
  );
  expect(onSelect).toHaveBeenCalledWith('session-3');
  expect(JSON.stringify(sessions)).toBe(before);
  await measure(170, 80);
  expect(listHeight()).toBe(128);
  await search('   ');
  expect(app.root.findByType(FlashList).props.data).toEqual(sessions);
});

test('no matches differs from no history or read errors and Clear restores all rows without reopening', async () => {
  await mount();
  await search('00:01:01');
  expect(app.root.findAllByType(FlashList)).toHaveLength(0);
  expect(text()).toContain(
    'No matching sessions. Try another title or clear the search.',
  );
  expect(text()).not.toContain('No saved stopwatch sessions');
  expect(action('Try again')).toBeUndefined();
  expect(action('Cancel')).toBeDefined();
  await ReactTestRenderer.act(async () =>
    action('Clear search').props.onPress(),
  );
  expect(app.root.findByType(TextInput).props.value).toBe('');
  expect(app.root.findByType(FlashList).props.data).toEqual(sessions);
  expect(onRetry).not.toHaveBeenCalled();
});

test('ordinary rerenders and same-owner refresh preserve typing, close/reopen and owner switches clear it', async () => {
  await mount();
  await search('inspection');
  await update({ sessions: [...sessions], error: null });
  expect(app.root.findByType(TextInput).props.value).toBe('inspection');
  await update({
    sessions: [
      { ...sessions[0], id: 'new-same-owner', title: 'Inspection new' },
    ],
    error: null,
  });
  expect(app.root.findByType(TextInput).props.value).toBe('inspection');
  await update(null);
  await update({ sessions, error: null });
  expect(app.root.findByType(TextInput).props.value).toBe('');
  await search('not Michael');
  await update({
    sessions: [{ ...sessions[0], userId: 2, title: 'Michael' }],
    error: null,
  });
  expect(app.root.findByType(TextInput).props.value).toBe('');
  expect(app.root.findByType(FlashList).props.data[0].title).toBe('Michael');
});

test('a read error during search hides stale rows and no-matches copy, then Retry recovery resets empty-owner query', async () => {
  await mount();
  await search('no-match');
  await update({ sessions: [], error: 'Read failed. Try again.' });
  expect(text()).toContain('Read failed. Try again.');
  expect(text()).not.toContain(
    'No matching sessions. Try another title or clear the search.',
  );
  expect(app.root.findAllByType(TextInput)).toHaveLength(0);
  expect(app.root.findAllByType(FlashList)).toHaveLength(0);
  await ReactTestRenderer.act(async () => action('Try again').props.onPress());
  expect(onRetry).toHaveBeenCalledTimes(1);
  await update({ sessions, error: null });
  expect(app.root.findByType(TextInput).props.value).toBe('');
  expect(app.root.findByType(FlashList).props.data).toEqual(sessions);
});

test('keyboard bounds keep list and fixed Cancel above the frame, avoid double resize subtraction and remove listeners on close', async () => {
  const callbacks = new Map<string, (event: KeyboardEvent) => void>();
  const remove = jest.fn();
  jest.spyOn(Keyboard, 'metrics').mockReturnValue(undefined);
  jest.spyOn(Keyboard, 'addListener').mockImplementation((event, listener) => {
    callbacks.set(event, listener);
    return { remove };
  });
  await mount();
  await measure(170, 80);
  const show = callbacks.get('keyboardDidShow')!;
  expect(show).toBeDefined();
  await ReactTestRenderer.act(async () =>
    show({
      endCoordinates: { screenY: 500, screenX: 0, width: 390, height: 300 },
    } as KeyboardEvent),
  );
  const available = 500 - theme.spacing.section * 2;
  expect(listHeight()).toBe(available - 170 - 80 - 2);
  expect(
    StyleSheet.flatten(action('Cancel').parent!.props.style).flexShrink,
  ).toBe(0);
  const header = app.root
    .findAllByType(ScrollView)
    .find(node => node.props.contentContainerStyle === styles.headerContent)!;
  expect(header.props.keyboardShouldPersistTaps).toBe('handled');
  expect(StyleSheet.flatten(header.props.style).maxHeight).toBe(
    (available - 80 - 2) / 2,
  );
  await ReactTestRenderer.act(async () => resize(500));
  expect(listHeight()).toBe(available - 170 - 80 - 2);
  await ReactTestRenderer.act(async () =>
    callbacks.get('keyboardDidHide')!({} as KeyboardEvent),
  );
  await ReactTestRenderer.act(async () => resize(800));
  expect(listHeight()).toBe(384);
  await update(null);
  expect(remove).toHaveBeenCalledTimes(2);
});
