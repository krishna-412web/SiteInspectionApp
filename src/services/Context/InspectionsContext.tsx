import { createContext, useCallback, useContext, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { persistInspection, readInspections } from '../../handler/Inspection';
import type { InspectionAction } from '../../handler/Inspection';
import type { Inspection } from '../../types/Inspection';
import { useAuth } from './AuthContext';

type InspectionsState = {
  inspections: Inspection[];
  error: string | null;
  refresh: () => void;
  getInspection: (id: string) => Inspection;
  saveInspection: (item: Inspection, action: InspectionAction) => Inspection;
};

const InspectionsContext = createContext<InspectionsState | undefined>(
  undefined,
);

export function InspectionsProvider({ children }: PropsWithChildren) {
  const { user } = useAuth();
  const userId = user?.id ?? 0;
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [error, setError] = useState<string | null>(null);
  const refresh = useCallback(() => {
    try {
      setInspections(readInspections(userId));
      setError(null);
    } catch {
      setInspections([]);
      setError("Couldn't read your inspections");
    }
  }, [userId]);

  if (!user) {
    return null;
  }

  function getInspection(id: string) {
    const item = readInspections(userId).find(record => record.id === id);
    if (!item) {
      throw new Error('Inspection not found.');
    }
    return { ...item, photos: [...item.photos] };
  }

  function saveInspection(item: Inspection, action: InspectionAction) {
    const saved = persistInspection(userId, item, action);
    refresh();
    return saved;
  }

  return (
    <InspectionsContext.Provider
      value={{ inspections, error, refresh, getInspection, saveInspection }}
    >
      {children}
    </InspectionsContext.Provider>
  );
}

export function useInspections() {
  const context = useContext(InspectionsContext);
  if (!context) {
    throw new Error('useInspections must be used inside InspectionsProvider.');
  }
  return context;
}
