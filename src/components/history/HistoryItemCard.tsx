import { ActionLink } from "@/components/ui/ActionLink";
import { SourceBadge } from "@/components/ui/SourceBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { HistoryEntry } from "@/db/queries/history-queries";
import type { TargetOverrides } from "@/db/schema";
import {
  evaluateBpStatus,
  evaluateGlucoseStatus,
  evaluateHemoglobinStatus,
  evaluatePotassiumStatus,
  type ClinicalStatus,
} from "@/lib/clinical-status";
import {
  EDEMA_LABELS,
  GLUCOSE_CONTEXT_LABELS,
  formatTimeId,
} from "@/lib/formatters";
import { DeleteLogButton } from "./DeleteLogButton";

interface HistoryItemCardProps {
  entry: HistoryEntry;
  targetOverrides?: TargetOverrides | null;
  compact?: boolean;
}

function getEntryPresentation(entry: HistoryEntry, overrides?: TargetOverrides | null): {
  categoryLabel: string;
  reading: string;
  detail: string;
  status: ClinicalStatus | null;
} {
  switch (entry.kind) {
    case "glucose": {
      const status = evaluateGlucoseStatus(
        entry.log.valueMgDl,
        entry.log.readingContext,
        overrides
      );
      const hba1cText = entry.log.hba1c ? ` | HbA1c ${entry.log.hba1c}%` : "";
      return {
        categoryLabel: "Gula Darah",
        reading: `${entry.log.valueMgDl} mg/dL`,
        detail: `${GLUCOSE_CONTEXT_LABELS[entry.log.readingContext]}${hba1cText}`,
        status,
      };
    }
    case "bp": {
      const status = evaluateBpStatus(entry.log.systolic, entry.log.diastolic, overrides);
      const pulseText = entry.log.pulse ? `Nadi ${entry.log.pulse} bpm` : "Nadi tidak dicatat";
      const armText =
        entry.log.armSide === "left"
          ? " | Lengan kiri"
          : entry.log.armSide === "right"
            ? " | Lengan kanan"
            : "";
      return {
        categoryLabel: "Tensi & Nadi",
        reading: `${entry.log.systolic}/${entry.log.diastolic} mmHg`,
        detail: `${pulseText}${armText}`,
        status,
      };
    }
    case "weight":
      return {
        categoryLabel: "Berat Badan",
        reading: `${Number(entry.log.weightKg).toFixed(1)} kg`,
        detail: `Kondisi bengkak: ${EDEMA_LABELS[entry.log.edemaLevel]}`,
        status: null,
      };
    case "kidney": {
      const parts: string[] = [];
      if (entry.log.creatinine) parts.push(`Cr ${entry.log.creatinine}`);
      if (entry.log.urea) parts.push(`Ureum ${entry.log.urea}`);
      if (entry.log.egfr) parts.push(`eGFR ${entry.log.egfr}`);
      if (entry.log.potassium) parts.push(`K ${entry.log.potassium}`);
      if (entry.log.hemoglobin) parts.push(`Hb ${entry.log.hemoglobin}`);
      if (entry.log.uricAcid) parts.push(`Asam Urat ${entry.log.uricAcid}`);
      if (entry.log.urineProtein) parts.push(`Protein Urin ${entry.log.urineProtein}`);

      const kStatus = entry.log.potassium
        ? evaluatePotassiumStatus(Number(entry.log.potassium), overrides)
        : null;
      const hbStatus = entry.log.hemoglobin
        ? evaluateHemoglobinStatus(Number(entry.log.hemoglobin), overrides)
        : null;
      const alertStatus =
        kStatus && kStatus.level !== "normal"
          ? kStatus
          : hbStatus && hbStatus.level !== "normal"
            ? hbStatus
            : null;

      return {
        categoryLabel: "Lab Ginjal & Darah",
        reading: parts.slice(0, 3).join(" / ") || "Hasil Lab",
        detail: parts.slice(3).join(" | ") || "Pemeriksaan laboratorium",
        status: alertStatus,
      };
    }
  }
}

export function HistoryItemCard({
  entry,
  targetOverrides,
  compact = false,
}: HistoryItemCardProps) {
  const { categoryLabel, reading, detail, status } = getEntryPresentation(entry, targetOverrides);

  return (
    <article className="rounded-xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-accent">{categoryLabel}</span>
            <span className="tabular-reading text-xs text-ink-muted">
              {formatTimeId(entry.log.recordedAt)}
            </span>
          </div>
          <p className="tabular-reading text-xl font-medium text-ink">{reading}</p>
          <p className="text-xs text-ink-muted">{detail}</p>
        </div>

        <div className="flex flex-col items-end gap-2">
          {status ? <StatusBadge level={status.level} label={status.label} /> : null}
          <SourceBadge
            sourceType={entry.log.sourceType}
            facilityName={entry.log.facilityName}
          />
        </div>
      </div>

      {entry.log.notes ? (
        <p className="mt-3 rounded-lg bg-canvas px-3 py-2 text-xs text-ink-muted">
          {entry.log.notes}
        </p>
      ) : null}

      {!compact ? (
        <div className="mt-3 flex items-center justify-end gap-2 border-t border-line pt-3">
          <ActionLink
            href={`/log/${entry.kind}/${entry.log.id}/edit`}
            className="inline-flex min-h-10 items-center rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-muted active:bg-muted"
          >
            Edit
          </ActionLink>
          <DeleteLogButton
            kind={entry.kind}
            logId={entry.log.id}
            summaryText={`${categoryLabel} (${reading})`}
          />
        </div>
      ) : null}
    </article>
  );
}
