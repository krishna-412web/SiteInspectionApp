import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistReducer,
  persistStore,
} from 'redux-persist';
import type { Persistor } from 'redux-persist';
import { prepareInspection } from '../../handler/Inspection';
import type { InspectionAction } from '../../handler/Inspection';
import StaticVariables from '../../preference/StaticVariables';
import type { Inspection } from '../../types/Inspection';
import stopwatch from '../../modules/Stopwatch/stopwatchSlice';
import inspections, {
  replaceItems,
  upsertInspection,
  setReady,
  setError,
  setSaving,
} from './inspectionsSlice';
import { createInspectionStorage } from './storage';
import { createStopwatchPersistence } from './stopwatch';

export const createInspectionStore = (userId: number) => {
  const currentStopwatch = createStopwatchPersistence(userId);
  const driver = createInspectionStorage();
  const reducer = combineReducers({
    inspections: persistReducer(
      {
        key: StaticVariables.STORAGE_KEY_INSPECTIONS,
        keyPrefix: '',
        version: 1,
        whitelist: ['items'],
        storage: driver,
      },
      inspections,
    ),
    stopwatch,
  });
  const store = configureStore({
    reducer,
    preloadedState: {
      ...reducer(undefined, { type: 'init' }),
      stopwatch: currentStopwatch.initialState,
    },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE],
        },
      }).concat(currentStopwatch.middleware),
  });
  let persistor: Persistor | undefined;
  let closed = false;
  let tail: Promise<unknown> = Promise.resolve();
  const serial = <T>(operation: () => Promise<T>): Promise<T> => {
    const result = tail.then(() => {
      if (closed) {
        throw new Error('This session has ended.');
      }
      return operation();
    });
    tail = result.catch(() => undefined);
    return result;
  };
  const flush = async () => {
    await persistor!.flush();
    if (driver.getError()) {
      throw driver.getError();
    }
  };
  const refresh = () =>
    serial(async () => {
      try {
        const items = driver.read();
        if (!persistor) {
          await new Promise<void>(resolve => {
            persistor = persistStore(store, undefined, resolve);
          });
        }
        persistor!.persist();
        store.dispatch(replaceItems(items));
        await flush();
        store.dispatch(setError(null));
      } catch {
        persistor?.pause();
        store.dispatch(setError("Couldn't read your inspections. Try again."));
      } finally {
        store.dispatch(setReady(true));
      }
    });
  const commit = (build: (items: Inspection[]) => Inspection | null) =>
    serial(async () => {
      const state = store.getState().inspections;
      if (!state.ready || state.error || !persistor) {
        throw new Error('Reload your inspections before saving.');
      }
      const saved = build(state.items);
      if (!saved) {
        return null;
      }
      store.dispatch(setSaving(true));
      try {
        store.dispatch(upsertInspection(saved));
        await flush();
        return saved;
      } catch (cause) {
        persistor.pause();
        store.dispatch(replaceItems(state.items));
        store.dispatch(setError("Couldn't save your inspections. Try again."));
        throw cause;
      } finally {
        store.dispatch(setSaving(false));
      }
    });
  return {
    store,
    initialize: refresh,
    refresh,
    saveInspection: async (
      owner: number,
      item: Inspection,
      action: InspectionAction,
    ) =>
      (await commit(items => prepareInspection(owner, item, action, items)))!,
    updateUpload: (
      owner: number,
      id: string,
      revision: string,
      metadata: Pick<
        Inspection,
        'uploadStatus' | 'uploadedAt' | 'remoteId' | 'uploadError'
      >,
      isCurrent: () => boolean,
    ) =>
      commit(items => {
        const item = items.find(
          record => record.userId === owner && record.id === id,
        );
        return isCurrent() &&
          item?.status === 'submitted' &&
          item.updatedAt === revision
          ? { ...item, ...metadata }
          : null;
      }),
    dispose: () => {
      closed = true;
      currentStopwatch.close();
      persistor?.pause();
      const pending = persistor?.flush();
      driver.close();
      pending?.catch(() => undefined);
    },
  };
};
export type InspectionStore = ReturnType<typeof createInspectionStore>;
export type RootState = ReturnType<InspectionStore['store']['getState']>;
export type AppDispatch = InspectionStore['store']['dispatch'];
