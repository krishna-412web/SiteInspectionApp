import type { Middleware } from '@reduxjs/toolkit';
import {
  readCurrentStopwatch,
  writeCurrentStopwatch,
} from '../../handler/Stopwatch';
import stopwatch, {
  hydrateCurrent,
  pause,
  reloadCurrent,
  reset,
  setStorageError,
  setTitle,
  start,
} from '../../modules/Stopwatch/stopwatchSlice';
import type { StopwatchState } from '../../modules/Stopwatch/stopwatchSlice';

export const createStopwatchPersistence = (userId: number) => {
  let closed = false;
  const restore = (): StopwatchState => ({
    ...stopwatch(undefined, { type: 'init' }),
    ...readCurrentStopwatch(userId),
    storageError: null,
  });
  let initialState: StopwatchState;
  try {
    initialState = restore();
  } catch {
    initialState = {
      ...stopwatch(undefined, { type: 'init' }),
      storageError: "Couldn't restore your current stopwatch. Try again.",
    };
  }
  const middleware: Middleware = api => next => action => {
    if (reloadCurrent.match(action)) {
      if (closed) {
        return action;
      }
      try {
        return next(hydrateCurrent(restore()));
      } catch {
        return next(
          setStorageError(
            "Couldn't restore your current stopwatch. Try again.",
          ),
        );
      }
    }
    if (
      !start.match(action) &&
      !pause.match(action) &&
      !setTitle.match(action) &&
      !reset.match(action)
    ) {
      return next(action);
    }
    if (closed) {
      throw new Error('This stopwatch session has ended.');
    }
    const state = (api.getState() as { stopwatch: StopwatchState }).stopwatch;
    if (state.storageError) {
      throw new Error('Reload your current stopwatch before making changes.');
    }
    const candidate = stopwatch(state, action);
    try {
      if (candidate !== state) {
        writeCurrentStopwatch(userId, candidate);
      }
    } catch (cause) {
      next(
        setStorageError(
          "Couldn't keep your current stopwatch on this phone. Try again.",
        ),
      );
      throw cause;
    }
    return next(action);
  };
  return {
    initialState,
    middleware,
    close: () => {
      closed = true;
    },
  };
};
