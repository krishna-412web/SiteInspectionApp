import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from 'react';
import type { PropsWithChildren } from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { useAuth } from '../Context/AuthContext';
import { useInspectionStore } from './Provider';
import { createUploadQueue } from './uploadQueue';

const UploadContext = createContext<(() => void) | null>(null);
const UploadSync = ({ children }: PropsWithChildren) => {
  const services = useInspectionStore();
  const { session, getActiveSession } = useAuth();
  const queue = useRef<ReturnType<typeof createUploadQueue> | null>(null);
  const retry = useCallback(() => queue.current?.retry(), []);
  useEffect(() => {
    if (!session) {
      return;
    }
    const worker = createUploadQueue(services, getActiveSession);
    queue.current = worker;
    worker.setActive(AppState.currentState === 'active');
    const unsubscribe = NetInfo.addEventListener(state => {
      worker.setConnection(
        state.isConnected === false || state.isInternetReachable === false
          ? false
          : state.isConnected === true && state.isInternetReachable === true
          ? true
          : null,
      );
    });
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        worker.setConnection(null);
      }
      worker.setActive(state === 'active');
      if (state === 'active') {
        NetInfo.refresh().catch(() => worker.setConnection(null));
      }
    });
    return () => {
      queue.current = null;
      unsubscribe();
      subscription.remove();
      worker.dispose();
    };
  }, [services, session, getActiveSession]);
  return (
    <UploadContext.Provider value={retry}>{children}</UploadContext.Provider>
  );
};
export const useUploadRetry = () => {
  const retry = useContext(UploadContext);
  if (!retry) {
    throw new Error('Upload controls are unavailable.');
  }
  return retry;
};
export default UploadSync;
