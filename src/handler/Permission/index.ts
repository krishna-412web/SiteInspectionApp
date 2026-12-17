import { check, PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import StaticVariables from '../../preference/StaticVariables';
import { storage } from '../Storage';

export async function askCameraPermission() {
  const status = await check(PERMISSIONS.ANDROID.CAMERA);
  if (status !== RESULTS.DENIED) {
    return status;
  }
  if (storage.getString(StaticVariables.CAMERA_REQUESTED) === 'true') {
    return RESULTS.BLOCKED;
  }
  storage.set(StaticVariables.CAMERA_REQUESTED, 'true');
  return request(PERMISSIONS.ANDROID.CAMERA);
}
