import React from 'react';
import type { ComponentProps } from 'react';
import { Linking, Modal, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { FlashList } from '@shopify/flash-list';
import { usePreventRemove } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import { RESULTS } from 'react-native-permissions';
import ChecklistForm from '../src/modules/ChecklistForm';
import NotificationModal from '../src/components/NotificationModal';
import StopwatchPicker from '../src/components/StopwatchPicker';
import type { Notification } from '../src/components/NotificationModal';
import { useAuth } from '../src/services/Context/AuthContext';
import { useInspections } from '../src/services/Context/InspectionsContext';
import { readInspections } from '../src/handler/Inspection';
import * as InspectionHandler from '../src/handler/Inspection';
import { askCameraPermission } from '../src/handler/Permission';
import { deletePhoto, savePhotos } from '../src/handler/Photo';
import { storage } from '../src/handler/Storage';
import {
  saveStopwatchSession,
  readStopwatchSessions,
} from '../src/handler/Stopwatch';
import { ROUTES } from '../src/preference/StaticVariables';
import { draft, submitted, persistInspection } from '../testUtils/inspections';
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
});
afterEach(async () => {
  if (app) {
    await ReactTestRenderer.act(async () => app!.unmount());
    app = undefined;
  }
});
const mount = async (params: ChecklistFormParams = { mode: 'new' }) => {
  const props = {
    route: { key: 'form', name: ROUTES.CHECKLIST_FORM, params },
    navigation,
  } as unknown as ComponentProps<typeof ChecklistForm>;
  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<ChecklistForm {...props} />);
  });
};
const button = (label: string) => {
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
};
const press = async (label: string) => {
  await ReactTestRenderer.act(async () => {
    await button(label).props.onPress();
  });
};
const savedTimeLabel = (
  label: string,
  session: { startedAt: string; stoppedAt: string },
) =>
  `${label} · Started at ${new Date(
    session.startedAt,
  ).toLocaleString()} · Ended at ${new Date(
    session.stoppedAt,
  ).toLocaleString()}`;
const text = () => {
  return app!.root
    .findAllByType(Text)
    .map(node => node.props.children)
    .flat()
    .join(' ');
};
const addGallery = async () => {
  jest.mocked(launchImageLibrary).mockResolvedValueOnce({
    assets: [{ uri: 'content://one' }, { uri: 'content://two' }],
  });
  await press('From gallery');
};
const back = async () => {
  const callback = jest.mocked(usePreventRemove).mock.calls.at(-1)![1];
  await ReactTestRenderer.act(async () => {
    callback({ data: { action: { type: 'GO_BACK' } } });
  });
};
const notification = () =>
  app!.root.findByType(NotificationModal).props
    .notification as Notification | null;

const dialogAction = async (label: string) => {
  const action = app!.root
    .findByType(NotificationModal)
    .findAll(
      node =>
        typeof node.props.onPress === 'function' &&
        node.props.accessibilityLabel === label,
    )[0];
  if (!action) {
    throw new Error('Missing modal action: ' + label);
  }
  await ReactTestRenderer.act(async () => action.props.onPress());
};

