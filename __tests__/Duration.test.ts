import { durationInput, parseDurationInput } from '../src/handler/Duration';

test('blank/whitespace duration is absent while an explicitly entered zero is recorded', () => {
  expect(
    parseDurationInput({ hours: '', minutes: ' ', seconds: '' }),
  ).toBeUndefined();
  expect(parseDurationInput({ hours: '', minutes: '', seconds: '0' })).toBe(0);
});
test.each([0, 59, 60, 3599, 3600, 3661, 90061])(
  'seconds %i round trip through hours/minutes/seconds',
  value => {
    expect(parseDurationInput(durationInput(value))).toBe(value);
  },
);
test('partial fields, leading zeroes and surrounding whitespace work', () => {
  expect(
    parseDurationInput({ hours: ' 01 ', minutes: '02', seconds: '' }),
  ).toBe(3720);
  expect(durationInput()).toEqual({ hours: '', minutes: '', seconds: '' });
});
test.each([
  { hours: '-1', minutes: '', seconds: '' },
  { hours: '1.5', minutes: '', seconds: '' },
  { hours: '1e3', minutes: '', seconds: '' },
  { hours: 'abc', minutes: '', seconds: '' },
  { hours: '', minutes: '60', seconds: '' },
  { hours: '', minutes: '', seconds: '60' },
  { hours: '', minutes: '', seconds: '-1' },
  { hours: '9999999999999999999', minutes: '', seconds: '' },
])('invalid entered duration returns a validation marker: %p', input => {
  expect(Number.isNaN(parseDurationInput(input))).toBe(true);
});
