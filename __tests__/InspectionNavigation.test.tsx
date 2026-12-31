import React from 'react';
import { FlatList, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import ChecklistForm from '../src/modules/ChecklistForm';
import Home from '../src/modules/Home';
import InspectionList from '../src/modules/InspectionList';
import InspectionRow from '../src/components/InspectionRow';
import { saveUser, storage } from '../src/handler/Storage';
import { saveToken } from '../src/handler/Token';
import { deferred, user } from '../testUtils/auth';
import * as StoreProvider from '../src/services/Store/Provider';
import { draft, submitted } from '../testUtils/inspections';

let app: ReactTestRenderer.ReactTestRenderer;
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app.unmount());
  }
});
const mount = async () => {
  saveUser(user);
  await saveToken('test-token');
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<App />);
  });
};
const press = async (label: string) => {
  const node =
    app.root.findAll(
      item =>
        typeof item.props.onPress === 'function' &&
        item.props.accessibilityLabel === label,
    )[0] ??
    app.root
      .findAll(candidate => typeof candidate.props.onPress === 'function')
      .find(item =>
        item
          .findAllByType(Text)
          .some(
            text =>
              typeof text.props.children === 'string' &&
              text.props.children.includes(label),
          ),
      );
  if (!node) {
    throw new Error('Missing action: ' + label);
  }
  await ReactTestRenderer.act(async () => {
    await node.props.onPress({ preventDefault: jest.fn() });
  });
};

test('Home new entry has a list underneath; save returns to list and reopening uses draft mode', async () => {
  const other = { ...submitted, userId: 2, site: 'Other owner site' };
  storage.set('inspections', JSON.stringify([other]));
  await mount();
  await press('Start new inspection');
  expect(app.root.findByType(ChecklistForm).props.route.params).toEqual({
    mode: 'new',
  });
  await ReactTestRenderer.act(async () =>
    app.root
      .findByProps({ accessibilityLabel: 'Site' })
      .props.onChangeText('New draft'),
  );
  await press('Save as draft');
  expect(app.root.findAllByType(ChecklistForm)).toHaveLength(1);
  await press('OK');
  expect(app.root.findAllByType(ChecklistForm)).toHaveLength(0);
  const all = JSON.parse(storage.getString('inspections')!);
  expect(all).toHaveLength(2);
  expect(all[0]).toEqual(other);
  const saved = all[1];
  expect(saved.userId).toBe(user.id);
  await press('New draft, Not answered yet, In progress');
  expect(app.root.findByType(ChecklistForm).props.route.params).toEqual({
    mode: 'draft',
    id: saved.id,
  });
});

test('submitted row opens one preview screen; Edit and Save changes keep that same route and record', async () => {
  const other = { ...submitted, userId: 2, site: 'Other owner site' };
  storage.set('inspections', JSON.stringify([other, submitted]));
  await mount();
  await press('Inspections tab');
  await press('Block A, Level 2, Not safe, Submitted, Waiting to upload');
  const key = app.root.findByType(ChecklistForm).props.route.key;
  expect(app.root.findByType(ChecklistForm).props.route.params.mode).toBe(
    'preview',
  );
  await press('Edit');
  expect(app.root.findByType(ChecklistForm).props.route.params.mode).toBe(
    'edit',
  );
  await ReactTestRenderer.act(async () =>
    app.root
      .findByProps({ accessibilityLabel: 'Site' })
      .props.onChangeText('Valid edited site'),
  );
  await press('Save changes');
  expect(app.root.findByType(ChecklistForm).props.route.params.mode).toBe(
    'edit',
  );
  await press('OK');
  expect(app.root.findByType(ChecklistForm).props.route.key).toBe(key);
  expect(app.root.findByType(ChecklistForm).props.route.params.mode).toBe(
    'preview',
  );
  expect(JSON.parse(storage.getString('inspections')!)).toEqual([
    other,
    expect.objectContaining({
      id: submitted.id,
      site: 'Valid edited site',
      status: 'submitted',
    }),
  ]);
});

test('Home blur does not reread storage; refocus reloads current-user recent data', async () => {
  storage.set('inspections', JSON.stringify([draft]));
  await mount();
  expect(app.root.findByType(Home).findByType(FlatList).props.data).toEqual([
    draft,
  ]);
  jest.mocked(storage.getString).mockClear();
  await press('Profile tab');
  expect(storage.getString).not.toHaveBeenCalledWith('inspections');
  const changed = { ...submitted, site: 'Latest saved site' };
  const other = { ...draft, userId: 2, site: 'Other owner site' };
  storage.set('inspections', JSON.stringify([changed, other]));
  expect(storage.getString).not.toHaveBeenCalledWith('inspections');
  await press('Home tab');
  expect(storage.getString).toHaveBeenCalledWith('inspections');
  expect(app.root.findByType(Home).findByType(FlatList).props.data).toEqual([
    changed,
  ]);
});

test('InspectionList refocus rereads saved data and recovers from a repaired shared collection', async () => {
  storage.set('inspections', JSON.stringify([draft]));
  await mount();
  await press('Inspections tab');
  expect(
    app.root.findByType(InspectionList).findAllByType(InspectionRow)[0].props
      .inspection,
  ).toEqual(draft);
  jest.mocked(storage.getString).mockClear();
  await press('Profile tab');
  expect(storage.getString).not.toHaveBeenCalledWith('inspections');
  storage.set('inspections', '{broken');
  await press('Inspections tab');
  expect(
    app.root.findByType(InspectionList).findAllByType(InspectionRow),
  ).toHaveLength(0);
  expect(
    app.root
      .findByType(InspectionList)
      .findAllByType(Text)
      .map(node => node.props.children)
      .join(' '),
  ).toContain("Couldn't read your inspections");
  await press('Profile tab');
  const changed = { ...submitted, site: 'Updated while away' };
  storage.set('inspections', JSON.stringify([changed]));
  await press('Inspections tab');
  expect(
    app.root.findByType(InspectionList).findAllByType(InspectionRow)[0].props
      .inspection,
  ).toEqual(changed);
});

test('pull-to-refresh stays active until the asynchronous storage refresh completes', async () => {
  storage.set('inspections', JSON.stringify([draft]));
  await mount();
  await press('Inspections tab');
  const gate = deferred<void>();
  const original = StoreProvider.useInspectionStore;
  const spy = jest
    .spyOn(StoreProvider, 'useInspectionStore')
    .mockImplementation(() => ({
      ...original(),
      refresh: () => gate.promise,
    }));
  try {
    await ReactTestRenderer.act(async () => app.update(<App />));
    let pending: Promise<void>;
    await ReactTestRenderer.act(async () => {
      pending = app.root
        .findByType(InspectionList)
        .findByType(FlatList)
        .props.onRefresh();
    });
    expect(
      app.root.findByType(InspectionList).findByType(FlatList).props.refreshing,
    ).toBe(true);
    await ReactTestRenderer.act(async () => {
      gate.resolve();
      await pending;
    });
    expect(
      app.root.findByType(InspectionList).findByType(FlatList).props.refreshing,
    ).toBe(false);
  } finally {
    gate.resolve();
    spy.mockRestore();
  }
});
