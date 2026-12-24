import React from 'react';
import { AppState, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import NetInfo from '@react-native-community/netinfo';
import type { NetInfoState } from '@react-native-community/netinfo';
import { InspectionsProvider } from '../src/services/Context/InspectionsContext';
import { useAuth } from '../src/services/Context/AuthContext';
import type { AuthSession } from '../src/services/Context/AuthContext';
import { uploadInspection } from '../src/services/Api';
import { storage } from '../src/handler/Storage';
import { readInspections } from '../src/handler/Inspection';
import { deferred, user } from '../testUtils/auth';
import { submitted } from '../testUtils/inspections';

jest.mock('../src/services/Context/AuthContext', () => ({
  useAuth: jest.fn(),
}));
jest.mock('../src/services/Api', () => ({ uploadInspection: jest.fn() }));
let app: ReactTestRenderer.ReactTestRenderer | undefined;
let session: AuthSession | null;
const getter = () => session;
const descriptor = Object.getOwnPropertyDescriptor(AppState, 'currentState')!;
const authValue = () =>
  ({ user, session, getActiveSession: getter } as ReturnType<typeof useAuth>);
const tree = () => (
  <InspectionsProvider>
    <Text>Ready</Text>
  </InspectionsProvider>
);
beforeEach(() => {
  session = { userId: user.id };
  jest.mocked(useAuth).mockReturnValue(authValue());
  jest.mocked(uploadInspection).mockReset();
  jest.mocked(NetInfo.addEventListener).mockClear();
  Object.defineProperty(AppState, 'currentState', {
    configurable: true,
    value: 'active',
  });
  storage.set('inspections', JSON.stringify([submitted]));
});
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app!.unmount());
    app = undefined;
  }
  Object.defineProperty(AppState, 'currentState', descriptor);
});
const online = async () => {
  const calls = jest.mocked(NetInfo.addEventListener).mock.calls;
  await ReactTestRenderer.act(async () => {
    calls[calls.length - 1][0]({
      isConnected: true,
      isInternetReachable: true,
    } as NetInfoState);
  });
};
test('published logout invalidation aborts before user removal, and failed logout recovery starts a fresh worker', async () => {
  const old = deferred<{ id: number }>();
  jest.mocked(uploadInspection).mockReturnValueOnce(old.promise);
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(tree());
  });
  await online();
  expect(uploadInspection).toHaveBeenCalledTimes(1);
  const signal = jest.mocked(uploadInspection).mock.calls[0][1]!;
  session = null;
  jest.mocked(useAuth).mockReturnValue(authValue());
  await ReactTestRenderer.act(async () => app!.update(tree()));
  expect(signal.aborted).toBe(true);
  const recovered = deferred<{ id: number }>();
  jest.mocked(uploadInspection).mockReturnValueOnce(recovered.promise);
  session = { userId: user.id };
  jest.mocked(useAuth).mockReturnValue(authValue());
  await ReactTestRenderer.act(async () => app!.update(tree()));
  await online();
  expect(uploadInspection).toHaveBeenCalledTimes(2);
  await ReactTestRenderer.act(async () => old.resolve({ id: 252 }));
  expect(readInspections(1)).toEqual([submitted]);
  await ReactTestRenderer.act(async () => recovered.resolve({ id: 252 }));
  expect(readInspections(1)[0].uploadStatus).toBe('uploaded');
});
