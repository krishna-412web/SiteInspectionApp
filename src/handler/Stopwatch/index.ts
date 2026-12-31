import StaticVariables from '../../preference/StaticVariables';
import type {
  StopwatchSession,
  StopwatchRun,
  CurrentStopwatch,
} from '../../types/Stopwatch';
import { storage } from '../Storage';

const validateOwner = (userId: number) => {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('Invalid stopwatch owner.');
  }
};
const isSession = (value: unknown): value is StopwatchSession => {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as Partial<StopwatchSession>;
  return (
    typeof item.id === 'string' &&
    !!item.id.trim() &&
    Number.isSafeInteger(item.userId) &&
    item.userId! > 0 &&
    typeof item.title === 'string' &&
    !!item.title.trim() &&
    Number.isSafeInteger(item.elapsedMs) &&
    item.elapsedMs! >= 0 &&
    [item.startedAt, item.stoppedAt, item.savedAt].every(
      date => typeof date === 'string' && Number.isFinite(Date.parse(date)),
    ) &&
    Date.parse(item.stoppedAt!) >= Date.parse(item.startedAt!)
  );
};
const readSessionCollection = (): StopwatchSession[] => {
  const raw = storage.getString(StaticVariables.STORAGE_KEY_STOPWATCH_SESSIONS);
  if (raw === undefined) {
    return [];
  }
  const items: unknown = JSON.parse(raw);
  if (
    !Array.isArray(items) ||
    !items.every(isSession) ||
    new Set(items.map(item => `${item.userId}.${item.id}`)).size !==
      items.length
  ) {
    throw new Error('Invalid saved stopwatch sessions.');
  }
  return items;
};
export const readStopwatchSessions = (userId: number): StopwatchSession[] => {
  validateOwner(userId);
  return readSessionCollection().filter(item => item.userId === userId);
};
export const validateStopwatchTitle = (
  userId: number,
  id: string | null,
  title: string,
  sessions: StopwatchSession[],
): string | null => {
  const normalized = title.trim().toLowerCase();
  if (!normalized) {
    return 'Enter a session title';
  }
  return sessions.some(
    item =>
      item.userId === userId &&
      item.id !== id &&
      item.title.trim().toLowerCase() === normalized,
  )
    ? 'You already have a saved session with this title. Choose another title.'
    : null;
};
export const saveStopwatchSession = (
  userId: number,
  input: Omit<StopwatchSession, 'savedAt'>,
): StopwatchSession[] => {
  validateOwner(userId);
  const key = StaticVariables.STORAGE_KEY_STOPWATCH_SESSIONS;
  const saved: StopwatchSession = {
    id: input.id,
    userId: input.userId,
    title: input.title.trim(),
    elapsedMs: input.elapsedMs,
    startedAt: input.startedAt,
    stoppedAt: input.stoppedAt,
    savedAt: new Date().toISOString(),
  };
  if (!isSession(saved) || saved.userId !== userId) {
    throw new Error('Invalid stopwatch session.');
  }
  const items = readSessionCollection();
  const titleError = validateStopwatchTitle(
    userId,
    saved.id,
    saved.title,
    items,
  );
  if (titleError) {
    throw new Error(titleError);
  }
  const index = items.findIndex(
    item => item.id === saved.id && item.userId === userId,
  );
  if (index < 0) {
    items.push(saved);
  } else {
    items.splice(index, 1, saved);
  }
  storage.set(key, JSON.stringify(items));
  return items.filter(item => item.userId === userId);
};

const isTimestamp = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isSafeInteger(value) &&
  Number.isFinite(new Date(value).getTime());
const isCurrent = (value: unknown): value is CurrentStopwatch => {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as Partial<CurrentStopwatch>;
  if (
    !Number.isSafeInteger(item.userId) ||
    item.userId! <= 0 ||
    typeof item.title !== 'string' ||
    !Number.isSafeInteger(item.elapsedMs) ||
    item.elapsedMs! < 0
  ) {
    return false;
  }
  if (item.id === null) {
    return (
      item.firstStartedAt === null &&
      item.startedAt === null &&
      item.stoppedAt === null &&
      item.elapsedMs === 0
    );
  }
  return (
    typeof item.id === 'string' &&
    !!item.id.trim() &&
    isTimestamp(item.firstStartedAt) &&
    (isTimestamp(item.startedAt)
      ? item.stoppedAt === null
      : item.startedAt === null &&
        isTimestamp(item.stoppedAt) &&
        item.stoppedAt >= item.firstStartedAt)
  );
};
const readCurrentCollection = (): CurrentStopwatch[] => {
  const raw = storage.getString(StaticVariables.STORAGE_KEY_CURRENT_STOPWATCH);
  if (raw === undefined) {
    return [];
  }
  const items: unknown = JSON.parse(raw);
  if (
    !Array.isArray(items) ||
    !items.every(isCurrent) ||
    new Set(items.map(item => item.userId)).size !== items.length
  ) {
    throw new Error('Invalid current stopwatch data.');
  }
  return items;
};
export const readCurrentStopwatch = (userId: number): StopwatchRun | null => {
  validateOwner(userId);
  const current = readCurrentCollection().find(item => item.userId === userId);
  if (
    !current ||
    (current.id !== null &&
      readSessionCollection().some(
        item => item.userId === userId && item.id === current.id,
      ))
  ) {
    return null;
  }
  return {
    id: current.id,
    title: current.title,
    elapsedMs: current.elapsedMs,
    startedAt: current.startedAt,
    firstStartedAt: current.firstStartedAt,
    stoppedAt: current.stoppedAt,
  };
};
export const writeCurrentStopwatch = (
  userId: number,
  run: StopwatchRun,
): void => {
  validateOwner(userId);
  const current: CurrentStopwatch = {
    userId,
    id: run.id,
    title: run.title,
    elapsedMs: run.elapsedMs,
    startedAt: run.startedAt,
    firstStartedAt: run.firstStartedAt,
    stoppedAt: run.stoppedAt,
  };
  if (!isCurrent(current)) {
    throw new Error('Invalid current stopwatch.');
  }
  const previous = readCurrentCollection();
  const items = previous.filter(item => item.userId !== userId);
  if (current.id !== null || current.title.length > 0) {
    items.push(current);
  }
  if (JSON.stringify(items) !== JSON.stringify(previous)) {
    storage.set(
      StaticVariables.STORAGE_KEY_CURRENT_STOPWATCH,
      JSON.stringify(items),
    );
  }
};
