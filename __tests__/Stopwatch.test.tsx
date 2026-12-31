import React from 'react';
import type { ComponentProps } from 'react';
import { AppState, FlatList, StyleSheet, Text, TextInput } from 'react-native';
import type { AppStateStatus } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import Stopwatch from '../src/modules/Stopwatch';
import stopwatchReducer, {
  start,
} from '../src/modules/Stopwatch/stopwatchSlice';
import { theme } from '../src/theme/theme';
import NotificationModal from '../src/components/NotificationModal';
import { storage } from '../src/handler/Storage';
import {
  readStopwatchSessions,
  saveStopwatchSession,
} from '../src/handler/Stopwatch';
import { useAuth } from '../src/services/Context/AuthContext';
import { createStopwatchPersistence } from '../src/services/Store/stopwatch';
import { user, otherUser } from '../testUtils/auth';
jest.mock('../src/services/Context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

type Routes = { Timer: undefined; Away: undefined };
const Stack = createNativeStackNavigator<Routes>();
const createStore = (userId = user.id) => {
  const persistence = createStopwatchPersistence(userId);
  const reducer = combineReducers({
    stopwatch: stopwatchReducer,
    inspections: (state = { marker: 'unchanged' }) => state,
  });
  return configureStore({
    reducer,
    preloadedState: {
      ...reducer(undefined, { type: 'init' }),
      stopwatch: persistence.initialState,
    },
    middleware: defaults => defaults().concat(persistence.middleware),
  });
};
const appStateDescriptor = Object.getOwnPropertyDescriptor(
  AppState,
  'currentState',
)!;
let app: ReactTestRenderer.ReactTestRenderer | undefined;
let store: ReturnType<typeof createStore>;
let navigation: ReturnType<typeof createNavigationContainerRef<Routes>>;
let listeners: Set<(state: AppStateStatus) => void>;
const goBack = jest.fn();
const screenProps = {
  navigation: { goBack },
} as unknown as ComponentProps<typeof Stopwatch>;
const Away = () => <Text>Away from stopwatch</Text>;

beforeEach(() => {
  jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate'] });
  jest.setSystemTime(new Date('2026-12-24T10:00:00Z'));
  store = createStore();
  navigation = createNavigationContainerRef<Routes>();
  listeners = new Set();
  goBack.mockReset();
  jest.mocked(useAuth).mockReturnValue({ user } as ReturnType<typeof useAuth>);
  Object.defineProperty(AppState, 'currentState', {
    configurable: true,
    value: 'active',
  });
  jest
    .spyOn(AppState, 'addEventListener')
    .mockImplementation((type, listener) => {
      const change = listener as (state: AppStateStatus) => void;
      if (type === 'change') {
        listeners.add(change);
      }
      return { remove: () => listeners.delete(change) };
    });
  jest.spyOn(globalThis, 'setInterval');
  jest.spyOn(globalThis, 'clearInterval');
});

afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app!.unmount());
    app = undefined;
  }
  jest.restoreAllMocks();
  jest.useRealTimers();
  Object.defineProperty(AppState, 'currentState', appStateDescriptor);
});

const mount = async () => {
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(
      <Provider store={store}>
        <NavigationContainer ref={navigation}>
          <Stack.Navigator
            screenOptions={{ headerShown: false, animation: 'none' }}
          >
            <Stack.Screen name="Timer">
              {() => <Stopwatch {...screenProps} />}
            </Stack.Screen>
            <Stack.Screen name="Away" component={Away} />
          </Stack.Navigator>
        </NavigationContainer>
      </Provider>,
    );
  });
};

const button = (label: string) =>
  app!.root.findAll(
    item =>
      typeof item.props.onPress === 'function' &&
      item.props.accessibilityLabel === label,
  )[0];

const press = async (label: string) => {
  const target = button(label);
  expect(target).toBeDefined();
  expect(target.props.disabled).not.toBe(true);
  await ReactTestRenderer.act(async () => target.props.onPress());
};

const modalAction = async (index: number) => {
  await ReactTestRenderer.act(async () =>
    app!.root.findByType(NotificationModal).props.onAction(index),
  );
};
const title = async (value: string) => {
  await ReactTestRenderer.act(async () =>
    app!.root.findByType(TextInput).props.onChangeText(value),
  );
};
const text = () =>
  app!.root
    .findAllByType(Text)
    .map(item => item.props.children)
    .flat(Infinity)
    .join(' ');