test('new starts empty and only Submit displays all three errors, which clear as each field is fixed', async () => {
  await mount();
  expect(
    app!.root.findByProps({ accessibilityLabel: 'Site' }).props.value,
  ).toBe('');
  expect(text()).not.toContain('Enter the site');
  await press('Submit');
  expect(text()).toContain('Enter the site');
  expect(text()).toContain('Pick Yes or No');
  expect(text()).toContain('Add at least one photo');
  expect(saveInspection).not.toHaveBeenCalled();
  await ReactTestRenderer.act(async () =>
    app!.root
      .findByProps({ accessibilityLabel: 'Site' })
      .props.onChangeText('Block B'),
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
  expect(notification()?.title).toBe('Inspection submitted');
  expect(navigation.popTo).not.toHaveBeenCalled();
  await dialogAction('OK');
  expect(navigation.popTo).toHaveBeenCalledWith(ROUTES.INSPECTION_LIST);
});

test('Save as draft blocks empty/whitespace forms and allows a No-only partial draft', async () => {
  await mount();
  await press('Save as draft');
  expect(saveInspection).not.toHaveBeenCalled();
  expect(readInspections(1)).toEqual([]);
  expect(text()).toContain('Add something before saving a draft');
  await ReactTestRenderer.act(async () =>
    app!.root
      .findByProps({ accessibilityLabel: 'Site' })
      .props.onChangeText('   '),
  );
  expect(text()).toContain('Add something before saving a draft');
  await press('No');
  expect(text()).not.toContain('Add something before saving a draft');
  await press('Save as draft');
  expect(readInspections(1)).toEqual([
    expect.objectContaining({
      site: '   ',
      safe: false,
      photos: [],
      status: 'draft',
    }),
  ]);
  expect(notification()?.title).toBe('Draft saved');
  expect(navigation.popTo).not.toHaveBeenCalled();
  await dialogAction('OK');
  expect(navigation.popTo).toHaveBeenCalledWith(ROUTES.INSPECTION_LIST);
});

test('existing draft opens exactly as saved and updates the same ID', async () => {
  storage.set('inspections', JSON.stringify([draft]));
  await mount({ mode: 'draft', id: draft.id });
  expect(text()).toContain('Continue inspection');
  expect(
    app!.root.findByProps({ accessibilityLabel: 'Site' }).props.value,
  ).toBe(draft.site);
  await press('Save as draft');
  expect(readInspections(1)).toHaveLength(1);
  expect(readInspections(1)[0].id).toBe(draft.id);
});

test('preview has immutable fields, no photo controls or remove buttons, and Edit only sets route params', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'preview', id: submitted.id });
  expect(
    app!.root.findByProps({ accessibilityLabel: 'Site' }).props.editable,
  ).toBe(false);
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

test('Save changes rejects a blank site, preserves the saved submission, and returns to preview only after valid-save acknowledgement', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  await ReactTestRenderer.act(async () =>
    app!.root
      .findByProps({ accessibilityLabel: 'Site' })
      .props.onChangeText(''),
  );
  await press('Save changes');
  expect(saveInspection).not.toHaveBeenCalled();
  expect(readInspections(1)).toEqual([submitted]);
  expect(text()).toContain('Enter the site');
  expect(text()).toContain('save changes');
  expect(navigation.setParams).not.toHaveBeenCalled();
  await ReactTestRenderer.act(async () =>
    app!.root
      .findByProps({ accessibilityLabel: 'Site' })
      .props.onChangeText('  '),
  );
  expect(text()).toContain('Enter the site');
  await ReactTestRenderer.act(async () =>
    app!.root
      .findByProps({ accessibilityLabel: 'Site' })
      .props.onChangeText('Valid edit'),
  );
  expect(text()).not.toContain('Enter the site');
  await press('Save changes');
  expect(readInspections(1)[0]).toMatchObject({
    site: 'Valid edit',
    status: 'submitted',
    submittedAt: submitted.submittedAt,
  });
  expect(notification()?.title).toBe('Changes saved');
  expect(navigation.setParams).not.toHaveBeenCalled();
  await dialogAction('OK');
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
  await back();
  expect(notification()?.title).toBe('Discard changes?');
  await dialogAction('Discard');
  expect(readInspections(1)).toEqual([submitted]);
  expect(deletePhoto).not.toHaveBeenCalled();
  expect(navigation.dispatch).toHaveBeenCalledWith({ type: 'GO_BACK' });
});

test('successful save removes only detached saved photos; failed save leaves all files and the edited form intact', async () => {
  const kept = '/documents/inspection-photos/1/kept.jpg';
  storage.set(
    'inspections',
    JSON.stringify([{ ...submitted, photos: [...submitted.photos, kept] }]),
  );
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
  expect(readInspections(1)[0].photos).toEqual([kept]);
  expect(deletePhoto).toHaveBeenCalledWith(submitted.photos[0], 1);
});

test('unsaved new photos are deleted on discard without any inspection write', async () => {
  await mount();
  await addGallery();
  await back();
  await dialogAction('Discard');
  expect(deletePhoto).toHaveBeenCalledWith(newPath, 1);
  expect(saveInspection).not.toHaveBeenCalled();
  expect(readInspections(1)).toEqual([]);
});

