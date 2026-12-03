"use client";

import { useEffect, useState } from "react";
import { toLocalDateTimeInputValue } from "@/lib/formatters";

interface RecordedAtFieldProps {
  defaultValue?: Date | string | null;
}

const NOW_REFRESH_MS = 30_000;

export function RecordedAtField({ defaultValue }: RecordedAtFieldProps) {
  const [customizing, setCustomizing] = useState(Boolean(defaultValue));
  const [localValue, setLocalValue] = useState("");

  // Computed after mount so SSR and the browser never disagree on "now" or timezone.
  useEffect(() => {
    setLocalValue(
      toLocalDateTimeInputValue(defaultValue ? new Date(defaultValue) : new Date())
    );
  }, [defaultValue]);

  useEffect(() => {
    if (customizing) return;
    const timer = window.setInterval(() => {
      setLocalValue(toLocalDateTimeInputValue(new Date()));
    }, NOW_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [customizing]);

  function handleToggle() {
    if (customizing) {
      setLocalValue(toLocalDateTimeInputValue(new Date()));
    }
    setCustomizing((prev) => !prev);
  }

  // The browser converts its local wall-clock time to an absolute ISO timestamp for the server.
  const isoValue = localValue ? new Date(localValue).toISOString() : "";

  return (
    <div className="space-y-2">
      <input type="hidden" name="recordedAt" value={isoValue} />
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={customizing ? "recordedAtInput" : undefined}
          className="text-sm font-medium text-ink"
        >
          Waktu Pemeriksaan
        </label>
        <button
          type="button"
          onClick={handleToggle}
          className="min-h-9 text-xs font-semibold text-accent underline-offset-4 hover:underline"
        >
          {customizing ? "Gunakan waktu sekarang" : "Ubah tanggal/jam"}
        </button>
      </div>

      {customizing ? (
        <input
          id="recordedAtInput"
          type="datetime-local"
          required
          value={localValue}
          onChange={(event) => setLocalValue(event.target.value)}
          className="h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-base text-ink focus:border-accent"
        />
      ) : (
        <p className="rounded-lg border border-line bg-muted px-3.5 py-2.5 text-sm text-ink-muted">
          Otomatis terisi waktu sekarang (
          <span className="tabular-reading text-ink">
            {localValue ? localValue.replace("T", " ") : "memuat..."}
          </span>
          )
        </p>
      )}
    </div>
  );
}
