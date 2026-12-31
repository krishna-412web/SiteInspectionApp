import { createAction, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { StopwatchRun } from '../../types/Stopwatch';

export type StopwatchState = StopwatchRun & { storageError: string | null };
export const reloadCurrent = createAction('stopwatch/reloadCurrent');

const initialState: StopwatchState = {
  elapsedMs: 0,
  startedAt: null,
  firstStartedAt: null,
  stoppedAt: null,
  id: null,
  title: '',
  storageError: null,
};

export const getElapsedMilliseconds = (
  state: StopwatchState,
  now: number,
): number =>
  state.elapsedMs +
  (state.startedAt === null ? 0 : Math.max(0, now - state.startedAt));

export const formatStopwatchTime = (milliseconds: number): string => {
  const seconds = Math.floor(Math.max(0, milliseconds) / 1000);
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map(value => String(value).padStart(2, '0'))
    .join(':');
};

const stopwatchSlice = createSlice({
  name: 'stopwatch',
  initialState,
  reducers: {
    start: (state, { payload }: PayloadAction<{ now: number; id: string }>) => {
      if (state.startedAt === null) {
        state.startedAt = payload.now;
        state.firstStartedAt ??= payload.now;
        state.id ??= payload.id;
        state.stoppedAt = null;
      }
    },
    pause: (state, { payload }: PayloadAction<{ now: number }>) => {
      if (state.startedAt !== null) {
        state.elapsedMs = getElapsedMilliseconds(state, payload.now);
        state.startedAt = null;
        state.stoppedAt = Math.max(
          payload.now,
          state.firstStartedAt ?? payload.now,
        );
      }
    },
    setTitle: (state, { payload }: PayloadAction<string>) => {
      state.title = payload;
    },
    reset: () => initialState,
    hydrateCurrent: (_state, { payload }: PayloadAction<StopwatchRun>) => ({
      ...payload,
      storageError: null,
    }),
    setStorageError: (state, { payload }: PayloadAction<string>) => {
      state.storageError = payload;
    },
  },
});

export const {
  start,
  pause,
  setTitle,
  reset,
  hydrateCurrent,
  setStorageError,
} = stopwatchSlice.actions;
export default stopwatchSlice.reducer;