test('Back offers Save as draft, Discard and Keep editing for a changed new form', async () => {
  await mount();
  await ReactTestRenderer.act(async () =>
    app!.root
      .findByProps({ accessibilityLabel: 'Site' })
      .props.onChangeText('Unfinished'),
  );
  await back();
  expect(notification()?.title).toBe('Save this inspection?');
  expect(notification()?.actions.map(action => action.text)).toEqual([
    'Keep editing',
    'Discard',
    'Save as draft',
  ]);
  await dialogAction('Save as draft');
  expect(readInspections(1)[0]).toMatchObject({
    site: 'Unfinished',
    status: 'draft',
  });
  expect(navigation.dispatch).not.toHaveBeenCalled();
  await dialogAction('OK');
  expect(navigation.dispatch).toHaveBeenCalledWith({ type: 'GO_BACK' });
});

test('blocked camera shows explanation/settings, while a first ordinary denial shows no extra dialog', async () => {
  await mount();
  jest.mocked(askCameraPermission).mockResolvedValueOnce(RESULTS.DENIED);
  await press('Take photo');
  expect(app!.root.findAllByType(Modal)).toHaveLength(0);
  jest.mocked(askCameraPermission).mockResolvedValueOnce(RESULTS.BLOCKED);
  await press('Take photo');
  expect(app!.root.findByType(Modal).props.visible).toBe(true);
});

test('immediate repeat saves cannot create two inspections', async () => {
  await mount();
  await press('No');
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
  storage.set(
    'inspections',
    JSON.stringify([
      shared,
      {
        ...submitted,
        photos: [
          ...submitted.photos,
          '/documents/inspection-photos/1/kept.jpg',
        ],
      },
    ]),
  );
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
  const kept = '/documents/inspection-photos/1/kept.jpg';
  storage.set(
    'inspections',
    JSON.stringify([{ ...submitted, photos: [...submitted.photos, kept] }]),
  );
  await mount({ mode: 'edit', id: submitted.id });
  await press('Remove photo 1');
  await dialogAction('Remove');
  jest.mocked(deletePhoto).mockRejectedValueOnce(new Error('unlink failed'));
  await press('Save changes');
  expect(readInspections(1)[0].photos).toEqual([kept]);
  expect(notification()?.title).toBe('Changes saved');
  expect(notification()?.icon).toBe('warning');
  expect(notification()?.message).toContain("couldn't be removed");
  await dialogAction('OK');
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
    app!.root
      .findByProps({ accessibilityLabel: 'Site' })
      .props.onChangeText('Edited site'),
  );
  await press('Remove photo 1');
  expect(notification()?.title).toBe('Remove this photo?');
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
    app!.root
      .findByProps({ accessibilityLabel: 'Site' })
      .props.onChangeText('Own edited site'),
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

test('removing the last submitted photo blocks Save changes without writing or deleting the saved file', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  await press('Remove photo 1');
  await dialogAction('Remove');
  await press('Save changes');
  expect(text()).toContain('Add at least one photo');
  expect(saveInspection).not.toHaveBeenCalled();
  expect(deletePhoto).not.toHaveBeenCalled();
  expect(readInspections(1)).toEqual([submitted]);
  expect(navigation.setParams).not.toHaveBeenCalled();
});

test('an older incomplete submission shows all required edit errors and clears each only when fixed', async () => {
  const old = { ...submitted, site: '', safe: null, photos: [] };
  storage.set('inspections', JSON.stringify([old]));
  await mount({ mode: 'edit', id: old.id });
  await press('Save changes');
  for (const message of [
    'Enter the site',
    'Pick Yes or No',
    'Add at least one photo',
  ])
    expect(text()).toContain(message);
  expect(saveInspection).not.toHaveBeenCalled();
  await press('No');
  expect(text()).not.toContain('Pick Yes or No');
  expect(text()).toContain('Enter the site');
  await addGallery();
  expect(text()).not.toContain('Add at least one photo');
  await ReactTestRenderer.act(async () =>
    app!.root
      .findByProps({ accessibilityLabel: 'Site' })
      .props.onChangeText('Repaired'),
  );
  await press('Save changes');
  expect(notification()?.title).toBe('Changes saved');
});

