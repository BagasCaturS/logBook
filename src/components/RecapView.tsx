import { useMemo, useState } from "react";
import type { Category, LogbookEntry, ReportProfile } from "../lib/types";
import { t, type Lang } from "../lib/i18n";
import { formatMonthYear, formatTanggal, todayIso } from "../lib/dates";
import {
  addMonths,
  buildReport,
  filterEntriesForPeriod,
  type ReportPeriod,
} from "../lib/report";
import { buildPdf, savePdf } from "../lib/exportPdf";
import { errMessage } from "../lib/sync";
import { IconChevronLeft, IconChevronRight } from "./icons";

interface Props {
  entries: LogbookEntry[];
  categories: Category[];
  lang: Lang;
  hourLabel: string;
  startDate: string;
  profile: ReportProfile;
  resolvePhoto: (path: string) => string;
  onBack: () => void;
}

function pct(value: number, max: number): number {
  if (max <= 0) return 0;
  return Math.max(2, Math.min(100, (value / max) * 100));
}

export default function RecapView({
  entries,
  categories,
  lang,
  hourLabel,
  startDate,
  profile,
  resolvePhoto,
  onBack,
}: Props) {
  const [mode, setMode] = useState<"month" | "all">("month");
  const [month, setMonth] = useState(() => todayIso().slice(0, 7));
  const [includePhotos, setIncludePhotos] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const period: ReportPeriod =
    mode === "all" ? { kind: "all" } : { kind: "month", month };
  const report = useMemo(
    () => buildReport(entries, categories, period, { startDate, today: todayIso() }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entries, categories, mode, month, startDate]
  );
  const categoryName = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const maxWeekHours = Math.max(1, ...report.weeks.map((w) => w.hours));
  const maxCatHours = Math.max(1, ...report.categories.map((c) => c.hours));
  const rangeText =
    mode === "month"
      ? formatMonthYear(`${month}-01`, lang)
      : report.rangeStart
        ? `${formatTanggal(report.rangeStart, lang)} – ${formatTanggal(
            report.rangeEnd ?? todayIso(),
            lang
          )}`
        : t(lang, "recap.noRange");

  async function handleExport() {
    setBusy(true);
    setNote(null);
    setError(null);
    try {
      const visible = filterEntriesForPeriod(entries, period);
      if (visible.length === 0) {
        setError(t(lang, "export.empty"));
        return;
      }
      const range =
        mode === "all" ? ({ kind: "all" } as const) : ({ kind: "month", month } as const);
      const result = await buildPdf(entries, categories, lang, range, {
        hourLabel,
        profile,
        startDate,
        includePhotos,
        resolvePhoto,
        today: todayIso(),
      });
      const suffix = mode === "all" ? "all" : month;
      const path = await savePdf(result.data, `logbook-${suffix}-${todayIso()}.pdf`);
      if (path) {
        setNote(
          includePhotos
            ? t(lang, "recap.exportDonePhotos", {
                included: result.includedPhotos,
                skipped: result.skippedPhotos,
              })
            : t(lang, "recap.exportDone")
        );
      }
    } catch (e) {
      setError(t(lang, "export.error", { error: errMessage(e) }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form recap">
      <div className="set-head">
        <div className="set-head-text">
          <h3 className="set-title">{t(lang, "recap.title")}</h3>
          <p className="set-sub">{t(lang, "recap.subtitle")}</p>
        </div>
        <button className="secondary" onClick={onBack}>
          {t(lang, "settings.back")}
        </button>
      </div>

      <div className="recap-controls">
        <div className="mode-toggle">
          <button
            className={mode === "month" ? "active" : ""}
            onClick={() => setMode("month")}
          >
            {t(lang, "recap.modeMonth")}
          </button>
          <button className={mode === "all" ? "active" : ""} onClick={() => setMode("all")}>
            {t(lang, "recap.modeAll")}
          </button>
        </div>
        {mode === "month" && (
          <div className="recap-month-nav">
            <button
              className="icon-btn secondary"
              onClick={() => setMonth(addMonths(month, -1))}
              aria-label={t(lang, "recap.prevMonth")}
              title={t(lang, "recap.prevMonth")}
            >
              <IconChevronLeft />
            </button>
            <strong>{formatMonthYear(`${month}-01`, lang)}</strong>
            <button
              className="icon-btn secondary"
              onClick={() => setMonth(addMonths(month, 1))}
              aria-label={t(lang, "recap.nextMonth")}
              title={t(lang, "recap.nextMonth")}
            >
              <IconChevronRight />
            </button>
            <button className="secondary" onClick={() => setMonth(todayIso().slice(0, 7))}>
              {t(lang, "recap.thisMonth")}
            </button>
          </div>
        )}
      </div>

      <p className="recap-range">
        {t(lang, "recap.periodLabel")}: {rangeText}
      </p>

      <div className="recap-days">
        <div className="recap-days-head">
          <strong>{t(lang, "recap.daysLogged")}</strong>
          <span>
            {report.daysLogged} / {report.expectedDays}
          </span>
        </div>
        <div className="bar-track" aria-hidden>
          <span
            className="bar-fill recap-days-fill"
            style={{ width: `${pct(report.daysLogged, report.expectedDays)}%` }}
          />
        </div>
        {report.missedDates.length > 0 ? (
          <details className="recap-missed">
            <summary>
              {t(lang, "recap.missedTitle", { n: report.missedDates.length })}
            </summary>
            <ul>
              {report.missedDates.map((d) => (
                <li key={d}>{formatTanggal(d, lang)}</li>
              ))}
            </ul>
          </details>
        ) : (
          <p className="hint">{t(lang, "recap.missedNone")}</p>
        )}
      </div>

      <section className="recap-section">
        <h4 className="set-section-title">{t(lang, "recap.weeksTitle")}</h4>
        {report.weeks.length === 0 ? (
          <p className="hint">{t(lang, "recap.weeksEmpty")}</p>
        ) : (
          <div className="recap-bars">
            {report.weeks.map((w) => (
              <div className="recap-bar-row" key={w.minggu}>
                <span className="recap-bar-label">
                  {t(lang, "recap.weekLabel", { minggu: w.minggu })}
                </span>
                <div className="bar-track">
                  <span
                    className="bar-fill"
                    style={{ width: `${pct(w.hours, maxWeekHours)}%` }}
                  />
                </div>
                <span className="recap-bar-value">
                  {w.hours} {hourLabel} · {t(lang, "recap.entriesCount", { n: w.entries })}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="recap-section">
        <h4 className="set-section-title">{t(lang, "recap.categoriesTitle")}</h4>
        {report.categories.length === 0 ? (
          <p className="hint">{t(lang, "recap.categoriesEmpty")}</p>
        ) : (
          <div className="recap-bars">
            {report.categories.map((c) => {
              const cat = c.categoryId ? categoryName.get(c.categoryId) : undefined;
              return (
                <div className="recap-bar-row" key={c.categoryId ?? "uncategorized"}>
                  <span className="recap-bar-label">
                    <span
                      className="cat-dot"
                      style={{ background: cat?.color ?? "var(--muted)" }}
                    />
                    {cat?.name ?? t(lang, "recap.uncategorized")}
                  </span>
                  <div className="bar-track">
                    <span
                      className="bar-fill"
                      style={{
                        width: `${pct(c.hours, maxCatHours)}%`,
                        background: cat?.color,
                      }}
                    />
                  </div>
                  <span className="recap-bar-value">
                    {c.hours} {hourLabel} · {t(lang, "recap.entriesCount", { n: c.entries })}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="recap-export">
        <label className="recap-photo-toggle">
          <input
            type="checkbox"
            checked={includePhotos}
            onChange={(e) => setIncludePhotos(e.target.checked)}
          />
          {t(lang, "recap.includePhotos")}
        </label>
        <p className="hint">{t(lang, "recap.includePhotosHint")}</p>
        <div className="row actions">
          <button disabled={busy} onClick={() => void handleExport()}>
            {busy ? t(lang, "export.exporting") : t(lang, "export.button")}
          </button>
        </div>
        {note && (
          <p className="info" role="status">
            {note}
          </p>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}
