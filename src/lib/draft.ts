import type { Category } from "./types";
import { plainTextFromHtml } from "./richtext";

const KEY_PREFIX = "logbook.draft.v1.";

export interface EntryDraft {
  kegiatan: string;
  tanggal: string;
  minggu: string;
  jam: string;
  category_ids: string[];
  saved_at: string;
}

export function draftStorageKey(userId: string): string {
  return `${KEY_PREFIX}${userId}`;
}

/** True when the draft has visible activity text worth offering back. */
export function draftHasContent(draft: EntryDraft): boolean {
  return plainTextFromHtml(draft.kegiatan).trim() !== "";
}

function normalizeDraft(raw: unknown): EntryDraft | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as Record<string, unknown>;
  if (typeof v.kegiatan !== "string") return null;
  return {
    kegiatan: v.kegiatan,
    tanggal: typeof v.tanggal === "string" ? v.tanggal.slice(0, 10) : "",
    minggu: typeof v.minggu === "string" ? v.minggu : "",
    jam: typeof v.jam === "string" ? v.jam : "",
    category_ids: Array.isArray(v.category_ids)
      ? v.category_ids.filter((x): x is string => typeof x === "string")
      : [],
    saved_at: typeof v.saved_at === "string" ? v.saved_at : "",
  };
}

export function loadDraft(userId: string): EntryDraft | null {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(draftStorageKey(userId));
    if (!raw) return null;
    return normalizeDraft(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function saveDraft(
  userId: string,
  draft: Omit<EntryDraft, "saved_at">,
  now = new Date()
): void {
  if (!userId) return;
  const next: EntryDraft = { ...draft, saved_at: now.toISOString() };
  localStorage.setItem(draftStorageKey(userId), JSON.stringify(next));
}

export function clearDraft(userId: string): void {
  if (!userId) return;
  localStorage.removeItem(draftStorageKey(userId));
}

/** Filter category IDs that no longer exist before restoring into the form. */
export function restoreDraftCategories(draft: EntryDraft, categories: Category[]): string[] {
  const known = new Set(categories.map((c) => c.id));
  return draft.category_ids.filter((id) => known.has(id));
}
