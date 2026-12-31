import { storage } from '../src/handler/Storage';
import { readInspections } from '../src/handler/Inspection';
import { createInspectionStore } from '../src/services/Store';
import { createInspectionStorage } from '../src/services/Store/storage';
import { start } from '../src/modules/Stopwatch/stopwatchSlice';
import { draft, submitted } from '../testUtils/inspections';

let services: ReturnType<typeof createInspectionStore>;
afterEach(() => services?.dispose());
const mount = async () => {
  services = createInspectionStore(1);
  await services.initialize();
  return services;
};

test('rehydrates inspections without rewriting their bytes and restores current timing from its own key', async () => {
  const raw = JSON.stringify([draft, { ...submitted, userId: 2 }], null, 2);
  storage.set('inspections', raw);
  jest.mocked(storage.set).mockClear();
  await mount();
  expect(services.store.getState().inspections.items).toHaveLength(2);
  services.store.dispatch(start({ now: 1000, id: 'run' }));
  expect(
    jest
      .mocked(storage.set)
      .mock.calls.every(([key]) => key === 'currentStopwatch'),
  ).toBe(true);
  expect(storage.getString('inspections')).toBe(raw);
  services.dispose();
  await mount();
  expect(services.store.getState().stopwatch).toMatchObject({
    elapsedMs: 0,
    startedAt: 1000,
    firstStartedAt: 1000,
    id: 'run',
    title: '',
    storageError: null,
  });
});

test('bad bytes are never overwritten during bootstrap and can be recovered by Retry', async () => {
  storage.set('inspections', '{broken');
  await mount();
  expect(services.store.getState().inspections.error).toBeTruthy();
  await expect(services.saveInspection(1, draft, 'draft')).rejects.toThrow();
  expect(storage.getString('inspections')).toBe('{broken');
  storage.set('inspections', JSON.stringify([draft]));
  await services.refresh();
  expect(services.store.getState().inspections.error).toBeNull();
  await services.saveInspection(1, { ...draft, site: 'Recovered' }, 'draft');
  expect(readInspections(1)[0].site).toBe('Recovered');
});

test('failed flush rolls back Redux, retains original bytes, and a recovered retry can save', async () => {
  storage.set('inspections', JSON.stringify([draft]));
  await mount();
  const warning = jest.spyOn(console, 'error').mockImplementation(() => {});
  try {
    jest.mocked(storage.set).mockImplementationOnce(() => {
      throw new Error('disk full');
    });
    await expect(
      services.saveInspection(1, { ...draft, site: 'Unsaved' }, 'draft'),
    ).rejects.toThrow();
    expect(services.store.getState().inspections.items).toEqual([draft]);
    expect(readInspections(1)).toEqual([draft]);
    expect(services.store.getState().inspections.error).toBeTruthy();
    await services.refresh();
    await services.saveInspection(
      1,
      { ...draft, site: 'Retry saved' },
      'draft',
    );
    expect(readInspections(1)[0].site).toBe('Retry saved');
  } finally {
    warning.mockRestore();
  }
});

test('adapter rejects unexpected valid external writes and corruption instead of dropping other records', async () => {
  const bridge = createInspectionStorage();
  bridge.read();
  const other = { ...draft, userId: 2 };
  storage.set('inspections', JSON.stringify([other]));
  await expect(
    bridge.setItem(
      'inspections',
      JSON.stringify({ items: JSON.stringify([draft]) }),
    ),
  ).rejects.toThrow('Reload');
  expect(readInspections(2)).toEqual([other]);
  bridge.read();
  storage.set('inspections', '{broken');
  await expect(
    bridge.setItem('inspections', JSON.stringify({ items: '[]' })),
  ).rejects.toThrow();
  expect(storage.getString('inspections')).toBe('{broken');
});

test('metadata updates guard owner, revision and active session and preserve inspection history', async () => {
  storage.set(
    'inspections',
    JSON.stringify([submitted, { ...submitted, userId: 2 }]),
  );
  await mount();
  await services.updateUpload(
    1,
    submitted.id,
    'stale',
    { uploadStatus: 'uploaded' },
    () => true,
  );
  await services.updateUpload(
    1,
    submitted.id,
    submitted.updatedAt,
    { uploadStatus: 'uploaded' },
    () => false,
  );
  expect(readInspections(1)).toEqual([submitted]);
  const uploadedAt = new Date().toISOString();
  await services.updateUpload(
    1,
    submitted.id,
    submitted.updatedAt,
    { uploadStatus: 'uploaded', uploadedAt, remoteId: 252 },
    () => true,
  );
  expect(readInspections(1)[0]).toEqual({
    ...submitted,
    uploadStatus: 'uploaded',
    uploadedAt,
    remoteId: 252,
  });
  expect(readInspections(2)[0]).toEqual({ ...submitted, userId: 2 });
  const edited = await services.saveInspection(
    1,
    { ...readInspections(1)[0], site: 'Edited' },
    'edit',
  );
  expect(edited.uploadStatus).toBe('waiting');
  expect(edited.remoteId).toBeUndefined();
  expect(edited.uploadedAt).toBeUndefined();
  expect(edited.submittedAt).toBe(submitted.submittedAt);
});
