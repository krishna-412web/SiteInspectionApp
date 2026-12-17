import React from 'react';
import type { ComponentProps } from 'react';
import { Alert, Modal, Text, TextInput, ToastAndroid } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { usePreventRemove } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import { RESULTS } from 'react-native-permissions';
import ChecklistForm from '../src/modules/ChecklistForm';
import { useAuth } from '../src/services/Context/AuthContext';
import { useInspections } from '../src/services/Context/InspectionsContext';
import { persistInspection, readInspections } from '../src/handler/Inspection';
import { askCameraPermission } from '../src/handler/Permission';
import { deletePhoto, savePhotos } from '../src/handler/Photo';
import { storage } from '../src/handler/Storage';
import { ROUTES } from '../src/preference/StaticVariables';
import { draft, submitted } from '../testUtils/inspections';
import { deferred, user } from '../testUtils/auth';
import type { ChecklistFormParams } from '../src/services/Navigation/types';

jest.mock('../src/services/Context/AuthContext', () => ({
  useAuth: jest.fn(),
}));
jest.mock('../src/services/Context/InspectionsContext', () => ({
  useInspections: jest.fn(),
}));
jest.mock('../src/handler/Photo', () => ({
  savePhotos: jest.fn(),
  deletePhoto: jest.fn(),
}));
jest.mock('../src/handler/Permission', () => ({
  askCameraPermission: jest.fn(),
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  usePreventRemove: jest.fn(),
}));

let app: ReactTestRenderer.ReactTestRenderer | undefined;
const navigation = {
  goBack: jest.fn(),
  popTo: jest.fn(),
  setParams: jest.fn(),
  dispatch: jest.fn(),
};
const saveInspection = jest.fn();
let alert: jest.SpyInstance;
const newPath = '/documents/inspection-photos/1/new.jpg';

beforeEach(() => {
  jest.mocked(useAuth).mockReturnValue({ user } as ReturnType<typeof useAuth>);
  saveInspection
    .mockReset()
    .mockImplementation((item, action) => persistInspection(1, item, action));
  jest.mocked(useInspections).mockReturnValue({
    inspections: [],
    error: null,
    refresh: jest.fn(),
    getInspection: id => {
      const item = readInspections(1).find(record => record.id === id);
      if (!item) {
        throw new Error('Missing inspection');
      }
      return { ...item, photos: [...item.photos] };
    },
    saveInspection,
  });
  Object.values(navigation).forEach(fn => fn.mockReset());
  jest.mocked(usePreventRemove).mockClear();
  jest.mocked(savePhotos).mockReset().mockResolvedValue([newPath]);
  jest.mocked(deletePhoto).mockReset().mockResolvedValue(undefined);
  jest
    .mocked(askCameraPermission)
    .mockReset()
    .mockResolvedValue(RESULTS.GRANTED);
  alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app!.unmount());
    app = undefined;
  }
  alert.mockRestore();
});
async function mount(params: ChecklistFormParams = { mode: 'new' }) {
  const props = {
    route: { key: 'form', name: ROUTES.CHECKLIST_FORM, params },
    navigation,
  } as unknown as ComponentProps<typeof ChecklistForm>;
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<ChecklistForm {...props} />);
  });
}
function button(label: string) {
  const found = app!.root
    .findAll(node => typeof node.props.onPress === 'function')
    .find(
      node =>
        node.props.accessibilityLabel === label ||
        node
          .findAllByType(Text)
          .some(
            labelNode =>
              typeof labelNode.props.children === 'string' &&
              labelNode.props.children.includes(label),
          ),
    );
  if (!found) {
    throw new Error('Missing button: ' + label);
  }
  return found;
}
async function press(label: string) {
  await ReactTestRenderer.act(async () => {
    await button(label).props.onPress();
  });
}
function text() {
  return app!.root
    .findAllByType(Text)
    .map(node => node.props.children)
    .flat()
    .join(' ');
}
async function addGallery() {
  jest.mocked(launchImageLibrary).mockResolvedValueOnce({
    assets: [{ uri: 'content://one' }, { uri: 'content://two' }],
  });
  await press('From gallery');
}
function back() {
  const callback = jest.mocked(usePreventRemove).mock.calls.at(-1)![1];
  callback({ data: { action: { type: 'GO_BACK' } } });
}
async function dialogAction(label: string) {
  const buttons = alert.mock.calls.at(-1)![2] as {
    text: string;
    onPress?: () => unknown;
  }[];
  await ReactTestRenderer.act(async () => {
    await buttons.find(item => item.text === label)!.onPress?.();
  });
}

