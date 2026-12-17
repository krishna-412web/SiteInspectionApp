import {
  copyFile,
  DocumentDirectoryPath,
  exists,
  mkdir,
  unlink,
} from '@dr.pogodin/react-native-fs';
import type { Asset } from 'react-native-image-picker';
import StaticVariables from '../../preference/StaticVariables';

function photoDirectory(userId: number) {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('Invalid photo owner.');
  }
  return `${DocumentDirectoryPath}/${StaticVariables.PHOTO_FOLDER}/${userId}`;
}

export async function deletePhoto(path: string, userId: number): Promise<void> {
  const prefix = `${photoDirectory(userId)}/`;
  const name = path.slice(prefix.length);
  if (
    !path.startsWith(prefix) ||
    !name ||
    name.includes('/') ||
    name.includes('\\') ||
    name === '.' ||
    name === '..'
  ) {
    throw new Error('This photo does not belong to the current user.');
  }
  if (await exists(path)) {
    await unlink(path);
  }
}

export async function savePhotos(
  assets: Asset[],
  userId: number,
): Promise<string[]> {
  const directory = photoDirectory(userId);
  await mkdir(directory);
  const paths: string[] = [];
  try {
    for (const asset of assets) {
      if (!asset.uri) {
        throw new Error('Missing selected photo.');
      }
      const extension =
        asset.fileName?.match(/\.(jpg|jpeg|png|webp|heic|heif)$/i)?.[1] ??
        'jpg';
      const path = `${directory}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${extension}`;
      paths.push(path);
      await copyFile(asset.uri, path);
    }
    return paths;
  } catch (error) {
    await Promise.allSettled(paths.map(path => deletePhoto(path, userId)));
    throw error;
  }
}
