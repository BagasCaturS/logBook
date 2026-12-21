import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { save, type DialogFilter } from "@tauri-apps/plugin-dialog";
import { writeFile } from "@tauri-apps/plugin-fs";
import type { Category, LogbookEntry, ReportProfile } from "./types";
import type { Lang } from "./i18n";
import { t } from "./i18n";
import { formatMonthYear, formatTanggal, todayIso } from "./dates";
import { looksLikeHtml } from "./richtext";
import { drawRichLines, layoutForCell, layoutRich, type RichLine } from "./pdfRich";
import { buildReport, periodFromRange, type ReportSummary } from "./report";
import { groupPhotos } from "./photoPaths";

export interface ExportRange {
  kind: "all" | "month" | "week";
  month?: string; // YYYY-MM for kind "month"
  minggu?: number; // internship week for kind "week"
}

const PAGE_MARGIN = 14;
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_MARGIN * 2;
const BOTTOM_MARGIN = 16;

const KEGIATAN_COL = 4;
const KEGIATAN_WIDTH = 78;
const CELL_PADDING_H = 4;

const PDF_PHOTO_MAX_DIM = 1200;

interface RichCellMeta {
  lines: RichLine[];
  fontSize: number;
}

type AutoTableDoc = jsPDF & { lastAutoTable?: { finalY?: number } };

function getRichDoc(data: { doc: unknown }): jsPDF {
  const d = data.doc as { getDocument?: () => jsPDF; setFont?: unknown };
  return d && typeof d.getDocument === "function" ? d.getDocument() : (data.doc as jsPDF);
}

function lastY(doc: jsPDF): number {
  return (doc as AutoTableDoc).lastAutoTable?.finalY ?? PAGE_MARGIN + 8;
}

function ensureSpace(doc: jsPDF, y: number, needed: number): number {
  if (y + needed > PAGE_HEIGHT - BOTTOM_MARGIN) {
    doc.addPage();
    return PAGE_MARGIN;
  }
  return y;
}

function rangeLabel(lang: Lang, range: ExportRange): string {
  if (range.kind === "month") {
    return t(lang, "pdf.rangeMonth", {
      month: formatMonthYear(`${range.month ?? ""}-01`, lang),
    });
  }
  if (range.kind === "week") {
    return t(lang, "pdf.rangeWeek", { minggu: range.minggu ?? "-" });
  }
  return t(lang, "pdf.rangeAll");
}

