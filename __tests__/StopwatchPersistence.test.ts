import { configureStore } from '@reduxjs/toolkit';
import { storage } from '../src/handler/Storage';
import {
  readCurrentStopwatch,
  readStopwatchSessions,
  saveStopwatchSession,
} from '../src/handler/Stopwatch';
import reducer, {
  getElapsedMilliseconds,
  pause,
  reloadCurrent,
  reset,
  setTitle,
  start,
} from '../src/modules/Stopwatch/stopwatchSlice';
import { createStopwatchPersistence } from '../src/services/Store/stopwatch';

const makeStore = (userId = 1) => {
  const persistence = createStopwatchPersistence(userId);
  const store = configureStore({
    reducer: { stopwatch: reducer },
    preloadedState: { stopwatch: persistence.initialState },
    middleware: defaults => defaults().concat(persistence.middleware),
  });
  return { store, close: persistence.close };
};

test('Start/title are durable immediately; a new store resumes running elapsed after simulated process death without tick writes', () => {
  const first = makeStore();
  first.store.dispatch(start({ now: 1000, id: 'run' }));
  first.store.dispatch(setTitle('Unfinished site task'));
  const writes = jest.mocked(storage.set).mock.calls.length;
  expect(getElapsedMilliseconds(first.store.getState().stopwatch, 5000)).toBe(
    4000,
  );
  expect(jest.mocked(storage.set)).toHaveBeenCalledTimes(writes);
  first.close();
  const next = makeStore();
  expect(next.store.getState().stopwatch).toMatchObject({
    id: 'run',
    title: 'Unfinished site task',
    firstStartedAt: 1000,
    startedAt: 1000,
  });
  expect(getElapsedMilliseconds(next.store.getState().stopwatch, 65000)).toBe(
    64000,
  );
});

test('a stopped run stays stopped after restart; Resume keeps ID/first start and excludes the gap', () => {
  const first = makeStore();
  first.store.dispatch(start({ now: 1000, id: 'run' }));
  first.store.dispatch(pause({ now: 3500 }));
  first.close();
  const next = makeStore();
  expect(getElapsedMilliseconds(next.store.getState().stopwatch, 100000)).toBe(
    2500,
  );
  next.store.dispatch(start({ now: 100000, id: 'different' }));
  expect(next.store.getState().stopwatch).toMatchObject({
    id: 'run',
    firstStartedAt: 1000,
    stoppedAt: null,
  });
  expect(getElapsedMilliseconds(next.store.getState().stopwatch, 101000)).toBe(
    3500,
  );
});

test('two owners retain separate unfinished snapshots in one key; resetting one preserves the other', () => {
  const first = makeStore(1);
  first.store.dispatch(start({ now: 1000, id: 'same-id' }));
  first.close();
  const second = makeStore(2);
  expect(second.store.getState().stopwatch.id).toBeNull();
  second.store.dispatch(start({ now: 2000, id: 'same-id' }));
  second.store.dispatch(setTitle('Michael'));
  second.close();
  const restored = makeStore(1);
  expect(restored.store.getState().stopwatch.startedAt).toBe(1000);
  restored.store.dispatch(reset());
  expect(readCurrentStopwatch(1)).toBeNull();
  expect(readCurrentStopwatch(2)?.title).toBe('Michael');
});

test('title-only work is durable and reset removes it, without writing inspection/history keys', () => {
  const first = makeStore();
  first.store.dispatch(setTitle('Plan my next run'));
  first.close();
  const next = makeStore();
  expect(next.store.getState().stopwatch.title).toBe('Plan my next run');
  next.store.dispatch(reset());
  expect(readCurrentStopwatch(1)).toBeNull();
  expect(
    jest
      .mocked(storage.set)
      .mock.calls.every(([key]) => key === 'currentStopwatch'),
  ).toBe(true);
});

test('native write failure leaves accepted progress unchanged and blocks later edits until Retry', () => {
  const { store } = makeStore();
  store.dispatch(start({ now: 1000, id: 'run' }));
  const raw = storage.getString('currentStopwatch');
  jest.mocked(storage.set).mockImplementationOnce(() => {
    throw new Error('disk full');
  });
  expect(() => store.dispatch(pause({ now: 5000 }))).toThrow('disk full');
  expect(store.getState().stopwatch).toMatchObject({
    startedAt: 1000,
    elapsedMs: 0,
    storageError: expect.any(String),
  });
  expect(storage.getString('currentStopwatch')).toBe(raw);
  expect(() => store.dispatch(setTitle('Not accepted'))).toThrow('Reload');
  store.dispatch(reloadCurrent());
  expect(store.getState().stopwatch.storageError).toBeNull();
  store.dispatch(pause({ now: 7000 }));
  expect(readCurrentStopwatch(1)?.elapsedMs).toBe(6000);
});

test('corrupt bootstrap never overwrites bytes; a repaired Retry reloads the record instead of persisting defaults', () => {
  storage.set('currentStopwatch', '{broken');
  const { store } = makeStore();
  expect(store.getState().stopwatch.storageError).toBeTruthy();
  expect(() => store.dispatch(start({ now: 1000, id: 'run' }))).toThrow();
  expect(storage.getString('currentStopwatch')).toBe('{broken');
  storage.set(
    'currentStopwatch',
    JSON.stringify([
      {
        userId: 1,
        id: 'restored',
        title: 'Restored',
        elapsedMs: 0,
        firstStartedAt: 1000,
        startedAt: 1000,
        stoppedAt: null,
      },
    ]),
  );
  store.dispatch(reloadCurrent());
  expect(store.getState().stopwatch.id).toBe('restored');
});

test('Save-before-reset crash cannot resume a completed saved ID, including failed reset cleanup', () => {
  const { store } = makeStore();
  store.dispatch(start({ now: 1000, id: 'run' }));
  store.dispatch(setTitle('Finished'));
  store.dispatch(pause({ now: 4000 }));
  saveStopwatchSession(1, {
    userId: 1,
    id: 'run',
    title: 'Finished',
    elapsedMs: 3000,
    startedAt: new Date(1000).toISOString(),
    stoppedAt: new Date(4000).toISOString(),
  });
  jest.mocked(storage.set).mockImplementationOnce(() => {
    throw new Error('cleanup failed');
  });
  expect(() => store.dispatch(reset())).toThrow();
  expect(readStopwatchSessions(1)).toHaveLength(1);
  const next = makeStore();
  expect(next.store.getState().stopwatch.id).toBeNull();
  expect(next.store.getState().stopwatch.storageError).toBeNull();
});

test('disposed stores cannot persist a delayed action over a newer session', () => {
  const old = makeStore();
  old.store.dispatch(start({ now: 1000, id: 'old' }));
  old.close();
  const next = makeStore();
  next.store.dispatch(setTitle('New login title'));
  const raw = storage.getString('currentStopwatch');
  expect(() => old.store.dispatch(reset())).toThrow('ended');
  expect(storage.getString('currentStopwatch')).toBe(raw);
});
