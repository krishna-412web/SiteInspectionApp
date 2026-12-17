import React from 'react';
import type { ComponentProps } from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { FlashList } from '@shopify/flash-list';
import InspectionList from '../src/modules/InspectionList';
import InspectionRow from '../src/components/InspectionRow';
import { useInspections } from '../src/services/Context/InspectionsContext';
import { ROUTES } from '../src/preference/StaticVariables';
import { draft, submitted } from '../testUtils/inspections';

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
    typeof InspectionList
  >;
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<InspectionList {...props} />);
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

test('one FlashList contains grouped rows, focus/refresh reads, and correct draft/preview params', async () => {
  await mount();
  expect(refresh).toHaveBeenCalledTimes(1);
  const list = app.root.findByType(FlashList);
  expect(list.props.data.map((row: { type: string }) => row.type)).toEqual([
    'heading',
    'inspection',
    'heading',
    'inspection',
  ]);
  expect(list.props.getItemType(list.props.data[0])).toBe('heading');
  expect(list.props.refreshing).toBe(false);
  await ReactTestRenderer.act(async () => list.props.onRefresh());
  expect(refresh).toHaveBeenCalledTimes(2);
  const rows = app.root.findAllByType(InspectionRow);
  await ReactTestRenderer.act(async () => rows[0].props.onPress());
  expect(navigate).toHaveBeenLastCalledWith(ROUTES.CHECKLIST_FORM, {
    mode: 'draft',
    id: draft.id,
  });
  await ReactTestRenderer.act(async () => rows[1].props.onPress());
  expect(navigate).toHaveBeenLastCalledWith(ROUTES.CHECKLIST_FORM, {
    mode: 'preview',
    id: submitted.id,
  });
  await ReactTestRenderer.act(async () =>
    buttonContaining('New inspection').props.onPress(),
  );
  expect(navigate).toHaveBeenLastCalledWith(ROUTES.CHECKLIST_FORM, {
    mode: 'new',
  });
});

test('empty state starts a blank form', async () => {
  await mount([]);
  await ReactTestRenderer.act(async () =>
    buttonContaining('Start your first inspection').props.onPress(),
  );
  expect(navigate).toHaveBeenCalledWith(ROUTES.CHECKLIST_FORM, { mode: 'new' });
  expect(app.root.findAllByType(FlashList)).toHaveLength(0);
});

test('read error is distinct from empty and offers retry without creating an inspection', async () => {
  await mount([], "Couldn't read your inspections");
  await ReactTestRenderer.act(async () =>
    buttonContaining('Try again').props.onPress(),
  );
  expect(refresh).toHaveBeenCalledTimes(2);
  expect(navigate).not.toHaveBeenCalled();
  expect(
    app.root
      .findAllByType(Text)
      .map(node => node.props.children)
      .join(' '),
  ).not.toContain('No inspections yet');
});

test('unfinished row uses No site yet and unanswered safety, never falsely Not safe', async () => {
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(
      <InspectionRow inspection={{ ...draft, site: '' }} onPress={jest.fn()} />,
    );
  });
  const label = app.root.findAll(
    node =>
      typeof node.props.onPress === 'function' &&
      String(node.props.accessibilityLabel).includes('No site yet'),
  )[0].props.accessibilityLabel;
  expect(label).toContain('No site yet');
  expect(label).toContain('Not answered yet');
  expect(label).not.toContain('Not safe');
});
