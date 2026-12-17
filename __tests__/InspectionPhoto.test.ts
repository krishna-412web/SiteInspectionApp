import { copyFile, exists, unlink } from '@dr.pogodin/react-native-fs';
import { check, request, RESULTS } from 'react-native-permissions';
import { deletePhoto, savePhotos } from '../src/handler/Photo';
import { askCameraPermission } from '../src/handler/Permission';

test('copies every picker asset to unique app-owned per-user paths, without deleting gallery originals', async () => {
  const paths = await savePhotos(
    [
      { uri: 'content://gallery/first', fileName: 'one.png' },
      { uri: 'content://gallery/second', fileName: 'two.jpg' },
    ],
    1,
  );
  expect(paths).toHaveLength(2);
  expect(paths[0]).not.toBe(paths[1]);
  expect(
    paths.every(path => path.startsWith('/documents/inspection-photos/1/')),
  ).toBe(true);
  expect(copyFile).toHaveBeenCalledWith('content://gallery/first', paths[0]);
  expect(copyFile).toHaveBeenCalledWith('content://gallery/second', paths[1]);
  expect(unlink).not.toHaveBeenCalled();
});

test('partial multi-photo copy failure cleans only new managed copies', async () => {
  jest
    .mocked(copyFile)
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new Error('copy failed'));
  await expect(
    savePhotos([{ uri: 'content://one' }, { uri: 'content://two' }], 1),
  ).rejects.toThrow('copy failed');
  expect(unlink).toHaveBeenCalledTimes(2);
  expect(
    jest
      .mocked(unlink)
      .mock.calls.every(([path]) =>
        path.startsWith('/documents/inspection-photos/1/'),
      ),
  ).toBe(true);
});

test('missing URI rejects all-or-nothing imports and leaves no partial selection', async () => {
  await expect(savePhotos([{ uri: 'content://one' }, {}], 1)).rejects.toThrow(
    'Missing selected photo.',
  );
  expect(unlink).toHaveBeenCalledTimes(1);
});

test.each([
  '/original/gallery.jpg',
  '/documents/inspection-photos/2/site.jpg',
  '/documents/inspection-photos/1/../2/site.jpg',
])('deletion refuses an original or another user path: %s', async path => {
  await expect(deletePhoto(path, 1)).rejects.toThrow();
  expect(unlink).not.toHaveBeenCalled();
});

test('removing an already absent managed copy is safe', async () => {
  jest.mocked(exists).mockResolvedValueOnce(false);
  await deletePhoto('/documents/inspection-photos/1/site.jpg', 1);
  expect(unlink).not.toHaveBeenCalled();
});

test('first camera request uses Android permission UI; later denied access offers settings', async () => {
  jest.mocked(check).mockResolvedValue(RESULTS.DENIED);
  jest.mocked(request).mockResolvedValueOnce(RESULTS.DENIED);
  await expect(askCameraPermission()).resolves.toBe(RESULTS.DENIED);
  expect(request).toHaveBeenCalledTimes(1);
  await expect(askCameraPermission()).resolves.toBe(RESULTS.BLOCKED);
  expect(request).toHaveBeenCalledTimes(1);
});

test('granted camera permission never requests again', async () => {
  await expect(askCameraPermission()).resolves.toBe(RESULTS.GRANTED);
  expect(request).not.toHaveBeenCalled();
});
