import reducer, {
  formatStopwatchTime,
  getElapsedMilliseconds,
  pause,
  reset,
  setTitle,
  start,
} from '../src/modules/Stopwatch/stopwatchSlice';

test('initial state is transient; timestamp zero is a valid first start and run ID is recorded', () => {
  const initial = reducer(undefined, { type: 'init' });
  expect(initial).toEqual({
    elapsedMs: 0,
    startedAt: null,
    firstStartedAt: null,
    stoppedAt: null,
    id: null,
    title: '',
    storageError: null,
  });
  const running = reducer(initial, start({ now: 0, id: 'run-1' }));
  expect(getElapsedMilliseconds(running, 1500)).toBe(1500);
  expect(running.firstStartedAt).toBe(0);
  expect(running.id).toBe('run-1');
  expect(initial.startedAt).toBeNull();
});
test('repeated start and stop cannot alter first start, ID or accumulated time', () => {
  const running = reducer(undefined, start({ now: 1000, id: 'original' }));
  const duplicate = reducer(running, start({ now: 2000, id: 'duplicate' }));
  expect(duplicate).toBe(running);
  const stopped = reducer(duplicate, pause({ now: 3500 }));
  expect(stopped).toMatchObject({
    elapsedMs: 2500,
    startedAt: null,
    firstStartedAt: 1000,
    stoppedAt: 3500,
    id: 'original',
  });
  expect(reducer(stopped, pause({ now: 7000 }))).toBe(stopped);
  expect(getElapsedMilliseconds(stopped, 9000)).toBe(2500);
});
test('resume excludes the pause gap, preserves the first start and ID, and replaces only the latest stop', () => {
  const first = reducer(undefined, start({ now: 1000, id: 'run' }));
  const stopped = reducer(first, pause({ now: 2500 }));
  const resumed = reducer(stopped, start({ now: 10000, id: 'ignored-new-id' }));
  expect(resumed).toMatchObject({
    firstStartedAt: 1000,
    startedAt: 10000,
    stoppedAt: null,
    id: 'run',
  });
  expect(getElapsedMilliseconds(resumed, 13250)).toBe(4750);
  expect(reducer(resumed, pause({ now: 13250 }))).toMatchObject({
    elapsedMs: 4750,
    startedAt: null,
    stoppedAt: 13250,
    firstStartedAt: 1000,
  });
});
test('elapsed uses timestamps without tick actions; backward clock changes cannot subtract time', () => {
  const running = reducer(undefined, start({ now: 1000, id: 'run' }));
  expect(getElapsedMilliseconds(running, 7201000)).toBe(7200000);
  const offset = { ...running, elapsedMs: 3000, startedAt: 10000 };
  expect(getElapsedMilliseconds(offset, 9000)).toBe(3000);
  expect(reducer(offset, pause({ now: 9000 })).elapsedMs).toBe(3000);
});
test('title is retained across stop/resume but Reset clears the entire unsaved run', () => {
  const titled = reducer(undefined, setTitle('Block A walk-through'));
  const running = reducer(titled, start({ now: 1000, id: 'run' }));
  const stopped = reducer(running, pause({ now: 8000 }));
  expect(stopped.title).toBe('Block A walk-through');
  expect(reducer(stopped, start({ now: 9000, id: 'other' })).title).toBe(
    stopped.title,
  );
  expect(reducer(running, reset())).toEqual(
    reducer(undefined, { type: 'init' }),
  );
  expect(reducer(stopped, reset())).toEqual(
    reducer(undefined, { type: 'init' }),
  );
  expect(stopped.elapsedMs).toBe(7000);
});
test.each([
  [-1, '00:00:00'],
  [0, '00:00:00'],
  [999, '00:00:00'],
  [1000, '00:00:01'],
  [61000, '00:01:01'],
  [3661999, '01:01:01'],
  [90000000, '25:00:00'],
  [360000000, '100:00:00'],
])('formats %i milliseconds as %s without wrapping hours', (ms, text) => {
  expect(formatStopwatchTime(ms)).toBe(text);
});