test('new starts empty and only Submit displays all three errors, which clear as each field is fixed', async () => {
  await mount();
  expect(app!.root.findByType(TextInput).props.value).toBe('');
  expect(text()).not.toContain('Enter the site');
  await press('Submit');
  expect(text()).toContain('Enter the site');
  expect(text()).toContain('Pick Yes or No');
  expect(text()).toContain('Add at least one photo');
  expect(saveInspection).not.toHaveBeenCalled();
  await ReactTestRenderer.act(async () =>
    app!.root.findByType(TextInput).props.onChangeText('Block B'),
  );
  await press('No');
  expect(text()).not.toContain('Enter the site');
  expect(text()).not.toContain('Pick Yes or No');
  await addGallery();
  expect(text()).not.toContain('Add at least one photo');
  await press('Submit');
  expect(readInspections(1)).toEqual([
    expect.objectContaining({
      site: 'Block B',
      safe: false,
      status: 'submitted',
    }),
  ]);
  expect(ToastAndroid.show).toHaveBeenCalledWith(
    'Inspection submitted',
    ToastAndroid.SHORT,
  );
  expect(navigation.popTo).toHaveBeenCalledWith(ROUTES.INSPECTION_LIST);
});

test('Save as draft accepts an empty form without required-field errors', async () => {
  await mount();
  await press('Save as draft');
  expect(readInspections(1)).toEqual([
    expect.objectContaining({
      site: '',
      safe: null,
      photos: [],
      status: 'draft',
    }),
  ]);
  expect(text()).not.toContain('Enter the site');
  expect(ToastAndroid.show).toHaveBeenCalledWith(
    'Draft saved',
    ToastAndroid.SHORT,
  );
});

test('existing draft opens exactly as saved and updates the same ID', async () => {
  storage.set('inspections', JSON.stringify([draft]));
  await mount({ mode: 'draft', id: draft.id });
  expect(text()).toContain('Continue inspection');
  expect(app!.root.findByType(TextInput).props.value).toBe(draft.site);
  await press('Save as draft');
  expect(readInspections(1)).toHaveLength(1);
  expect(readInspections(1)[0].id).toBe(draft.id);
});

test('preview has immutable fields, no photo controls or remove buttons, and Edit only sets route params', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'preview', id: submitted.id });
  expect(app!.root.findByType(TextInput).props.editable).toBe(false);
  expect(button('No').props.disabled).toBe(true);
  expect(button('Yes').props.disabled).toBe(true);
  expect(text()).not.toContain('Take photo');
  expect(text()).not.toContain('From gallery');
  expect(
    app!.root
      .findAll(node => typeof node.props.onPress === 'function')
      .some(node =>
        String(node.props.accessibilityLabel).startsWith('Remove photo'),
      ),
  ).toBe(false);
  await press('Edit');
  expect(navigation.setParams).toHaveBeenCalledWith({
    mode: 'edit',
    id: submitted.id,
  });
  expect(saveInspection).not.toHaveBeenCalled();
});

test('Save changes accepts empty submitted fields, preserves first submission, and returns to preview', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  await ReactTestRenderer.act(async () =>
    app!.root.findByType(TextInput).props.onChangeText(''),
  );
  await press('Save changes');
  expect(readInspections(1)[0]).toMatchObject({
    site: '',
    status: 'submitted',
    submittedAt: submitted.submittedAt,
  });
  expect(navigation.setParams).toHaveBeenCalledWith({
    mode: 'preview',
    id: submitted.id,
  });
});

