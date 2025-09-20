/* eslint-disable @typescript-eslint/ban-ts-comment */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "@/hooks/use-toast";
import { useImportProductsFromCsvMutation } from "@/store/features/api/productsApi";

export type ImportResponse = {
  ok: boolean;
  total?: number;
  success?: number;
  failed?: number;
  skipped?: number;
  skippedRows?: Array<{ row: number; reason?: string; name?: string }>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  errors?: any[];
  dryRun?: boolean;
  error?: string;
  type?: "Product" | "Category";
};

interface ImportPopoverProps {
  buttonLabel?: string; // default: "Import"
  buttonClassName?: string; // tailwind classes for the trigger button
  onComplete?: (result: ImportResponse) => void; // called after real import
  type?: "Product" | "Category"; // <- NUEVO
}

export default function ImportPopover({
  buttonLabel = "Import",
  buttonClassName = "border border-gray-600 hover:bg-gray-800 text-white px-4 py-2 rounded-md",
  onComplete,
  type = "Product", // <- NUEVO (default)
}: ImportPopoverProps) {
  const [open, setOpen] = useState(false);
  const [csvUrl, setCsvUrl] = useState("");
  const [result, setResult] = useState<ImportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showAllErrors, setShowAllErrors] = useState(false);

  const [importCsv, { isLoading }] = useImportProductsFromCsvMutation();

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Close on outside click / Esc
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!open) return;
      const t = e.target as Node;
      if (wrapperRef.current && !wrapperRef.current.contains(t)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (!open) return;
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  // Accept both patterns: /export?format=csv and /pub?output=csv
  const isCsvUrlValid = useMemo(() => {
    if (!csvUrl) return false;
    if (!/^https?:\/\//i.test(csvUrl)) return false;
    const isExportCsv = /\/export\?[^#]*\bformat=csv\b/i.test(csvUrl);
    const isPubCsv =
      /\/pub(?:\?|$)/i.test(csvUrl) && /[?&]output=csv\b/i.test(csvUrl);
    return isExportCsv || isPubCsv;
  }, [csvUrl]);

  const urlHint = useMemo(() => {
    if (!csvUrl) return "";
    if (!/^https?:\/\//i.test(csvUrl))
      return "The URL must start with http(s)://";
    const isExportCsv = /\/export\?[^#]*\bformat=csv\b/i.test(csvUrl);
    const isPubCsv =
      /\/pub(?:\?|$)/i.test(csvUrl) && /[?&]output=csv\b/i.test(csvUrl);
    if (isExportCsv || isPubCsv) return "";
    if (/\/edit\b/i.test(csvUrl))
      return "That looks like an edit URL. Use an export URL (export?format=csv) or a published link ending with pub?output=csv.";
    return "Tip: use '.../export?format=csv&gid=...' or '.../pub?output=csv'.";
  }, [csvUrl]);

  function normalizeSheetsCsvUrl(input: string): string {
    try {
      const u = new URL(input);
      // Published links: /d/e/.../(pub|pubhtml)
      if (/\/spreadsheets\/d\/e\//i.test(u.pathname)) {
        if (u.pathname.endsWith("/pubhtml")) {
          u.pathname = u.pathname.replace(/\/pubhtml$/i, "/pub");
        }
        if (!u.searchParams.get("output")) u.searchParams.set("output", "csv");
        return u.toString();
      }
      // Edit links: /d/<ID>/edit -> export?format=csv&gid=<gid>
      const m = u.pathname.match(/\/spreadsheets\/d\/([^/]+)/i);
      if (m) {
        const id = m[1];
        const gid = u.searchParams.get("gid") || "0";
        return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`;
      }
      return input;
    } catch {
      return input;
    }
  }

  function toastSuccess(title: string, description: string) {
    toast({
      className:
        "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
      title,
      description,
    });
  }
  function toastError(description: string) {
    toast({
      className:
        "bg-white text-gray-800 border border-gray-200 shadow-lg rounded-lg p-4",
      title: "❌ Error",
      description,
    });
  }

  async function runImport(dryRun: boolean) {
    setError(null);
    setResult(null);
    const normalized = normalizeSheetsCsvUrl(csvUrl);
    try {
      const data = await importCsv({
        csvUrl: normalized,
        dryRun,
        type,
      }).unwrap();
      setResult(data);

      if (dryRun) {
        const desc = `Preview: ${data.success ?? 0} valid, ${
          data.failed ?? 0
        } failed, ${data.skipped ?? 0} skipped. No data was inserted.`;
        toastSuccess("ℹ️ Preview", desc);
      } else {
        const desc = `Imported ${data.success ?? 0} of ${data.total ?? 0}. ${
          data.failed ?? 0
        } failed, ${data.skipped ?? 0} skipped.`;
        toastSuccess("✅ Success", desc);
        onComplete?.(data);
      }
    } catch (e: unknown) {
      // RTK Query errors: e?.data?.error | e?.error | e?.status...

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const anyE = e as any;
      const msg =
        anyE?.data?.error ||
        anyE?.error ||
        anyE?.message ||
        (typeof anyE === "string" ? anyE : "Network or server error");
      setError(msg);
      toastError(msg);
    }
  }

  const hasErrors =
    Array.isArray(result?.errors) && (result?.errors?.length || 0) > 0;
  const hasSkipped = (result?.skipped || 0) > 0;

  return (
    <div className="relative inline-block" ref={wrapperRef}>
      <button
        type="button"
        className={buttonClassName}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        {buttonLabel}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Import products"
          className="absolute right-0 mt-2 z-50 w-[38rem] rounded-xl border border-gray-800 bg-[#0b0b0c] text-gray-100 shadow-2xl backdrop-blur"
        >
          <div className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold">
                  Import from Google Sheets (CSV)
                </h3>
                <p className="text-xs text-gray-400">
                  Paste the published CSV URL of your “Products” sheet.
                </p>
              </div>
              <button
                className="text-gray-400 hover:text-gray-200"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-sm" htmlFor="csvUrl">
                CSV URL
              </label>
              <input
                id="csvUrl"
                ref={inputRef}
                placeholder="https://docs.google.com/spreadsheets/d/ID/export?format=csv&gid=GID"
                value={csvUrl}
                onChange={(e) => setCsvUrl(e.target.value)}
                onBlur={(e) => setCsvUrl(normalizeSheetsCsvUrl(e.target.value))}
                className="w-full rounded-lg border border-gray-700 bg-[#0f0f11] px-3 py-2 text-sm outline-none ring-0 focus:border-gray-500"
              />
              {urlHint && <p className="text-xs text-amber-400">{urlHint}</p>}

              <button
                type="button"
                onClick={() => setShowHelp((v) => !v)}
                className="text-xs text-gray-400 hover:text-gray-200 underline"
              >
                How do I get the CSV URL?
              </button>
              {showHelp && (
                <ol className="text-xs text-gray-300 list-decimal pl-5 space-y-1">
                  <li>
                    In your Google Sheet, go to{" "}
                    <b>File → Share → Publish to the web</b>.
                  </li>
                  <li>
                    Choose the <b>Products</b> tab and format <b>CSV</b>, then
                    click <b>Publish</b>.
                  </li>
                  <li>
                    Copy the resulting URL (it should contain{" "}
                    <code>export?format=csv</code> or{" "}
                    <code>pub?output=csv</code>).
                  </li>
                </ol>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => runImport(true)}
                disabled={!csvUrl || !isCsvUrlValid || isLoading}
                className="rounded-md bg-gray-800 hover:bg-gray-700 px-3 py-2 text-sm disabled:opacity-50"
              >
                {isLoading ? "Validating…" : "Validate & Preview"}
              </button>
              <button
                onClick={() => runImport(false)}
                disabled={!csvUrl || !isCsvUrlValid || isLoading}
                className="rounded-md bg-blue-600 hover:bg-blue-500 px-3 py-2 text-sm text-white disabled:opacity-50"
              >
                {isLoading ? "Importing…" : "Import now"}
              </button>
            </div>

            {error && (
              <div className="rounded-md border border-red-800 bg-red-950/40 p-3 text-sm text-red-200">
                {error}
              </div>
            )}

            {result && (
              <div className="rounded-lg border border-gray-800 bg-[#0f0f11] p-3">
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  <Stat label="Total" value={result.total ?? 0} />
                  <Stat label="Valid" value={result.success ?? 0} ok />
                  <Stat
                    label="Failed"
                    value={result.failed ?? 0}
                    warn={!!(result.failed && result.failed > 0)}
                  />
                  <Stat label="Skipped" value={result.skipped ?? 0} />
                  {result.dryRun && (
                    <span className="text-xs text-amber-400">
                      (Dry-run: no insert)
                    </span>
                  )}
                </div>

                {(hasErrors || hasSkipped) && (
                  <div className="mt-3 space-y-2">
                    {hasSkipped && (
                      <div className="text-xs text-gray-300">
                        <b>Skipped</b> (duplicates):{" "}
                        {result.skippedRows?.length || 0}
                      </div>
                    )}
                    {hasErrors && (
                      <div>
                        <div className="text-xs text-gray-300 mb-1">
                          <b>Errors</b>:
                        </div>
                        <ErrorList
                          errors={result.errors!}
                          showAll={showAllErrors}
                        />
                        {result.errors && result.errors.length > 5 && (
                          <button
                            type="button"
                            onClick={() => setShowAllErrors((v) => !v)}
                            className="mt-2 text-xs underline text-gray-400 hover:text-gray-200"
                          >
                            {showAllErrors
                              ? "Show less"
                              : `Show all (${result.errors.length})`}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {!hasErrors && (result.success ?? 0) > 0 && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-emerald-300">
                    <span>✔</span>
                    <span>Import completed successfully.</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  ok,
  warn,
}: {
  label: string;
  value: number;
  ok?: boolean;
  warn?: boolean;
}) {
  const cls = warn ? "text-red-300" : ok ? "text-emerald-300" : "text-gray-200";
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-400">{label}:</span>
      <span className={`font-mono ${cls}`}>{value}</span>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ErrorList({ errors, showAll }: { errors: any[]; showAll: boolean }) {
  const list = showAll ? errors : errors.slice(0, 5);
  return (
    <ul className="max-h-56 overflow-auto space-y-1">
      {list.map((err, idx) => (
        <li
          key={idx}
          className="rounded border border-red-900/40 bg-red-950/30 p-2 text-xs text-red-200"
        >
          <div className="opacity-80">Row: {err.row ?? "?"}</div>
          {err.message && <div className="mt-0.5">{String(err.message)}</div>}
          {err.type && (
            <div className="mt-0.5 opacity-80">Type: {String(err.type)}</div>
          )}
          {err.issues && (
            <pre className="mt-1 whitespace-pre-wrap text-[11px] leading-snug opacity-90">
              {JSON.stringify(err.issues, null, 2)}
            </pre>
          )}
        </li>
      ))}
    </ul>
  );
}
