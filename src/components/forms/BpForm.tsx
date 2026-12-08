"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { saveBpLogAction } from "@/actions/bp-actions";
import type { LogActionResult } from "@/actions/glucose-actions";
import { PillGroup, type PillOption } from "@/components/ui/PillGroup";
import { Spinner } from "@/components/ui/Spinner";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { BloodPressureLog, CheckupSource, TargetOverrides } from "@/db/schema";
import { evaluateBpStatus } from "@/lib/clinical-status";
import { useSubmitGuard } from "@/lib/use-submit-guard";
import { FormStatusBanner } from "./FormStatusBanner";
import { QuickNoteChips } from "./QuickNoteChips";
import { RecordedAtField } from "./RecordedAtField";
import { SourceToggleField } from "./SourceToggleField";

type ArmChoice = "" | "left" | "right";

const ARM_OPTIONS: PillOption<ArmChoice>[] = [
  { value: "left", label: "Lengan Kiri" },
  { value: "right", label: "Lengan Kanan" },
  { value: "", label: "Tidak Dicatat" },
];

const NUMBER_INPUT_CLASS =
  "tabular-reading h-14 w-full rounded-lg border border-line bg-canvas px-3.5 text-2xl font-medium text-ink placeholder:text-ink-muted/50 focus:border-accent";

const initialState: LogActionResult = { error: null, success: false };

function digitsOnly(value: string): string {
  return value.replace(/[^0-9]/g, "").slice(0, 3);
}

interface BpFormProps {
  patientId: string;
  targetOverrides?: TargetOverrides | null;
  initialLog?: BloodPressureLog;
}

export function BpForm({ patientId, targetOverrides, initialLog }: BpFormProps) {
  const [state, formAction, isPending] = useActionState(saveBpLogAction, initialState);
  const handleSubmit = useSubmitGuard(isPending, state);
  const [sourceType, setSourceType] = useState<CheckupSource>(initialLog?.sourceType ?? "home");
  const [armSide, setArmSide] = useState<ArmChoice>(
    initialLog ? (initialLog.armSide ?? "") : "left"
  );
  const [systolic, setSystolic] = useState(initialLog ? String(initialLog.systolic) : "");
  const [diastolic, setDiastolic] = useState(initialLog ? String(initialLog.diastolic) : "");
  const [pulse, setPulse] = useState(initialLog?.pulse ? String(initialLog.pulse) : "");

  const formRef = useRef<HTMLFormElement>(null);
  const diastolicRef = useRef<HTMLInputElement>(null);
  const pulseRef = useRef<HTMLInputElement>(null);

  // Clear controlled inputs during render when a new successful result arrives.
  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    if (state.success) {
      setSystolic("");
      setDiastolic("");
      setPulse("");
    }
  }

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  const sysNum = Number(systolic);
  const diaNum = Number(diastolic);
  const previewStatus =
    systolic && diastolic && sysNum >= 50 && diaNum >= 30 && sysNum > diaNum
      ? evaluateBpStatus(sysNum, diaNum, targetOverrides)
      : null;

  return (
    <form ref={formRef} action={formAction} onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-line bg-surface p-5 sm:p-6">
      <input type="hidden" name="patientId" value={patientId} />
      {initialLog ? <input type="hidden" name="logId" value={initialLog.id} /> : null}

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-ink">Angka Tensi & Nadi</span>
          {previewStatus ? (
            <StatusBadge level={previewStatus.level} label={previewStatus.label} />
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <label htmlFor="systolic" className="block text-xs font-medium text-ink-muted">
              Sistolik / Atas (mmHg)
            </label>
            <input
              id="systolic"
              name="systolic"
              type="text"
              inputMode="numeric"
              required
              value={systolic}
              onChange={(event) => {
                const clean = digitsOnly(event.target.value);
                setSystolic(clean);
                if (clean.length === 3) diastolicRef.current?.focus();
              }}
              placeholder="128"
              className={NUMBER_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="diastolic" className="block text-xs font-medium text-ink-muted">
              Diastolik / Bawah (mmHg)
            </label>
            <input
              ref={diastolicRef}
              id="diastolic"
              name="diastolic"
              type="text"
              inputMode="numeric"
              required
              value={diastolic}
              onChange={(event) => {
                const clean = digitsOnly(event.target.value);
                setDiastolic(clean);
                if (clean.length === 3) pulseRef.current?.focus();
              }}
              placeholder="78"
              className={NUMBER_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="pulse" className="block text-xs font-medium text-ink-muted">
              Nadi / Pulse (bpm, opsional)
            </label>
            <input
              ref={pulseRef}
              id="pulse"
              name="pulse"
              type="text"
              inputMode="numeric"
              value={pulse}
              onChange={(event) => setPulse(digitsOnly(event.target.value))}
              placeholder="74"
              className={NUMBER_INPUT_CLASS}
            />
          </div>
        </div>
      </div>

      <PillGroup name="armSide" label="Posisi Lengan" options={ARM_OPTIONS} value={armSide} onChange={setArmSide} />

      <SourceToggleField
        sourceType={sourceType}
        onChange={setSourceType}
        defaultFacilityName={initialLog?.facilityName}
      />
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
          {isPending ? "Menyimpan..." : initialLog ? "Simpan Perubahan" : "Simpan Catatan Tensi"}
        </span>
      </button>
    </form>
  );
}
