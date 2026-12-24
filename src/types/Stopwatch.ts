export type StopwatchSession = {
  id: string;
  userId: number;
  title: string;
  elapsedMs: number;
  startedAt: string;
  stoppedAt: string;
  savedAt: string;
};

export type StopwatchRun = {
  elapsedMs: number;
  startedAt: number | null;
  firstStartedAt: number | null;
  stoppedAt: number | null;
  id: string | null;
  title: string;
};
export type CurrentStopwatch = StopwatchRun & { userId: number };
