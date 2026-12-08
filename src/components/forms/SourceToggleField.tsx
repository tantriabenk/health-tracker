"use client";

import type { CheckupSource } from "@/db/schema";

interface SourceToggleFieldProps {
  sourceType: CheckupSource;
  onChange: (value: CheckupSource) => void;
  facilityPlaceholder?: string;
  defaultFacilityName?: string | null;
}

export function SourceToggleField({
  sourceType,
  onChange,
  facilityPlaceholder = "Contoh: RS Siloam / dr. Budi (opsional)",
  defaultFacilityName,
}: SourceToggleFieldProps) {
  return (
    <div className="space-y-3">
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-ink">Lokasi Pemeriksaan</legend>
        <input type="hidden" name="sourceType" value={sourceType} />
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Lokasi pemeriksaan">
          <button
            type="button"
            role="radio"
            aria-checked={sourceType === "home"}
            onClick={() => onChange("home")}
            className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold transition-all duration-100 active:scale-[0.97] ${
              sourceType === "home"
                ? "border-accent bg-accent text-accent-ink"
                : "border-line bg-surface text-ink hover:bg-muted active:bg-muted"
            }`}
          >
            Mandiri (Rumah)
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={sourceType === "clinic"}
            onClick={() => onChange("clinic")}
            className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold transition-all duration-100 active:scale-[0.97] ${
              sourceType === "clinic"
                ? "border-accent bg-accent text-accent-ink"
                : "border-line bg-surface text-ink hover:bg-muted active:bg-muted"
            }`}
          >
            RS / Dokter / Lab
          </button>
        </div>
      </fieldset>

      {sourceType === "clinic" ? (
        <div className="space-y-1.5">
          <label htmlFor="facilityName" className="block text-sm font-medium text-ink">
            Nama RS / Lab / Dokter <span className="text-ink-muted">(opsional)</span>
          </label>
          <input
            id="facilityName"
            name="facilityName"
            type="text"
            maxLength={120}
            defaultValue={defaultFacilityName ?? ""}
            placeholder={facilityPlaceholder}
            className="h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-base text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>
      ) : null}
    </div>
  );
}
