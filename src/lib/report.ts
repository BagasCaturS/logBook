import type { Category, LogbookEntry } from "./types";
import { todayIso, toDateOnly } from "./dates";

const MS_PER_DAY = 86_400_000;

export type ReportPeriod =
  | { kind: "month"; month: string } // YYYY-MM
  | { kind: "all" }
  | { kind: "week"; minggu: number };

export interface ReportWeekStat {
  minggu: number;
  hours: number;
  entries: number;
}

export interface ReportCategoryStat {
  /** null = entri tanpa kategori yang masih ada (bucket "Tanpa kategori"). */
  categoryId: string | null;
  hours: number;
  entries: number;
}

export interface ReportSummary {
  entries: LogbookEntry[];
  totalHours: number;
  totalEntries: number;
  weeks: ReportWeekStat[];
  categories: ReportCategoryStat[];
  /** Jumlah tanggal unik yang punya entri pada periode ini. */
  daysLogged: number;
  /** Jumlah hari kerja (Senin–Jumat) yang diharapkan pada rentang laporan. */
  expectedDays: number;
  /** Hari kerja yang diharapkan tetapi belum punya entri. */
  missedDates: string[];
  rangeStart: string | null;
  rangeEnd: string | null;
}

export interface ReportOptions {
  /** Tanggal mulai magang (YYYY-MM-DD); kosong = mulai dari entri pertama. */
  startDate?: string;
  /** Dipakai untuk membatasi hari yang diharapkan; default hari ini. */
  today?: string;
}

export function parseMonth(month: string): { year: number; month: number } | null {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return null;
  const year = Number(m[1]);
  const mon = Number(m[2]);
  if (mon < 1 || mon > 12) return null;
  return { year, month: mon };
}

export function monthStart(month: string): string {
  return `${month.slice(0, 7)}-01`;
}

export function monthEnd(month: string): string {
  const parsed = parseMonth(month);
  if (!parsed) return `${month.slice(0, 7)}-01`;
  const last = new Date(parsed.year, parsed.month, 0).getDate();
  return `${month.slice(0, 7)}-${String(last).padStart(2, "0")}`;
}