test('gallery requests unlimited selection, copies every asset and appends without replacing saved photos', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  const paths = [newPath, '/documents/inspection-photos/1/new2.jpg'];
  jest.mocked(savePhotos).mockResolvedValueOnce(paths);
  await addGallery();
  expect(launchImageLibrary).toHaveBeenCalledWith({
    mediaType: 'photo',
    selectionLimit: 0,
  });
  expect(savePhotos).toHaveBeenCalledWith(
    [{ uri: 'content://one' }, { uri: 'content://two' }],
    1,
  );
  await press('Save changes');
  expect(readInspections(1)[0].photos).toEqual([...submitted.photos, ...paths]);
});

test('confirmed removal of a saved photo is deferred; discarding edits preserves saved data and file', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  await press('Remove photo 1');
  await dialogAction('Remove');
  expect(deletePhoto).not.toHaveBeenCalled();
  back();
  expect(alert).toHaveBeenLastCalledWith(
    'Discard changes?',
    expect.any(String),
    expect.any(Array),
  );
  await dialogAction('Discard');
  expect(readInspections(1)).toEqual([submitted]);
  expect(deletePhoto).not.toHaveBeenCalled();
  expect(navigation.dispatch).toHaveBeenCalledWith({ type: 'GO_BACK' });
});

test('successful save removes only detached saved photos; failed save leaves all files and the edited form intact', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  await press('Remove photo 1');
  await dialogAction('Remove');
  saveInspection.mockImplementationOnce(() => {
    throw new Error('write failure');
  });
  await press('Save changes');
  expect(deletePhoto).not.toHaveBeenCalled();
  expect(text()).toContain("Couldn't save this inspection");
  expect(navigation.setParams).not.toHaveBeenCalled();
  await press('Save changes');
  expect(readInspections(1)[0].photos).toEqual([]);
  expect(deletePhoto).toHaveBeenCalledWith(submitted.photos[0], 1);
});

test('unsaved new photos are deleted on discard without any inspection write', async () => {
  await mount();
  await addGallery();
  back();
  await dialogAction('Discard');
  expect(deletePhoto).toHaveBeenCalledWith(newPath, 1);
  expect(saveInspection).not.toHaveBeenCalled();
  expect(readInspections(1)).toEqual([]);
});

test('Back offers Save as draft, Discard and Keep editing for a changed new form', async () => {
  await mount();
  await ReactTestRenderer.act(async () =>
    app!.root.findByType(TextInput).props.onChangeText('Unfinished'),
  );
  back();
  expect(alert.mock.calls.at(-1)![0]).toBe('Save this inspection?');
  expect(
    alert.mock.calls.at(-1)![2].map((item: { text: string }) => item.text),
  ).toEqual(['Keep editing', 'Discard', 'Save as draft']);
  await dialogAction('Save as draft');
  expect(readInspections(1)[0]).toMatchObject({
    site: 'Unfinished',
    status: 'draft',
  });
});

test('blocked camera shows explanation/settings, while a first ordinary denial shows no extra dialog', async () => {
  await mount();
  jest.mocked(askCameraPermission).mockResolvedValueOnce(RESULTS.DENIED);
  await press('Take photo');
  expect(app!.root.findByType(Modal).props.visible).toBe(false);
  jest.mocked(askCameraPermission).mockResolvedValueOnce(RESULTS.BLOCKED);
  await press('Take photo');
  expect(app!.root.findByType(Modal).props.visible).toBe(true);
});

test('immediate repeat saves cannot create two inspections', async () => {
  await mount();
  const onPress = button('Save as draft').props.onPress;
  await ReactTestRenderer.act(async () => {
    await Promise.all([onPress(), onPress()]);
  });
  expect(saveInspection).toHaveBeenCalledTimes(1);
  expect(readInspections(1)).toHaveLength(1);
});

test('late photo-copy completion cleans its copies after unmount without persisting a form', async () => {
  const copying = deferred<string[]>();
  await mount();
  jest
    .mocked(launchImageLibrary)
    .mockResolvedValueOnce({ assets: [{ uri: 'content://one' }] });
  jest.mocked(savePhotos).mockReturnValueOnce(copying.promise);
  let pending!: Promise<void>;
  await ReactTestRenderer.act(async () => {
    pending = button('From gallery').props.onPress();
  });
  await ReactTestRenderer.act(async () => {
    app!.unmount();
    app = undefined;
  });
  await ReactTestRenderer.act(async () => {
    copying.resolve([newPath]);
    await pending;
  });
  expect(deletePhoto).toHaveBeenCalledWith(newPath, 1);
  expect(saveInspection).not.toHaveBeenCalled();
});

