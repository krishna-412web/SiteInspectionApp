export type FormMode = 'new' | 'draft' | 'edit' | 'preview';

export type Inspection = {
  id: string;
  userId: number;
  site: string;
  safe: boolean | null;
  photos: string[];
  status: 'draft' | 'submitted';
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  timeTakenSeconds?: number;
  uploadStatus?: 'waiting' | 'uploaded';
  uploadedAt?: string;
  remoteId?: number;
  uploadError?: string;
};
