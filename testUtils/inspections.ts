import type { Inspection } from '../src/types/Inspection';

export const draft: Inspection = {
  id: 'inspection-1',
  userId: 1,
  site: 'Block A, Level 2',
  safe: null,
  photos: [],
  status: 'draft',
  createdAt: '2026-12-17T08:00:00.000Z',
  updatedAt: '2026-12-17T08:00:00.000Z',
};
export const submitted: Inspection = {
  ...draft,
  id: 'inspection-2',
  safe: false,
  photos: ['/documents/inspection-photos/1/site.jpg'],
  status: 'submitted',
  submittedAt: '2026-12-17T09:00:00.000Z',
  updatedAt: '2026-12-17T09:00:00.000Z',
};
