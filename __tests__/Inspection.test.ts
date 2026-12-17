import {
  createInspection,
  persistInspection,
  readInspections,
  validateInspection,
} from '../src/handler/Inspection';
import { storage } from '../src/handler/Storage';
import { inspectionRows } from '../src/modules/InspectionList/rows';
import { draft, submitted } from '../testUtils/inspections';

test('only Submit requires site, explicit safe answer and at least one photo; false is valid', () => {
  expect(
    validateInspection(createInspection(1)).map(problem => problem.field),
  ).toEqual(['site', 'safe', 'photos']);
  expect(
    validateInspection({ ...submitted, site: '  ' }).map(
      problem => problem.field,
    ),
  ).toEqual(['site']);
  expect(validateInspection(submitted)).toEqual([]);
});

test('an incomplete draft saves, updates and submits the same ID without a duplicate', () => {
  const first = persistInspection(1, { ...draft, site: '' }, 'draft');
  const second = persistInspection(1, { ...first, safe: false }, 'draft');
  expect(second.createdAt).toBe(first.createdAt);
  expect(Date.parse(second.updatedAt)).toBeGreaterThan(
    Date.parse(first.updatedAt),
  );
  const final = persistInspection(
    1,
    { ...second, site: 'Block B', photos: submitted.photos },
    'submit',
  );
  expect(readInspections(1)).toEqual([final]);
  expect(final.id).toBe(draft.id);
  expect(final.status).toBe('submitted');
  expect(final.submittedAt).toBe(final.updatedAt);
});

test('Save changes accepts empty fields and preserves first submittedAt and createdAt', () => {
  storage.set('inspections.1', JSON.stringify([submitted]));
  const saved = persistInspection(
    1,
    { ...submitted, site: '', safe: null, photos: [] },
    'edit',
  );
  expect(saved.status).toBe('submitted');
  expect(saved.site).toBe('');
  expect(saved.photos).toEqual([]);
  expect(saved.submittedAt).toBe(submitted.submittedAt);
  expect(saved.createdAt).toBe(submitted.createdAt);
  expect(saved.updatedAt).not.toBe(submitted.updatedAt);
});

test('read/write scopes keys and owners; another user is never loaded or overwritten', () => {
  const other = { ...draft, userId: 2, id: 'other' };
  storage.set('inspections.2', JSON.stringify([other]));
  expect(readInspections(1)).toEqual([]);
  expect(() => persistInspection(1, other, 'draft')).toThrow();
  persistInspection(1, draft, 'draft');
  expect(readInspections(2)).toEqual([other]);
});

test.each([
  '{broken',
  '{}',
  'null',
  '',
  JSON.stringify([{ ...draft, userId: 2 }]),
  JSON.stringify([draft, draft]),
])(
  'unreadable collection is preserved and never treated as writable empty storage: %s',
  raw => {
    storage.set('inspections.1', raw);
    expect(() => readInspections(1)).toThrow();
    expect(() => persistInspection(1, draft, 'draft')).toThrow();
    expect(storage.getString('inspections.1')).toBe(raw);
  },
);

test('mode mismatches cannot downgrade submitted records or edit drafts', () => {
  storage.set('inspections.1', JSON.stringify([draft, submitted]));
  expect(() => persistInspection(1, submitted, 'draft')).toThrow();
  expect(() => persistInspection(1, draft, 'edit')).toThrow();
  expect(readInspections(1)).toEqual([draft, submitted]);
});

test('native write failure leaves the original saved record untouched', () => {
  storage.set('inspections.1', JSON.stringify([draft]));
  jest.mocked(storage.set).mockImplementationOnce(() => {
    throw new Error('disk full');
  });
  expect(() =>
    persistInspection(1, { ...draft, site: 'Changed' }, 'draft'),
  ).toThrow('disk full');
  expect(readInspections(1)).toEqual([draft]);
});

test('one grouped list puts drafts first and sorts newest within each group without mutating input', () => {
  const newer = {
    ...draft,
    id: 'newer',
    updatedAt: '2026-12-17T11:00:00.000Z',
  };
  const input = [submitted, draft, newer];
  const rows = inspectionRows(input);
  expect(rows.map(row => row.id)).toEqual([
    'heading-draft',
    'newer',
    draft.id,
    'heading-submitted',
    submitted.id,
  ]);
  expect(input).toEqual([submitted, draft, newer]);
});
