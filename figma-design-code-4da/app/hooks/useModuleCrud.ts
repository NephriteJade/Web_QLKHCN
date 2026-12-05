import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { accountsApi } from "@/api/accounts.api";
import { modulesApi, type AcademicModuleKey } from "@/api/modules.api";
import { queryKeys } from "@/lib/api";
import type { AccountRecord, Role, RolePermissionMap } from "@/types";

export function useAcademicModule<T extends { id?: string; stt: string }>(
  moduleKey: AcademicModuleKey,
) {
  const qc = useQueryClient();
  const listKey = queryKeys.moduleList(moduleKey);

  const query = useQuery({
    queryKey: listKey,
    queryFn: () => modulesApi.list<T>(moduleKey, { limit: 200 }),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["modules", moduleKey] });
    qc.invalidateQueries({ queryKey: queryKeys.overviewStats });
    qc.invalidateQueries({ queryKey: queryKeys.notifications });
  };

  const createMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      modulesApi.create<T>(moduleKey, payload),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Record<string, unknown> }) =>
      modulesApi.update<T>(moduleKey, id, patch),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => modulesApi.remove(moduleKey, id),
    onSuccess: invalidate,
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => modulesApi.approve<T>(moduleKey, id),
    onSuccess: invalidate,
  });

  const submitProjectMutation = useMutation({
    mutationFn: (id: string) => modulesApi.submitProject<T>(id, moduleKey),
    onSuccess: invalidate,
  });

  const supplementMutation = useMutation({
    mutationFn: ({ id, note }: { id: string; note: string }) =>
      modulesApi.requestSupplement<T>(moduleKey, id, note),
    onSuccess: invalidate,
  });

  const conferenceRegMutation = useMutation({
    mutationFn: ({ id, registrationStatus }: { id: string; registrationStatus: string }) =>
      modulesApi.setConferenceRegistration<T>(id, registrationStatus),
    onSuccess: invalidate,
  });

  return {
    items: query.data?.items ?? [],
    total: query.data?.total ?? 0,
    isLoading: query.isLoading,
    createItem: (payload: Record<string, unknown>) => createMutation.mutateAsync(payload),
    updateItem: (id: string, patch: Record<string, unknown>) =>
      updateMutation.mutateAsync({ id, patch }),
    deleteItem: (id: string) => deleteMutation.mutateAsync(id),
    approveItem: (id: string) => approveMutation.mutateAsync(id),
    submitProjectItem: (id: string) => submitProjectMutation.mutateAsync(id),
    requestSupplement: (id: string, note: string) =>
      supplementMutation.mutateAsync({ id, note }),
    setConferenceRegistration: (id: string, registrationStatus: string) =>
      conferenceRegMutation.mutateAsync({ id, registrationStatus }),
  };
}

export function useAccountsModule(enabled = true) {
  const qc = useQueryClient();
  const listKey = queryKeys.accounts();

  const query = useQuery({
    queryKey: listKey,
    queryFn: () => accountsApi.list({ limit: 200 }),
    enabled,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["accounts"] });
    qc.invalidateQueries({ queryKey: queryKeys.notifications });
    qc.invalidateQueries({ queryKey: queryKeys.myPermissions });
  };

  const createMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => accountsApi.create(payload),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Record<string, unknown> }) =>
      accountsApi.update(id, patch),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => accountsApi.remove(id),
    onSuccess: invalidate,
  });

  const setStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "active" | "locked" }) =>
      accountsApi.setStatus(id, status),
    onSuccess: invalidate,
  });

  const savePermissionsMutation = useMutation({
    mutationFn: ({
      id,
      role,
      modules,
    }: {
      id: string;
      role: Role;
      modules: RolePermissionMap;
    }) => accountsApi.savePermissions(id, { role, modules }),
    onSuccess: invalidate,
  });

  const items: AccountRecord[] = query.data?.items ?? [];

  return {
    items,
    total: query.data?.total ?? 0,
    isLoading: query.isLoading,
    createItem: (payload: Record<string, unknown>) => createMutation.mutateAsync(payload),
    updateItem: (id: string, patch: Record<string, unknown>) =>
      updateMutation.mutateAsync({ id, patch }),
    deleteItem: (id: string) => deleteMutation.mutateAsync(id),
    setStatus: (id: string, status: "active" | "locked") =>
      setStatusMutation.mutateAsync({ id, status }),
    savePermissions: (id: string, role: Role, modules: RolePermissionMap) =>
      savePermissionsMutation.mutateAsync({ id, role, modules }),
  };
}
