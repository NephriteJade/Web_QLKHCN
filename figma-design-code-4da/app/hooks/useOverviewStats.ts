import { useQuery } from "@tanstack/react-query";
import { statisticsApi } from "@/api/statistics.api";
import { queryKeys } from "@/lib/api";

export function useOverviewStats(enabled = true) {
  return useQuery({
    queryKey: queryKeys.overviewStats,
    queryFn: () => statisticsApi.overview(),
    enabled,
    staleTime: 30_000,
  });
}
