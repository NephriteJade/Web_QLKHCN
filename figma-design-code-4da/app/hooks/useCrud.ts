import { useState, useEffect, useCallback } from "react";

export interface CrudRecord {
  stt: string;
}

export function useCrud<T extends CrudRecord>(storageKey: string, initialData: T[]) {
  const [items, setItems] = useState<T[]>(() => {
    if (typeof window === "undefined") return initialData;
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

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, items]);

  const addItem = useCallback((record: Omit<T, "stt"> & { stt?: string }) => {
    let created!: T;
    setItems((prev) => {
      const maxNum = prev.reduce((acc, item) => {
        const n = Number.parseInt(item.stt, 10);
        return Number.isFinite(n) && n > acc ? n : acc;
      }, 0);
      const nextStt = record.stt && record.stt.trim()
        ? record.stt
        : String(maxNum + 1).padStart(2, "0");
      created = { ...record, stt: nextStt } as T;
      return [created, ...prev];
    });
    return created;
  }, []);

  const updateItem = useCallback((stt: string, patch: Partial<T>) => {
    setItems((prev) =>
      prev.map((item) => (item.stt === stt ? { ...item, ...patch, stt } : item))
    );
  }, []);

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
