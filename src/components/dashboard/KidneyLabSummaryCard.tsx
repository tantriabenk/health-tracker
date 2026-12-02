import { SourceBadge } from "@/components/ui/SourceBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { KidneyLabLog, TargetOverrides } from "@/db/schema";
import {
  evaluateHemoglobinStatus,
  evaluatePotassiumStatus,
  formatDelta,
} from "@/lib/clinical-status";
import { formatShortDateId } from "@/lib/formatters";

interface KidneyLabSummaryCardProps {
  log: KidneyLabLog | null;
  previousLog: KidneyLabLog | null;
  targetOverrides?: TargetOverrides | null;
}

export function KidneyLabSummaryCard({
  log,
  previousLog,
  targetOverrides,
}: KidneyLabSummaryCardProps) {
  const crDelta = formatDelta(log?.creatinine, previousLog?.creatinine, 2);
  const kStatus = log?.potassium
    ? evaluatePotassiumStatus(Number(log.potassium), targetOverrides)
    : null;
  const hbStatus = log?.hemoglobin
    ? evaluateHemoglobinStatus(Number(log.hemoglobin), targetOverrides)
    : null;

  return (
    <article className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-ink-muted">Lab Ginjal & Darah</p>
        {kStatus && kStatus.level !== "normal" ? (
          <StatusBadge level={kStatus.level} label={kStatus.label} />
        ) : hbStatus && hbStatus.level !== "normal" ? (
          <StatusBadge level={hbStatus.level} label={hbStatus.label} />
        ) : null}
      </div>
      {log ? (
        <>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
            <div>
              <dt className="text-ink-muted">Kreatinin</dt>
              <dd className="tabular-reading text-base font-medium text-ink">
                {log.creatinine ?? "-"}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">eGFR</dt>
              <dd className="tabular-reading text-base font-medium text-ink">
                {log.egfr ?? "-"}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">Kalium (K)</dt>
              <dd className="tabular-reading text-base font-medium text-ink">
                {log.potassium ?? "-"}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">Hb</dt>
              <dd className="tabular-reading text-base font-medium text-ink">
                {log.hemoglobin ?? "-"}
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-muted">
            <span>{crDelta ? `Cr ${crDelta}` : formatShortDateId(log.recordedAt)}</span>
            <SourceBadge sourceType={log.sourceType} facilityName={log.facilityName} />
          </div>
        </>
      ) : (
        <p className="text-sm text-ink-muted">Belum ada catatan hasil lab.</p>
      )}
    </article>
  );
}
