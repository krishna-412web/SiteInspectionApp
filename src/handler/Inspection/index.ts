import StaticVariables from '../../preference/StaticVariables';
import type { Inspection } from '../../types/Inspection';
import { storage } from '../Storage';

export type InspectionAction = 'draft' | 'submit' | 'edit';
export type InspectionProblem = {
  field: 'site' | 'safe' | 'photos';
  message: string;
};

export function validateInspection(
  inspection: Inspection,
): InspectionProblem[] {
  const problems: InspectionProblem[] = [];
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
}

export function createInspection(userId: number): Inspection {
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
}

function isDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

function isInspection(value: unknown, userId: number): value is Inspection {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as Partial<Inspection>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    item.userId === userId &&
    typeof item.site === 'string' &&
    (item.safe === null || typeof item.safe === 'boolean') &&
    Array.isArray(item.photos) &&
    item.photos.every(path => typeof path === 'string' && path.length > 0) &&
    (item.status === 'draft' || item.status === 'submitted') &&
    isDate(item.createdAt) &&
    isDate(item.updatedAt) &&
    (item.submittedAt === undefined || isDate(item.submittedAt)) &&
    (item.status !== 'submitted' || isDate(item.submittedAt))
  );
}

export function readInspections(userId: number): Inspection[] {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('Invalid inspection owner.');
  }
  const saved = storage.getString(
    `${StaticVariables.STORAGE_KEY_INSPECTIONS}.${userId}`,
  );
  if (saved === undefined) {
    return [];
  }
  const items: unknown = JSON.parse(saved);
  if (
    !Array.isArray(items) ||
    !items.every(item => isInspection(item, userId)) ||
    new Set(items.map(item => item.id)).size !== items.length
  ) {
    throw new Error('Invalid saved inspections.');
  }
  return items;
}

export function persistInspection(
  userId: number,
  input: Inspection,
  action: InspectionAction,
): Inspection {
  if (!isInspection(input, userId)) {
    throw new Error('Invalid inspection.');
  }
  const items = readInspections(userId);
  const previous = items.find(item => item.id === input.id);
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
    ...(action === 'draft'
      ? {}
      : { submittedAt: previous?.submittedAt ?? now }),
  };
  const next = previous
    ? items.map(item => (item.id === saved.id ? saved : item))
    : [...items, saved];
  storage.set(
    `${StaticVariables.STORAGE_KEY_INSPECTIONS}.${userId}`,
    JSON.stringify(next),
  );
  return saved;
}

export function formatInspectionTime(value: string): string {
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
}