const displayedTime = () =>
  app!.root
    .findAllByType(Text)
    .find(item => item.props.accessibilityLabel?.startsWith('Elapsed time '))!
    .props.children;

const advance = async (milliseconds: number) => {
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(milliseconds);
  });
};

const changeAppState = async (state: AppStateStatus) => {
  await ReactTestRenderer.act(async () => {
    Object.defineProperty(AppState, 'currentState', { value: state });
    for (const listener of [...listeners]) {
      listener(state);
    }
  });
};

const lastDisplayInterval = () => {
  const calls = jest.mocked(globalThis.setInterval).mock.calls;
  const index = calls.map(call => call[1]).lastIndexOf(250);
  expect(index).toBeGreaterThanOrEqual(0);
  return jest.mocked(globalThis.setInterval).mock.results[index].value;
};

test('initial screen offers Start and a disabled Reset with themed 48dp actions', async () => {
  await mount();
  expect(displayedTime()).toBe('00:00:00');
  expect(button('Start stopwatch')).toBeDefined();
  expect(button('Reset stopwatch').props.disabled).toBe(true);
  for (const label of ['Go back', 'Start stopwatch', 'Reset stopwatch']) {
    const target = button(label);
    const style = StyleSheet.flatten(
      typeof target.props.style === 'function'
        ? target.props.style({ pressed: false })
        : target.props.style,
    );
    expect(style.minHeight).toBeGreaterThanOrEqual(theme.size.touchTarget);
    expect(style.minWidth).toBeGreaterThanOrEqual(theme.size.touchTarget);
  }
  expect(
    jest
      .mocked(globalThis.setInterval)
      .mock.calls.filter(call => call[1] === 250),
  ).toHaveLength(0);
});

test('Start, Pause, Resume and Reset change the real Redux timer without changing inspections', async () => {
  const inspections = store.getState().inspections;
  await mount();
  await press('Start stopwatch');
  const running = store.getState().stopwatch;
  await advance(2000);
  expect(displayedTime()).toBe('00:00:02');
  expect(store.getState().stopwatch).toBe(running);
  await press('Stop stopwatch');
  expect(store.getState().stopwatch).toMatchObject({
    elapsedMs: 2000,
    startedAt: null,
    stoppedAt: Date.now(),
    firstStartedAt: Date.now() - 2000,
  });
  await advance(5000);
  expect(displayedTime()).toBe('00:00:02');
  await press('Resume stopwatch');
  await advance(3000);
  await press('Stop stopwatch');
  expect(displayedTime()).toBe('00:00:05');
  await press('Reset stopwatch');
  await modalAction(1);
  expect(displayedTime()).toBe('00:00:00');
  expect(button('Start stopwatch')).toBeDefined();
  expect(store.getState().inspections).toBe(inspections);
});

test('Reset also stops a running stopwatch and clears its display interval', async () => {
  await mount();
  await press('Start stopwatch');
  const interval = lastDisplayInterval();
  await advance(1000);
  await press('Reset stopwatch');
  await modalAction(1);
  expect(globalThis.clearInterval).toHaveBeenCalledWith(interval);
  await advance(5000);
  expect(displayedTime()).toBe('00:00:00');
  expect(store.getState().stopwatch.startedAt).toBeNull();
});

test('blur stops display work; returning to the focused screen catches up from timestamps', async () => {
  await mount();
  await press('Start stopwatch');
  const interval = lastDisplayInterval();
  await advance(1000);
  await ReactTestRenderer.act(async () => navigation.navigate('Away'));
  expect(globalThis.clearInterval).toHaveBeenCalledWith(interval);
  await advance(60000);
  expect(store.getState().stopwatch.elapsedMs).toBe(0);
  await ReactTestRenderer.act(async () => navigation.goBack());
  expect(displayedTime()).toBe('00:01:01');
  await press('Stop stopwatch');
  expect(store.getState().stopwatch.elapsedMs).toBe(61000);
});

