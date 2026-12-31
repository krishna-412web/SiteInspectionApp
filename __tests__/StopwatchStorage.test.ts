import {
  readCurrentStopwatch,
  readStopwatchSessions,
  saveStopwatchSession,
  validateStopwatchTitle,
  writeCurrentStopwatch,
} from '../src/handler/Stopwatch';
import { clearUser, storage } from '../src/handler/Storage';
import type { StopwatchRun, StopwatchSession } from '../src/types/Stopwatch';

const historyKey = 'stopwatchSessions';
const currentKey = 'currentStopwatch';
const run = {
  id: 'run-1',
  userId: 1,
  title: 'Block A',
  elapsedMs: 5000,
  startedAt: '2026-12-24T10:00:00.000Z',
  stoppedAt: '2026-12-24T10:00:05.000Z',
};
const saved: StopwatchSession = { ...run, savedAt: '2026-12-24T10:00:06.000Z' };
const firstStartedAt = Date.parse(run.startedAt);
const running: StopwatchRun = {
  id: 'unfinished-1',
  title: 'Block B',
  elapsedMs: 0,
  startedAt: firstStartedAt,
  firstStartedAt,
  stoppedAt: null,
};
const paused: StopwatchRun = {
  ...running,
  elapsedMs: 5000,
  startedAt: null,
  stoppedAt: firstStartedAt + 5000,
};
const empty: StopwatchRun = {
  id: null,
  title: '',
  elapsedMs: 0,
  startedAt: null,
  firstStartedAt: null,
  stoppedAt: null,
};

test('saves a trimmed mandatory title, ID, duration and dates to the common array and restores the exact record', () => {
  expect(readStopwatchSessions(1)).toEqual([]);
  const list = saveStopwatchSession(1, { ...run, title: '  Block A  ' });
  expect(list).toEqual([
    expect.objectContaining({
      ...run,
      title: 'Block A',
      savedAt: expect.any(String),
    }),
  ]);
  expect(JSON.parse(storage.getString(historyKey)!)).toEqual(list);
  expect(storage.getString('stopwatchSessions.1')).toBeUndefined();
  expect(readStopwatchSessions(1)).toEqual(list);
  expect(readStopwatchSessions(2)).toEqual([]);
});

test('same ID across owners is retained in one shared array and each read/save returns only its owner', () => {
  storage.set('inspections', 'unchanged');
  const first = saveStopwatchSession(1, run);
  const second = saveStopwatchSession(2, {
    ...run,
    userId: 2,
    title: 'Michael task',
  });
  clearUser();
  expect(readStopwatchSessions(1)).toEqual(first);
  expect(readStopwatchSessions(2)).toEqual(second);
  expect(JSON.parse(storage.getString(historyKey)!)).toEqual([
    first[0],
    second[0],
  ]);
  expect(storage.getString('inspections')).toBe('unchanged');
  expect(storage.clearAll).not.toHaveBeenCalled();
});

test('upsert matches owner AND ID, preserves sibling and other-owner records, and leaves input unchanged', () => {
  saveStopwatchSession(1, run);
  saveStopwatchSession(1, { ...run, id: 'sibling', title: 'Different task' });
  const other = saveStopwatchSession(2, { ...run, userId: 2 });
  const input = { ...run, title: 'Updated title' };
  const list = saveStopwatchSession(1, input);
  expect(list).toHaveLength(2);
  expect(list.find(item => item.id === run.id)?.title).toBe(input.title);
  expect(list.find(item => item.id === 'sibling')?.title).toBe(
    'Different task',
  );
  expect(readStopwatchSessions(2)).toEqual(other);
  expect(JSON.parse(storage.getString(historyKey)!)).toHaveLength(3);
  expect(input).not.toHaveProperty('savedAt');
});

test.each(['', ' ', String.fromCharCode(10, 9)])(
  'blank saved title %p is rejected without writes',
  title => {
    storage.set(historyKey, JSON.stringify([saved]));
    jest.mocked(storage.set).mockClear();
    expect(() => saveStopwatchSession(1, { ...run, title })).toThrow();
    expect(storage.set).not.toHaveBeenCalled();
    expect(readStopwatchSessions(1)).toEqual([saved]);
  },
);

