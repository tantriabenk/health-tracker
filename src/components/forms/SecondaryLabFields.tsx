"use client";

import { useState } from "react";

const URINE_PROTEIN_OPTIONS = ["Negatif", "+1", "+2", "+3", "+4"];

interface SecondaryLabFieldsProps {
  defaultSodium?: string | null;
  defaultChloride?: string | null;
  defaultUrineProtein?: string | null;
}

export function SecondaryLabFields({
  defaultSodium,
  defaultChloride,
  defaultUrineProtein,
}: SecondaryLabFieldsProps) {
  const hasExistingValues = Boolean(defaultSodium || defaultChloride || defaultUrineProtein);
  const [expanded, setExpanded] = useState(hasExistingValues);
  const [urineProtein, setUrineProtein] = useState(defaultUrineProtein ?? "");

  return (
    <div className="rounded-lg border border-line bg-canvas p-4">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex min-h-10 w-full items-center justify-between rounded-md text-left text-sm font-semibold text-ink transition-all duration-100 active:scale-[0.99] active:opacity-80"
      >
        <span>Elektrolit Lain & Protein Urin (opsional)</span>
        <span className="font-mono text-xs text-accent">
          {expanded ? "Sembunyikan" : "Tampilkan"}
        </span>
      </button>

      {/* Kept mounted while collapsed so values typed earlier are still submitted. */}
      <div className={expanded ? "mt-4 space-y-4 border-t border-line pt-4" : "hidden"}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="sodium" className="block text-xs font-medium text-ink-muted">
              Natrium / Na (mmol/L)
            </label>
            <input
              id="sodium"
              name="sodium"
              type="text"
              inputMode="decimal"
              defaultValue={defaultSodium ?? ""}
              placeholder="139"
              className="tabular-reading h-11 w-full rounded-lg border border-line bg-surface px-3 text-base text-ink focus:border-accent"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="chloride" className="block text-xs font-medium text-ink-muted">
              Klorida / Cl (mmol/L)
            </label>
            <input
              id="chloride"
              name="chloride"
              type="text"
              inputMode="decimal"
              defaultValue={defaultChloride ?? ""}
              placeholder="102"
              className="tabular-reading h-11 w-full rounded-lg border border-line bg-surface px-3 text-base text-ink focus:border-accent"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="urineProtein" className="block text-xs font-medium text-ink-muted">
            Protein Urin
          </label>
          <div className="flex flex-wrap gap-2">
            {URINE_PROTEIN_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={urineProtein === option}
                onClick={() => setUrineProtein(option)}
                className={`min-h-10 rounded-full border px-3.5 text-xs font-semibold transition-all duration-100 active:scale-95 ${
                  urineProtein === option
                    ? "border-accent bg-accent text-accent-ink"
                    : "border-line bg-surface text-ink hover:bg-muted active:bg-muted"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <input
            id="urineProtein"
            name="urineProtein"
            type="text"
            value={urineProtein}
            onChange={(event) => setUrineProtein(event.target.value)}
            placeholder="Atau ketik nilai ACR / hasil lab urin"
            className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-base text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>
      </div>
    </div>
  );
}
