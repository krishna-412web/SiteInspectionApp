export type DurationInput = { hours: string; minutes: string; seconds: string };

export const parseDurationInput = (
  input: DurationInput,
): number | undefined => {
  const parts = [
    input.hours.trim(),
    input.minutes.trim(),
    input.seconds.trim(),
  ];
  if (parts.every(part => !part)) {
    return undefined;
  }
  if (parts.some(part => part && !/^\d+$/.test(part))) {
    return Number.NaN;
  }
  const [hours, minutes, seconds] = parts.map(part => Number(part || '0'));
  const total = hours * 3600 + minutes * 60 + seconds;
  return minutes <= 59 && seconds <= 59 && Number.isSafeInteger(total)
    ? total
    : Number.NaN;
};
export const durationInput = (seconds?: number): DurationInput =>
  seconds === undefined
    ? { hours: '', minutes: '', seconds: '' }
    : {
        hours: String(Math.floor(seconds / 3600)),
        minutes: String(Math.floor(seconds / 60) % 60),
        seconds: String(seconds % 60),
      };
