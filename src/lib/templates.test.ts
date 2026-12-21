// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import type { Category } from "./types";
import {
  deleteTemplate,
  loadTemplates,
  saveTemplate,
  templateCategoryIds,
  templateNameFromActivity,
  updateTemplate,
} from "./templates";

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

describe("activity templates", () => {
  it("round-trips templates per user", () => {
    const saved = saveTemplate("user-a", {
      name: "Standup",
      kegiatan: "<p>Ikut standup</p>",
      category_ids: ["cat-a"],
    });
    expect(saved).not.toBeNull();
    expect(loadTemplates("user-a")).toHaveLength(1);
    expect(loadTemplates("user-b")).toHaveLength(0);
    expect(loadTemplates("user-a")[0].name).toBe("Standup");
  });

  it("saves sanitized HTML and trims the name", () => {
    const saved = saveTemplate("u", {
      name: "  Harian  ",
      kegiatan: '<p onclick="alert(1)">Halo</p>',
    });
    expect(saved?.name).toBe("Harian");
    expect(saved?.kegiatan).not.toContain("onclick");
  });

  it("rejects empty name or activity", () => {
    expect(saveTemplate("u", { name: "", kegiatan: "<p>x</p>" })).toBeNull();
    expect(saveTemplate("u", { name: "x", kegiatan: "   " })).toBeNull();
  });

  it("updates and deletes a template", () => {
    const saved = saveTemplate("u", { name: "A", kegiatan: "<p>A</p>", category_ids: ["x"] })!;
    const updated = updateTemplate("u", saved.id, {
      name: "B",
      category_ids: ["y", "z"],
    });
    expect(updated?.name).toBe("B");
    expect(updated?.category_ids).toEqual(["y", "z"]);
    expect(loadTemplates("u")[0].name).toBe("B");

    deleteTemplate("u", saved.id);
    expect(loadTemplates("u")).toHaveLength(0);
  });

  it("filters category IDs that no longer exist", () => {
    const saved = saveTemplate("u", {
      name: "A",
      kegiatan: "<p>A</p>",
      category_ids: ["cat-a", "gone"],
    })!;
    expect(templateCategoryIds(saved, [cat("cat-a")])).toEqual(["cat-a"]);
  });

  it("derives a default name from the activity text", () => {
    expect(templateNameFromActivity("<p>Belajar <strong>Laravel</strong></p>")).toBe(
      "Belajar Laravel"
    );
  });

  it("ignores corrupt storage", () => {
    localStorage.setItem("logbook.templates.v1.u", "{not json");
    expect(loadTemplates("u")).toEqual([]);
  });
});
