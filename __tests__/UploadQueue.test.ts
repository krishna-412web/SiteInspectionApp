import { createInspectionStore } from '../src/services/Store';
import { createUploadQueue } from '../src/services/Store/uploadQueue';
import { storage } from '../src/handler/Storage';
import { readInspections } from '../src/handler/Inspection';
import type { AuthSession } from '../src/services/Context/AuthContext';
import { deferred } from '../testUtils/auth';
import { draft, submitted } from '../testUtils/inspections';

let services: ReturnType<typeof createInspectionStore>;
let queue: ReturnType<typeof createUploadQueue>;
let session: AuthSession | null;
const send = jest.fn();
const settle = async () => {
  for (let i = 0; i < 30; i++) {
    await Promise.resolve();
  }
};
const setup = async (records = [submitted]) => {
  storage.set('inspections', JSON.stringify(records));
  services = createInspectionStore(1);
  await services.initialize();
  session = { userId: 1 };
  send.mockReset().mockResolvedValue({ id: 252 });
  queue = createUploadQueue(services, () => session, send);
  queue.setActive(true);
};
afterEach(() => {
  queue?.dispose();
  services?.dispose();
});

test('offline/unknown and inactive never send; online sends only this owner valid submitted records serially', async () => {
  await setup([
    draft,
    submitted,
    { ...submitted, id: 'second' },
    { ...submitted, userId: 2 },
    { ...submitted, id: 'old-incomplete', photos: [] },
  ]);
  queue.setConnection(null);
  await settle();
  expect(send).not.toHaveBeenCalled();
  queue.setConnection(false);
  await settle();
  expect(send).not.toHaveBeenCalled();
  queue.setActive(false);
  queue.setConnection(true);
  await settle();
  expect(send).not.toHaveBeenCalled();
  const response = deferred<{ id: number }>();
  send.mockReturnValueOnce(response.promise);
  queue.setActive(true);
  await settle();
  expect(send).toHaveBeenCalledTimes(1);
  response.resolve({ id: 252 });
  await settle();
  expect(send).toHaveBeenCalledTimes(2);
  expect(
    readInspections(1).filter(item => item.uploadStatus === 'uploaded'),
  ).toHaveLength(2);
  expect(readInspections(2)[0].uploadStatus).toBeUndefined();
});

test('failure remains waiting without a retry loop; manual retry or reconnect can recover', async () => {
  await setup();
  send.mockRejectedValueOnce(new Error('offline'));
  queue.setConnection(true);
  await settle();
  expect(send).toHaveBeenCalledTimes(1);
  expect(readInspections(1)[0]).toMatchObject({
    uploadStatus: 'waiting',
    uploadError: expect.any(String),
  });
  queue.setConnection(true);
  await settle();
  expect(send).toHaveBeenCalledTimes(1);
  queue.retry();
  await settle();
  expect(send).toHaveBeenCalledTimes(2);
  expect(readInspections(1)[0].uploadStatus).toBe('uploaded');
});

test('old edit acknowledgment cannot mark the newer revision uploaded', async () => {
  await setup();
  const response = deferred<{ id: number }>();
  send.mockReturnValueOnce(response.promise);
  queue.setConnection(true);
  await settle();
  const next = await services.saveInspection(
    1,
    { ...submitted, site: 'New revision' },
    'edit',
  );
  const second = deferred<{ id: number }>();
  send.mockReturnValueOnce(second.promise);
  response.resolve({ id: 252 });
  await settle();
  expect(readInspections(1)[0]).toEqual(next);
  expect(send).toHaveBeenCalledTimes(2);
  second.resolve({ id: 252 });
  await settle();
  expect(readInspections(1)[0]).toMatchObject({
    site: 'New revision',
    uploadStatus: 'uploaded',
    updatedAt: next.updatedAt,
  });
});

test('logout invalidates a response before the React tree unmounts, including same-user relogin', async () => {
  await setup();
  const response = deferred<{ id: number }>();
  send.mockReturnValueOnce(response.promise);
  queue.setConnection(true);
  await settle();
  session = null;
  session = { userId: 1 };
  response.resolve({ id: 252 });
  await settle();
  expect(readInspections(1)[0]).toEqual(submitted);
});

test('background cancels and foreground resumes without allowing an old completion to clear the new job', async () => {
  await setup();
  const old = deferred<{ id: number }>();
  send.mockReturnValueOnce(old.promise);
  queue.setConnection(true);
  await settle();
  const signal = send.mock.calls[0][1] as AbortSignal;
  queue.setActive(false);
  expect(signal.aborted).toBe(true);
  const current = deferred<{ id: number }>();
  send.mockReturnValueOnce(current.promise);
  queue.setActive(true);
  await settle();
  const job = services.store.getState().inspections.uploading;
  old.resolve({ id: 252 });
  await settle();
  expect(services.store.getState().inspections.uploading).toEqual(job);
  expect(readInspections(1)[0]).toEqual(submitted);
  current.resolve({ id: 252 });
  await settle();
  expect(readInspections(1)[0].uploadStatus).toBe('uploaded');
});

test('a stale failure cannot block the newer edited revision', async () => {
  await setup();
  const old = deferred<{ id: number }>();
  send.mockReturnValueOnce(old.promise);
  queue.setConnection(true);
  await settle();
  const edited = await services.saveInspection(
    1,
    { ...submitted, site: 'Latest answers' },
    'edit',
  );
  old.reject(new Error('obsolete failure'));
  await settle();
  expect(send).toHaveBeenCalledTimes(2);
  expect(readInspections(1)[0]).toMatchObject({
    updatedAt: edited.updatedAt,
    uploadStatus: 'uploaded',
  });
});

test('a local acknowledgment write failure keeps the record local and blocks further writes until reload', async () => {
  await setup();
  const warning = jest.spyOn(console, 'error').mockImplementation(() => {});
  try {
    jest.mocked(storage.set).mockImplementationOnce(() => {
      throw new Error('disk full');
    });
    queue.setConnection(true);
    await settle();
    expect(readInspections(1)).toEqual([submitted]);
    expect(services.store.getState().inspections.error).toBeTruthy();
    expect(send).toHaveBeenCalledTimes(1);
    await services.refresh();
    queue.retry();
    await settle();
    expect(readInspections(1)[0].uploadStatus).toBe('uploaded');
  } finally {
    warning.mockRestore();
  }
});

test('reconnect retries failed work but duplicate online events do not', async () => {
  await setup();
  send.mockRejectedValueOnce(new Error('no signal'));
  queue.setConnection(true);
  await settle();
  queue.setConnection(true);
  await settle();
  expect(send).toHaveBeenCalledTimes(1);
  queue.setConnection(false);
  queue.setConnection(true);
  await settle();
  expect(send).toHaveBeenCalledTimes(2);
  expect(readInspections(1)[0].uploadStatus).toBe('uploaded');
});
