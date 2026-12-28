// The Sunday ranking, kept on the server (supabase/schema.sql, v1.6).
import { supabase } from './supabase';

export type RankRow = {
  place: number;
  took_part: number;
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  outfit: string | null;
  streak: number;
  score: number;
  seconds: number;
};

/** Sends a result to the ranking. 'retry' means there was no connection. */
export async function submitWeekly(day: string, score: number, seconds: number): Promise<'ok' | 'closed' | 'retry'> {
  if (!supabase) return 'retry';
  const { data, error } = await supabase.rpc('submit_weekly', { sunday: day, right_answers: score, took: seconds });
  return error ? 'retry' : (data as 'ok' | 'closed');
}

/** The first 10 and the learner with their neighbours, best first. Null when it could not be loaded. */
export async function weeklyRanking(day: string): Promise<RankRow[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('weekly_ranking', { sunday: day });
  return error ? null : (data as RankRow[]);
}

/** The rows to show: everyone when few took part, else the top and the places around the learner. */
export function rowsToShow(rows: RankRow[], me: string): RankRow[] {
  const mine = rows.findIndex((r) => r.user_id === me);
  if ((rows[0]?.took_part ?? 0) <= 10 || mine < 0) return rows;
  return mine <= 5 ? rows.slice(0, Math.max(6, mine + 2)) : rows.filter((_, i) => i < 3 || Math.abs(i - mine) <= 1);
}
