import { createContext, useContext, useEffect, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Provider, useSelector } from 'react-redux';
import Brand from '../../components/Brand';
import { theme } from '../../theme/theme';
import { createInspectionStore } from './index';
import type { InspectionStore, RootState } from './index';

const ServicesContext = createContext<InspectionStore | null>(null);
const Ready = ({ children }: PropsWithChildren) => {
  const ready = useSelector((state: RootState) => state.inspections.ready);
  return ready ? (
    <>{children}</>
  ) : (
    <View style={styles.loading}>
      <Brand />
      <ActivityIndicator
        accessibilityLabel="Loading inspections"
        color={theme.colors.primary}
      />
    </View>
  );
};
export const InspectionStoreProvider = ({
  children,
  userId,
}: PropsWithChildren<{ userId: number }>) => {
  const [services] = useState(() => createInspectionStore(userId));
  useEffect(() => {
    services.initialize().catch(() => undefined);
    return services.dispose;
  }, [services]);
  return (
    <ServicesContext.Provider value={services}>
      <Provider store={services.store}>
        <Ready>{children}</Ready>
      </Provider>
    </ServicesContext.Provider>
  );
};
export const useInspectionStore = () => {
  const services = useContext(ServicesContext);
  if (!services) {
    throw new Error('Inspection store is unavailable.');
  }
  return services;
};
const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.lg,
  },
});
