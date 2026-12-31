import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Inspection } from '../../types/Inspection';

export type UploadJob = {
  userId: number;
  id: string;
  revision: string;
  requestId: number;
};
export type InspectionsState = {
  items: Inspection[];
  ready: boolean;
  error: string | null;
  saving: boolean;
  online: boolean | null;
  uploading: UploadJob | null;
};
const initialState: InspectionsState = {
  items: [],
  ready: false,
  error: null,
  saving: false,
  online: null,
  uploading: null,
};
const slice = createSlice({
  name: 'inspections',
  initialState,
  reducers: {
    replaceItems: (state, action: PayloadAction<Inspection[]>) => {
      state.items = action.payload;
    },
    upsertInspection: (state, action: PayloadAction<Inspection>) => {
      const item = action.payload;
      const index = state.items.findIndex(
        record => record.userId === item.userId && record.id === item.id,
      );
      if (index < 0) {
        state.items.push(item);
      } else {
        state.items[index] = item;
      }
    },
    setReady: (state, action: PayloadAction<boolean>) => {
      state.ready = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setSaving: (state, action: PayloadAction<boolean>) => {
      state.saving = action.payload;
    },
    setOnline: (state, action: PayloadAction<boolean | null>) => {
      state.online = action.payload;
    },
    setUploading: (state, action: PayloadAction<UploadJob>) => {
      state.uploading = action.payload;
    },
    clearUploading: (state, action: PayloadAction<number>) => {
      if (state.uploading?.requestId === action.payload) {
        state.uploading = null;
      }
    },
  },
});
export const {
  replaceItems,
  upsertInspection,
  setReady,
  setError,
  setSaving,
  setOnline,
  setUploading,
  clearUploading,
} = slice.actions;
export default slice.reducer;
