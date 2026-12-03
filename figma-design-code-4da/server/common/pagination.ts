export interface PageEnvelope<T> {
  items: T[];
  total: number;
  offset: number;
  limit: number;
}

export interface OffsetLimit {
  offset: number;
  limit: number;
}

export function parseOffsetLimit(
  query: Record<string, unknown>,
  defaultLimit = 100,
  maxLimit = 500,
): OffsetLimit {
  const rawOffset = Number(query.offset ?? 0);
  const rawLimit = Number(query.limit ?? defaultLimit);
  const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.floor(rawOffset) : 0;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(Math.floor(rawLimit), maxLimit)
      : defaultLimit;
  return { offset, limit };
}

export function toPageEnvelope<T>(
  allItems: T[],
  { offset, limit }: OffsetLimit,
): PageEnvelope<T> {
  return {
    items: allItems.slice(offset, offset + limit),
    total: allItems.length,
    offset,
    limit,
  };
}
