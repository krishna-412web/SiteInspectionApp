import { parseInspections } from '../../handler/Inspection';
import { storage } from '../../handler/Storage';
import StaticVariables from '../../preference/StaticVariables';

export const createInspectionStorage = () => {
  const key = StaticVariables.STORAGE_KEY_INSPECTIONS;
  let snapshot: string | undefined;
  let failure: Error | null = null;
  let closed = false;
  const read = () => {
    const items = parseInspections(storage.getString(key));
    snapshot = JSON.stringify(items);
    failure = null;
    return items;
  };
  return {
    read,
    getError: () => failure,
    close: () => {
      closed = true;
    },
    getItem: async () => {
      try {
        const items = read();
        return JSON.stringify({
          items: JSON.stringify(items),
          _persist: JSON.stringify({ version: 1, rehydrated: true }),
        });
      } catch (cause) {
        failure = cause as Error;
        throw cause;
      }
    },
    setItem: async (_key: string, value: string) => {
      try {
        if (closed || failure) {
          throw new Error('Inspection storage is unavailable.');
        }
        const next = parseInspections(JSON.parse(value).items);
        const current = JSON.stringify(
          parseInspections(storage.getString(key)),
        );
        if (snapshot === undefined || current !== snapshot) {
          throw new Error('Saved inspections changed. Reload before saving.');
        }
        const encoded = JSON.stringify(next);
        if (encoded !== current) {
          storage.set(key, encoded);
        }
        snapshot = encoded;
      } catch (cause) {
        failure = cause as Error;
        throw cause;
      }
    },
    removeItem: async () => {
      throw new Error('Inspection history must be retained.');
    },
  };
};
