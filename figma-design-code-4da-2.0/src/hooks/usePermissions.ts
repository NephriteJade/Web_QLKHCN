import { useCallback, useState } from "react";
import { getEffectiveModulePermission } from "@src/services/permissionService";
import type { PermissionModuleKey, User } from "@src/types";

export function usePermissions(user: User | null | undefined) {
  const [permVersion, setPermVersion] = useState(0);

  const getModulePermission = useCallback(
    (mod: PermissionModuleKey) => {
      if (!user) {
        return { create: false, edit: false, delete: false };
      }
      return getEffectiveModulePermission(
        user.role || "admin",
        mod,
        user.code,
        user.email,
      );
    },
    // permVersion forces recalculation after admin saves overrides
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, permVersion],
  );

  const bumpPermissionVersion = useCallback(() => {
    setPermVersion((v) => v + 1);
  }, []);

  return {
    permVersion,
    getModulePermission,
    bumpPermissionVersion,
  };
}
