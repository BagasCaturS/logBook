import { useEffect, useState } from "react";
import type { Category, DailyNote, LogbookEntry } from "../lib/types";
import { t, type Lang } from "../lib/i18n";
import { formatTanggal } from "../lib/dates";
import { plainTextFromHtml } from "../lib/richtext";
import { groupPhotos } from "../lib/photoPaths";
import {
  emptyTrash,
  listDeletedCategories,
  listDeletedEntries,
  listDeletedNotes,
  permanentlyDeleteCategory,
  permanentlyDeleteEntry,
  permanentlyDeleteNote,
  restoreCategory,
  restoreDailyNote,
  restoreEntry,
} from "../lib/db";
import { trashDaysLeft } from "../lib/trash";
import { errMessage } from "../lib/sync";
import { IconTrash } from "./icons";

interface Props {
  userId: string;
  categories: Category[];
  lang: Lang;
  hourLabel: string;
  resolvePhoto: (path: string) => string;
  onChanged: () => void;
  onDeletePhotos: (paths: string[]) => void;
  /** Hapus baris cloud setelah item hilang lokal (mode Supabase) agar pull tidak memunculkannya lagi. */
  onPermanent: (targets: TrashTarget[]) => Promise<void>;
  onBack: () => void;
}

type Tab = "entries" | "categories" | "notes";

type TrashTarget = { kind: "entry" | "category" | "note"; id: string };

type Confirm =
  | { kind: "entry"; id: string; label: string }
  | { kind: "category"; id: string; label: string }
  | { kind: "note"; id: string; label: string }
  | { kind: "empty" };

function preview(entry: LogbookEntry, lang: Lang, hourLabel: string): string {
  const parts = [formatTanggal(entry.tanggal, lang), t(lang, "recap.weekLabel", { minggu: entry.minggu })];
  if (entry.jam !== null) parts.push(`${entry.jam} ${hourLabel}`);
  return parts.join(" · ");
}

