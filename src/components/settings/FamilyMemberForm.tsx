"use client";

import { useActionState, useState } from "react";
import { savePatientAction, type PatientActionResult } from "@/actions/patient-actions";
import { ActionLink } from "@/components/ui/ActionLink";
import { Spinner } from "@/components/ui/Spinner";
import type { HealthModule, Patient } from "@/db/schema";
import { useSubmitGuard } from "@/lib/use-submit-guard";

const MODULE_OPTIONS: { value: HealthModule; label: string; desc: string }[] = [
  { value: "glucose", label: "Gula Darah", desc: "GDP, setelah makan, sewaktu, HbA1c" },
  { value: "bp", label: "Tensi & Nadi", desc: "Sistolik, diastolik, detak jantung" },
  { value: "weight", label: "Berat Badan", desc: "Berat (kg) dan kondisi bengkak" },
  { value: "kidney", label: "Lab Ginjal & Darah", desc: "Kreatinin, Ureum, eGFR, Kalium, Hb" },
];

const TARGET_FIELDS = [
  { name: "fastingGlucoseMax", label: "Gula Puasa Maks (mg/dL)", placeholder: "130" },
  { name: "postMealGlucoseMax", label: "Gula Setelah Makan Maks (mg/dL)", placeholder: "180" },
  { name: "systolicMax", label: "Tensi Sistolik Target (< mmHg)", placeholder: "130" },
  { name: "diastolicMax", label: "Tensi Diastolik Target (< mmHg)", placeholder: "80" },
  { name: "potassiumMax", label: "Kalium Maks Normal (mmol/L)", placeholder: "5.0" },
  { name: "hemoglobinMin", label: "Hemoglobin Target Min (g/dL)", placeholder: "10.5" },
] as const;

const initialState: PatientActionResult = { error: null };

interface FamilyMemberFormProps {
  patient?: Patient;
}

export function FamilyMemberForm({ patient }: FamilyMemberFormProps) {
  const [state, formAction, isPending] = useActionState(savePatientAction, initialState);
  const handleSubmit = useSubmitGuard(isPending, state);
  const [showTargets, setShowTargets] = useState(Boolean(patient?.targetOverrides));
  const defaultModules = patient?.enabledModules ?? ["glucose", "bp", "weight", "kidney"];

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-accent bg-surface p-5 sm:p-6"
    >
      {patient ? <input type="hidden" name="patientId" value={patient.id} /> : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-ink">
            {patient ? `Edit Profil: ${patient.name}` : "Tambah Anggota Keluarga Baru"}
          </h2>
          <p className="text-xs text-ink-muted">
            Atur modul pemantauan yang dibutuhkan serta target khusus dari dokter jika ada.
          </p>
        </div>
        <ActionLink
          href="/settings"
          className="inline-flex h-10 items-center rounded-lg border border-line bg-surface px-3.5 text-xs font-semibold text-ink hover:bg-muted active:bg-muted"
        >
          Tutup
        </ActionLink>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label htmlFor="patient-name" className="block text-xs font-medium text-ink">
            Nama Panggilan
          </label>
          <input
            id="patient-name"
            name="name"
            type="text"
            required
            defaultValue={patient?.name ?? ""}
            placeholder="Contoh: Ayah / Ibu"
            className="h-11 w-full rounded-lg border border-line bg-canvas px-3 text-base text-ink focus:border-accent"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="patient-rel" className="block text-xs font-medium text-ink">
            Hubungan <span className="text-ink-muted">(opsional)</span>
          </label>
          <input
            id="patient-rel"
            name="relationship"
            type="text"
            defaultValue={patient?.relationship ?? ""}
            placeholder="Contoh: Ayah / Pasangan"
            className="h-11 w-full rounded-lg border border-line bg-canvas px-3 text-base text-ink focus:border-accent"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="patient-birth" className="block text-xs font-medium text-ink">
            Tahun Lahir <span className="text-ink-muted">(opsional)</span>
          </label>
          <input
            id="patient-birth"
            name="birthYear"
            type="text"
            inputMode="numeric"
            defaultValue={patient?.birthYear ?? ""}
            placeholder="1962"
            className="tabular-reading h-11 w-full rounded-lg border border-line bg-canvas px-3 text-base text-ink focus:border-accent"
          />
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-xs font-medium text-ink">Modul Pemantauan Aktif</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {MODULE_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="flex min-h-12 items-start gap-3 rounded-lg border border-line bg-canvas p-3 hover:bg-muted/60"
            >
              <input
                type="checkbox"
                name="enabledModules"
                value={option.value}
                defaultChecked={defaultModules.includes(option.value)}
                className="mt-0.5 h-4 w-4 accent-[#0F766E]"
              />
              <span>
                <span className="block text-sm font-semibold text-ink">{option.label}</span>
                <span className="block text-xs text-ink-muted">{option.desc}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="rounded-lg border border-line bg-canvas p-4">
        <button
          type="button"
          onClick={() => setShowTargets((prev) => !prev)}
          aria-expanded={showTargets}
          className="flex min-h-10 w-full items-center justify-between rounded-md text-left text-sm font-semibold text-ink transition-all duration-100 active:scale-[0.99] active:opacity-80"
        >
          <span>Target Khusus Dokter (opsional)</span>
          <span className="font-mono text-xs text-accent">
            {showTargets ? "Sembunyikan" : "Sesuaikan Target"}
          </span>
        </button>

        <div className={showTargets ? "mt-3 space-y-3 border-t border-line pt-3" : "hidden"}>
          <p className="text-xs text-ink-muted">
            Kosongkan jika ingin memakai standar umum PERKENI / PERHI / KDIGO.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TARGET_FIELDS.map((field) => (
              <div key={field.name} className="space-y-1">
                <label htmlFor={field.name} className="block text-xs font-medium text-ink-muted">
                  {field.label}
                </label>
                <input
                  id={field.name}
                  name={field.name}
                  type="text"
                  inputMode="decimal"
                  defaultValue={patient?.targetOverrides?.[field.name] ?? ""}
                  placeholder={`Default: ${field.placeholder}`}
                  className="tabular-reading h-11 w-full rounded-lg border border-line bg-surface px-3 text-base text-ink focus:border-accent"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {state.error ? (
        <p
          role="alert"
          className="rounded-lg px-3.5 py-2.5 text-sm font-medium"
          style={{
            backgroundColor: "var(--status-critical-bg)",
            color: "var(--status-critical-text)",
          }}
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-ink transition-all duration-100 hover:bg-accent-hover active:scale-[0.98] active:opacity-90 disabled:opacity-70"
      >
        {isPending ? <Spinner className="h-4 w-4 text-accent-ink" /> : null}
        <span>
          {isPending
            ? "Menyimpan..."
            : patient
              ? "Simpan Perubahan Profil"
              : "Simpan Anggota Keluarga"}
        </span>
      </button>
    </form>
  );
}
