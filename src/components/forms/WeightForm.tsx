"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { LogActionResult } from "@/actions/glucose-actions";
import { saveWeightLogAction } from "@/actions/weight-actions";
import { PillGroup, type PillOption } from "@/components/ui/PillGroup";
import { Spinner } from "@/components/ui/Spinner";
import type { CheckupSource, EdemaLevel, WeightLog } from "@/db/schema";
import { useSubmitGuard } from "@/lib/use-submit-guard";
import { FormStatusBanner } from "./FormStatusBanner";
import { QuickNoteChips } from "./QuickNoteChips";
import { RecordedAtField } from "./RecordedAtField";
import { SourceToggleField } from "./SourceToggleField";

const EDEMA_OPTIONS: PillOption<EdemaLevel>[] = [
  { value: "none", label: "Tidak Bengkak" },
  { value: "mild", label: "Bengkak Ringan" },
  { value: "moderate", label: "Bengkak Jelas" },
];

const initialState: LogActionResult = { error: null, success: false };

interface WeightFormProps {
  patientId: string;
  initialLog?: WeightLog;
}

export function WeightForm({ patientId, initialLog }: WeightFormProps) {
  const [state, formAction, isPending] = useActionState(saveWeightLogAction, initialState);
  const handleSubmit = useSubmitGuard(isPending, state);
  const [sourceType, setSourceType] = useState<CheckupSource>(initialLog?.sourceType ?? "home");
  const [edemaLevel, setEdemaLevel] = useState<EdemaLevel>(initialLog?.edemaLevel ?? "none");
  const [weightInput, setWeightInput] = useState(
    initialLog ? Number(initialLog.weightKg).toFixed(1) : ""
  );
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the controlled input during render when a new successful result arrives.
  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    if (state.success) setWeightInput("");
  }

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-line bg-surface p-5 sm:p-6">
      <input type="hidden" name="patientId" value={patientId} />
      {initialLog ? <input type="hidden" name="logId" value={initialLog.id} /> : null}

      <div className="space-y-2">
        <label htmlFor="weightKg" className="block text-sm font-medium text-ink">
          Berat Badan (kg)
        </label>
        <div className="relative">
          <input
            id="weightKg"
            name="weightKg"
            type="text"
            inputMode="decimal"
            required
            value={weightInput}
            onChange={(event) => setWeightInput(event.target.value.replace(/[^0-9.,]/g, ""))}
            placeholder="54.2"
            className="tabular-reading h-14 w-full rounded-lg border border-line bg-canvas pl-4 pr-16 text-3xl font-medium text-ink placeholder:text-ink-muted/50 focus:border-accent"
          />
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-sm text-ink-muted">
            kg
          </span>
        </div>
      </div>

      <PillGroup
        name="edemaLevel"
        label="Kondisi Bengkak (Kaki / Tangan)"
        options={EDEMA_OPTIONS}
        value={edemaLevel}
        onChange={setEdemaLevel}
      />

      <SourceToggleField
        sourceType={sourceType}
        onChange={setSourceType}
        defaultFacilityName={initialLog?.facilityName}
      />
      <RecordedAtField defaultValue={initialLog?.recordedAt} />
      <QuickNoteChips
        defaultValue={initialLog?.notes}
        placeholder="Contoh: Timbang pagi sebelum makan, kaki terasa ringan"
      />
      <FormStatusBanner state={state} />

      <button
        type="submit"
        disabled={isPending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 text-base font-semibold text-accent-ink transition-all duration-100 hover:bg-accent-hover active:scale-[0.98] active:opacity-90 disabled:opacity-70"
      >
        {isPending ? <Spinner className="h-4 w-4 text-accent-ink" /> : null}
        <span>
          {isPending ? "Menyimpan..." : initialLog ? "Simpan Perubahan" : "Simpan Catatan Berat Badan"}
        </span>
      </button>
    </form>
  );
}
