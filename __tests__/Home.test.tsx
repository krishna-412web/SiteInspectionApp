import React from 'react';
import type { ComponentProps } from 'react';
import { FlatList, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import Home from '../src/modules/Home';
import InspectionRow from '../src/components/InspectionRow';
import { useAuth } from '../src/services/Context/AuthContext';
import { useInspections } from '../src/services/Context/InspectionsContext';
import { ROUTES } from '../src/preference/StaticVariables';
import { draft, submitted } from '../testUtils/inspections';
import { user } from '../testUtils/auth';

jest.mock('../src/services/Context/AuthContext', () => ({
  useAuth: jest.fn(),
}));
jest.mock('../src/services/Context/InspectionsContext', () => ({
  useInspections: jest.fn(),
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: (callback: () => void) =>
    require('react').useEffect(callback, [callback]),
}));
let app: ReactTestRenderer.ReactTestRenderer;
const navigate = jest.fn();
const refresh = jest.fn();
beforeEach(() => {
  navigate.mockReset();
  refresh.mockReset();
  jest.mocked(useAuth).mockReturnValue({ user } as ReturnType<typeof useAuth>);
});
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app.unmount());
  }
});
async function mount(
  inspections = [draft, submitted],
  error: string | null = null,
) {
  jest.mocked(useInspections).mockReturnValue({
    inspections,
    error,
    refresh,
    getInspection: jest.fn(),
    saveInspection: jest.fn(),
  });
  const props = { navigation: { navigate } } as unknown as ComponentProps<
    typeof Home
  >;
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<Home {...props} />);
  });
}
function buttonContaining(label: string) {
  return app.root
    .findAll(node => typeof node.props.onPress === 'function')
    .find(node =>
      node
        .findAllByType(Text)
        .some(
          text =>
            typeof text.props.children === 'string' &&
            text.props.children.includes(label),
        ),
    )!;
}
function screenText() {
  return app.root
    .findAllByType(Text)
    .map(node => node.props.children)
    .join(' ');
}

test('one FlatList keeps the four latest inspections without mutating the provider collection', async () => {
  const input = Array.from({ length: 6 }, (_, index) => ({
    ...draft,
    id: `recent-${index}`,
    site: `Site ${index}`,
    updatedAt: `2026-12-17T0${index}:00:00.000Z`,
  }));
  const original = [...input];
  await mount(input);
  const list = app.root.findByType(FlatList);
  expect(list.props.data.map((item: typeof draft) => item.id)).toEqual([
    'recent-5',
    'recent-4',
    'recent-3',
    'recent-2',
  ]);
  expect(input).toEqual(original);
  expect(list.props.keyExtractor(input[0])).toBe(input[0].id);
  expect(screenText()).toContain(user.firstName);
  expect(screenText()).toContain('In progress');
  expect(screenText()).toContain('Submitted');
  expect(screenText()).toContain('Recent');
  expect(refresh).toHaveBeenCalledTimes(1);
});

test('recent rows and header actions preserve draft, preview, new and see-all navigation', async () => {
  await mount();
  const list = app.root.findByType(FlatList);
  for (const item of [draft, submitted]) {
    const row = list.props.renderItem({ item });
    expect(row.type).toBe(InspectionRow);
    await ReactTestRenderer.act(async () => row.props.onPress());
    expect(navigate).toHaveBeenLastCalledWith(ROUTES.INSPECTIONS_TAB, {
      screen: ROUTES.CHECKLIST_FORM,
      params: {
        mode: item.status === 'draft' ? 'draft' : 'preview',
        id: item.id,
      },
      initial: false,
    });
  }
  await ReactTestRenderer.act(async () =>
    buttonContaining('Start new inspection').props.onPress(),
  );
  expect(navigate).toHaveBeenLastCalledWith(ROUTES.INSPECTIONS_TAB, {
    screen: ROUTES.CHECKLIST_FORM,
    params: { mode: 'new' },
    initial: false,
  });
  await ReactTestRenderer.act(async () =>
    buttonContaining('See all').props.onPress(),
  );
  expect(navigate).toHaveBeenLastCalledWith(ROUTES.INSPECTIONS_TAB, {
    screen: ROUTES.INSPECTION_LIST,
  });
});

test('empty Home retains the header and offers a new inspection', async () => {
  await mount([]);
  expect(app.root.findByType(FlatList).props.data).toEqual([]);
  expect(screenText()).toContain('No inspections yet');
  expect(buttonContaining('Start new inspection')).toBeDefined();
});

test('a read error hides stale recent rows and the normal empty prompt while offering Retry', async () => {
  await mount([draft], "Couldn't read your inspections");
  const list = app.root.findByType(FlatList);
  expect(list.props.data).toEqual([]);
  expect(list.props.ListEmptyComponent).toBeUndefined();
  expect(screenText()).toContain("Couldn't read your inspections");
  expect(screenText()).not.toContain('No inspections yet');
  await ReactTestRenderer.act(async () =>
    buttonContaining('Try again').props.onPress(),
  );
  expect(refresh).toHaveBeenCalledTimes(2);
  expect(navigate).not.toHaveBeenCalled();
});
