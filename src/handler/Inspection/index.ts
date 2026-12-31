import StaticVariables from '../../preference/StaticVariables';
import type { Inspection } from '../../types/Inspection';
import { storage } from '../Storage';

export type InspectionAction = 'draft' | 'submit' | 'edit';
export type InspectionProblem = {
  field: 'site' | 'safe' | 'photos' | 'form' | 'timeTaken';
  message: string;
};

export const validateInspection = (
  inspection: Inspection,
  action: InspectionAction = 'submit',
): InspectionProblem[] => {
  const problems: InspectionProblem[] = [];
  if (
    inspection.timeTakenSeconds !== undefined &&
    (!Number.isSafeInteger(inspection.timeTakenSeconds) ||
      inspection.timeTakenSeconds < 0)
  ) {
    problems.push({
      field: 'timeTaken',
      message:
        'Enter whole hours, minutes and seconds. Minutes and seconds must be between 0 and 59.',
    });
  }
  if (action === 'draft') {
    if (
      !inspection.site.trim() &&
      inspection.safe === null &&
      !inspection.photos.length
    ) {
      problems.push({
        field: 'form',
        message:
          'Add a site, choose Yes or No, or add a photo before saving a draft.',
      });
    }
    return problems;
  }
  if (!inspection.site.trim()) {
    problems.push({ field: 'site', message: 'Enter the site' });
  }
  if (inspection.safe === null) {
    problems.push({ field: 'safe', message: 'Pick Yes or No' });
  }
  if (!inspection.photos.length) {
    problems.push({ field: 'photos', message: 'Add at least one photo' });
  }
  return problems;
};

export const createInspection = (userId: number): Inspection => {
  const now = new Date().toISOString();
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    userId,
    site: '',
    safe: null,
    photos: [],
    status: 'draft',
    createdAt: now,
    updatedAt: now,
  };
};

const isDate = (value: unknown): value is string => {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
};

const isInspection = (value: unknown): value is Inspection => {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as Partial<Inspection>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.userId === 'number' &&
    Number.isSafeInteger(item.userId) &&
    item.userId > 0 &&
    typeof item.site === 'string' &&
    (item.timeTakenSeconds === undefined ||
      (typeof item.timeTakenSeconds === 'number' &&
        Number.isSafeInteger(item.timeTakenSeconds) &&
        item.timeTakenSeconds >= 0)) &&
    (item.safe === null || typeof item.safe === 'boolean') &&
    Array.isArray(item.photos) &&
    item.photos.every(path => typeof path === 'string' && path.length > 0) &&
    (item.status === 'draft' || item.status === 'submitted') &&
    isDate(item.createdAt) &&
    isDate(item.updatedAt) &&
    (item.submittedAt === undefined || isDate(item.submittedAt)) &&
    (item.status !== 'submitted' || isDate(item.submittedAt)) &&
    (item.uploadStatus === undefined ||
      item.uploadStatus === 'waiting' ||
      item.uploadStatus === 'uploaded') &&
    (item.uploadError === undefined || typeof item.uploadError === 'string') &&
    (item.uploadedAt === undefined || isDate(item.uploadedAt)) &&
    (item.remoteId === undefined ||
      (Number.isSafeInteger(item.remoteId) && item.remoteId > 0)) &&
    (item.status !== 'draft' ||
      (item.uploadStatus === undefined &&
        item.uploadedAt === undefined &&
        item.remoteId === undefined &&
        item.uploadError === undefined)) &&
    (item.uploadStatus !== 'uploaded' ||
      (isDate(item.uploadedAt) &&
        Number.isSafeInteger(item.remoteId) &&
        item.remoteId! > 0))
  );
};

export const parseInspections = (saved: string | undefined): Inspection[] => {
  if (saved === undefined) {
    return [];
  }
  const items: unknown = JSON.parse(saved);
  if (
    !Array.isArray(items) ||
    !items.every(isInspection) ||
    new Set(items.map(item => `${item.userId}.${item.id}`)).size !==
      items.length
  ) {
    throw new Error('Invalid saved inspections.');
  }
  return items;
};

export const readSavedInspections = (): Inspection[] =>
  parseInspections(storage.getString(StaticVariables.STORAGE_KEY_INSPECTIONS));

export const readInspections = (userId: number): Inspection[] => {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('Invalid inspection owner.');
  }
  return readSavedInspections().filter(item => item.userId === userId);
};

export const prepareInspection = (
  userId: number,
  input: Inspection,
  action: InspectionAction,
  items: Inspection[],
): Inspection => {
  if (!isInspection(input) || input.userId !== userId) {
    throw new Error('Invalid inspection.');
  }
  const problems = validateInspection(input, action);
  if (problems.length) {
    throw new Error(problems[0].message);
  }
  const index = items.findIndex(
    item => item.id === input.id && item.userId === userId,
  );
  const previous = items[index];
  if (
    (action === 'edit' && previous?.status !== 'submitted') ||
    (action !== 'edit' && previous?.status === 'submitted')
  ) {
    throw new Error('This inspection cannot be saved in this mode.');
  }
  const now = new Date(
    Math.max(Date.now(), previous ? Date.parse(previous.updatedAt) + 1 : 0),
  ).toISOString();
  const saved: Inspection = {
    id: input.id,
    userId,
    site: input.site,
    safe: input.safe,
    photos: [...input.photos],
    status: action === 'draft' ? 'draft' : 'submitted',
    createdAt: previous?.createdAt ?? input.createdAt,
    updatedAt: now,
    ...(input.timeTakenSeconds === undefined
      ? {}
      : { timeTakenSeconds: input.timeTakenSeconds }),
    ...(action === 'draft'
      ? {}
      : { submittedAt: previous?.submittedAt ?? now, uploadStatus: 'waiting' }),
  };
  return saved;
};

export const formatInspectionTime = (value: string): string => {
  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const day =
    date.toDateString() === today.toDateString()
      ? 'Today'
      : date.toDateString() === yesterday.toDateString()
      ? 'Yesterday'
      : date.toLocaleDateString();
  return `${day} ${date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
};
