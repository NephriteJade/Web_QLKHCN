import { useQuery } from "@tanstack/react-query";
import { statisticsApi, type OverviewQueryParams } from "@/api/statistics.api";
import { queryKeys } from "@/lib/api";

interface UseOverviewStatsOptions extends OverviewQueryParams {
  enabled?: boolean;
}

export function useOverviewStats(options: UseOverviewStatsOptions = {}) {
  const { enabled = true, role, userId, academicYear, unit } = options;

  const statsQuery = useQuery({
    queryKey: [
      ...(Array.isArray(queryKeys.overviewStats) ? queryKeys.overviewStats : ["overviewStats"]),
      { role, userId, academicYear, unit },
    ],
    queryFn: () => statisticsApi.overview({ role, userId, academicYear, unit }),
    enabled,
    staleTime: 30_000,
  });

  const tasksQuery = useQuery({
    queryKey: ["dashboardTasks", { role, userId, academicYear, unit }],
    queryFn: () => statisticsApi.tasks({ role, userId, academicYear, unit }),
    enabled,
    staleTime: 30_000,
  });

  return {
    ...statsQuery,
    tasks: tasksQuery.data ?? [],
    tasksQuery,
    isLoadingAny: statsQuery.isLoading || tasksQuery.isLoading,
  };
}