import React from 'react';
import { Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import ChecklistForm from '../src/modules/ChecklistForm';
import { saveUser, storage } from '../src/handler/Storage';
import { saveToken } from '../src/handler/Token';
import { user } from '../testUtils/auth';
import { submitted } from '../testUtils/inspections';

let app: ReactTestRenderer.ReactTestRenderer;
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app.unmount());
  }
});
async function mount() {
  saveUser(user);
  await saveToken('test-token');
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<App />);
  });
}
async function press(label: string) {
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
}

test('Home new entry has a list underneath; save returns to list and reopening uses draft mode', async () => {
  await mount();
  await press('Start new inspection');
  expect(app.root.findByType(ChecklistForm).props.route.params).toEqual({
    mode: 'new',
  });
  await press('Save as draft');
  expect(app.root.findAllByType(ChecklistForm)).toHaveLength(0);
  const saved = JSON.parse(storage.getString('inspections.1')!)[0];
  await press('No site yet, Not answered yet, In progress');
  expect(app.root.findByType(ChecklistForm).props.route.params).toEqual({
    mode: 'draft',
    id: saved.id,
  });
});

test('submitted row opens one preview screen; Edit and Save changes keep that same route and record', async () => {
  storage.set('inspections.1', JSON.stringify([submitted]));
  await mount();
  await press('Inspections tab');
  await press('Block A, Level 2, Not safe, Submitted');
  const key = app.root.findByType(ChecklistForm).props.route.key;
  expect(app.root.findByType(ChecklistForm).props.route.params.mode).toBe(
    'preview',
  );
  await press('Edit');
  expect(app.root.findByType(ChecklistForm).props.route.params.mode).toBe(
    'edit',
  );
  await ReactTestRenderer.act(async () =>
    app.root.findByType(TextInput).props.onChangeText(''),
  );
  await press('Save changes');
  expect(app.root.findByType(ChecklistForm).props.route.key).toBe(key);
  expect(app.root.findByType(ChecklistForm).props.route.params.mode).toBe(
    'preview',
  );
  expect(JSON.parse(storage.getString('inspections.1')!)).toEqual([
    expect.objectContaining({
      id: submitted.id,
      site: '',
      status: 'submitted',
    }),
  ]);
});
