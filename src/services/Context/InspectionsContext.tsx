import { useCallback, useMemo } from 'react';
import type { PropsWithChildren } from 'react';
import { useSelector } from 'react-redux';
import type { InspectionAction } from '../../handler/Inspection';
import type { Inspection } from '../../types/Inspection';
import { InspectionStoreProvider, useInspectionStore } from '../Store/Provider';
import type { RootState } from '../Store';
import UploadSync from '../Store/UploadSync';
import { useAuth } from './AuthContext';

export const InspectionsProvider = ({ children }: PropsWithChildren) => {
  const { user } = useAuth();
  return user ? (
    <InspectionStoreProvider key={user.id} userId={user.id}>
      <UploadSync>{children}</UploadSync>
    </InspectionStoreProvider>
  ) : null;
};
export const useInspections = () => {
  const { user } = useAuth();
  const services = useInspectionStore();
  const state = useSelector((root: RootState) => root.inspections);
  const userId = user?.id;
  const inspections = useMemo(
    () => state.items.filter(item => item.userId === userId),
    [state.items, userId],
  );
  const refresh = useCallback(
    () => services.refresh().catch(() => undefined),
    [services],
  );
  const getInspection = (id: string) => {
    const item = inspections.find(record => record.id === id);
    if (!item) {
      throw new Error('Inspection not found.');
    }
    return { ...item, photos: [...item.photos] };
  };
  const saveInspection = (item: Inspection, action: InspectionAction) =>
    services.saveInspection(userId!, item, action);
  return {
    inspections,
    error: state.error,
    refresh,
    getInspection,
    saveInspection,
  };
};
