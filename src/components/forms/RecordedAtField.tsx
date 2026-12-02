"use client";

import { useState } from "react";
import { toLocalDateTimeInputValue } from "@/lib/formatters";

export function RecordedAtField() {
  const [customizing, setCustomizing] = useState(false);
  const [value, setValue] = useState(() => toLocalDateTimeInputValue());

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="recordedAt" className="text-sm font-medium text-ink">
          Waktu Pemeriksaan
        </label>
        <button
          type="button"
          onClick={() => setCustomizing((prev) => !prev)}
          className="text-xs font-semibold text-accent underline-offset-4 hover:underline"
        >
          {customizing ? "Gunakan waktu sekarang" : "Ubah tanggal/jam"}
        </button>
      </div>

      {customizing ? (
        <input
          id="recordedAt"
          name="recordedAt"
          type="datetime-local"
          required
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-base text-ink focus:border-accent"
        />
      ) : (
        <>
          <input type="hidden" name="recordedAt" value={value} />
          <p className="rounded-lg border border-line bg-muted px-3.5 py-2.5 text-sm text-ink-muted">
            Otomatis terisi waktu sekarang (<span className="tabular-reading text-ink">{value.replace("T", " ")}</span>)
          </p>
        </>
      )}
    </div>
  );
}