test('background stops the interval without pausing; foreground includes time spent away', async () => {
  await mount();
  await press('Start stopwatch');
  const interval = lastDisplayInterval();
  await advance(1000);
  await changeAppState('background');
  expect(globalThis.clearInterval).toHaveBeenCalledWith(interval);
  await advance(120000);
  expect(displayedTime()).toBe('00:00:01');
  expect(store.getState().stopwatch.startedAt).not.toBeNull();
  await changeAppState('active');
  expect(displayedTime()).toBe('00:02:01');
  await press('Stop stopwatch');
  expect(store.getState().stopwatch.elapsedMs).toBe(121000);
});

test('an already running timer opened in the background waits for active focus to tick', async () => {
  store.dispatch(start({ now: Date.now() - 5000, id: 'existing' }));
  Object.defineProperty(AppState, 'currentState', { value: 'background' });
  await mount();
  expect(displayedTime()).toBe('00:00:05');
  expect(
    jest
      .mocked(globalThis.setInterval)
      .mock.calls.filter(call => call[1] === 250),
  ).toHaveLength(0);
  await advance(10000);
  await changeAppState('active');
  expect(displayedTime()).toBe('00:00:15');
});

test('unmount removes listeners and interval; remounting the same store retains elapsed time', async () => {
  await mount();
  await press('Start stopwatch');
  const interval = lastDisplayInterval();
  await advance(1000);
  await ReactTestRenderer.act(async () => app!.unmount());
  app = undefined;
  expect(globalThis.clearInterval).toHaveBeenCalledWith(interval);
  expect(listeners.size).toBe(0);
  await advance(9000);
  await mount();
  expect(displayedTime()).toBe('00:00:10');
});

test('a new session store restores a running stopwatch and Back uses stack navigation', async () => {
  await mount();
  await press('Start stopwatch');
  await advance(4000);
  await press('Go back');
  expect(goBack).toHaveBeenCalledTimes(1);
  await ReactTestRenderer.act(async () => app!.unmount());
  app = undefined;
  store = createStore();
  navigation = createNavigationContainerRef<Routes>();
  await mount();
  expect(displayedTime()).toBe('00:00:04');
  expect(button('Stop stopwatch')).toBeDefined();
});

test('empty title blocks Save without stopping a running timer; a real title clears the error', async () => {
  await mount();
  await press('Start stopwatch');
  await advance(1500);
  await title('   ');
  await press('Save session');
  expect(text()).toContain('Enter a session title');
  expect(store.getState().stopwatch.startedAt).not.toBeNull();
  expect(readStopwatchSessions(1)).toEqual([]);
  await title('Block A walk-through');
  expect(text()).not.toContain('Enter a session title');
});

test('Save stops/captures a running session, stores its owner/ID/title/times, then acknowledges and resets once', async () => {
  await mount();
  await title('  Block A walk-through  ');
  await press('Start stopwatch');
  const active = store.getState().stopwatch;
  await advance(2500);
  await press('Save session');
  const history = readStopwatchSessions(1);
  expect(history).toHaveLength(1);
  expect(history[0]).toMatchObject({
    id: active.id,
    userId: 1,
    title: 'Block A walk-through',
    elapsedMs: 2500,
    startedAt: new Date(active.firstStartedAt!).toISOString(),
    stoppedAt: new Date(Date.now()).toISOString(),
  });
  expect(store.getState().stopwatch.startedAt).toBeNull();
  expect(app!.root.findByType(NotificationModal).props.notification.title).toBe(
    'Session saved',
  );
  const finish = app!.root.findByType(NotificationModal).props.onAction;
  await ReactTestRenderer.act(async () => {
    finish(0);
    finish(0);
  });
  expect(readStopwatchSessions(1)).toHaveLength(1);
  expect(store.getState().stopwatch).toMatchObject({
    id: null,
    title: '',
    elapsedMs: 0,
  });
  expect(text()).toContain('Block A walk-through');
  expect(text()).toContain('Session ID:');
  expect(text()).toContain(active.id);
});

test('saving an already stopped run retains its actual stop time and excludes a pause gap', async () => {
  await mount();
  await title('Pause-aware task');
  await press('Start stopwatch');
  const startedAt = Date.now();
  await advance(2000);
  await press('Stop stopwatch');
  await advance(10000);
  await press('Resume stopwatch');
  await advance(3000);
  await press('Stop stopwatch');
  const stoppedAt = Date.now();
  await advance(20000);
  await press('Save session');
  expect(readStopwatchSessions(1)[0]).toMatchObject({
    elapsedMs: 5000,
    startedAt: new Date(startedAt).toISOString(),
    stoppedAt: new Date(stoppedAt).toISOString(),
  });
});

