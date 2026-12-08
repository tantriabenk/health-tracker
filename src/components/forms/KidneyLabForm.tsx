"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { LogActionResult } from "@/actions/glucose-actions";
import { saveKidneyLabLogAction } from "@/actions/kidney-lab-actions";
import { Spinner } from "@/components/ui/Spinner";
import type { CheckupSource, KidneyLabLog } from "@/db/schema";
import { useSubmitGuard } from "@/lib/use-submit-guard";
import { FormStatusBanner } from "./FormStatusBanner";
import { QuickNoteChips } from "./QuickNoteChips";
import { RecordedAtField } from "./RecordedAtField";
import { SecondaryLabFields } from "./SecondaryLabFields";
import { SourceToggleField } from "./SourceToggleField";

type PrimaryLabKey = "creatinine" | "urea" | "egfr" | "potassium" | "hemoglobin" | "uricAcid";

const PRIMARY_LAB_FIELDS: { id: PrimaryLabKey; label: string; placeholder: string }[] = [
  { id: "creatinine", label: "Kreatinin (mg/dL)", placeholder: "1.90" },
  { id: "urea", label: "Ureum (mg/dL)", placeholder: "56" },
  { id: "egfr", label: "eGFR (mL/min)", placeholder: "31" },
  { id: "potassium", label: "Kalium / K (mmol/L)", placeholder: "4.5" },
  { id: "hemoglobin", label: "Hemoglobin / Hb (g/dL)", placeholder: "11.1" },
  { id: "uricAcid", label: "Asam Urat (mg/dL)", placeholder: "6.2" },
];

const initialState: LogActionResult = { error: null, success: false };

interface KidneyLabFormProps {
  patientId: string;
  initialLog?: KidneyLabLog;
}

export function KidneyLabForm({ patientId, initialLog }: KidneyLabFormProps) {
  const [state, formAction, isPending] = useActionState(saveKidneyLabLogAction, initialState);
  const handleSubmit = useSubmitGuard(isPending, state);
  const [sourceType, setSourceType] = useState<CheckupSource>(initialLog?.sourceType ?? "clinic");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-line bg-surface p-5 sm:p-6">
      <input type="hidden" name="patientId" value={patientId} />
      {initialLog ? <input type="hidden" name="logId" value={initialLog.id} /> : null}

      <div className="space-y-1">
        <h3 className="text-base font-semibold text-ink">Hasil Lab Ginjal, Elektrolit & Hb</h3>
        <p className="text-xs text-ink-muted">
          Semua kolom bersifat opsional. Isi angka yang Anda terima dari dokter atau kertas lab.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRIMARY_LAB_FIELDS.map((field) => (
          <div key={field.id} className="space-y-1">
            <label htmlFor={field.id} className="block text-xs font-medium text-ink-muted">
              {field.label}
            </label>
            <input
              id={field.id}
              name={field.id}
              type="text"
              inputMode="decimal"
              defaultValue={initialLog?.[field.id] ?? ""}
              placeholder={field.placeholder}
              className="tabular-reading h-12 w-full rounded-lg border border-line bg-canvas px-3.5 text-lg font-medium text-ink placeholder:text-ink-muted/50 focus:border-accent"
            />
          </div>
        ))}
      </div>

      <SecondaryLabFields
        defaultSodium={initialLog?.sodium}
        defaultChloride={initialLog?.chloride}
        defaultUrineProtein={initialLog?.urineProtein}
      />
      <SourceToggleField
        sourceType={sourceType}
        onChange={setSourceType}
        facilityPlaceholder="Contoh: Lab Prodia / Lab RSUD"
        defaultFacilityName={initialLog?.facilityName}
      />
      <RecordedAtField defaultValue={initialLog?.recordedAt} />
      <QuickNoteChips
        defaultValue={initialLog?.notes}
        placeholder="Contoh: Pesan dokter kurangi buah tinggi kalium, lanjutkan obat rutin"
      />
      <FormStatusBanner state={state} />

      <button
        type="submit"
        disabled={isPending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 text-base font-semibold text-accent-ink transition-all duration-100 hover:bg-accent-hover active:scale-[0.98] active:opacity-90 disabled:opacity-70"
      >
        {isPending ? <Spinner className="h-4 w-4 text-accent-ink" /> : null}
        <span>
          {isPending ? "Menyimpan..." : initialLog ? "Simpan Perubahan" : "Simpan Hasil Lab"}
        </span>
      </button>
    </form>
  );
}
