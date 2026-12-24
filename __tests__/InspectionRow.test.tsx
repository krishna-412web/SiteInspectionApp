import React from 'react';
import { Image, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import InspectionRow from '../src/components/InspectionRow';
import type { Inspection } from '../src/types/Inspection';

const submitted: Inspection = {
  id: 'inspection-1',
  userId: 1,
  site: 'Block A, Level 2',
  safe: false,
  photos: ['/documents/inspection-photos/1/site.jpg'],
  status: 'submitted',
  createdAt: '2026-12-17T08:00:00.000Z',
  updatedAt: '2026-12-17T09:00:00.000Z',
  submittedAt: '2026-12-17T09:00:00.000Z',
};
let app: ReactTestRenderer.ReactTestRenderer;
const onPress = jest.fn();
const mount = async (inspection: Inspection) => {
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(
      <InspectionRow inspection={inspection} onPress={onPress} />,
    );
  });
};
const labels = () =>
  app.root.findAllByType(Text).map(node => node.props.children);
const button = () =>
  app.root
    .findAll(node => typeof node.props.onPress === 'function')
    .find(node => node.props.accessibilityRole === 'button')!;

beforeEach(() => onPress.mockReset());
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app.unmount());
  }
});

test.each([
  ['an older submission without upload metadata', {}],
  ['a waiting submission', { uploadStatus: 'waiting' as const }],
  [
    'a failed upload awaiting retry',
    { uploadStatus: 'waiting' as const, uploadError: 'Check your connection.' },
  ],
])('%s keeps Submitted and adds Waiting to upload', async (_, metadata) => {
  await mount({ ...submitted, ...metadata });
  expect(labels()).toContain('Submitted');
  expect(labels()).toContain('Waiting to upload');
  expect(labels()).not.toContain('Uploaded');
  expect(button().props.accessibilityLabel).toBe(
    'Block A, Level 2, Not safe, Submitted, Waiting to upload',
  );
});

test('an acknowledged upload keeps Submitted and announces Uploaded', async () => {
  await mount({
    ...submitted,
    uploadStatus: 'uploaded',
    uploadedAt: '2026-12-17T09:01:00.000Z',
    remoteId: 252,
  });
  expect(labels()).toContain('Submitted');
  expect(labels()).toContain('Uploaded');
  expect(labels()).not.toContain('Waiting to upload');
  expect(button().props.accessibilityLabel).toBe(
    'Block A, Level 2, Not safe, Submitted, Uploaded',
  );
});

test.each([undefined, 'waiting' as const, 'uploaded' as const])(
  'a draft never shows an upload badge, including stray %s metadata',
  async uploadStatus => {
    await mount({
      ...submitted,
      status: 'draft',
      site: '',
      safe: null,
      photos: [],
      uploadStatus,
    });
    expect(labels()).toContain('In progress');
    expect(labels()).not.toContain('Submitted');
    expect(labels()).not.toContain('Waiting to upload');
    expect(labels()).not.toContain('Uploaded');
    expect(button().props.accessibilityLabel).toBe(
      'No site yet, Not answered yet, In progress',
    );
    expect(app.root.findAllByType(Image)).toHaveLength(0);
  },
);

test('row still opens its inspection and falls back when the first photo fails', async () => {
  await mount({ ...submitted, photos: [...submitted.photos, '/second.jpg'] });
  const photo = app.root.findByType(Image);
  expect(photo.props.source).toEqual({ uri: `file://${submitted.photos[0]}` });
  expect(photo.props.accessibilityLabel).toBe('First inspection photo');
  await ReactTestRenderer.act(async () => photo.props.onError());
  expect(app.root.findAllByType(Image)).toHaveLength(0);
  expect(labels()).toContain('Waiting to upload');
  await ReactTestRenderer.act(async () => button().props.onPress());
  expect(onPress).toHaveBeenCalledTimes(1);
  await ReactTestRenderer.act(async () => {
    app.update(
      <InspectionRow
        inspection={{ ...submitted, photos: ['/replacement.jpg'] }}
        onPress={onPress}
      />,
    );
  });
  expect(app.root.findByType(Image).props.source).toEqual({
    uri: 'file:///replacement.jpg',
  });
});
