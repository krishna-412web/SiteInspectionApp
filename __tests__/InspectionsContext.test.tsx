import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
  InspectionsProvider,
  useInspections,
} from '../src/services/Context/InspectionsContext';
import { useAuth } from '../src/services/Context/AuthContext';
import { storage } from '../src/handler/Storage';
import { draft } from '../testUtils/inspections';
import { otherUser, user } from '../testUtils/auth';

jest.mock('../src/services/Context/AuthContext', () => ({
  useAuth: jest.fn(),
}));
let state: ReturnType<typeof useInspections>;
let app: ReactTestRenderer.ReactTestRenderer;
function Probe() {
  state = useInspections();
  return <Text>{state.error ?? String(state.inspections.length)}</Text>;
}
beforeEach(() => {
  jest.mocked(useAuth).mockReturnValue({ user } as ReturnType<typeof useAuth>);
});
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app.unmount());
  }
});
async function mount() {
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(
      <InspectionsProvider key={user.id}>
        <Probe />
      </InspectionsProvider>,
    );
  });
}

test('refresh sees actual saved changes and failed reads keep bytes available for retry', async () => {
  await mount();
  storage.set('inspections.1', '{broken');
  await ReactTestRenderer.act(async () => state.refresh());
  expect(state.error).toBe("Couldn't read your inspections");
  expect(state.inspections).toEqual([]);
  expect(storage.getString('inspections.1')).toBe('{broken');
  storage.set('inspections.1', JSON.stringify([draft]));
  await ReactTestRenderer.act(async () => state.refresh());
  expect(state.error).toBeNull();
  expect(state.inspections).toEqual([draft]);
});

test('loading a working copy never lets unsaved edits mutate shared or persistent records', async () => {
  storage.set('inspections.1', JSON.stringify([draft]));
  await mount();
  await ReactTestRenderer.act(async () => state.refresh());
  const copy = state.getInspection(draft.id);
  copy.site = 'Unsaved';
  copy.photos.push('unsaved-path');
  expect(state.inspections).toEqual([draft]);
  expect(JSON.parse(storage.getString('inspections.1')!)).toEqual([draft]);
});

test('per-user provider remount cannot expose the previous owner records', async () => {
  storage.set('inspections.1', JSON.stringify([draft]));
  storage.set(
    `inspections.${otherUser.id}`,
    JSON.stringify([{ ...draft, userId: otherUser.id, id: 'other' }]),
  );
  await mount();
  await ReactTestRenderer.act(async () => state.refresh());
  expect(state.inspections[0].userId).toBe(1);
  jest
    .mocked(useAuth)
    .mockReturnValue({ user: otherUser } as ReturnType<typeof useAuth>);
  await ReactTestRenderer.act(async () =>
    app.update(
      <InspectionsProvider key={otherUser.id}>
        <Probe />
      </InspectionsProvider>,
    ),
  );
  expect(state.inspections).toEqual([]);
  expect(() => state.getInspection(draft.id)).toThrow();
  await ReactTestRenderer.act(async () => state.refresh());
  expect(state.inspections.every(item => item.userId === otherUser.id)).toBe(
    true,
  );
});

test('logout can remove the protected subtree without reading an invalid owner during navigation teardown', async () => {
  await mount();
  jest
    .mocked(useAuth)
    .mockReturnValue({ user: null } as ReturnType<typeof useAuth>);
  await ReactTestRenderer.act(async () =>
    app.update(
      <InspectionsProvider>
        <Probe />
      </InspectionsProvider>,
    ),
  );
  expect(app.toJSON()).toBeNull();
  expect(storage.getString).not.toHaveBeenCalledWith('inspections.0');
});
