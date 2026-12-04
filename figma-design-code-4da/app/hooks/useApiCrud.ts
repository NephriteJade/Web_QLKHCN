import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { modulesApi, type AcademicModuleKey } from "@/api/modules.api";
import { api, API_ROUTES, cleanParams } from "@/lib/api";
import type { PageEnvelope } from "@/types";

export interface ApiCrudQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  filter?: string;
  guidanceType?: string;
  role?: string;
  userId?: string;
  extra?: Record<string, string | number | boolean | undefined>;
}

export interface UseApiCrudOptions {
  defaultPageSize?: number;
  updateMethod?: "PATCH" | "PUT";
  enabled?: boolean;
}

export function useApiCrud<T extends { id?: string | number }>(
  moduleKey: AcademicModuleKey,
  params: ApiCrudQueryParams = {},
  options: UseApiCrudOptions = {},
) {
  const queryClient = useQueryClient();

  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.max(1, params.pageSize ?? options.defaultPageSize ?? 10);
  const offset = (page - 1) * pageSize;
  const updateMethod = options.updateMethod ?? "PATCH";

  const normalizedParams = {
    page,
    pageSize,
    offset,
    limit: pageSize,
    search: params.search?.trim() || undefined,
    filter: params.filter || undefined,
    guidanceType: params.guidanceType || undefined,
    role: params.role || undefined,
    userId: params.userId || undefined,
    ...(params.extra ?? {}),
  };

  const listQueryKey = ["api-crud", moduleKey, normalizedParams] as const;

  const listQuery = useQuery({
    queryKey: listQueryKey,
    enabled: options.enabled ?? true,
    queryFn: async () => {
      const qs = cleanParams(normalizedParams);
      const basePath = API_ROUTES.modules.collection(moduleKey);
      const url = `${basePath}${qs ? `?${qs}` : ""}`;

      const raw = await api<
        PageEnvelope<T> | T[] | { data?: T[]; items?: T[]; total?: number }
      >(url);

      if (Array.isArray(raw)) {
        return { items: raw, total: raw.length };
      }
      if (raw && typeof raw === "object") {
        const record = raw as {
          items?: T[];
          data?: T[];
          total?: number;
        };
        const items = record.items ?? record.data ?? [];
        const total = typeof record.total === "number" ? record.total : items.length;
        return { items, total };
      }

      return { items: [] as T[], total: 0 };
    },
  });

  const invalidateModuleQueries = async (id?: string | number) => {
    await queryClient.invalidateQueries({ queryKey: ["api-crud", moduleKey] });
    await queryClient.invalidateQueries({ queryKey: ["modules", moduleKey] });
    if (id !== undefined && id !== "") {
      await queryClient.invalidateQueries({
        queryKey: ["api-crud", moduleKey, "detail", String(id)],
      });
    }
    await queryClient.invalidateQueries({ queryKey: ["statistics", "overview"] });
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  const createMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      modulesApi.create<T>(moduleKey, payload),
    onSuccess: async () => {
      await invalidateModuleQueries();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string | number;
      patch: Record<string, unknown>;
    }) => {
      if (updateMethod === "PUT") {
        return api<{ item?: T } | T>(
          API_ROUTES.modules.item(moduleKey, String(id)),
          {
            method: "PUT",
            body: JSON.stringify(patch),
          },
        );
      }
      return modulesApi.update<T>(moduleKey, String(id), patch);
    },
    onSuccess: async (_, variables) => {
      await invalidateModuleQueries(variables.id);
    },
  });

  // Chỉ gọi hàm này sau khi người dùng đã xác nhận trên modal xóa
  const softDeleteMutation = useMutation({
    mutationFn: (id: string | number) =>
      modulesApi.remove(moduleKey, String(id)),
    onSuccess: async (_, id) => {
      await invalidateModuleQueries(id);
    },
  });

  const activeError =
    listQuery.error ||
    createMutation.error ||
    updateMutation.error ||
    softDeleteMutation.error ||
    null;

  return {
    items: listQuery.data?.items ?? [],
    total: listQuery.data?.total ?? 0,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil((listQuery.data?.total ?? 0) / pageSize)),

    isLoading: listQuery.isLoading,
    isFetching: listQuery.isFetching,
    isError: Boolean(activeError),
    error: activeError,

    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: softDeleteMutation.isPending,

    refetch: listQuery.refetch,
    createItem: (payload: Record<string, unknown>) =>
      createMutation.mutateAsync(payload),
    updateItem: (id: string | number, patch: Record<string, unknown>) =>
      updateMutation.mutateAsync({ id, patch }),
    // Đặt tên rõ ràng để chỉ gọi sau khi modal xác nhận xóa đồng ý
    confirmSoftDeleteItem: (id: string | number) =>
      softDeleteMutation.mutateAsync(id),
  };
}