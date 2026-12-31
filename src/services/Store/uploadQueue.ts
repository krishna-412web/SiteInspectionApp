import { validateInspection } from '../../handler/Inspection';
import { uploadInspection } from '../Api';
import type { AuthSession } from '../Context/AuthContext';
import type { InspectionStore } from './index';
import { clearUploading, setOnline, setUploading } from './inspectionsSlice';

export const createUploadQueue = (
  services: InspectionStore,
  getSession: () => AuthSession | null,
  send = uploadInspection,
) => {
  let closed = false;
  let active = false;
  let online: boolean | null = null;
  let sequence = 0;
  let blocked = false;
  const attempted = new Set<string>();
  let running: { requestId: number; controller: AbortController } | null = null;
  const cancel = () => {
    if (running) {
      const job = running;
      running = null;
      job.controller.abort();
      services.store.dispatch(clearUploading(job.requestId));
    }
  };
  const pump = async () => {
    const state = services.store.getState().inspections;
    if (
      closed ||
      !active ||
      online !== true ||
      running ||
      blocked ||
      !state.ready ||
      state.error ||
      state.saving
    ) {
      return;
    }
    const session = getSession();
    if (!session) {
      return;
    }
    const item = state.items.find(
      record =>
        record.userId === session.userId &&
        record.status === 'submitted' &&
        record.uploadStatus !== 'uploaded' &&
        !validateInspection(record).length &&
        !attempted.has(`${record.userId}.${record.id}.${record.updatedAt}`),
    );
    if (!item) {
      return;
    }
    const key = `${item.userId}.${item.id}.${item.updatedAt}`;
    attempted.add(key);
    const job = { requestId: ++sequence, controller: new AbortController() };
    running = job;
    const isCurrent = () => {
      const latest = services.store
        .getState()
        .inspections.items.find(
          record => record.userId === item.userId && record.id === item.id,
        );
      return (
        !closed &&
        active &&
        online === true &&
        getSession() === session &&
        running === job &&
        !job.controller.signal.aborted &&
        latest?.updatedAt === item.updatedAt
      );
    };
    services.store.dispatch(
      setUploading({
        userId: item.userId,
        id: item.id,
        revision: item.updatedAt,
        requestId: job.requestId,
      }),
    );
    try {
      const response = await send(item, job.controller.signal);
      if (isCurrent()) {
        await services.updateUpload(
          item.userId,
          item.id,
          item.updatedAt,
          {
            uploadStatus: 'uploaded',
            uploadedAt: new Date().toISOString(),
            remoteId: response.id,
            uploadError: undefined,
          },
          isCurrent,
        );
      }
    } catch {
      if (isCurrent()) {
        blocked = true;
        try {
          await services.updateUpload(
            item.userId,
            item.id,
            item.updatedAt,
            {
              uploadStatus: 'waiting',
              uploadError:
                "Couldn't upload. Your inspection is safe on this phone. Try again.",
            },
            isCurrent,
          );
        } catch {
          /* The storage service exposes a recoverable save error. */
        }
      }
    } finally {
      if (running === job) {
        running = null;
        services.store.dispatch(clearUploading(job.requestId));
        Promise.resolve().then(pump);
      }
    }
  };
  const unsubscribe = services.store.subscribe(() => {
    pump();
  });
  return {
    setConnection: (next: boolean | null) => {
      if (closed) {
        return;
      }
      const reconnect = next === true && online !== true;
      online = next;
      if (next !== true) {
        cancel();
      }
      if (reconnect) {
        attempted.clear();
        blocked = false;
      }
      services.store.dispatch(setOnline(next));
      pump();
    },
    setActive: (next: boolean) => {
      if (closed) {
        return;
      }
      const resume = next && !active;
      active = next;
      if (!next) {
        cancel();
      }
      if (resume) {
        attempted.clear();
        blocked = false;
      }
      pump();
    },
    retry: () => {
      attempted.clear();
      blocked = false;
      pump();
    },
    dispose: () => {
      closed = true;
      unsubscribe();
      cancel();
    },
  };
};
