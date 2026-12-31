import { beforeEach, jest } from '@jest/globals';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

jest.mock('@react-native-vector-icons/ionicons/static', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return { Ionicons: props => React.createElement(Text, props) };
});

jest.mock('react-native-mmkv', () => ({
  createMMKV: jest.fn(() => {
    const values = new Map();
    const instance = {
      getString: jest.fn(),
      set: jest.fn(),
      remove: jest.fn(),
      clearAll: jest.fn(),
    };
    instance.__reset = () => {
      values.clear();
      instance.getString.mockReset().mockImplementation(key => values.get(key));
      instance.set
        .mockReset()
        .mockImplementation((key, value) => values.set(key, value));
      instance.remove.mockReset().mockImplementation(key => values.delete(key));
      instance.clearAll.mockReset().mockImplementation(() => values.clear());
    };
    instance.__reset();
    return instance;
  }),
}));

jest.mock('react-native-keychain', () => {
  let saved = false;
  const module = {
    setGenericPassword: jest.fn(),
    getGenericPassword: jest.fn(),
    resetGenericPassword: jest.fn(),
  };
  module.__reset = () => {
    saved = false;
    module.setGenericPassword
      .mockReset()
      .mockImplementation(async (username, password, options) => {
        saved = { username, password, service: options.service };
        return { service: options.service };
      });
    module.getGenericPassword.mockReset().mockImplementation(async () => saved);
    module.resetGenericPassword.mockReset().mockImplementation(async () => {
      saved = false;
      return true;
    });
  };
  module.__reset();
  return module;
});

beforeEach(() => {
  jest.requireMock('react-native-keychain').__reset();
  const mmkv = jest.requireMock('react-native-mmkv');
  for (const result of mmkv.createMMKV.mock.results) {
    if (result.type === 'return') {
      result.value.__reset();
    }
  }
});

jest.mock('@shopify/flash-list', () => {
  const React = require('react');
  const { FlatList } = require('react-native');
  return { FlashList: props => React.createElement(FlatList, props) };
});

jest.mock('react-native-image-picker', () => ({
  launchCamera: jest.fn(),
  launchImageLibrary: jest.fn(),
}));

jest.mock('react-native-permissions', () => ({
  PERMISSIONS: { ANDROID: { CAMERA: 'android.permission.CAMERA' } },
  RESULTS: {
    GRANTED: 'granted',
    DENIED: 'denied',
    BLOCKED: 'blocked',
    UNAVAILABLE: 'unavailable',
    LIMITED: 'limited',
  },
  check: jest.fn(),
  request: jest.fn(),
}));

jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  copyFile: jest.fn(),
  exists: jest.fn(),
  mkdir: jest.fn(),
  unlink: jest.fn(),
}));

beforeEach(() => {
  const picker = jest.requireMock('react-native-image-picker');
  picker.launchCamera.mockReset().mockResolvedValue({ didCancel: true });
  picker.launchImageLibrary.mockReset().mockResolvedValue({ didCancel: true });
  const permission = jest.requireMock('react-native-permissions');
  permission.check.mockReset().mockResolvedValue(permission.RESULTS.GRANTED);
  permission.request.mockReset().mockResolvedValue(permission.RESULTS.GRANTED);
  const files = jest.requireMock('@dr.pogodin/react-native-fs');
  files.copyFile.mockReset().mockResolvedValue(undefined);
  files.mkdir.mockReset().mockResolvedValue(undefined);
  files.exists.mockReset().mockResolvedValue(true);
  files.unlink.mockReset().mockResolvedValue(undefined);
});

const { ToastAndroid } = require('react-native');
beforeEach(() => {
  jest
    .spyOn(ToastAndroid, 'show')
    .mockReset()
    .mockImplementation(() => {});
});

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(listener => {
    listener({ isConnected: false, isInternetReachable: false });
    return jest.fn();
  }),
  refresh: jest.fn(async () => ({
    isConnected: false,
    isInternetReachable: false,
  })),
}));
