import {
  createInspection,
  readInspections,
  validateInspection,
} from '../src/handler/Inspection';
import { storage } from '../src/handler/Storage';
import { inspectionRows } from '../src/modules/InspectionList/rows';
import { draft, submitted, persistInspection } from '../testUtils/inspections';

test('Submit and edits require site, explicit safe answer and at least one photo; false is valid', async () => {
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

test('an incomplete draft saves, updates and submits the same ID without a duplicate', async () => {
  const first = await persistInspection(
    1,
    { ...draft, site: '', safe: false },
    'draft',
  );
  const second = await persistInspection(
    1,
    { ...first, site: 'Partial site' },
    'draft',
  );
  expect(second.createdAt).toBe(first.createdAt);
  expect(Date.parse(second.updatedAt)).toBeGreaterThan(
    Date.parse(first.updatedAt),
  );
  const final = await persistInspection(
    1,
    { ...second, site: 'Block B', photos: submitted.photos },
    'submit',
  );
  expect(readInspections(1)).toEqual([final]);
  expect(final.id).toBe(draft.id);
  expect(final.status).toBe('submitted');
  expect(final.submittedAt).toBe(final.updatedAt);
});

test('valid Save changes preserves first submittedAt, createdAt and submitted status', async () => {
  storage.set('inspections', JSON.stringify([submitted]));
  const saved = await persistInspection(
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

test('one shared array is filtered by owner; saving one user retains all other records', async () => {
  const other = { ...draft, userId: 2, id: 'other' };
  storage.set('inspections', JSON.stringify([other]));
  expect(readInspections(1)).toEqual([]);
  expect(readInspections(2)).toEqual([other]);
  await expect(persistInspection(1, other, 'draft')).rejects.toThrow();
  const first = await persistInspection(1, draft, 'draft');
  const second = await persistInspection(
    1,
    { ...first, site: 'Changed' },
    'draft',
  );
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
  async raw => {
    storage.set('inspections', raw);
    expect(() => readInspections(1)).toThrow();
    await expect(persistInspection(1, draft, 'draft')).rejects.toThrow();
    expect(storage.getString('inspections')).toBe(raw);
  },
);

test('mode mismatches cannot downgrade submitted records or edit drafts', async () => {
  storage.set('inspections', JSON.stringify([draft, submitted]));
  await expect(persistInspection(1, submitted, 'draft')).rejects.toThrow();
  await expect(
    persistInspection(
      1,
      { ...draft, safe: true, photos: submitted.photos },
      'edit',
    ),
  ).rejects.toThrow('This inspection cannot be saved in this mode.');
  expect(readInspections(1)).toEqual([draft, submitted]);
});

test('native write failure leaves the original saved record untouched', async () => {
  const other = { ...submitted, userId: 2 };
  storage.set('inspections', JSON.stringify([draft, other]));
  jest.mocked(storage.set).mockImplementationOnce(() => {
    throw new Error('disk full');
  });
  await expect(
    persistInspection(1, { ...draft, site: 'Changed' }, 'draft'),
  ).rejects.toThrow('disk full');
  expect(readInspections(1)).toEqual([draft]);
  expect(JSON.parse(storage.getString('inspections')!)).toEqual([draft, other]);
});

test('one grouped list puts drafts first and sorts newest within each group without mutating input', async () => {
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

test('same inspection ID across owners is valid and edit replaces only the signed-in owner index', async () => {
  const other = { ...submitted, userId: 2, site: 'Other owner' };
  storage.set('inspections', JSON.stringify([other, draft, submitted]));
  const input = {
    ...submitted,
    site: 'Edited site',
    photos: [...submitted.photos],
  };
  const saved = await persistInspection(1, input, 'edit');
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

test('a guessed edit ID owned only by someone else cannot be changed or appended', async () => {
  const other = { ...submitted, userId: 2 };
  const original = JSON.stringify([other]);
  storage.set('inspections', original);
  await expect(persistInspection(1, submitted, 'edit')).rejects.toThrow();
  expect(storage.getString('inspections')).toBe(original);
  expect(readInspections(1)).toEqual([]);
});

test('submit updates its draft in the whole array without dropping sibling or other-owner records', async () => {
  const other = { ...submitted, userId: 2, id: draft.id };
  storage.set('inspections', JSON.stringify([other, draft, submitted]));
  const saved = await persistInspection(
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
  async owner => {
    const original = JSON.stringify([draft]);
    storage.set('inspections', original);
    expect(() => readInspections(owner)).toThrow();
    await expect(
      persistInspection(owner, { ...draft, userId: owner }, 'draft'),
    ).rejects.toThrow();
    expect(storage.getString('inspections')).toBe(original);
  },
);

test('missing shared storage is empty and corruption is surfaced for either owner', async () => {
  expect(readInspections(1)).toEqual([]);
  expect(readInspections(2)).toEqual([]);
  const original = JSON.stringify([
    draft,
    { ...submitted, userId: 2, updatedAt: 'invalid' },
  ]);
  storage.set('inspections', original);
  expect(() => readInspections(1)).toThrow();
  expect(() => readInspections(2)).toThrow();
  await expect(persistInspection(1, draft, 'draft')).rejects.toThrow();
  expect(storage.getString('inspections')).toBe(original);
});

test.each(['', '   ', '\n\t'])(
  'a completely empty draft with site %p is rejected without overwriting the saved collection',
  async site => {
    const original = JSON.stringify([draft, { ...submitted, userId: 2 }]);
    storage.set('inspections', original);
    jest.mocked(storage.set).mockClear();
    const empty = { ...draft, site, safe: null, photos: [] };
    expect(validateInspection(empty, 'draft')).toEqual([
      expect.objectContaining({ field: 'form' }),
    ]);
    await expect(persistInspection(1, empty, 'draft')).rejects.toThrow(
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
])('partial drafts are allowed, including No-only: %p', async answers => {
  const input = { ...draft, ...answers };
  expect(validateInspection(input, 'draft')).toEqual([]);
  const saved = await persistInspection(1, input, 'draft');
  expect(readInspections(1)).toEqual([saved]);
});

test.each(['submit', 'edit'] as const)(
  '%s rejects each missing required answer and preserves all saved records',
  async action => {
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
      await expect(persistInspection(1, input, action)).rejects.toThrow(
        validateInspection(input, action)[0].message,
      );
      expect(storage.set).not.toHaveBeenCalled();
      expect(storage.getString('inspections')).toBe(original);
    }
  },
);

test('older incomplete submitted records can be opened and repaired without losing their identity/history', async () => {
  const old = { ...submitted, site: '', safe: null, photos: [] };
  storage.set('inspections', JSON.stringify([old]));
  expect(readInspections(1)).toEqual([old]);
  const saved = await persistInspection(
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

test('optional duration survives draft, Submit and edit on the same owner/ID; clear removes it', async () => {
  const other = { ...draft, userId: 2, timeTakenSeconds: 12 };
  storage.set('inspections', JSON.stringify([other]));
  const first = await persistInspection(
    1,
    { ...draft, timeTakenSeconds: 3661 },
    'draft',
  );
  const final = await persistInspection(
    1,
    { ...first, safe: false, photos: submitted.photos },
    'submit',
  );
  expect(final.timeTakenSeconds).toBe(3661);
  const edited = await persistInspection(
    1,
    { ...final, timeTakenSeconds: 0 },
    'edit',
  );
  expect(edited.timeTakenSeconds).toBe(0);
  const cleared = await persistInspection(
    1,
    { ...edited, timeTakenSeconds: undefined },
    'edit',
  );
  expect(cleared).not.toHaveProperty('timeTakenSeconds');
  expect(readInspections(2)).toEqual([other]);
  expect(readInspections(1)).toEqual([cleared]);
});
test.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
  'invalid optional time %p cannot save or overwrite',
  async timeTakenSeconds => {
    storage.set('inspections', JSON.stringify([draft]));
    expect(
      validateInspection({ ...draft, timeTakenSeconds }, 'draft'),
    ).toContainEqual(expect.objectContaining({ field: 'timeTaken' }));
    await expect(
      persistInspection(1, { ...draft, timeTakenSeconds }, 'draft'),
    ).rejects.toThrow();
    expect(readInspections(1)).toEqual([draft]);
  },
);
test('time alone cannot bypass the completely empty draft rule and old records without time still load', () => {
  expect(
    validateInspection(
      { ...createInspection(1), timeTakenSeconds: 20 },
      'draft',
    ),
  ).toContainEqual(expect.objectContaining({ field: 'form' }));
  storage.set('inspections', JSON.stringify([draft, submitted]));
  expect(readInspections(1)).toEqual([draft, submitted]);
});