test('clearing a draft then choosing Save as draft from Back cannot overwrite it with an empty record', async () => {
  storage.set('inspections', JSON.stringify([draft]));
  await mount({ mode: 'draft', id: draft.id });
  await ReactTestRenderer.act(async () =>
    app!.root
      .findByProps({ accessibilityLabel: 'Site' })
      .props.onChangeText('   '),
  );
  await back();
  await dialogAction('Save as draft');
  expect(text()).toContain('Add something before saving a draft');
  expect(readInspections(1)).toEqual([draft]);
  expect(saveInspection).not.toHaveBeenCalled();
  expect(navigation.dispatch).not.toHaveBeenCalled();
});

test('cancel and hardware Back on a confirmation keep unsaved work and the removal guard', async () => {
  await mount();
  await press('No');
  await back();
  await dialogAction('Keep editing');
  expect(notification()).toBeNull();
  expect(navigation.dispatch).not.toHaveBeenCalled();
  await back();
  await ReactTestRenderer.act(async () =>
    app!.root.findByType(Modal).props.onRequestClose(),
  );
  expect(notification()).toBeNull();
  expect(navigation.dispatch).not.toHaveBeenCalled();
  expect(jest.mocked(usePreventRemove).mock.calls.at(-1)![0]).toBe(true);
});

test('success hardware Back acknowledges once and repeated actions cannot navigate or save twice', async () => {
  await mount();
  await press('No');
  await press('Save as draft');
  const close = app!.root.findByType(Modal).props.onRequestClose;
  await press('Save as draft');
  expect(saveInspection).toHaveBeenCalledTimes(1);
  expect(navigation.popTo).not.toHaveBeenCalled();
  await ReactTestRenderer.act(async () => {
    close();
    close();
  });
  expect(navigation.popTo).toHaveBeenCalledTimes(1);
});

test('repeated success OK and stale Back callbacks cannot replace the saved feedback or navigate twice', async () => {
  await mount();
  await press('No');
  await press('Save as draft');
  await back();
  expect(notification()?.title).toBe('Draft saved');
  const action = app!.root
    .findByType(NotificationModal)
    .findAll(
      node =>
        typeof node.props.onPress === 'function' &&
        node.props.accessibilityLabel === 'OK',
    )[0].props.onPress;
  await ReactTestRenderer.act(async () => {
    action();
    action();
  });
  expect(navigation.popTo).toHaveBeenCalledTimes(1);
});

test('camera Settings failure closes the custom modal and explains how to recover', async () => {
  await mount();
  jest.mocked(askCameraPermission).mockResolvedValueOnce(RESULTS.BLOCKED);
  const settings = jest
    .spyOn(Linking, 'openSettings')
    .mockRejectedValueOnce(new Error('unavailable'));
  try {
    await press('Take photo');
    expect(notification()?.title).toBe('Camera is turned off');
    await dialogAction('Open settings');
    expect(notification()).toBeNull();
    expect(text()).toContain("Couldn't open Settings");
  } finally {
    settings.mockRestore();
  }
});

test('busy photo work uses the custom wait modal and keeps the original pending operation', async () => {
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
  await back();
  expect(notification()?.title).toBe('Please wait');
  await dialogAction('OK');
  await ReactTestRenderer.act(async () => {
    copying.resolve([newPath]);
    await pending;
  });
  expect(button('Remove photo 1')).toBeDefined();
  expect(saveInspection).not.toHaveBeenCalled();
  expect(navigation.dispatch).not.toHaveBeenCalled();
});

test('a stale success action after unmount cannot navigate or undo the committed inspection', async () => {
  await mount();
  await press('No');
  await press('Save as draft');
  const action = app!.root
    .findByType(NotificationModal)
    .findAll(
      node =>
        typeof node.props.onPress === 'function' &&
        node.props.accessibilityLabel === 'OK',
    )[0].props.onPress;
  await ReactTestRenderer.act(async () => {
    app!.unmount();
    app = undefined;
  });
  await ReactTestRenderer.act(async () => action());
  expect(navigation.popTo).not.toHaveBeenCalled();
  expect(readInspections(1)).toHaveLength(1);
});

