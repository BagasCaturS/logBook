import type { ActivityTemplate, Category } from "./types";
import { sanitizeHtml } from "./richtext";

const KEY_PREFIX = "logbook.templates.v1.";

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `tpl-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function templateStorageKey(userId: string): string {
  return `${KEY_PREFIX}${userId}`;
}

function sanitizeIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((x): x is string => typeof x === "string" && x.trim() !== "");
}

function normalizeTemplate(raw: unknown): ActivityTemplate | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as Record<string, unknown>;
  const name = typeof v.name === "string" ? v.name.trim() : "";
  const kegiatan = typeof v.kegiatan === "string" ? v.kegiatan.trim() : "";
  if (!name || !kegiatan) return null;
  const id = typeof v.id === "string" && v.id ? v.id : newId();
  const createdAt =
    typeof v.created_at === "string" && v.created_at ? v.created_at : new Date().toISOString();
  return {
    id,
    name,
    kegiatan: sanitizeHtml(kegiatan),
    category_ids: sanitizeIds(v.category_ids),
    created_at: createdAt,
  };
}

/** Daftar template lokal milik user; data rusak dilewati. */
export function loadTemplates(userId: string): ActivityTemplate[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(templateStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeTemplate)
      .filter((t): t is ActivityTemplate => t !== null)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
  } catch {
    return [];
  }
}

function persist(userId: string, templates: ActivityTemplate[]): void {
  localStorage.setItem(templateStorageKey(userId), JSON.stringify(templates));
}

export interface TemplateInput {
  name: string;
  kegiatan: string;
  category_ids?: string[];
}

export function saveTemplate(userId: string, input: TemplateInput): ActivityTemplate | null {
  const name = input.name.trim();
  const kegiatan = input.kegiatan.trim();
  if (!userId || !name || !kegiatan) return null;
  const template: ActivityTemplate = {
    id: newId(),
    name,
    kegiatan: sanitizeHtml(kegiatan),
    category_ids: sanitizeIds(input.category_ids ?? []),
    created_at: new Date().toISOString(),
  };
  persist(userId, [...loadTemplates(userId), template]);
  return template;
}

export function updateTemplate(
  userId: string,
  id: string,
  patch: Partial<TemplateInput>
): ActivityTemplate | null {
  const templates = loadTemplates(userId);
  const index = templates.findIndex((t) => t.id === id);
  if (index < 0) return null;
  const current = templates[index];
  const name = patch.name !== undefined ? patch.name.trim() : current.name;
  const kegiatan = patch.kegiatan !== undefined ? patch.kegiatan.trim() : current.kegiatan;
  if (!name || !kegiatan) return null;
  const next: ActivityTemplate = {
    ...current,
    name,
    kegiatan: sanitizeHtml(kegiatan),
    category_ids:
      patch.category_ids !== undefined ? sanitizeIds(patch.category_ids) : current.category_ids,
  };
  templates[index] = next;
  persist(userId, templates);
  return next;
}

export function deleteTemplate(userId: string, id: string): void {
  persist(
    userId,
    loadTemplates(userId).filter((t) => t.id !== id)
  );
}

/** Hanya ID kategori yang masih ada yang dipakai saat template diterapkan. */
export function templateCategoryIds(template: ActivityTemplate, categories: Category[]): string[] {
  const known = new Set(categories.map((c) => c.id));
  return (template.category_ids ?? []).filter((id) => known.has(id));
}

/** Judul default dari isi kegiatan (untuk dialog simpan template). */
export function templateNameFromActivity(html: string): string {
  const text = sanitizeHtml(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
  return text.slice(0, 60);
}
