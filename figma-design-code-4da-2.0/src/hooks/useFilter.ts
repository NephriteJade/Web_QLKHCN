import { useMemo, useState } from "react";

export function useFilter<T>(
  items: T[],
  searchPredicate: (item: T, normalizedQuery: string) => boolean,
  filterPredicate?: (item: T, filterValue: string) => boolean,
  initialFilter = "all",
) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterValue, setFilterValue] = useState(initialFilter);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (q && !searchPredicate(item, q)) return false;
      if (filterPredicate && filterValue !== "all" && !filterPredicate(item, filterValue)) {
        return false;
      }
      return true;
    });
  }, [items, searchQuery, filterValue, searchPredicate, filterPredicate]);

  return {
    searchQuery,
    setSearchQuery,
    filterValue,
    setFilterValue,
    filteredItems,
  };
}