test('Reset asks first, Cancel preserves the run, confirm clears only unsaved state', async () => {
  saveStopwatchSession(1, {
    id: 'kept',
    userId: 1,
    title: 'Earlier task',
    elapsedMs: 1000,
    startedAt: new Date(Date.now() - 2000).toISOString(),
    stoppedAt: new Date(Date.now() - 1000).toISOString(),
  });
  await mount();
  await title('Unsaved');
  await press('Start stopwatch');
  await advance(1000);
  await press('Reset stopwatch');
  expect(app!.root.findByType(NotificationModal).props.notification.title).toBe(
    'Reset stopwatch?',
  );
  await modalAction(0);
  expect(store.getState().stopwatch.title).toBe('Unsaved');
  expect(store.getState().stopwatch.startedAt).not.toBeNull();
  await press('Reset stopwatch');
  await modalAction(1);
  expect(store.getState().stopwatch.id).toBeNull();
  expect(readStopwatchSessions(1)[0].title).toBe('Earlier task');
});

test('save failure keeps the stopped run/title for retry and never reports success', async () => {
  await mount();
  await title('Retry task');
  await press('Start stopwatch');
  await advance(2000);
  const id = store.getState().stopwatch.id;
  jest
    .mocked(storage.set)
    .mockImplementationOnce(jest.mocked(storage.set).getMockImplementation()!)
    .mockImplementationOnce(() => {
      throw new Error('disk full');
    });
  await press('Save session');
  expect(text()).toContain("Couldn't save this session");
  expect(app!.root.findByType(NotificationModal).props.notification).toBeNull();
  expect(store.getState().stopwatch).toMatchObject({
    id,
    title: 'Retry task',
    elapsedMs: 2000,
    startedAt: null,
  });
  await advance(5000);
  await press('Save session');
  expect(readStopwatchSessions(1)).toHaveLength(1);
  expect(readStopwatchSessions(1)[0]).toMatchObject({ id, elapsedMs: 2000 });
});

test('reopening restores saved history independently of the active store; another user sees only their own list', async () => {
  const record = {
    id: 'same-id',
    title: 'Emily task',
    elapsedMs: 5000,
    startedAt: new Date(Date.now() - 10000).toISOString(),
    stoppedAt: new Date(Date.now() - 5000).toISOString(),
  };
  saveStopwatchSession(1, { ...record, userId: 1 });
  saveStopwatchSession(otherUser.id, {
    ...record,
    userId: otherUser.id,
    title: 'Michael task',
  });
  await mount();
  expect(app!.root.findByType(FlatList).props.data[0].title).toBe('Emily task');
  await ReactTestRenderer.act(async () => app!.unmount());
  app = undefined;
  store = createStore(otherUser.id);
  navigation = createNavigationContainerRef<Routes>();
  jest
    .mocked(useAuth)
    .mockReturnValue({ user: otherUser } as ReturnType<typeof useAuth>);
  await mount();
  expect(
    app!.root
      .findByType(FlatList)
      .props.data.map((savedRun: { title: string }) => savedRun.title),
  ).toEqual(['Michael task']);
  expect(readStopwatchSessions(1)[0].title).toBe('Emily task');
});

test('broken history blocks saves without discarding bytes and Retry can recover', async () => {
  storage.set('stopwatchSessions', '{broken');
  await mount();
  expect(text()).toContain("Couldn't read your saved sessions");
  await title('New task');
  await press('Start stopwatch');
  expect(button('Save session').props.disabled).toBe(true);
  expect(storage.getString('stopwatchSessions')).toBe('{broken');
  storage.set('stopwatchSessions', '[]');
  await press('Retry saved sessions');
  expect(button('Save session').props.disabled).toBe(false);
  await advance(1000);
  await press('Save session');
  expect(readStopwatchSessions(1)).toHaveLength(1);
});