test.each(['success', 'failure'] as const)(
  'a pending save owns imported files across unmount: %s',
  async outcome => {
    await mount();
    jest
      .mocked(launchImageLibrary)
      .mockResolvedValueOnce({ assets: [{ uri: 'content://one' }] });
    await press('From gallery');
    const gate = deferred<typeof draft>();
    saveInspection.mockReturnValueOnce(gate.promise);
    let pending!: Promise<void>;
    await ReactTestRenderer.act(async () => {
      pending = button('Save as draft').props.onPress();
    });
    expect(saveInspection).toHaveBeenCalledTimes(1);
    await ReactTestRenderer.act(async () => {
      app!.unmount();
      app = undefined;
    });
    expect(deletePhoto).not.toHaveBeenCalledWith(newPath, 1);
    await ReactTestRenderer.act(async () => {
      if (outcome === 'success') {
        gate.resolve({ ...draft, photos: [newPath] });
      } else {
        gate.reject(new Error('disk full'));
      }
      await pending;
    });
    if (outcome === 'success') {
      expect(deletePhoto).not.toHaveBeenCalledWith(newPath, 1);
    } else {
      expect(deletePhoto).toHaveBeenCalledWith(newPath, 1);
    }
    expect(navigation.popTo).not.toHaveBeenCalled();
  },
);

test.each(['referenced', 'unreadable'] as const)(
  'failed unmounted save retains imports when durable ownership is %s',
  async ownership => {
    await mount();
    jest
      .mocked(launchImageLibrary)
      .mockResolvedValueOnce({ assets: [{ uri: 'content://one' }] });
    await press('From gallery');
    const gate = deferred<typeof draft>();
    saveInspection.mockReturnValueOnce(gate.promise);
    let pending!: Promise<void>;
    await ReactTestRenderer.act(async () => {
      pending = button('Save as draft').props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      app!.unmount();
      app = undefined;
    });
    storage.set(
      'inspections',
      ownership === 'referenced'
        ? JSON.stringify([{ ...draft, photos: [newPath] }])
        : '{broken',
    );
    gate.reject(new Error('uncertain save outcome'));
    await pending;
    expect(deletePhoto).not.toHaveBeenCalledWith(newPath, 1);
  },
);