function drawCover(
  doc: jsPDF,
  lang: Lang,
  range: ExportRange,
  profile: ReportProfile,
  report: ReportSummary
): void {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(t(lang, "pdf.title"), PAGE_WIDTH / 2, 52, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(t(lang, "pdf.coverSubtitle"), PAGE_WIDTH / 2, 60, { align: "center" });
  doc.setTextColor(0);

  const rows: [string, string][] = [
    [t(lang, "pdf.name"), profile.name],
    [t(lang, "pdf.nim"), profile.nim],
    [t(lang, "pdf.major"), profile.major],
    [t(lang, "pdf.institution"), profile.institution],
    [t(lang, "pdf.supervisor"), profile.supervisor],
    [t(lang, "pdf.place"), profile.place],
  ].filter(([, value]) => Boolean(value)) as [string, string][];

  let y = 88;
  doc.setFontSize(11);
  for (const [label, value] of rows) {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}`, 42, y);
    doc.setFont("helvetica", "normal");
    const lines = doc.splitTextToSize(value, 90);
    doc.text(lines, 98, y);
    y += Math.max(7, lines.length * 5.5 + 1.5);
  }

  y = Math.max(y + 18, 178);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(`${t(lang, "pdf.period")}:`, PAGE_MARGIN, y);
  doc.setFont("helvetica", "normal");
  doc.text(rangeLabel(lang, range), PAGE_MARGIN + 32, y);
  y += 7;
  doc.setFont("helvetica", "bold");
  doc.text(`${t(lang, "pdf.exportDate")}:`, PAGE_MARGIN, y);
  doc.setFont("helvetica", "normal");
  doc.text(formatTanggal(todayIso(), lang), PAGE_MARGIN + 32, y);
  y += 7;
  doc.setFont("helvetica", "bold");
  doc.text(`${t(lang, "pdf.totalEntries")}:`, PAGE_MARGIN, y);
  doc.setFont("helvetica", "normal");
  doc.text(String(report.totalEntries), PAGE_MARGIN + 32, y);
}

function drawSummary(
  doc: jsPDF,
  lang: Lang,
  report: ReportSummary,
  hourLabel: string,
  categoryNames: Map<string, string>
): void {
  doc.addPage();
  let y = PAGE_MARGIN + 4;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(t(lang, "pdf.summary"), PAGE_MARGIN, y);
  y += 10;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(
    `${t(lang, "pdf.totalEntries")}: ${report.totalEntries}   ·   ${t(
      lang,
      "pdf.totalHours"
    )}: ${report.totalHours} ${hourLabel}   ·   ${t(lang, "pdf.daysLogged")}: ${
      report.daysLogged
    }/${report.expectedDays}`,
    PAGE_MARGIN,
    y
  );
  y += 10;

  if (report.weeks.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(t(lang, "pdf.weekTable"), PAGE_MARGIN, y);
    y += 4;
    autoTable(doc, {
      startY: y,
      head: [[t(lang, "pdf.colMinggu"), hourLabel, t(lang, "pdf.colEntries")]],
      body: report.weeks.map((w) => [String(w.minggu), String(w.hours), String(w.entries)]),
      styles: { fontSize: 9, cellPadding: 2 },
      headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [245, 245, 250] },
      columnStyles: { 0: { cellWidth: 40 }, 1: { cellWidth: 40 }, 2: { cellWidth: 40 } },
      margin: { left: PAGE_MARGIN, right: PAGE_MARGIN },
    });
    y = lastY(doc) + 10;
  }

  if (report.categories.length > 0) {
    y = ensureSpace(doc, y, 30);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(t(lang, "pdf.categoryTable"), PAGE_MARGIN, y);
    y += 4;
    autoTable(doc, {
      startY: y,
      head: [[t(lang, "pdf.colKategori"), hourLabel, t(lang, "pdf.colEntries")]],
      body: report.categories.map((c) => [
        c.categoryId ? (categoryNames.get(c.categoryId) ?? c.categoryId) : t(lang, "pdf.uncategorized"),
        String(c.hours),
        String(c.entries),
      ]),
      styles: { fontSize: 9, cellPadding: 2 },
      headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [245, 245, 250] },
      margin: { left: PAGE_MARGIN, right: PAGE_MARGIN },
    });
    y = lastY(doc) + 10;
  }

  if (report.missedDates.length > 0) {
    y = ensureSpace(doc, y, 18);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(t(lang, "pdf.missedTitle"), PAGE_MARGIN, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const text = report.missedDates.map((d) => formatTanggal(d, lang)).join(", ");
    const lines = doc.splitTextToSize(text, CONTENT_WIDTH);
    doc.text(lines, PAGE_MARGIN, y);
  }
}

// Nama kategori untuk tabel entri (dipetakan dari daftar kategori di buildPdf).
function drawEntriesTable(
  doc: jsPDF,
  lang: Lang,
  report: ReportSummary,
  hourLabel: string,
  categoryNames: Map<string, string>
): void {
  doc.addPage();
  let y = PAGE_MARGIN + 4;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(t(lang, "pdf.entriesTitle"), PAGE_MARGIN, y);
  y += 8;

  if (report.entries.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(t(lang, "export.empty"), PAGE_MARGIN, y);
    return;
  }

  autoTable(doc, {
    startY: y,
    head: [
      [
        t(lang, "pdf.colTanggal"),
        t(lang, "pdf.colMinggu"),
        t(lang, "pdf.colHari"),
        hourLabel,
        t(lang, "pdf.colKegiatan"),
        t(lang, "pdf.colKategori"),
      ],
    ],
    body: report.entries.map((e) => {
      const names = (e.category_ids ?? [])
        .map((id) => categoryNames.get(id))
        .filter((n): n is string => !!n);
      return [
        formatTanggal(e.tanggal, lang),
        String(e.minggu),
        e.hari_ke !== null ? String(e.hari_ke) : "-",
        e.jam !== null ? String(e.jam) : "-",
        e.kegiatan,
        names.join(", "),
      ];
    }),
    styles: { fontSize: 9, cellPadding: 2 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [245, 245, 250] },
    columnStyles: {
      0: { cellWidth: 28 },
      1: { cellWidth: 18 },
      2: { cellWidth: 18 },
      3: { cellWidth: 16 },
      4: { cellWidth: KEGIATAN_WIDTH },
      5: { cellWidth: 24 },
    },
    margin: { left: PAGE_MARGIN, right: PAGE_MARGIN },
    didParseCell: (data) => {
      const cell = data.cell as unknown as {
        text: string | string[];
        styles: { fontSize?: number };
        _rich?: RichCellMeta;
      };
      if (data.section !== "body" || data.column.index !== KEGIATAN_COL) return;
      const raw = String(Array.isArray(cell.text) ? cell.text[0] ?? "" : cell.text);
      if (!looksLikeHtml(raw)) return;
      const pdf = getRichDoc(data);
      const fontSize = cell.styles.fontSize ?? 9;
      const lines = layoutRich(pdf, raw, KEGIATAN_WIDTH - CELL_PADDING_H, fontSize);
      if (lines.length === 0) return;
      cell.text = lines.map((l) => l.segments.map((s) => s.text).join(""));
      cell._rich = { lines, fontSize };
    },
    didDrawCell: (data) => {
      const cell = data.cell as unknown as {
        x: number;
        y: number;
        width: number;
        height: number;
        text: string[];
        styles: { fillColor?: number[] | string | null };
        padding: (n: "left" | "right" | "top" | "bottom") => number;
        _rich?: RichCellMeta;
      };
      if (data.section !== "body" || data.column.index !== KEGIATAN_COL) return;
      if (!cell._rich) return;
      const pdf = getRichDoc(data);
      const lines = layoutForCell(cell._rich.lines, cell.text);
      if (lines.length === 0) return;
      const padL = cell.padding("left");
      const padT = cell.padding("top");
      const padR = cell.padding("right");
      const padB = cell.padding("bottom");
      const fill = Array.isArray(cell.styles.fillColor)
        ? (cell.styles.fillColor as number[])
        : [255, 255, 255];
      pdf.setFillColor(fill[0], fill[1], fill[2]);
      pdf.rect(
        cell.x + padL,
        cell.y + padT,
        cell.width - padL - padR,
        cell.height - padT - padB,
        "F"
      );
      drawRichLines(pdf, lines, cell.x + padL, cell.y + padT, cell._rich.fontSize);
    },
  });
}

interface LoadedPhoto {
  dataUrl: string;
  width: number;
  height: number;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Gagal membaca gambar"));
    reader.readAsDataURL(blob);
  });
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Gambar tidak dapat dibaca"));
    img.src = src;
  });
}

async function loadPdfPhoto(url: string): Promise<LoadedPhoto | null> {
  try {
    let dataUrl = url;
    if (!url.startsWith("data:")) {
      const res = await fetch(url);
      if (!res.ok) return null;
      dataUrl = await blobToDataUrl(await res.blob());
    }
    const img = await loadHtmlImage(dataUrl);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) return null;
    const scale = Math.min(1, PDF_PHOTO_MAX_DIM / Math.max(srcW, srcH));
    const width = Math.max(1, Math.round(srcW * scale));
    const height = Math.max(1, Math.round(srcH * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return { dataUrl: canvas.toDataURL("image/jpeg", 0.72), width, height };
  } catch {
    return null;
  }
}

async function drawPhotoAppendix(
  doc: jsPDF,
  lang: Lang,
  report: ReportSummary,
  resolvePhoto: (path: string) => string
): Promise<{ included: number; skipped: number }> {
  const entriesWithPhotos = report.entries.filter(
    (e) => groupPhotos(e.photo_paths ?? []).length > 0
  );
  if (entriesWithPhotos.length === 0) return { included: 0, skipped: 0 };

  doc.addPage();
  let y = PAGE_MARGIN + 4;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(t(lang, "pdf.photoAppendix"), PAGE_MARGIN, y);
  y += 10;

  let included = 0;
  let skipped = 0;
  for (const entry of entriesWithPhotos) {
    const groups = groupPhotos(entry.photo_paths ?? []);
    if (groups.length === 0) continue;
    y = ensureSpace(doc, y, 16);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(
      `${formatTanggal(entry.tanggal, lang)} · ${t(lang, "pdf.rangeWeek", {
        minggu: entry.minggu,
      })}`,
      PAGE_MARGIN,
      y
    );
    y += 6;
    for (const group of groups) {
      const path = group.local ?? group.cloud ?? "";
      const url = path ? resolvePhoto(path) : "";
      const photo = url ? await loadPdfPhoto(url) : null;
      if (!photo) {
        skipped += 1;
        continue;
      }
      const maxW = 84;
      const maxH = 74;
      const scale = Math.min(maxW / photo.width, maxH / photo.height, 1);
      const w = Math.max(1, photo.width * scale);
      const h = Math.max(1, photo.height * scale);
      y = ensureSpace(doc, y, h + 6);
      doc.addImage(photo.dataUrl, "JPEG", PAGE_MARGIN, y, w, h);
      y += h + 6;
      included += 1;
    }
  }
  if (included === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(t(lang, "pdf.noPhotos"), PAGE_MARGIN, y);
  }
  return { included, skipped };
}

function drawSignature(doc: jsPDF, lang: Lang, profile: ReportProfile, startY: number): void {
  let y = ensureSpace(doc, startY, 60);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const place = profile.place || "-";
  doc.text(`${place}, ${formatTanggal(todayIso(), lang)}`, PAGE_WIDTH - PAGE_MARGIN, y, {
    align: "right",
  });

  y += 14;
  const leftX = PAGE_MARGIN + 24;
  const rightX = PAGE_WIDTH - PAGE_MARGIN - 24;
  doc.text(t(lang, "pdf.supervisorSignature"), leftX, y, { align: "center" });
  doc.text(t(lang, "pdf.studentSignature"), rightX, y, { align: "center" });
  y += 22;

  doc.setDrawColor(70);
  doc.line(leftX - 28, y, leftX + 28, y);
  doc.line(rightX - 28, y, rightX + 28, y);
  y += 6;
  doc.setFont("helvetica", "bold");
  doc.text(profile.supervisor || "-", leftX, y, { align: "center" });
  doc.text(profile.name || "-", rightX, y, { align: "center" });
  if (profile.nim) {
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.text(`NIM: ${profile.nim}`, rightX, y, { align: "center" });
  }
}

export interface BuildPdfOptions {
  hourLabel?: string;
  profile?: ReportProfile;
  startDate?: string;
  includePhotos?: boolean;
  resolvePhoto?: (path: string) => string;
  today?: string;
}

export interface BuildPdfResult {
  data: Uint8Array;
  includedPhotos: number;
  skippedPhotos: number;
}

const EMPTY_PROFILE: ReportProfile = {
  name: "",
  nim: "",
  major: "",
  institution: "",
  supervisor: "",
  place: "",
};

export async function buildPdf(
  entries: LogbookEntry[],
  categories: Category[],
  lang: Lang,
  range: ExportRange,
  options: BuildPdfOptions = {}
): Promise<BuildPdfResult> {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const period = periodFromRange(range);
  const report = buildReport(entries, categories, period, {
    startDate: options.startDate,
    today: options.today,
  });
  const categoryNames = new Map(categories.map((c) => [c.id, c.name]));

  drawCover(doc, lang, range, options.profile ?? EMPTY_PROFILE, report);
  drawSummary(doc, lang, report, options.hourLabel ?? "hour", categoryNames);
  drawEntriesTable(doc, lang, report, options.hourLabel ?? "hour", categoryNames);
  // Y setelah tabel entri; dipakai bila tanda tangan tetap di halaman yang sama.
  let signatureY = Math.max(lastY(doc), PAGE_MARGIN) + 16;

  let includedPhotos = 0;
  let skippedPhotos = 0;
  if (options.includePhotos && options.resolvePhoto) {
    const pagesBefore = doc.getNumberOfPages();
    const result = await drawPhotoAppendix(doc, lang, report, options.resolvePhoto);
    includedPhotos = result.included;
    skippedPhotos = result.skipped;
    // Lampiran foto memakai halaman sendiri; tanda tangan mulai di halaman baru
    // agar tidak menimpa gambar terakhir.
    if (doc.getNumberOfPages() > pagesBefore) {
      doc.addPage();
      signatureY = PAGE_MARGIN + 4;
    }
  }

  drawSignature(doc, lang, options.profile ?? EMPTY_PROFILE, signatureY);

  const buffer = doc.output("arraybuffer");
  return { data: new Uint8Array(buffer), includedPhotos, skippedPhotos };
}

const pdfFilter: DialogFilter = { name: "PDF", extensions: ["pdf"] };

export async function savePdf(
  data: Uint8Array,
  suggestedName: string
): Promise<string | null> {
  const path = await save({ defaultPath: suggestedName, filters: [pdfFilter] });
  if (!path) return null;
  await writeFile(path, data);
  return path;
}