test.each([0, -1, 1.5, Number.NaN, Number.MAX_SAFE_INTEGER + 1])(
  'invalid owner %s cannot read or change history or current progress',
  userId => {
    expect(() => readStopwatchSessions(userId)).toThrow();
    expect(() => saveStopwatchSession(userId, { ...run, userId })).toThrow();
    expect(() => readCurrentStopwatch(userId)).toThrow();
    expect(() => writeCurrentStopwatch(userId, running)).toThrow();
    expect(storage.set).not.toHaveBeenCalled();
  },
);

test.each([
  '{broken',
  '{}',
  'null',
  '',
  JSON.stringify([saved, saved]),
  JSON.stringify([{ ...saved, userId: 0 }]),
  JSON.stringify([{ ...saved, elapsedMs: -1 }]),
  JSON.stringify([{ ...saved, elapsedMs: 1.5 }]),
  JSON.stringify([{ ...saved, startedAt: 'bad' }]),
  JSON.stringify([{ ...saved, savedAt: 'bad' }]),
  JSON.stringify([{ ...saved, stoppedAt: '2026-12-24T09:00:00Z' }]),
  JSON.stringify([{ ...saved, title: ' ' }]),
])('invalid shared history is preserved on read/save: %p', raw => {
  storage.set(historyKey, raw);
  jest.mocked(storage.set).mockClear();
  expect(() => readStopwatchSessions(1)).toThrow();
  expect(() => saveStopwatchSession(1, run)).toThrow();
  expect(storage.set).not.toHaveBeenCalled();
  expect(storage.getString(historyKey)).toBe(raw);
});

test('invalid other-owner history blocks a write instead of discarding its bytes', () => {
  const raw = JSON.stringify([saved, { ...saved, userId: 2, title: '' }]);
  storage.set(historyKey, raw);
  jest.mocked(storage.set).mockClear();
  expect(() => readStopwatchSessions(1)).toThrow();
  expect(() => saveStopwatchSession(1, run)).toThrow();
  expect(storage.set).not.toHaveBeenCalled();
  expect(storage.getString(historyKey)).toBe(raw);
});

test('failed history write retains all owners and retry replaces just the intended entry', () => {
  const other = { ...saved, userId: 2, title: 'Other owner' };
  storage.set(historyKey, JSON.stringify([saved, other]));
  jest.mocked(storage.set).mockImplementationOnce(() => {
    throw new Error('disk full');
  });
  expect(() => saveStopwatchSession(1, { ...run, title: 'Retry me' })).toThrow(
    'disk full',
  );
  expect(readStopwatchSessions(1)).toEqual([saved]);
  expect(readStopwatchSessions(2)).toEqual([other]);
  expect(saveStopwatchSession(1, { ...run, title: 'Retry me' })).toHaveLength(
    1,
  );
  expect(readStopwatchSessions(2)).toEqual([other]);
  expect(JSON.parse(storage.getString(historyKey)!)).toHaveLength(2);
});

test('immediate start/stop with zero elapsed time is valid; mismatched saved owner cannot write', () => {
  expect(
    saveStopwatchSession(1, { ...run, elapsedMs: 0, stoppedAt: run.startedAt }),
  ).toHaveLength(1);
  jest.mocked(storage.set).mockClear();
  expect(() => saveStopwatchSession(1, { ...run, userId: 2 })).toThrow();
  expect(storage.set).not.toHaveBeenCalled();
});

test('reading an absent current key returns null without creating a blank snapshot', () => {
  expect(readCurrentStopwatch(1)).toBeNull();
  expect(storage.set).not.toHaveBeenCalled();
  expect(storage.getString(currentKey)).toBeUndefined();
});

test.each<[string, StopwatchRun]>([
  ['running', running],
  ['stopped', paused],
  [
    'resumed',
    { ...running, elapsedMs: 5000, startedAt: firstStartedAt + 9000 },
  ],
  ['title only', { ...empty, title: 'Prepare scaffold check' }],
])(
  'current %s snapshot round-trips exactly with its owner and does not create history',
  (_, snapshot) => {
    writeCurrentStopwatch(1, snapshot);
    expect(readCurrentStopwatch(1)).toEqual(snapshot);
    expect(JSON.parse(storage.getString(currentKey)!)).toEqual([
      { ...snapshot, userId: 1 },
    ]);
    expect(readStopwatchSessions(1)).toEqual([]);
    expect(storage.getString(historyKey)).toBeUndefined();
  },
);