const enterDuration = async (
  unit: 'hours' | 'minutes' | 'seconds',
  value: string,
) => {
  await ReactTestRenderer.act(async () =>
    app!.root
      .findByProps({ accessibilityLabel: `Time taken ${unit}` })
      .props.onChangeText(value),
  );
};
test('manual optional time saves with a partial draft, resumes its fields and participates in dirty Back handling', async () => {
  await mount();
  await press('No');
  await enterDuration('hours', '1');
  await enterDuration('minutes', '02');
  await enterDuration('seconds', '03');
  await press('Save as draft');
  expect(readInspections(1)[0].timeTakenSeconds).toBe(3723);
  expect(notification()?.icon).toBe('success');
});
test('invalid supplied time blocks saves, clears when fixed, and Clear removes it', async () => {
  await mount();
  await press('No');
  await enterDuration('minutes', '60');
  await press('Save as draft');
  expect(saveInspection).not.toHaveBeenCalled();
  expect(text()).toContain('Minutes and seconds must be between 0 and 59');
  await enterDuration('minutes', '59');
  expect(text()).not.toContain('Minutes and seconds must be between 0 and 59');
  await press('Clear time taken');
  await press('Save as draft');
  expect(readInspections(1)[0]).not.toHaveProperty('timeTakenSeconds');
});
test('draft duration restores exactly; preview displays the formatted time without editable timing controls', async () => {
  storage.set(
    'inspections',
    JSON.stringify([{ ...submitted, timeTakenSeconds: 3661 }]),
  );
  await mount({ mode: 'preview', id: submitted.id });
  expect(
    app!.root.findByProps({ accessibilityLabel: 'Recorded time taken' }).props
      .children,
  ).toBe('01:01:01');
  expect(
    app!.root.findAll(
      node => node.props.accessibilityLabel === 'Use saved stopwatch',
    ),
  ).toHaveLength(0);
  expect(
    app!.root.findAll(
      node => node.props.accessibilityLabel === 'Time taken hours',
    ),
  ).toHaveLength(0);
});
test('only the current user’s saved stopwatch sessions are offered, copied in seconds, and never changed', async () => {
  const base = {
    id: 'same-id',
    title: 'Walk-through',
    elapsedMs: 3723999,
    startedAt: '2026-12-24T10:00:00Z',
    stoppedAt: '2026-12-24T11:02:03Z',
  };
  saveStopwatchSession(1, { ...base, userId: 1 });
  saveStopwatchSession(2, {
    ...base,
    userId: 2,
    title: 'Other owner secret title',
  });
  const before = readStopwatchSessions(1);
  await mount();
  await press('Use saved stopwatch');
  expect(notification()).toBeNull();
  expect(app!.root.findByType(StopwatchPicker).props.picker.sessions).toEqual(
    before,
  );
  await press(savedTimeLabel('Walk-through · 01:02:03', base));
  expect(
    app!.root.findByProps({ accessibilityLabel: 'Time taken hours' }).props
      .value,
  ).toBe('1');
  await press('No');
  await press('Save as draft');
  expect(readInspections(1)[0].timeTakenSeconds).toBe(3723);
  expect(readStopwatchSessions(1)).toEqual(before);
});
test('empty/error stopwatch picker is optional and does not modify a manually entered duration', async () => {
  await mount();
  await enterDuration('minutes', '3');
  await press('Use saved stopwatch');
  expect(text()).toContain('No saved stopwatch sessions');
  await press('Cancel');
  storage.set('stopwatchSessions', '{broken');
  await press('Use saved stopwatch');
  expect(text()).toContain("Couldn't read stopwatch sessions");
  await press('Cancel');
  expect(
    app!.root.findByProps({ accessibilityLabel: 'Time taken minutes' }).props
      .value,
  ).toBe('3');
});
test.each(['submit', 'edit'] as const)(
  'offline %s uses informational local-save/queue feedback',
  async action => {
    storage.set('inspections', JSON.stringify([submitted]));
    await mount({
      mode: action === 'edit' ? 'edit' : 'new',
      ...(action === 'edit' ? { id: submitted.id } : {}),
    } as ChecklistFormParams);
    if (action === 'submit') {
      await ReactTestRenderer.act(async () =>
        app!.root
          .findByProps({ accessibilityLabel: 'Site' })
          .props.onChangeText('Offline site'),
      );
      await press('No');
      jest
        .mocked(launchImageLibrary)
        .mockResolvedValueOnce({ assets: [{ uri: 'content://one' }] });
      await press('From gallery');
    }
    await press(action === 'edit' ? 'Save changes' : 'Submit');
    expect(notification()?.icon).toBe('info');
    expect(notification()?.message).toContain('queued for upload');
    expect(notification()?.message).toContain('app is open');
  },
);
test('a stale picker callback cannot consume a later saved-feedback dialog', async () => {
  await mount();
  await press('Use saved stopwatch');
  const stale = app!.root.findByType(StopwatchPicker).props.onSelect;
  await press('Cancel');
  await press('No');
  await press('Save as draft');
  await ReactTestRenderer.act(async () => stale('old-session'));
  expect(notification()?.title).toBe('Draft saved');
  await dialogAction('OK');
  expect(navigation.popTo).toHaveBeenCalledTimes(1);
});

test('feedback reads the latest persisted acknowledgment instead of stale queued state after awaits', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  saveInspection.mockImplementationOnce(async (item, action) => {
    const saved = await persistInspection(1, item, action);
    storage.set(
      'inspections',
      JSON.stringify([
        {
          ...saved,
          uploadStatus: 'uploaded',
          uploadedAt: new Date().toISOString(),
          remoteId: 252,
        },
      ]),
    );
    return saved;
  });
  await press('Save changes');
  expect(notification()?.icon).toBe('success');
  expect(notification()?.message).toContain('acknowledged');
  expect(notification()?.message).not.toContain('queued for upload');
});

test('a failed upload-status read does not falsely report a photo cleanup failure', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  await mount({ mode: 'edit', id: submitted.id });
  const realRead = InspectionHandler.readInspections;
  const read = jest
    .spyOn(InspectionHandler, 'readInspections')
    .mockImplementationOnce(realRead)
    .mockImplementationOnce(() => {
      throw new Error('read status failed');
    });
  try {
    await press('Save changes');
    expect(notification()?.icon).toBe('warning');
    expect(notification()?.message).toContain(
      "couldn't confirm the upload status",
    );
    expect(notification()?.message).not.toContain('photo');
  } finally {
    read.mockRestore();
  }
});

