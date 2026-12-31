import React from 'react';
import type { ComponentProps } from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { FlashList } from '@shopify/flash-list';
import { useFocusEffect } from '@react-navigation/native';
import More from '../src/modules/More';
import OfflineDashboard from '../src/modules/OfflineDashboard';
import { useInspections } from '../src/services/Context/InspectionsContext';
import { useUploadRetry } from '../src/services/Store/UploadSync';
import inspections, {
  setOnline,
  setUploading,
} from '../src/services/Store/inspectionsSlice';
import { ROUTES } from '../src/preference/StaticVariables';
import { draft, submitted } from '../testUtils/inspections';

jest.mock('../src/services/Context/InspectionsContext', () => ({
  useInspections: jest.fn(),
}));
jest.mock('../src/services/Store/UploadSync', () => ({
  useUploadRetry: jest.fn(),
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: jest.fn(),
}));
const navigation = { navigate: jest.fn(), goBack: jest.fn() };
const refresh = jest.fn();
const retry = jest.fn();
let app: ReactTestRenderer.ReactTestRenderer;
let store: ReturnType<typeof createStore>;
const createStore = () => configureStore({ reducer: { inspections } });
beforeEach(() => {
  store = createStore();
  navigation.navigate.mockReset();
  refresh.mockReset();
  retry.mockReset();
  jest.mocked(useFocusEffect).mockImplementation(effect => {
    effect();
  });
  jest.mocked(useUploadRetry).mockReturnValue(retry);
  jest.mocked(useInspections).mockReturnValue({
    inspections: [draft, submitted],
    error: null,
    refresh,
    getInspection: jest.fn(),
    saveInspection: jest.fn(),
  });
});
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app.unmount());
  }
});
const mount = async (dashboard = false) => {
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(
      <Provider store={store}>
        {dashboard ? (
          <OfflineDashboard
            {...({ navigation } as unknown as ComponentProps<
              typeof OfflineDashboard
            >)}
          />
        ) : (
          <More
            {...({ navigation } as unknown as ComponentProps<typeof More>)}
          />
        )}
      </Provider>,
    );
  });
};
const button = (label: string) =>
  app.root
    .findAll(node => typeof node.props.onPress === 'function')
    .find(node =>
      node.findAllByType(Text).some(text => text.props.children === label),
    )!;

test('More cards navigate to their centralized routes', async () => {
  await mount();
  await ReactTestRenderer.act(async () =>
    button('Offline dashboard').props.onPress(),
  );
  expect(navigation.navigate).toHaveBeenLastCalledWith(
    ROUTES.OFFLINE_DASHBOARD,
  );
  await ReactTestRenderer.act(async () => button('Stopwatch').props.onPress());
  expect(navigation.navigate).toHaveBeenLastCalledWith(ROUTES.STOPWATCH);
});

test('dashboard refreshes on focus, excludes drafts, disables unknown/offline retry and opens existing preview', async () => {
  await mount(true);
  expect(refresh).toHaveBeenCalled();
  expect(button('Retry uploads').props.disabled).toBe(true);
  const list = app.root.findByType(FlashList);
  expect(
    list.props.data.filter((row: { item?: unknown }) => row.item),
  ).toHaveLength(1);
  const row = list.props.renderItem({
    item: { key: submitted.id, item: submitted },
  });
  await ReactTestRenderer.act(async () => row.props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.INSPECTIONS_TAB, {
    screen: ROUTES.CHECKLIST_FORM,
    params: { mode: 'preview', id: submitted.id },
    initial: false,
  });
  await ReactTestRenderer.act(async () => {
    store.dispatch(setOnline(true));
  });
  expect(button('Retry uploads').props.disabled).toBe(false);
  await ReactTestRenderer.act(async () =>
    button('Retry uploads').props.onPress(),
  );
  expect(retry).toHaveBeenCalledTimes(1);
  await ReactTestRenderer.act(async () => {
    store.dispatch(
      setUploading({
        userId: 1,
        id: submitted.id,
        revision: submitted.updatedAt,
        requestId: 1,
      }),
    );
  });
  expect(button('Uploading…').props.disabled).toBe(true);
});

test('dashboard storage error hides stale rows and offers a read Retry rather than an upload', async () => {
  jest.mocked(useInspections).mockReturnValue({
    inspections: [submitted],
    error: "Couldn't read your inspections",
    refresh,
    getInspection: jest.fn(),
    saveInspection: jest.fn(),
  });
  await mount(true);
  expect(app.root.findByType(FlashList).props.data).toEqual([]);
  await ReactTestRenderer.act(async () => button('Try again').props.onPress());
  expect(refresh).toHaveBeenCalled();
  expect(retry).not.toHaveBeenCalled();
});