test('current array isolates owners even with the same run ID and upsert preserves the other run', () => {
  const other = { ...running, title: 'Michael current task' };
  writeCurrentStopwatch(1, running);
  writeCurrentStopwatch(2, other);
  writeCurrentStopwatch(1, paused);
  clearUser();
  expect(readCurrentStopwatch(1)).toEqual(paused);
  expect(readCurrentStopwatch(2)).toEqual(other);
  expect(readCurrentStopwatch(3)).toBeNull();
  expect(JSON.parse(storage.getString(currentKey)!)).toHaveLength(2);
  expect(storage.clearAll).not.toHaveBeenCalled();
});

test('reset removes only its owner snapshot while retaining other progress, all history and inspections', () => {
  writeCurrentStopwatch(1, paused);
  writeCurrentStopwatch(2, { ...running, title: 'Other current task' });
  saveStopwatchSession(1, run);
  const history = storage.getString(historyKey);
  storage.set('inspections', 'untouched');
  writeCurrentStopwatch(1, empty);
  expect(readCurrentStopwatch(1)).toBeNull();
  expect(readCurrentStopwatch(2)?.title).toBe('Other current task');
  expect(JSON.parse(storage.getString(currentKey)!)).toEqual([
    { ...running, title: 'Other current task', userId: 2 },
  ]);
  expect(storage.getString(historyKey)).toBe(history);
  expect(storage.getString('inspections')).toBe('untouched');
});

test.each([
  '{broken',
  '{}',
  'null',
  '',
  JSON.stringify([
    { ...running, userId: 1 },
    { ...paused, userId: 1 },
  ]),
  JSON.stringify([{ ...running, userId: 0 }]),
  JSON.stringify([{ ...running, userId: 1, elapsedMs: -1 }]),
  JSON.stringify([{ ...running, userId: 1, elapsedMs: 0.5 }]),
  JSON.stringify([{ ...running, userId: 1, title: 42 }]),
  JSON.stringify([{ ...running, userId: 1, id: '' }]),
  JSON.stringify([{ ...running, userId: 1, startedAt: 'bad' }]),
  JSON.stringify([{ ...running, userId: 1, firstStartedAt: Number.MAX_VALUE }]),
  JSON.stringify([{ ...paused, userId: 1, stoppedAt: firstStartedAt - 1 }]),
])(
  'invalid current data survives read/write/reset without overwrite: %p',
  raw => {
    storage.set(currentKey, raw);
    jest.mocked(storage.set).mockClear();
    expect(() => readCurrentStopwatch(1)).toThrow();
    expect(() => writeCurrentStopwatch(1, running)).toThrow();
    expect(() => writeCurrentStopwatch(1, empty)).toThrow();
    expect(storage.set).not.toHaveBeenCalled();
    expect(storage.getString(currentKey)).toBe(raw);
  },
);

test('failed current write retains the exact previous snapshot and a retry changes only that owner', () => {
  writeCurrentStopwatch(1, running);
  writeCurrentStopwatch(2, { ...running, title: 'Other current task' });
  const before = storage.getString(currentKey);
  jest.mocked(storage.set).mockImplementationOnce(() => {
    throw new Error('disk full');
  });
  expect(() => writeCurrentStopwatch(1, paused)).toThrow('disk full');
  expect(storage.getString(currentKey)).toBe(before);
  expect(readCurrentStopwatch(1)).toEqual(running);
  writeCurrentStopwatch(1, paused);
  expect(readCurrentStopwatch(1)).toEqual(paused);
  expect(readCurrentStopwatch(2)?.title).toBe('Other current task');
});

test('saving history before current reset prevents restoring an already completed run after process death', () => {
  const current = { ...paused, id: run.id };
  writeCurrentStopwatch(1, current);
  const raw = storage.getString(currentKey);
  saveStopwatchSession(1, run);
  jest.mocked(storage.set).mockClear();
  expect(readCurrentStopwatch(1)).toBeNull();
  expect(readStopwatchSessions(1)).toHaveLength(1);
  expect(storage.getString(currentKey)).toBe(raw);
  expect(storage.set).not.toHaveBeenCalled();
});

test('completed-run guard matches both owner and ID, leaving another owner or unfinished ID resumable', () => {
  writeCurrentStopwatch(1, running);
  writeCurrentStopwatch(2, { ...paused, id: run.id });
  saveStopwatchSession(1, run);
  expect(readCurrentStopwatch(1)).toEqual(running);
  expect(readCurrentStopwatch(2)).toEqual({ ...paused, id: run.id });
});