const savedSession = {
  id: 'saved-time',
  userId: 1,
  title: 'Site check',
  elapsedMs: 65000,
  startedAt: '2026-12-24T10:00:00Z',
  stoppedAt: '2026-12-24T10:01:05Z',
};

test('searching saved times keeps owner isolation and copies a filtered row without changing history', async () => {
  const roof = {
    ...savedSession,
    id: 'roof',
    title: 'Roof inspection',
    elapsedMs: 125999,
  };
  saveStopwatchSession(1, roof);
  saveStopwatchSession(1, { ...savedSession, title: 'Ground inspection' });
  saveStopwatchSession(2, { ...roof, userId: 2, title: 'Roof private task' });
  const history = storage.getString('stopwatchSessions');
  await mount();
  await enterDuration('seconds', '7');
  await press('Use saved stopwatch');
  jest.mocked(storage.set).mockClear();
  await ReactTestRenderer.act(async () =>
    app!.root
      .findByProps({ accessibilityLabel: 'Search saved stopwatch titles' })
      .props.onChangeText('  ROOF  '),
  );
  expect(app!.root.findByType(FlashList).props.data).toEqual([
    expect.objectContaining({ id: roof.id, userId: 1 }),
  ]);
  expect(text()).not.toContain('Roof private task');
  await press(savedTimeLabel('Roof inspection · 00:02:05', roof));
  expect(
    app!.root.findByProps({ accessibilityLabel: 'Time taken minutes' }).props
      .value,
  ).toBe('2');
  expect(
    app!.root.findByProps({ accessibilityLabel: 'Time taken seconds' }).props
      .value,
  ).toBe('5');
  expect(storage.getString('stopwatchSessions')).toBe(history);
  expect(storage.set).not.toHaveBeenCalled();
  expect(saveInspection).not.toHaveBeenCalled();
  await press('Use saved stopwatch');
  expect(
    app!.root.findByProps({
      accessibilityLabel: 'Search saved stopwatch titles',
    }).props.value,
  ).toBe('');
  expect(app!.root.findByType(FlashList).props.data).toHaveLength(2);
});

test('selection re-reads the current owner/ID and copies the latest value without writing any storage', async () => {
  saveStopwatchSession(1, savedSession);
  await mount();
  await press('Use saved stopwatch');
  saveStopwatchSession(1, { ...savedSession, elapsedMs: 129999 });
  const before = storage.getString('stopwatchSessions');
  jest.mocked(storage.set).mockClear();
  await press(savedTimeLabel('Site check · 00:01:05', savedSession));
  expect(
    app!.root.findByProps({ accessibilityLabel: 'Time taken minutes' }).props
      .value,
  ).toBe('2');
  expect(
    app!.root.findByProps({ accessibilityLabel: 'Time taken seconds' }).props
      .value,
  ).toBe('9');
  expect(storage.getString('stopwatchSessions')).toBe(before);
  expect(storage.set).not.toHaveBeenCalled();
  expect(app!.root.findByType(StopwatchPicker).props.picker).toBeNull();
});

test.each(['removed', 'other-owner', 'corrupt', 'invalid-time'] as const)(
  '%s saved selection cannot replace manual time or write data; Retry reloads only valid sessions',
  async kind => {
    saveStopwatchSession(1, savedSession);
    await mount();
    await enterDuration('minutes', '3');
    await press('Use saved stopwatch');
    storage.set(
      'stopwatchSessions',
      kind === 'corrupt'
        ? '{bad'
        : JSON.stringify(
            kind === 'removed'
              ? []
              : [
                  {
                    ...savedSession,
                    userId: kind === 'other-owner' ? 2 : 1,
                    elapsedMs: kind === 'invalid-time' ? -1 : 65000,
                    savedAt: '2026-12-24T10:02:00Z',
                  },
                ],
          ),
    );
    const before = storage.getString('stopwatchSessions');
    jest.mocked(storage.set).mockClear();
    await press(savedTimeLabel('Site check · 00:01:05', savedSession));
    expect(text()).toContain("Couldn't use that saved time");
    expect(
      app!.root.findByProps({ accessibilityLabel: 'Time taken minutes' }).props
        .value,
    ).toBe('3');
    expect(storage.getString('stopwatchSessions')).toBe(before);
    expect(storage.set).not.toHaveBeenCalled();
    storage.set('stopwatchSessions', '[]');
    saveStopwatchSession(1, { ...savedSession, elapsedMs: 0 });
    await press('Try again');
    await press(savedTimeLabel('Site check · 00:00:00', savedSession));
    await press('No');
    await press('Save as draft');
    expect(readInspections(1)[0].timeTakenSeconds).toBe(0);
  },
);

