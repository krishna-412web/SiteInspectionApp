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
  storage.set('inspections', JSON.stringify([submitted]));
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

test('one shared array is filtered by owner; saving one user retains all other records', () => {
  const other = { ...draft, userId: 2, id: 'other' };
  storage.set('inspections', JSON.stringify([other]));
  expect(readInspections(1)).toEqual([]);
  expect(readInspections(2)).toEqual([other]);
  expect(() => persistInspection(1, other, 'draft')).toThrow();
  const first = persistInspection(1, draft, 'draft');
  const second = persistInspection(1, { ...first, site: 'Changed' }, 'draft');
  expect(readInspections(1)).toEqual([second]);
  expect(readInspections(2)).toEqual([other]);
  expect(JSON.parse(storage.getString('inspections')!)).toEqual([
    other,
    second,
  ]);
  expect(storage.getString).toHaveBeenCalledWith('inspections');
  expect(
    jest.mocked(storage.set).mock.calls.every(([key]) => key === 'inspections'),
  ).toBe(true);
});

test.each([
  '{broken',
  '{}',
  'null',
  '',
  JSON.stringify([{ ...draft, userId: 0 }]),
  JSON.stringify([draft, { ...draft, id: 'other', userId: 2, photos: 'bad' }]),
  JSON.stringify([draft, draft]),
])(
  'unreadable collection is preserved and never treated as writable empty storage: %s',
  raw => {
    storage.set('inspections', raw);
    expect(() => readInspections(1)).toThrow();
    expect(() => persistInspection(1, draft, 'draft')).toThrow();
    expect(storage.getString('inspections')).toBe(raw);
  },
);

test('mode mismatches cannot downgrade submitted records or edit drafts', () => {
  storage.set('inspections', JSON.stringify([draft, submitted]));
  expect(() => persistInspection(1, submitted, 'draft')).toThrow();
  expect(() => persistInspection(1, draft, 'edit')).toThrow();
  expect(readInspections(1)).toEqual([draft, submitted]);
});

test('native write failure leaves the original saved record untouched', () => {
  const other = { ...submitted, userId: 2 };
  storage.set('inspections', JSON.stringify([draft, other]));
  jest.mocked(storage.set).mockImplementationOnce(() => {
    throw new Error('disk full');
  });
  expect(() =>
    persistInspection(1, { ...draft, site: 'Changed' }, 'draft'),
  ).toThrow('disk full');
  expect(readInspections(1)).toEqual([draft]);
  expect(JSON.parse(storage.getString('inspections')!)).toEqual([draft, other]);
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

test('same inspection ID across owners is valid and edit replaces only the signed-in owner index', () => {
  const other = { ...submitted, userId: 2, site: 'Other owner' };
  storage.set('inspections', JSON.stringify([other, draft, submitted]));
  const input = {
    ...submitted,
    site: 'Edited site',
    photos: [...submitted.photos],
  };
  const saved = persistInspection(1, input, 'edit');
  expect(JSON.parse(storage.getString('inspections')!)).toEqual([
    other,
    draft,
    saved,
  ]);
  expect(readInspections(2)).toEqual([other]);
  expect(readInspections(1)).toEqual([draft, saved]);
  expect(input.site).toBe('Edited site');
  expect(input.updatedAt).toBe(submitted.updatedAt);
  expect(saved.photos).not.toBe(input.photos);
});

test('a guessed edit ID owned only by someone else cannot be changed or appended', () => {
  const other = { ...submitted, userId: 2 };
  const original = JSON.stringify([other]);
  storage.set('inspections', original);
  expect(() => persistInspection(1, submitted, 'edit')).toThrow();
  expect(storage.getString('inspections')).toBe(original);
  expect(readInspections(1)).toEqual([]);
});

test('submit updates its draft in the whole array without dropping sibling or other-owner records', () => {
  const other = { ...submitted, userId: 2, id: draft.id };
  storage.set('inspections', JSON.stringify([other, draft, submitted]));
  const saved = persistInspection(
    1,
    { ...draft, safe: false, photos: submitted.photos },
    'submit',
  );
  expect(JSON.parse(storage.getString('inspections')!)).toEqual([
    other,
    saved,
    submitted,
  ]);
  expect(saved.id).toBe(draft.id);
  expect(saved.status).toBe('submitted');
  expect(saved.submittedAt).toBe(saved.updatedAt);
});

test.each([0, -1, 1.5, Number.NaN, Number.MAX_SAFE_INTEGER + 1])(
  'invalid owner %s cannot read or save the shared collection',
  owner => {
    const original = JSON.stringify([draft]);
    storage.set('inspections', original);
    expect(() => readInspections(owner)).toThrow();
    expect(() =>
      persistInspection(owner, { ...draft, userId: owner }, 'draft'),
    ).toThrow();
    expect(storage.getString('inspections')).toBe(original);
  },
);

test('missing shared storage is empty and corruption is surfaced for either owner', () => {
  expect(readInspections(1)).toEqual([]);
  expect(readInspections(2)).toEqual([]);
  const original = JSON.stringify([
    draft,
    { ...submitted, userId: 2, updatedAt: 'invalid' },
  ]);
  storage.set('inspections', original);
  expect(() => readInspections(1)).toThrow();
  expect(() => readInspections(2)).toThrow();
  expect(() => persistInspection(1, draft, 'draft')).toThrow();
  expect(storage.getString('inspections')).toBe(original);
});