test.each([
  { ...running, id: '' },
  { ...running, elapsedMs: -1 },
  { ...running, firstStartedAt: null },
  { ...paused, stoppedAt: firstStartedAt - 1 },
  { ...empty, elapsedMs: 1 },
])(
  'invalid supplied current snapshot leaves valid shared bytes intact: %p',
  input => {
    writeCurrentStopwatch(1, running);
    writeCurrentStopwatch(2, { ...running, title: 'Other current task' });
    const before = storage.getString(currentKey);
    jest.mocked(storage.set).mockClear();
    expect(() => writeCurrentStopwatch(1, input)).toThrow();
    expect(storage.set).not.toHaveBeenCalled();
    expect(storage.getString(currentKey)).toBe(before);
  },
);

test('corrupt history blocks completed-ID checking without clearing a current run or either collection', () => {
  writeCurrentStopwatch(1, running);
  const current = storage.getString(currentKey);
  storage.set(historyKey, '{broken');
  jest.mocked(storage.set).mockClear();
  expect(() => readCurrentStopwatch(1)).toThrow();
  expect(storage.set).not.toHaveBeenCalled();
  expect(storage.getString(currentKey)).toBe(current);
  expect(storage.getString(historyKey)).toBe('{broken');
});

test.each(['Block A', 'block a', '  BLOCK a  ', '\tBlock A\n'])(
  'duplicate normalized title %p is rejected without any write or byte change',
  title => {
    storage.set(historyKey, JSON.stringify([saved]));
    const before = storage.getString(historyKey);
    jest.mocked(storage.set).mockClear();
    expect(validateStopwatchTitle(1, 'new-run', title, [saved])).toBe(
      'You already have a saved session with this title. Choose another title.',
    );
    expect(() =>
      saveStopwatchSession(1, { ...run, id: 'new-run', title }),
    ).toThrow('You already have a saved session with this title.');
    expect(storage.set).not.toHaveBeenCalled();
    expect(storage.getString(historyKey)).toBe(before);
  },
);

test('same owner and ID may update its own normalized title and other owners may reuse it', () => {
  saveStopwatchSession(1, run);
  const updated = saveStopwatchSession(1, {
    ...run,
    title: '  BLOCK A  ',
    elapsedMs: 7000,
  });
  expect(updated).toHaveLength(1);
  expect(updated[0]).toMatchObject({
    id: run.id,
    title: 'BLOCK A',
    elapsedMs: 7000,
  });
  const other = saveStopwatchSession(2, {
    ...run,
    userId: 2,
    title: 'block a',
  });
  expect(other).toHaveLength(1);
  expect(readStopwatchSessions(1)).toEqual(updated);
  expect(
    validateStopwatchTitle(2, 'different-id', 'Block A', updated),
  ).toBeNull();
});

test('save revalidates latest common storage rather than an earlier display snapshot', () => {
  const previous = readStopwatchSessions(1);
  expect(validateStopwatchTitle(1, 'new-run', 'Block A', previous)).toBeNull();
  saveStopwatchSession(1, run);
  jest.mocked(storage.set).mockClear();
  expect(() => saveStopwatchSession(1, { ...run, id: 'new-run' })).toThrow(
    'Choose another title',
  );
  expect(storage.set).not.toHaveBeenCalled();
  expect(readStopwatchSessions(1)).toHaveLength(1);
});

test('existing duplicate titles remain readable without migration or writes; renaming a different record into them is blocked', () => {
  const duplicates = [saved, { ...saved, id: 'legacy-2', title: ' block a ' }];
  storage.set(historyKey, JSON.stringify(duplicates));
  jest.mocked(storage.set).mockClear();
  expect(readStopwatchSessions(1)).toEqual(duplicates);
  expect(storage.set).not.toHaveBeenCalled();
  expect(() => saveStopwatchSession(1, { ...run, id: 'new-run' })).toThrow(
    'Choose another title',
  );
  expect(storage.set).not.toHaveBeenCalled();
  expect(storage.getString(historyKey)).toBe(JSON.stringify(duplicates));
  expect(saveStopwatchSession(1, { ...run, title: 'New title' })).toHaveLength(
    2,
  );
});

test('pure title validation does not write and blank titles use the existing field message', () => {
  expect(validateStopwatchTitle(1, null, '  ', [saved])).toBe(
    'Enter a session title',
  );
  expect(validateStopwatchTitle(1, null, 'Another task', [saved])).toBeNull();
  expect(storage.getString).not.toHaveBeenCalled();
  expect(storage.set).not.toHaveBeenCalled();
});