test('unsaved title and first start survive navigation; stale saved-modal action after unmount has no effect', async () => {
  await mount();
  await title('Keep title');
  await press('Start stopwatch');
  const started = store.getState().stopwatch.firstStartedAt;
  await ReactTestRenderer.act(async () => navigation.navigate('Away'));
  await advance(5000);
  await ReactTestRenderer.act(async () => navigation.goBack());
  expect(app!.root.findByType(TextInput).props.value).toBe('Keep title');
  expect(store.getState().stopwatch.firstStartedAt).toBe(started);
  await press('Save session');
  const finish = app!.root.findByType(NotificationModal).props.onAction;
  const before = store.getState().stopwatch;
  await ReactTestRenderer.act(async () => app!.unmount());
  app = undefined;
  await ReactTestRenderer.act(async () => finish(0));
  expect(store.getState().stopwatch).toBe(before);
  expect(readStopwatchSessions(1)).toHaveLength(1);
});

test('a stale Reset callback cannot consume a later success modal or leave the timer locked', async () => {
  await mount();
  await title('Task');
  await press('Start stopwatch');
  await advance(1000);
  await press('Reset stopwatch');
  const oldReset = app!.root.findByType(NotificationModal).props.onAction;
  await modalAction(0);
  await press('Save session');
  await ReactTestRenderer.act(async () => oldReset(1));
  expect(app!.root.findByType(NotificationModal).props.notification.title).toBe(
    'Session saved',
  );
  await modalAction(0);
  expect(store.getState().stopwatch.id).toBeNull();
  await press('Start stopwatch');
  expect(store.getState().stopwatch.id).not.toBeNull();
});

test('Reset can discard a title entered before starting but Save still needs a run', async () => {
  await mount();
  await title('Not started yet');
  expect(button('Reset stopwatch').props.disabled).toBe(false);
  expect(button('Save session').props.disabled).toBe(true);
  await press('Reset stopwatch');
  await modalAction(1);
  expect(app!.root.findByType(TextInput).props.value).toBe('');
  expect(store.getState().stopwatch.id).toBeNull();
  expect(readStopwatchSessions(1)).toEqual([]);
});

test('restarting restores stopped elapsed time/title and never counts closed time while stopped', async () => {
  await mount();
  await title('Stopped before close');
  await press('Start stopwatch');
  await advance(2000);
  await press('Stop stopwatch');
  const first = store.getState().stopwatch.firstStartedAt;
  await ReactTestRenderer.act(async () => app!.unmount());
  app = undefined;
  await advance(60000);
  store = createStore();
  navigation = createNavigationContainerRef<Routes>();
  await mount();
  expect(displayedTime()).toBe('00:00:02');
  expect(app!.root.findByType(TextInput).props.value).toBe(
    'Stopped before close',
  );
  expect(store.getState().stopwatch.firstStartedAt).toBe(first);
  expect(button('Resume stopwatch')).toBeDefined();
});

test('a failed durable Stop prevents Save and Retry reloads the accepted running state', async () => {
  await mount();
  await title('Do not claim a save');
  await press('Start stopwatch');
  await advance(2000);
  jest.mocked(storage.set).mockImplementationOnce(() => {
    throw new Error('current key write failed');
  });
  await press('Save session');
  expect(readStopwatchSessions(1)).toEqual([]);
  expect(store.getState().stopwatch.startedAt).not.toBeNull();
  expect(store.getState().stopwatch.storageError).toBeTruthy();
  expect(button('Save session').props.disabled).toBe(true);
  await press('Retry current stopwatch');
  expect(store.getState().stopwatch.storageError).toBeNull();
  await press('Save session');
  expect(readStopwatchSessions(1)).toHaveLength(1);
});

test('saving then killing before success acknowledgment restores history without resuming the completed run', async () => {
  await mount();
  await title('Completed before kill');
  await press('Start stopwatch');
  await advance(2000);
  await press('Save session');
  expect(readStopwatchSessions(1)).toHaveLength(1);
  await ReactTestRenderer.act(async () => app!.unmount());
  app = undefined;
  await advance(60000);
  store = createStore();
  navigation = createNavigationContainerRef<Routes>();
  await mount();
  expect(displayedTime()).toBe('00:00:00');
  expect(store.getState().stopwatch.id).toBeNull();
  expect(app!.root.findByType(FlatList).props.data[0].title).toBe(
    'Completed before kill',
  );
});

