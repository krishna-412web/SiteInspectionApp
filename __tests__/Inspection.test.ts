import {
  createInspection,
  persistInspection,
  readInspections,
  validateInspection,
} from '../src/handler/Inspection';
import { storage } from '../src/handler/Storage';
import { inspectionRows } from '../src/modules/InspectionList/rows';
import { draft, submitted } from '../testUtils/inspections';

test('Submit and edits require site, explicit safe answer and at least one photo; false is valid', () => {
  expect(
    validateInspection(createInspection(1)).map(problem => problem.field),
  ).toEqual(['site', 'safe', 'photos']);
  expect(
    validateInspection({ ...submitted, site: '  ' }).map(
      problem => problem.field,
    ),
  ).toEqual(['site']);
  expect(validateInspection(submitted)).toEqual([]);
  expect(validateInspection(submitted, 'edit')).toEqual([]);
  expect(
    validateInspection(
      { ...submitted, site: '  ', safe: null, photos: [] },
      'edit',
    ).map(problem => problem.field),
  ).toEqual(['site', 'safe', 'photos']);
});

test('an incomplete draft saves, updates and submits the same ID without a duplicate', () => {
  const first = persistInspection(
    1,
    { ...draft, site: '', safe: false },
    'draft',
  );
  const second = persistInspection(
    1,
    { ...first, site: 'Partial site' },
    'draft',
  );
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

test('valid Save changes preserves first submittedAt, createdAt and submitted status', () => {
  storage.set('inspections', JSON.stringify([submitted]));
  const saved = persistInspection(
    1,
    { ...submitted, site: 'Updated site' },
    'edit',
  );
  expect(saved.status).toBe('submitted');
  expect(saved.site).toBe('Updated site');
  expect(saved.photos).toEqual(submitted.photos);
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
  expect(() =>
    persistInspection(
      1,
      { ...draft, safe: true, photos: submitted.photos },
      'edit',
    ),
  ).toThrow('This inspection cannot be saved in this mode.');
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

test.each(['', '   ', '\n\t'])(
  'a completely empty draft with site %p is rejected without overwriting the saved collection',
  site => {
    const original = JSON.stringify([draft, { ...submitted, userId: 2 }]);
    storage.set('inspections', original);
    jest.mocked(storage.set).mockClear();
    const empty = { ...draft, site, safe: null, photos: [] };
    expect(validateInspection(empty, 'draft')).toEqual([
      expect.objectContaining({ field: 'form' }),
    ]);
    expect(() => persistInspection(1, empty, 'draft')).toThrow(
      'before saving a draft',
    );
    expect(storage.set).not.toHaveBeenCalled();
    expect(storage.getString('inspections')).toBe(original);
  },
);

test.each([
  { site: 'Site only', safe: null, photos: [] },
  { site: '', safe: false, photos: [] },
  { site: '', safe: true, photos: [] },
  { site: ' ', safe: null, photos: submitted.photos },
])('partial drafts are allowed, including No-only: %p', answers => {
  const input = { ...draft, ...answers };
  expect(validateInspection(input, 'draft')).toEqual([]);
  const saved = persistInspection(1, input, 'draft');
  expect(readInspections(1)).toEqual([saved]);
});

test.each(['submit', 'edit'] as const)(
  '%s rejects each missing required answer and preserves all saved records',
  action => {
    const baseline =
      action === 'submit'
        ? { ...draft, safe: false, photos: submitted.photos }
        : submitted;
    const original = JSON.stringify([baseline, { ...draft, userId: 2 }]);
    storage.set('inspections', original);
    for (const change of [{ site: '  ' }, { safe: null }, { photos: [] }]) {
      jest.mocked(storage.set).mockClear();
      const input = { ...baseline, ...change };
      expect(validateInspection(input, action)).toHaveLength(1);
      expect(() => persistInspection(1, input, action)).toThrow(
        validateInspection(input, action)[0].message,
      );
      expect(storage.set).not.toHaveBeenCalled();
      expect(storage.getString('inspections')).toBe(original);
    }
  },
);

test('older incomplete submitted records can be opened and repaired without losing their identity/history', () => {
  const old = { ...submitted, site: '', safe: null, photos: [] };
  storage.set('inspections', JSON.stringify([old]));
  expect(readInspections(1)).toEqual([old]);
  const saved = persistInspection(
    1,
    { ...old, site: 'Repaired', safe: false, photos: submitted.photos },
    'edit',
  );
  expect(saved).toMatchObject({
    id: old.id,
    status: 'submitted',
    submittedAt: old.submittedAt,
    createdAt: old.createdAt,
  });
});
