import type { LogbookEntry } from "./types";

export const TRASH_RETENTION_DAYS = 30;
export const TRASH_RETENTION_MS = TRASH_RETENTION_DAYS * 86_400_000;

/** Tombstones older than this are purged. */
export function trashCutoffIso(now = Date.now()): string {
  return new Date(now - TRASH_RETENTION_MS).toISOString();
}

/** Whole days left before a trashed row expires (0 when already expired). */
export function trashDaysLeft(updatedAt: string, now = Date.now()): number {
  const ts = Date.parse(updatedAt);
  if (!Number.isFinite(ts)) return 0;
  const left = ts + TRASH_RETENTION_MS - now;
  if (left <= 0) return 0;
  return Math.ceil(left / 86_400_000);
}

export function isTrashExpired(updatedAt: string, now = Date.now()): boolean {
  const ts = Date.parse(updatedAt);
  if (!Number.isFinite(ts)) return false;
  return now - ts >= TRASH_RETENTION_MS;
}

/**
 * Photo paths owned only by rows being purged. Paths still referenced by any
 * remaining live or trashed row must be kept.
 */
export function selectPhotosToDelete(
  purged: LogbookEntry[],
  remaining: LogbookEntry[]
): string[] {
  const keep = new Set(remaining.flatMap((e) => e.photo_paths ?? []));
  const out = new Set<string>();
  for (const entry of purged) {
    for (const path of entry.photo_paths ?? []) {
      if (!keep.has(path)) out.add(path);
    }
  }
  return [...out];
}

/** Category IDs that still exist, for rendering/restoring trashed entries. */
export function existingCategoryIds(ids: string[], known: Set<string>): string[] {
  return ids.filter((id) => known.has(id));
}