test('a broken current key is preserved and edits are blocked until an explicit successful Retry', async () => {
  storage.set('currentStopwatch', '{broken');
  store = createStore();
  await mount();
  expect(text()).toContain("Couldn't restore your current stopwatch");
  expect(button('Start stopwatch').props.disabled).toBe(true);
  expect(storage.getString('currentStopwatch')).toBe('{broken');
  storage.set('currentStopwatch', '[]');
  await press('Retry current stopwatch');
  expect(button('Start stopwatch').props.disabled).toBe(false);
});

test('same-store screen remount revalidates saved history and cannot resume a completed run', async () => {
  await mount();
  await title('Saved before screen recreation');
  await press('Start stopwatch');
  await advance(2000);
  await press('Save session');
  const id = readStopwatchSessions(1)[0].id;
  await ReactTestRenderer.act(async () => app!.unmount());
  app = undefined;
  navigation = createNavigationContainerRef<Routes>();
  await mount();
  expect(store.getState().stopwatch.id).toBeNull();
  expect(button('Start stopwatch')).toBeDefined();
  expect(readStopwatchSessions(1)).toHaveLength(1);
  expect(readStopwatchSessions(1)[0].id).toBe(id);
});

test.each(['Block A', 'block a', '  BLOCK A  '])(
  'a duplicate title %p rejects Save before stopping or writing current progress',
  async duplicate => {
    saveStopwatchSession(1, {
      id: 'saved-run',
      userId: 1,
      title: 'Block A',
      elapsedMs: 1000,
      startedAt: new Date(Date.now() - 2000).toISOString(),
      stoppedAt: new Date(Date.now() - 1000).toISOString(),
    });
    await mount();
    await title(duplicate);
    await press('Start stopwatch');
    await advance(2000);
    const before = store.getState().stopwatch;
    const current = storage.getString('currentStopwatch');
    const history = storage.getString('stopwatchSessions');
    jest.mocked(storage.set).mockClear();
    await press('Save session');
    expect(text()).toContain(
      'You already have a saved session with this title. Choose another title.',
    );
    expect(store.getState().stopwatch).toBe(before);
    expect(storage.set).not.toHaveBeenCalled();
    expect(storage.getString('currentStopwatch')).toBe(current);
    expect(storage.getString('stopwatchSessions')).toBe(history);
    expect(
      app!.root.findByType(NotificationModal).props.notification,
    ).toBeNull();
    await title('  bLoCk A  ');
    expect(text()).toContain('Choose another title.');
    await title('Block B');
    expect(text()).not.toContain('Choose another title.');
    await advance(1000);
    await press('Save session');
    expect(
      readStopwatchSessions(1).find(item => item.title === 'Block B')
        ?.elapsedMs,
    ).toBe(3000);
  },
);

test('Save checks history changed after screen load and preserves the running timer on a new collision', async () => {
  await mount();
  await title('New external title');
  await press('Start stopwatch');
  await advance(1000);
  saveStopwatchSession(1, {
    id: 'external-run',
    userId: 1,
    title: 'new EXTERNAL title',
    elapsedMs: 1000,
    startedAt: new Date(Date.now() - 2000).toISOString(),
    stoppedAt: new Date(Date.now() - 1000).toISOString(),
  });
  const before = store.getState().stopwatch;
  jest.mocked(storage.set).mockClear();
  await press('Save session');
  expect(store.getState().stopwatch).toBe(before);
  expect(storage.set).not.toHaveBeenCalled();
  expect(text()).toContain('Choose another title.');
  await title(' NEW external TITLE ');
  expect(text()).toContain('Choose another title.');
});

test('a later corrupt history read is a save failure rather than a title error and cannot stop or write the run', async () => {
  await mount();
  await title('Valid task');
  await press('Start stopwatch');
  storage.set('stopwatchSessions', '{broken');
  const before = store.getState().stopwatch;
  jest.mocked(storage.set).mockClear();
  await press('Save session');
  expect(store.getState().stopwatch).toBe(before);
  expect(storage.set).not.toHaveBeenCalled();
  expect(storage.getString('stopwatchSessions')).toBe('{broken');
  expect(text()).toContain("Couldn't save this session");
  expect(text()).not.toContain('Choose another title.');
  expect(text()).not.toContain('Enter a session title');
});
