export type RunOutcome = {
  ok: boolean;
  output: string[];
  error?: string;
  /** Python could not be downloaded, so the program never ran. This is never the learner's mistake. */
  noPython?: boolean;
};

export const TOO_LONG = 'Your code ran for too long and was stopped. Is there a loop that never ends?';
