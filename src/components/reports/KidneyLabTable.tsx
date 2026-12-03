import { SourceBadge } from "@/components/ui/SourceBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { KidneyLabLog, TargetOverrides } from "@/db/schema";
import {
  evaluateHemoglobinStatus,
  evaluatePotassiumStatus,
  formatDelta,
} from "@/lib/clinical-status";
import { formatShortDateId } from "@/lib/formatters";

interface KidneyLabTableProps {
  visits: KidneyLabLog[];
  targetOverrides?: TargetOverrides | null;
}

export function KidneyLabTable({ visits, targetOverrides }: KidneyLabTableProps) {
  return (
    <section
      aria-label="Perbandingan hasil lab ginjal dan darah"
      className="space-y-3 rounded-xl border border-line bg-surface p-5"
    >
      <div className="space-y-1">
        <h2 className="text-base font-semibold text-ink">
          Perbandingan Hasil Lab Ginjal, Elektrolit & Hb
        </h2>
        <p className="text-xs text-ink-muted">
          Menampilkan hingga 10 kunjungan lab terakhir untuk melihat kestabilan fungsi ginjal.
        </p>
      </div>

      {visits.length === 0 ? (
        <p className="rounded-lg bg-canvas px-4 py-5 text-sm text-ink-muted">
          Belum ada catatan hasil lab ginjal. Tambahkan dari menu Catat -&gt; Lab Ginjal setelah kontrol dokter.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-ink-muted">
                <th className="py-2.5 pr-4 font-semibold">Tanggal & Lokasi</th>
                <th className="px-3 py-2.5 font-semibold">Kreatinin</th>
                <th className="px-3 py-2.5 font-semibold">Ureum</th>
                <th className="px-3 py-2.5 font-semibold">eGFR</th>
                <th className="px-3 py-2.5 font-semibold">Kalium (K)</th>
                <th className="px-3 py-2.5 font-semibold">Hb</th>
                <th className="px-3 py-2.5 font-semibold">Asam Urat</th>
                <th className="pl-3 py-2.5 font-semibold">Protein Urin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visits.map((visit, index) => {
                const prior = visits[index + 1] ?? null;
                const crDelta = formatDelta(visit.creatinine, prior?.creatinine, 2);
                const kStatus = visit.potassium
                  ? evaluatePotassiumStatus(Number(visit.potassium), targetOverrides)
                  : null;
                const hbStatus = visit.hemoglobin
                  ? evaluateHemoglobinStatus(Number(visit.hemoglobin), targetOverrides)
                  : null;

                return (
                  <tr key={visit.id} className="align-top">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-ink">{formatShortDateId(visit.recordedAt)}</p>
                      <div className="mt-1">
                        <SourceBadge
                          sourceType={visit.sourceType}
                          facilityName={visit.facilityName}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className="tabular-reading font-medium text-ink">
                        {visit.creatinine ?? "-"}
                      </span>
                      {crDelta ? (
                        <span className="block font-mono text-[11px] text-ink-muted">
                          {crDelta}
                        </span>
                      ) : null}
                    </td>
                    <td className="tabular-reading px-3 py-3 text-ink">{visit.urea ?? "-"}</td>
                    <td className="tabular-reading px-3 py-3 font-medium text-ink">
                      {visit.egfr ?? "-"}
                    </td>
                    <td className="px-3 py-3">
                      <span className="tabular-reading text-ink">{visit.potassium ?? "-"}</span>
                      {kStatus && kStatus.level !== "normal" ? (
                        <div className="mt-1">
                          <StatusBadge level={kStatus.level} label={kStatus.label} />
                        </div>
                      ) : null}
                    </td>
                    <td className="px-3 py-3">
                      <span className="tabular-reading text-ink">{visit.hemoglobin ?? "-"}</span>
                      {hbStatus && hbStatus.level !== "normal" ? (
                        <div className="mt-1">
                          <StatusBadge level={hbStatus.level} label={hbStatus.label} />
                        </div>
                      ) : null}
                    </td>
                    <td className="tabular-reading px-3 py-3 text-ink">{visit.uricAcid ?? "-"}</td>
                    <td className="pl-3 py-3 text-ink">{visit.urineProtein ?? "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
