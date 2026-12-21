// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import type { Category } from "./types";
import {
  clearDraft,
  draftHasContent,
  loadDraft,
  restoreDraftCategories,
  saveDraft,
} from "./draft";

const cat = (id: string): Category => ({
  id,
  user_id: "u",
  name: id,
  color: "#000",
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
  deleted: false,
  dirty: false,
});

beforeEach(() => {
  localStorage.clear();
});

describe("entry drafts", () => {
  it("round-trips one draft per user", () => {
    saveDraft("user-a", {
      kegiatan: "<p>Belajar</p>",
      tanggal: "2026-06-01",
      minggu: "2",
      jam: "3",
      category_ids: ["cat-a"],
    });
    const draft = loadDraft("user-a");
    expect(draft?.kegiatan).toBe("<p>Belajar</p>");
    expect(draft?.tanggal).toBe("2026-06-01");
    expect(draft?.minggu).toBe("2");
    expect(draft?.jam).toBe("3");
    expect(draft?.category_ids).toEqual(["cat-a"]);
    expect(draft?.saved_at).toBeTruthy();
    expect(loadDraft("user-b")).toBeNull();
  });

  it("clears the draft", () => {
    saveDraft("u", {
      kegiatan: "<p>x</p>",
      tanggal: "2026-06-01",
      minggu: "1",
      jam: "",
      category_ids: [],
    });
    clearDraft("u");
    expect(loadDraft("u")).toBeNull();
  });

  it("detects an empty draft", () => {
    expect(draftHasContent({
      kegiatan: "<p> </p>",
      tanggal: "",
      minggu: "",
      jam: "",
      category_ids: [],
      saved_at: "",
    })).toBe(false);
    expect(draftHasContent({
      kegiatan: "<p>Isi</p>",
      tanggal: "",
      minggu: "",
      jam: "",
      category_ids: [],
      saved_at: "",
    })).toBe(true);
  });

  it("filters missing categories when restoring", () => {
    const draft = {
      kegiatan: "<p>x</p>",
      tanggal: "",
      minggu: "",
      jam: "",
      category_ids: ["cat-a", "gone"],
      saved_at: "",
    };
    expect(restoreDraftCategories(draft, [cat("cat-a")])).toEqual(["cat-a"]);
  });
});
