"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { saveGlucoseLogAction, type LogActionResult } from "@/actions/glucose-actions";
import { PillGroup, type PillOption } from "@/components/ui/PillGroup";
import { Spinner } from "@/components/ui/Spinner";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { BloodGlucoseLog, CheckupSource, GlucoseContext, TargetOverrides } from "@/db/schema";
import { evaluateGlucoseStatus } from "@/lib/clinical-status";
import { useSubmitGuard } from "@/lib/use-submit-guard";
import { FormStatusBanner } from "./FormStatusBanner";
import { QuickNoteChips } from "./QuickNoteChips";
import { RecordedAtField } from "./RecordedAtField";
import { SourceToggleField } from "./SourceToggleField";

const CONTEXT_OPTIONS: PillOption<GlucoseContext>[] = [
  { value: "fasting", label: "Puasa (GDP)" },
  { value: "post_meal_2h", label: "2 Jam Setelah Makan" },
  { value: "pre_meal", label: "Sebelum Makan" },
  { value: "random", label: "Sewaktu (GDS)" },
  { value: "bedtime", label: "Sebelum Tidur" },
];

const initialState: LogActionResult = { error: null, success: false };

interface GlucoseFormProps {
  patientId: string;
  targetOverrides?: TargetOverrides | null;
  initialLog?: BloodGlucoseLog;
}

export function GlucoseForm({ patientId, targetOverrides, initialLog }: GlucoseFormProps) {
  const [state, formAction, isPending] = useActionState(saveGlucoseLogAction, initialState);
  const handleSubmit = useSubmitGuard(isPending, state);
  const [sourceType, setSourceType] = useState<CheckupSource>(initialLog?.sourceType ?? "home");
  const [readingContext, setReadingContext] = useState<GlucoseContext>(
    initialLog?.readingContext ?? "fasting"
  );
  const [valueInput, setValueInput] = useState(initialLog ? String(initialLog.valueMgDl) : "");
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the controlled input during render when a new successful result arrives.
  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    if (state.success) setValueInput("");
  }

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  const numericValue = Number(valueInput);
  const previewStatus =
    valueInput.trim() !== "" && !Number.isNaN(numericValue) && numericValue >= 20
      ? evaluateGlucoseStatus(numericValue, readingContext, targetOverrides)
      : null;

  return (
    <form ref={formRef} action={formAction} onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-line bg-surface p-5 sm:p-6">
      <input type="hidden" name="patientId" value={patientId} />
      {initialLog ? <input type="hidden" name="logId" value={initialLog.id} /> : null}

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="valueMgDl" className="text-sm font-medium text-ink">
            Hasil Gula Darah (mg/dL)
          </label>
          {previewStatus ? (
            <StatusBadge level={previewStatus.level} label={previewStatus.label} />
          ) : null}
        </div>
        <div className="relative">
          <input
            id="valueMgDl"
            name="valueMgDl"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            required
            value={valueInput}
            onChange={(event) => setValueInput(event.target.value.replace(/[^0-9]/g, ""))}
            placeholder="115"
            className="tabular-reading h-14 w-full rounded-lg border border-line bg-canvas pl-4 pr-20 text-3xl font-medium text-ink placeholder:text-ink-muted/50 focus:border-accent"
          />
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-sm text-ink-muted">
            mg/dL
          </span>
        </div>
      </div>

      <PillGroup
        name="readingContext"
        label="Waktu / Kondisi Cek"
        options={CONTEXT_OPTIONS}
        value={readingContext}
        onChange={setReadingContext}
      />

      <SourceToggleField
        sourceType={sourceType}
        onChange={setSourceType}
        defaultFacilityName={initialLog?.facilityName}
      />

      {sourceType === "clinic" ? (
        <div className="space-y-1.5">
          <label htmlFor="hba1c" className="block text-sm font-medium text-ink">
            HbA1c (%) <span className="text-ink-muted">(opsional, dari lab RS)</span>
          </label>
          <input
            id="hba1c"
            name="hba1c"
            type="text"
            inputMode="decimal"
            defaultValue={initialLog?.hba1c ?? ""}
            placeholder="Contoh: 6.8"
            className="tabular-reading h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-base text-ink placeholder:text-ink-muted focus:border-accent"
          />
        </div>
      ) : null}

      <RecordedAtField defaultValue={initialLog?.recordedAt} />
      <QuickNoteChips defaultValue={initialLog?.notes} />
      <FormStatusBanner state={state} />

      <button
        type="submit"
        disabled={isPending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 text-base font-semibold text-accent-ink transition-all duration-100 hover:bg-accent-hover active:scale-[0.98] active:opacity-90 disabled:opacity-70"
      >
        {isPending ? <Spinner className="h-4 w-4 text-accent-ink" /> : null}
        <span>
          {isPending ? "Menyimpan..." : initialLog ? "Simpan Perubahan" : "Simpan Catatan Gula Darah"}
        </span>
      </button>
    </form>
  );
}
