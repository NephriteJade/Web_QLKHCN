import { useState, useEffect, useCallback, useRef } from "react";
import { isApiConfigured } from "@src/services/apiClient";

export interface CrudRecord {
  stt: string;
}

export interface CrudOptions<T> {
  /** Enables the approval workflow decoration for this module. */
  workflow?: boolean;
  /** Fields injected on create / update (role dependent). */
  getWorkflowFields?: (
    record: Partial<T>,
    mode: "create" | "update",
  ) => Partial<T>;
  /** Called after a workflow-decorated save so the page can push a notification. */
  onWorkflowSubmit?: (record: T, mode: "create" | "update") => void;
  /**
   * Fetches records from the Backend. Only executed when `VITE_API_BASE_URL`
   * is configured, so the demo build keeps working without a server.
   */
  load?: () => Promise<T[]>;
}

export function useCrud<T extends CrudRecord>(
  storageKey: string,
  initialData: T[],
  options?: CrudOptions<T>,
) {
  const [items, setItems] = useState<T[]>(() => {
    if (typeof window === "undefined") return initialData;
    // When a Backend is configured it is the source of truth; ignore stale
    // browser data so the API payload wins after the first request.
    if (isApiConfigured) return initialData;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed as T[];
      }
    } catch {
      // Fallback to initialData if storage is unavailable or corrupted
    }
    return initialData;
  });

  // Keep the latest loader in a ref so an inline function does not retrigger
  // the request on every render.
  const loadRef = useRef(options?.load);
  loadRef.current = options?.load;

  useEffect(() => {
    if (!isApiConfigured) return;
    let cancelled = false;
    const load = loadRef.current;
    if (!load) return;
    void load()
      .then((records) => {
        if (!cancelled && Array.isArray(records)) setItems(records);
      })
      .catch(() => {
        // Keep the bundled seed data when the Backend is unreachable.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, items]);

  const addItem = useCallback(
    (record: Omit<T, "stt"> & { stt?: string }) => {
      const maxNum = items.reduce((acc, item) => {
        const n = Number.parseInt(item.stt, 10);
        return Number.isFinite(n) && n > acc ? n : acc;
      }, 0);
      const nextStt =
        record.stt && record.stt.trim()
          ? record.stt
          : String(maxNum + 1).padStart(2, "0");

      let created = { ...record, stt: nextStt } as T;

      if (options?.workflow && options.getWorkflowFields) {
        const workflowFields = options.getWorkflowFields(created, "create");
        if (workflowFields && Object.keys(workflowFields).length > 0) {
          created = { ...created, ...workflowFields };
          options.onWorkflowSubmit?.(created, "create");
        }
      }

      setItems((prev) => [created, ...prev]);
      return created;
    },
    [items, options],
  );

  const updateItem = useCallback(
    (stt: string, patch: Partial<T>) => {
      const existing = items.find((item) => item.stt === stt);
      if (!existing) return;

      let updated = { ...existing, ...patch, stt } as T;

      if (options?.workflow && options.getWorkflowFields) {
        const workflowFields = options.getWorkflowFields(updated, "update");
        if (workflowFields && Object.keys(workflowFields).length > 0) {
          updated = { ...updated, ...workflowFields };
          options.onWorkflowSubmit?.(updated, "update");
        }
      }

      setItems((prev) =>
        prev.map((item) => (item.stt === stt ? updated : item)),
      );
    },
    [items, options],
  );

  const deleteItem = useCallback((stt: string) => {
    setItems((prev) => prev.filter((item) => item.stt !== stt));
  }, []);

  const resetData = useCallback(() => {
    setItems(initialData);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(initialData));
      } catch {
        // Ignore
      }
    }
  }, [initialData, storageKey]);

  return {
    items,
    setItems,
    addItem,
    updateItem,
    deleteItem,
    resetData,
  };
}
