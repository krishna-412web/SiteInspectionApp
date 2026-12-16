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