test('another user or invalid route cannot open a guessed ID', async () => {
  storage.set('inspections', JSON.stringify([{ ...submitted, userId: 2 }]));
  await mount({ mode: 'preview', id: submitted.id });
  expect(text()).toContain("Couldn't open this inspection");
  expect(text()).not.toContain('Block A');
  expect(saveInspection).not.toHaveBeenCalled();
});

test('camera appends its copied asset instead of replacing existing draft photos', async () => {
  storage.set(
    'inspections',
    JSON.stringify([{ ...draft, photos: submitted.photos }]),
  );
  const { launchCamera } = require('react-native-image-picker');
  launchCamera.mockResolvedValueOnce({
    assets: [{ uri: 'file:///camera/temp.jpg' }],
  });
  await mount({ mode: 'draft', id: draft.id });
  await press('Take photo');
  expect(launchCamera).toHaveBeenCalledWith({
    mediaType: 'photo',
    saveToPhotos: false,
  });
  await press('Save as draft');
  expect(readInspections(1)[0].photos).toEqual([...submitted.photos, newPath]);
});

test('a photo still referenced by another saved inspection is never deleted after editing', async () => {
  const shared = { ...draft, photos: submitted.photos };
  storage.set('inspections', JSON.stringify([shared, submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  await press('Remove photo 1');
  await dialogAction('Remove');
  await press('Save changes');
  expect(deletePhoto).not.toHaveBeenCalled();
  expect(
    readInspections(1).find(item => item.id === shared.id)!.photos,
  ).toEqual(submitted.photos);
});

test('cleanup failure after a successful save does not falsely report that save failed', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  await press('Remove photo 1');
  await dialogAction('Remove');
  jest.mocked(deletePhoto).mockRejectedValueOnce(new Error('unlink failed'));
  await press('Save changes');
  expect(readInspections(1)[0].photos).toEqual([]);
  expect(navigation.setParams).toHaveBeenCalledWith({
    mode: 'preview',
    id: submitted.id,
  });
  expect(text()).not.toContain("Couldn't save this inspection");
});

test('cancelled picker leaves all saved photos and local edits alone', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  await press('From gallery');
  expect(savePhotos).not.toHaveBeenCalled();
  expect(deletePhoto).not.toHaveBeenCalled();
  expect(readInspections(1)).toEqual([submitted]);
  expect(saveInspection).not.toHaveBeenCalled();
});

test('cancelled removal leaves a saved thumbnail and its file intact', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  await press('Remove photo 1');
  await dialogAction('Cancel');
  expect(button('Remove photo 1')).toBeDefined();
  expect(deletePhoto).not.toHaveBeenCalled();
  expect(readInspections(1)).toEqual([submitted]);
});

test('photo controls retain taps after site editing on Android with a focused input', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  const photoScroll = app!.root.findAll(
    node =>
      node.props.horizontal === true &&
      node.props.accessibilityLabel === 'Inspection photos',
  )[0];
  expect(photoScroll.props.keyboardShouldPersistTaps).toBe('handled');
  await ReactTestRenderer.act(async () =>
    app!.root.findByType(TextInput).props.onChangeText('Edited site'),
  );
  await press('Remove photo 1');
  expect(alert.mock.calls.at(-1)![0]).toBe('Remove this photo?');
});

test('editing a submission with another owner in the shared array preserves their record and photo path', async () => {
  const other = {
    ...submitted,
    userId: 2,
    site: 'Other owner site',
    photos: ['/documents/inspection-photos/2/other.jpg'],
  };
  storage.set('inspections', JSON.stringify([other, submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  await ReactTestRenderer.act(async () =>
    app!.root.findByType(TextInput).props.onChangeText('Own edited site'),
  );
  await press('Save changes');
  expect(JSON.parse(storage.getString('inspections')!)).toEqual([
    other,
    expect.objectContaining({
      id: submitted.id,
      userId: 1,
      site: 'Own edited site',
    }),
  ]);
  expect(deletePhoto).not.toHaveBeenCalledWith(
    other.photos[0],
    expect.anything(),
  );
});