test('Back first cancels the saved-time popup and does not navigate or discard the form', async () => {
  await mount();
  await enterDuration('seconds', '12');
  await press('Use saved stopwatch');
  await back();
  expect(notification()).toBeNull();
  const modal = app!.root.findByType(Modal);
  await ReactTestRenderer.act(async () => modal.props.onRequestClose());
  expect(app!.root.findByType(StopwatchPicker).props.picker).toBeNull();
  expect(
    app!.root.findByProps({ accessibilityLabel: 'Time taken seconds' }).props
      .value,
  ).toBe('12');
  expect(navigation.dispatch).not.toHaveBeenCalled();
  await back();
  expect(notification()?.title).toBe('Save this inspection?');
});

test('a callback from a closed picker cannot alter a newly opened picker or a later manual value', async () => {
  saveStopwatchSession(1, savedSession);
  await mount();
  await press('Use saved stopwatch');
  const old = app!.root.findByType(StopwatchPicker).props;
  await press('Cancel');
  await enterDuration('seconds', '11');
  await press('Use saved stopwatch');
  const active = app!.root.findByType(StopwatchPicker).props.picker;
  await ReactTestRenderer.act(async () => {
    old.onSelect(savedSession.id);
    old.onClose();
    old.onRetry();
  });
  expect(app!.root.findByType(StopwatchPicker).props.picker).toBe(active);
  expect(
    app!.root.findByProps({ accessibilityLabel: 'Time taken seconds' }).props
      .value,
  ).toBe('11');
  expect(saveInspection).not.toHaveBeenCalled();
});

test.each(['draft', 'submit', 'edit'] as const)(
  '%s rejects invalid manually entered time, preserves storage and accepts it after correction',
  async action => {
    storage.set('inspections', JSON.stringify([submitted]));
    await mount(
      action === 'edit' ? { mode: 'edit', id: submitted.id } : { mode: 'new' },
    );
    if (action !== 'edit') {
      await ReactTestRenderer.act(async () =>
        app!.root
          .findByProps({ accessibilityLabel: 'Site' })
          .props.onChangeText('Site'),
      );
      await press('No');
      await addGallery();
    }
    const before = storage.getString('inspections');
    const label =
      action === 'draft'
        ? 'Save as draft'
        : action === 'edit'
        ? 'Save changes'
        : 'Submit';
    for (const [unit, value] of [
      ['minutes', '60'],
      ['seconds', '-1'],
      ['hours', '1.5'],
    ] as const) {
      await enterDuration(unit, value);
      await press(label);
      expect(saveInspection).not.toHaveBeenCalled();
      expect(text()).toContain('Minutes and seconds must be between 0 and 59');
      expect(storage.getString('inspections')).toBe(before);
      await press('Clear time taken');
    }
    await enterDuration('seconds', '59');
    await press(label);
    expect(saveInspection).toHaveBeenCalledTimes(1);
    expect(readInspections(1).some(item => item.timeTakenSeconds === 59)).toBe(
      true,
    );
  },
);

test('copied time alone cannot save a completely empty draft', async () => {
  saveStopwatchSession(1, savedSession);
  await mount();
  await press('Use saved stopwatch');
  await press(savedTimeLabel('Site check · 00:01:05', savedSession));
  await press('Save as draft');
  expect(saveInspection).not.toHaveBeenCalled();
  expect(text()).toContain('Add something before saving a draft');
  await press('No');
  await press('Save as draft');
  expect(readInspections(1)[0]).toMatchObject({
    safe: false,
    site: '',
    photos: [],
    timeTakenSeconds: 65,
  });
});
