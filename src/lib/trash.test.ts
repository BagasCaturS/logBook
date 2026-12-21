import { describe, expect, it } from "vitest";
import type { LogbookEntry } from "./types";
import {
  isTrashExpired,
  selectPhotosToDelete,
  TRASH_RETENTION_DAYS,
  TRASH_RETENTION_MS,
  trashCutoffIso,
  trashDaysLeft,
} from "./trash";

const DAY = 86_400_000;
const NOW = Date.parse("2026-08-31T12:00:00.000Z");

function entry(id: string, updatedAt: string, photos: string[] = []): LogbookEntry {
  return {
    id,
    user_id: "u",
    kegiatan: "",
    tanggal: "2026-08-01",
    minggu: 1,
    hari_ke: null,
    jam: null,
    category_ids: [],
    photo_paths: photos,
    created_at: updatedAt,
    updated_at: updatedAt,
    deleted: true,
    dirty: false,
  };
}

describe("trash retention", () => {
  it("uses a 30-day window", () => {
    expect(TRASH_RETENTION_DAYS).toBe(30);
    expect(trashCutoffIso(NOW)).toBe(new Date(NOW - TRASH_RETENTION_MS).toISOString());
  });

  it("counts remaining days", () => {
    expect(trashDaysLeft(new Date(NOW - 10 * DAY).toISOString(), NOW)).toBe(20);
    expect(trashDaysLeft(new Date(NOW - 29.5 * DAY).toISOString(), NOW)).toBe(1);
    expect(trashDaysLeft(new Date(NOW - 30 * DAY).toISOString(), NOW)).toBe(0);
    expect(trashDaysLeft("not-a-date", NOW)).toBe(0);
  });

  it("detects expired rows", () => {
    expect(isTrashExpired(new Date(NOW - 31 * DAY).toISOString(), NOW)).toBe(true);
    expect(isTrashExpired(new Date(NOW - 29 * DAY).toISOString(), NOW)).toBe(false);
    expect(isTrashExpired("garbage", NOW)).toBe(false);
  });

  it("keeps photos still referenced by remaining rows", () => {
    const purged = [
      entry("a", "2026-01-01T00:00:00.000Z", ["u/a.jpg", "u/shared.jpg", "u/a2.jpg"]),
      entry("b", "2026-01-01T00:00:00.000Z", ["u/b.jpg"]),
    ];
    const remaining = [entry("c", "2026-08-01T00:00:00.000Z", ["u/shared.jpg"])];
    expect(selectPhotosToDelete(purged, remaining).sort()).toEqual(
      ["u/a.jpg", "u/a2.jpg", "u/b.jpg"].sort()
    );
  });

  it("deduplicates photo paths across purged rows", () => {
    const purged = [
      entry("a", "2026-01-01T00:00:00.000Z", ["u/x.jpg"]),
      entry("b", "2026-01-01T00:00:00.000Z", ["u/x.jpg"]),
    ];
    expect(selectPhotosToDelete(purged, [])).toEqual(["u/x.jpg"]);
  });
});