export function addMonths(month: string, delta: number): string {
  const parsed = parseMonth(month);
  if (!parsed) return month;
  const d = new Date(parsed.year, parsed.month - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function addDaysIso(date: string, days: number): string {
  const d = toDateOnly(date);
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(
    next.getDate()
  ).padStart(2, "0")}`;
}

function isWeekend(date: string): boolean {
  const day = toDateOnly(date).getDay();
  return day === 0 || day === 6;
}

/** Hari kerja (Senin–Jumat) antara start dan end, inklusif. */
export function weekdayDates(start: string, end: string): string[] {
  if (!start || !end || start > end) return [];
  const out: string[] = [];
  let cur = start;
  while (cur <= end) {
    if (!isWeekend(cur)) out.push(cur);
    cur = addDaysIso(cur, 1);
  }
  return out;
}

function maxDate(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return a > b ? a : b;
}

function minDate(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return a < b ? a : b;
}

export function sortEntries(entries: LogbookEntry[]): LogbookEntry[] {
  return [...entries].sort((a, b) => {
    const byDate = a.tanggal.localeCompare(b.tanggal);
    if (byDate !== 0) return byDate;
    return a.created_at.localeCompare(b.created_at);
  });
}

export function liveEntries(entries: LogbookEntry[]): LogbookEntry[] {
  return entries.filter((e) => !e.deleted);
}

export function filterEntriesForPeriod(
  entries: LogbookEntry[],
  period: ReportPeriod
): LogbookEntry[] {
  const live = liveEntries(entries);
  if (period.kind === "all") return sortEntries(live);
  if (period.kind === "month") {
    const month = period.month.slice(0, 7);
    return sortEntries(live.filter((e) => e.tanggal.slice(0, 7) === month));
  }
  return sortEntries(live.filter((e) => e.minggu === period.minggu));
}

function firstEntryDate(entries: LogbookEntry[]): string | null {
  if (entries.length === 0) return null;
  return sortEntries(entries)[0].tanggal;
}

function lastEntryDate(entries: LogbookEntry[]): string | null {
  if (entries.length === 0) return null;
  const sorted = sortEntries(entries);
  return sorted[sorted.length - 1].tanggal;
}

function rangeForPeriod(
  period: ReportPeriod,
  allLive: LogbookEntry[],
  options: ReportOptions
): { rangeStart: string | null; rangeEnd: string | null } {
  const today = options.today ?? todayIso();
  if (period.kind === "month") {
    return { rangeStart: monthStart(period.month), rangeEnd: monthEnd(period.month) };
  }
  if (period.kind === "all") {
    return {
      rangeStart: options.startDate || firstEntryDate(allLive),
      rangeEnd: today,
    };
  }
  const weekEntries = allLive.filter((e) => e.minggu === period.minggu);
  let start: string | null = null;
  if (options.startDate) {
    start = addDaysIso(options.startDate, (period.minggu - 1) * 7);
  } else {
    start = firstEntryDate(weekEntries);
  }
  if (!start) return { rangeStart: null, rangeEnd: null };
  const end = options.startDate ? addDaysIso(start, 6) : lastEntryDate(weekEntries);
  return { rangeStart: start, rangeEnd: end };
}

/**
 * Ringkasan laporan murni (tanpa efek samping) untuk suatu periode.
 * Hanya entri hidup yang dihitung; catatan harian dan tombstone diabaikan.
 */
export function buildReport(
  entries: LogbookEntry[],
  categories: Category[],
  period: ReportPeriod,
  options: ReportOptions = {}
): ReportSummary {
  const allLive = liveEntries(entries);
  const inRange = filterEntriesForPeriod(allLive, period);
  const { rangeStart, rangeEnd } = rangeForPeriod(period, allLive, options);
  const today = options.today ?? todayIso();

  const totalHours = inRange.reduce((sum, e) => sum + (e.jam ?? 0), 0);
  const totalEntries = inRange.length;

  const weekMap = new Map<number, ReportWeekStat>();
  for (const e of inRange) {
    const w = weekMap.get(e.minggu) ?? { minggu: e.minggu, hours: 0, entries: 0 };
    w.hours += e.jam ?? 0;
    w.entries += 1;
    weekMap.set(e.minggu, w);
  }
  const weeks = [...weekMap.values()].sort((a, b) => a.minggu - b.minggu);

  const known = new Set(categories.map((c) => c.id));
  const catMap = new Map<string | null, ReportCategoryStat>();
  for (const e of inRange) {
    const ids = (e.category_ids ?? []).filter((id) => known.has(id));
    const targets: (string | null)[] = ids.length > 0 ? ids : [null];
    for (const id of targets) {
      const stat = catMap.get(id) ?? { categoryId: id, hours: 0, entries: 0 };
      stat.hours += e.jam ?? 0;
      stat.entries += 1;
      catMap.set(id, stat);
    }
  }
  const categoryStats: ReportCategoryStat[] = [];
  for (const c of categories) {
    const stat = catMap.get(c.id);
    if (stat) categoryStats.push(stat);
  }
  const uncategorized = catMap.get(null);
  if (uncategorized) categoryStats.push(uncategorized);

  const logged = new Set(inRange.map((e) => e.tanggal));
  const expectedStart = maxDate(rangeStart, options.startDate || null);
  const expectedEnd = minDate(today, rangeEnd);
  const expected =
    expectedStart && expectedEnd && expectedStart <= expectedEnd
      ? weekdayDates(expectedStart, expectedEnd)
      : [];
  const missedDates = expected.filter((d) => !logged.has(d));

  return {
    entries: inRange,
    totalHours,
    totalEntries,
    weeks,
    categories: categoryStats,
    daysLogged: logged.size,
    expectedDays: expected.length,
    missedDates,
    rangeStart,
    rangeEnd,
  };
}

export interface ExportRangeLike {
  kind: "all" | "month" | "week";
  month?: string;
  minggu?: number;
}

export function periodFromRange(range: ExportRangeLike): ReportPeriod {
  if (range.kind === "month") return { kind: "month", month: range.month ?? "" };
  if (range.kind === "week") return { kind: "week", minggu: range.minggu ?? 1 };
  return { kind: "all" };
}

/** Sisa hari (dibulatkan ke atas) sebelum sebuah item sampah kedaluwarsa. */
export function daysBetweenIso(fromIso: string, toIso: string): number {
  const from = Date.parse(fromIso);
  const to = Date.parse(toIso);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return 0;
  return Math.ceil((to - from) / MS_PER_DAY);
}
