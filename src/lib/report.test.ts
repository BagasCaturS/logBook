import { describe, expect, it } from "vitest";
import type { Category, LogbookEntry } from "./types";
import {
  addMonths,
  buildReport,
  filterEntriesForPeriod,
  monthEnd,
  weekdayDates,
} from "./report";

function entry(
  id: string,
  tanggal: string,
  jam: number | null,
  category_ids: string[] = [],
  minggu = 1
): LogbookEntry {
  return {
    id,
    user_id: "u",
    kegiatan: `<p>${id}</p>`,
    tanggal,
    minggu,
    hari_ke: null,
    jam,
    category_ids,
    photo_paths: [],
    created_at: `${tanggal}T00:00:00.000Z`,
    updated_at: `${tanggal}T00:00:00.000Z`,
    deleted: false,
    dirty: false,
  };
}

const catA: Category = {
  id: "cat-a",
  user_id: "u",
  name: "Belajar",
  color: "#6366f1",
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
  deleted: false,
  dirty: false,
};

const catB: Category = {
  ...catA,
  id: "cat-b",
  name: "Meeting",
  color: "#ea580c",
};

describe("month helpers", () => {
  it("knows the last day of a month", () => {
    expect(monthEnd("2026-02")).toBe("2026-02-28");
    expect(monthEnd("2024-02")).toBe("2024-02-29");
    expect(monthEnd("2026-12")).toBe("2026-12-31");
  });

  it("moves across year boundaries", () => {
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(addMonths("2026-12", 1)).toBe("2027-01");
  });
});

describe("weekdayDates", () => {
  it("returns Monday–Friday only, inclusive", () => {
    expect(weekdayDates("2026-06-01", "2026-06-07")).toEqual([
      "2026-06-01",
      "2026-06-02",
      "2026-06-03",
      "2026-06-04",
      "2026-06-05",
    ]);
  });

  it("returns an empty list for an inverted range", () => {
    expect(weekdayDates("2026-06-05", "2026-06-01")).toEqual([]);
  });
});

describe("filterEntriesForPeriod", () => {
  const entries = [
    entry("june", "2026-06-01", 2),
    entry("july", "2026-07-01", 3, [], 5),
  ];

  it("filters by calendar month", () => {
    expect(filterEntriesForPeriod(entries, { kind: "month", month: "2026-06" }).map((e) => e.id)).toEqual([
      "june",
    ]);
  });

  it("filters by internship week", () => {
    expect(filterEntriesForPeriod(entries, { kind: "week", minggu: 5 }).map((e) => e.id)).toEqual([
      "july",
    ]);
  });

  it("excludes tombstones from every period", () => {
    const trashed = { ...entry("gone", "2026-06-02", 1), deleted: true };
    expect(filterEntriesForPeriod([...entries, trashed], { kind: "all" }).map((e) => e.id)).toEqual([
      "june",
      "july",
    ]);
  });
});

describe("buildReport", () => {
  const entries = [
    entry("mon", "2026-06-01", 2, ["cat-a"]),
    entry("wed", "2026-06-03", 3),
    entry("sat", "2026-06-06", 1),
    entry("july", "2026-07-01", 4, ["cat-b"], 5),
  ];

  it("summarizes a calendar month", () => {
    const r = buildReport(entries, [catA, catB], { kind: "month", month: "2026-06" }, {
      startDate: "2026-06-01",
      today: "2026-06-05",
    });

    expect(r.totalEntries).toBe(3);
    expect(r.totalHours).toBe(6);
    expect(r.weeks).toEqual([{ minggu: 1, hours: 6, entries: 3 }]);
    expect(r.categories).toEqual([
      { categoryId: "cat-a", hours: 2, entries: 1 },
      { categoryId: null, hours: 4, entries: 2 },
    ]);
    expect(r.daysLogged).toBe(3);
    expect(r.expectedDays).toBe(5);
    expect(r.missedDates).toEqual(["2026-06-02", "2026-06-04", "2026-06-05"]);
    expect(r.rangeStart).toBe("2026-06-01");
    expect(r.rangeEnd).toBe("2026-06-30");
  });

  it("counts full hours in each tagged category", () => {
    const r = buildReport(
      [entry("both", "2026-06-01", 4, ["cat-a", "cat-b"])],
      [catA, catB],
      { kind: "month", month: "2026-06" },
      { startDate: "2026-06-01", today: "2026-06-01" }
    );
    expect(r.categories).toEqual([
      { categoryId: "cat-a", hours: 4, entries: 1 },
      { categoryId: "cat-b", hours: 4, entries: 1 },
    ]);
    expect(r.totalHours).toBe(4);
  });

  it("treats unknown category ids as uncategorized", () => {
    const r = buildReport(
      [entry("old", "2026-06-01", 2, ["deleted-cat"])],
      [catA],
      { kind: "month", month: "2026-06" },
      { startDate: "2026-06-01", today: "2026-06-01" }
    );
    expect(r.categories).toEqual([{ categoryId: null, hours: 2, entries: 1 }]);
  });

  it("starts all-time at startDate", () => {
    const r = buildReport(entries, [catA, catB], { kind: "all" }, {
      startDate: "2026-06-01",
      today: "2026-06-05",
    });
    expect(r.rangeStart).toBe("2026-06-01");
    expect(r.rangeEnd).toBe("2026-06-05");
    expect(r.totalEntries).toBe(4);
    expect(r.expectedDays).toBe(5);
    expect(r.missedDates).toEqual(["2026-06-02", "2026-06-04", "2026-06-05"]);
  });

  it("falls back to the first entry date when startDate is empty", () => {
    const r = buildReport(entries, [catA, catB], { kind: "all" }, {
      today: "2026-06-05",
    });
    expect(r.rangeStart).toBe("2026-06-01");
    expect(r.expectedDays).toBe(5);
  });

  it("clamps the expected weekdays to the start date inside a month", () => {
    const r = buildReport([], [], { kind: "month", month: "2026-06" }, {
      startDate: "2026-06-10",
      today: "2026-06-30",
    });
    // 10–30 June 2026 weekdays: 10–12, 15–19, 22–26, 29–30 = 15 days
    expect(r.expectedDays).toBe(15);
    expect(r.missedDates).toHaveLength(15);
  });

  it("returns no expectations when there is no usable range", () => {
    const r = buildReport([], [], { kind: "all" }, { today: "2026-06-05" });
    expect(r.rangeStart).toBeNull();
    expect(r.expectedDays).toBe(0);
    expect(r.missedDates).toEqual([]);
  });

  it("summarizes a week by the stored minggu", () => {
    const r = buildReport(entries, [catA, catB], { kind: "week", minggu: 5 }, {
      startDate: "2026-06-01",
      today: "2026-07-10",
    });
    expect(r.totalEntries).toBe(1);
    expect(r.totalHours).toBe(4);
    expect(r.rangeStart).toBe("2026-06-29");
    expect(r.rangeEnd).toBe("2026-07-05");
  });
});
