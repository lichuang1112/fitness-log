import { useQuery } from '@tanstack/react-query';

import { getWorkoutStats } from '../../api/workouts';
import { homeKeys } from '../home/useHomeData';

/**
 * DQ-03 — the Stats screen reads the same `['workouts', 'stats']` cache entry as
 * Home, so adding or deleting a session refreshes both screens with one invalidation.
 */
export function useStatsData() {
  return useQuery({ queryKey: homeKeys.stats, queryFn: getWorkoutStats });
}