export default function TrashView({
  userId,
  categories,
  lang,
  hourLabel,
  resolvePhoto,
  onChanged,
  onDeletePhotos,
  onPermanent,
  onBack,
}: Props) {
  const [tab, setTab] = useState<Tab>("entries");
  const [entries, setEntries] = useState<LogbookEntry[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [notes, setNotes] = useState<DailyNote[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);

  async function reload() {
    const [e, c, n] = await Promise.all([
      listDeletedEntries(userId),
      listDeletedCategories(userId),
      listDeletedNotes(userId),
    ]);
    setEntries(e);
    setCats(c);
    setNotes(n);
  }

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const categoryName = new Map(categories.map((c) => [c.id, c]));
  const total = entries.length + cats.length + notes.length;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      await reload();
      onChanged();
    } catch (e) {
      setError(errMessage(e));
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  }

  function confirmAction() {
    if (!confirm) return;
    if (confirm.kind === "empty") {
      void run(async () => {
        const targets: TrashTarget[] = [
          ...entries.map((e) => ({ kind: "entry" as const, id: e.id })),
          ...cats.map((c) => ({ kind: "category" as const, id: c.id })),
          ...notes.map((n) => ({ kind: "note" as const, id: n.id })),
        ];
        await onPermanent(targets);
        const paths = await emptyTrash(userId);
        onDeletePhotos(paths);
      });
      return;
    }
    if (confirm.kind === "entry") {
      const id = confirm.id;
      void run(async () => {
        await onPermanent([{ kind: "entry", id }]);
        const paths = await permanentlyDeleteEntry(id, userId);
        onDeletePhotos(paths);
      });
      return;
    }
    if (confirm.kind === "category") {
      const id = confirm.id;
      void run(async () => {
        await onPermanent([{ kind: "category", id }]);
        await permanentlyDeleteCategory(id, userId);
      });
      return;
    }
    const id = confirm.id;
    void run(async () => {
      await onPermanent([{ kind: "note", id }]);
      await permanentlyDeleteNote(id, userId);
    });
  }

  const confirmText =
    confirm?.kind === "empty"
      ? t(lang, "trash.emptyConfirmText")
      : confirm?.kind === "category"
        ? t(lang, "trash.deleteCategoryText")
        : confirm?.kind === "note"
          ? t(lang, "trash.deleteNoteText")
          : t(lang, "trash.deleteEntryText");

  return (
    <div className="form trash-view">
      <div className="set-head">
        <div className="set-head-text">
          <h3 className="set-title">{t(lang, "trash.title")}</h3>
          <p className="set-sub">{t(lang, "trash.subtitle")}</p>
        </div>
        <div className="row actions">
          <button
            className="danger-soft"
            disabled={busy || total === 0}
            onClick={() => setConfirm({ kind: "empty" })}
          >
            <IconTrash size={15} />
            {t(lang, "trash.empty")}
          </button>
          <button className="secondary" onClick={onBack}>
            {t(lang, "settings.back")}
          </button>
        </div>
      </div>

      <div className="mode-toggle trash-tabs">
        <button className={tab === "entries" ? "active" : ""} onClick={() => setTab("entries")}>
          {t(lang, "trash.tabEntries")} ({entries.length})
        </button>
        <button
          className={tab === "categories" ? "active" : ""}
          onClick={() => setTab("categories")}
        >
          {t(lang, "trash.tabCategories")} ({cats.length})
        </button>
        <button className={tab === "notes" ? "active" : ""} onClick={() => setTab("notes")}>
          {t(lang, "trash.tabNotes")} ({notes.length})
        </button>
      </div>

      {tab === "entries" &&
        (entries.length === 0 ? (
          <p className="hint">{t(lang, "trash.entriesEmpty")}</p>
        ) : (
          <ul className="trash-list">
            {entries.map((entry) => {
              const groups = groupPhotos(entry.photo_paths ?? []);
              const thumbPath = groups[0]?.local ?? groups[0]?.cloud ?? "";
              const thumb = thumbPath ? resolvePhoto(thumbPath) : "";
              const names = (entry.category_ids ?? [])
                .map((id) => categoryName.get(id)?.name)
                .filter((n): n is string => !!n);
              return (
                <li className="trash-item" key={entry.id}>
                  {thumb && <img className="trash-thumb" src={thumb} alt="" loading="lazy" />}
                  <div className="trash-main">
                    <p className="trash-preview">{plainTextFromHtml(entry.kegiatan).slice(0, 180)}</p>
                    <p className="trash-meta">{preview(entry, lang, hourLabel)}</p>
                    {names.length > 0 && (
                      <p className="trash-cats">{names.join(", ")}</p>
                    )}
                    <p className="trash-days">
                      {t(lang, "trash.daysLeft", {
                        n: trashDaysLeft(entry.updated_at),
                      })}
                    </p>
                  </div>
                  <div className="row actions trash-actions">
                    <button
                      className="secondary"
                      disabled={busy}
                      onClick={() => void run(() => restoreEntry(entry.id, userId))}
                    >
                      {t(lang, "trash.restore")}
                    </button>
                    <button
                      className="danger-soft"
                      disabled={busy}
                      onClick={() =>
                        setConfirm({
                          kind: "entry",
                          id: entry.id,
                          label: plainTextFromHtml(entry.kegiatan).slice(0, 80),
                        })
                      }
                    >
                      {t(lang, "trash.deleteForever")}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ))}

      {tab === "categories" &&
        (cats.length === 0 ? (
          <p className="hint">{t(lang, "trash.categoriesEmpty")}</p>
        ) : (
          <ul className="trash-list">
            {cats.map((cat) => (
              <li className="trash-item" key={cat.id}>
                <span className="cat-dot trash-cat-dot" style={{ background: cat.color }} />
                <div className="trash-main">
                  <p className="trash-preview">{cat.name}</p>
                  <p className="trash-days">
                    {t(lang, "trash.daysLeft", { n: trashDaysLeft(cat.updated_at) })}
                  </p>
                </div>
                <div className="row actions trash-actions">
                  <button
                    className="secondary"
                    disabled={busy}
                    onClick={() => void run(() => restoreCategory(cat.id, userId))}
                  >
                    {t(lang, "trash.restore")}
                  </button>
                  <button
                    className="danger-soft"
                    disabled={busy}
                    onClick={() => setConfirm({ kind: "category", id: cat.id, label: cat.name })}
                  >
                    {t(lang, "trash.deleteForever")}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ))}

      {tab === "notes" &&
        (notes.length === 0 ? (
          <p className="hint">{t(lang, "trash.notesEmpty")}</p>
        ) : (
          <ul className="trash-list">
            {notes.map((note) => (
              <li className="trash-item" key={note.id}>
                <div className="trash-main">
                  <p className="trash-meta">{formatTanggal(note.tanggal, lang)}</p>
                  <p className="trash-preview">{note.isi.slice(0, 180)}</p>
                  <p className="trash-days">
                    {t(lang, "trash.daysLeft", { n: trashDaysLeft(note.updated_at) })}
                  </p>
                </div>
                <div className="row actions trash-actions">
                  <button
                    className="secondary"
                    disabled={busy}
                    onClick={() => void run(() => restoreDailyNote(note.id, userId))}
                  >
                    {t(lang, "trash.restore")}
                  </button>
                  <button
                    className="danger-soft"
                    disabled={busy}
                    onClick={() =>
                      setConfirm({
                        kind: "note",
                        id: note.id,
                        label: formatTanggal(note.tanggal, lang),
                      })
                    }
                  >
                    {t(lang, "trash.deleteForever")}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ))}

      {error && (
        <p className="error" role="alert">
          {t(lang, "trash.error", { error })}
        </p>
      )}

      {confirm && (
        <div className="overlay">
          <div className="dialog">
            <p>
              <strong>
                {confirm.kind === "empty" ? t(lang, "trash.emptyTitle") : t(lang, "trash.deleteTitle")}
              </strong>
            </p>
            <p className="dialog-sub">{confirmText}</p>
            {confirm.kind !== "empty" && <p className="dialog-sub">{confirm.label}</p>}
            <div className="row actions">
              <button className="danger-btn" disabled={busy} onClick={confirmAction}>
                {busy ? t(lang, "login.processing") : t(lang, "trash.deleteForever")}
              </button>
              <button className="secondary" disabled={busy} onClick={() => setConfirm(null)}>
                {t(lang, "dialog.cancel")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
