import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import {
  getWorkoutInsights,
  getWorkoutStats,
  listWorkouts,
  type Workout,
} from '../../api/workouts';
import { todayDateOnly, weekStartOf } from '../../lib/dates';

/** Query keys live here so the Add form can update the exact same cache entries. */
export const homeKeys = {
  insights: ['workouts', 'insights'] as const,
  stats: ['workouts', 'stats'] as const,
  week: (weekStart: string) => ['workouts', 'week', weekStart] as const,
  recent: ['workouts', 'recent'] as const,
};

export const RECENT_PAGE_SIZE = 20;

export type HomeData = {
  insights: ReturnType<typeof useInsights>;
  stats: ReturnType<typeof useWorkoutStats>;
  week: ReturnType<typeof useWeek>;
  recent: ReturnType<typeof useRecent>;
  workouts: Workout[];
  workingSets: number;
  weekStart: string;
};

function useInsights() {
  return useQuery({ queryKey: homeKeys.insights, queryFn: getWorkoutInsights });
}

function useWorkoutStats() {
  return useQuery({ queryKey: homeKeys.stats, queryFn: getWorkoutStats });
}

function useWeek(weekStart: string) {
  return useQuery({
    queryKey: homeKeys.week(weekStart),
    queryFn: () => listWorkouts({ from: weekStart, to: todayDateOnly(), limit: 100 }),
  });
}

function useRecent() {
  return useInfiniteQuery({
    queryKey: homeKeys.recent,
    queryFn: ({ pageParam }) => listWorkouts({ limit: RECENT_PAGE_SIZE, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((count, page) => count + page.items.length, 0);
      return loaded < lastPage.total ? loaded : undefined;
    },
  });
}

/**
 * Everything the Home screen shows: the weekly summary, the recent list (20 per page,
 * infinite scroll) and the number of working sets done this week (derived from the
 * week's sessions, because GET /api/workouts/stats has no "sets" field).
 */
export function useHomeData(): HomeData {
  const weekStart = weekStartOf();
  const insights = useInsights();
  const stats = useWorkoutStats();
  const week = useWeek(weekStart);
  const recent = useRecent();

  const workouts = useMemo(
    () => recent.data?.pages.flatMap((page) => page.items) ?? [],
    [recent.data],
  );

  const workingSets = useMemo(
    () => (week.data?.items ?? []).reduce((sum, workout) => sum + workout.sets, 0),
    [week.data],
  );

  return { insights, stats, week, recent, workouts, workingSets, weekStart };
}
