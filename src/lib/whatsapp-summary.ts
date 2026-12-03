import type { ReportSeries } from "@/db/queries/report-queries";
import { formatDateTimeId, formatShortDateId, GLUCOSE_CONTEXT_LABELS } from "./formatters";
import {
  computeBpSummary,
  computeGlucoseSummary,
  computeWeightSummary,
} from "./report-metrics";

export function buildWhatsAppSummary(
  patientName: string,
  periodLabel: string,
  series: ReportSeries
): string {
  const lines: string[] = [
    `Ringkasan Kesehatan ${patientName} (${periodLabel})`,
    "",
  ];

  const bp = computeBpSummary(series.bp);
  const latestBp = series.bp[series.bp.length - 1];
  if (latestBp) {
    const pulseText = latestBp.pulse ? `, Nadi ${latestBp.pulse} bpm` : "";
    const src = latestBp.sourceType === "clinic" ? "RS/Dokter" : "Mandiri";
    lines.push(
      `- Tensi terakhir: ${latestBp.systolic}/${latestBp.diastolic} mmHg${pulseText} (${src}, ${formatDateTimeId(latestBp.recordedAt)})`
    );
    if (bp.avgSys !== null && bp.avgDia !== null) {
      lines.push(`- Rata-rata tensi (${bp.count} cek): ${bp.avgSys}/${bp.avgDia} mmHg`);
    }
  }

  const glucose = computeGlucoseSummary(series.glucose);
  const latestGlucose = series.glucose[series.glucose.length - 1];
  if (latestGlucose) {
    lines.push(
      `- Gula terakhir: ${latestGlucose.valueMgDl} mg/dL (${GLUCOSE_CONTEXT_LABELS[latestGlucose.readingContext]}, ${formatDateTimeId(latestGlucose.recordedAt)})`
    );
    const parts: string[] = [];
    if (glucose.avgFasting !== null) parts.push(`Puasa ${glucose.avgFasting} mg/dL`);
    if (glucose.avgPostMeal !== null) parts.push(`Setelah makan ${glucose.avgPostMeal} mg/dL`);
    if (parts.length > 0) {
      lines.push(`- Rata-rata gula: ${parts.join(" | ")}`);
    }
  }

  const weight = computeWeightSummary(series.weight);
  if (weight.latest !== null) {
    const deltaText =
      weight.delta !== null
        ? ` (selisih ${weight.delta > 0 ? "+" : ""}${weight.delta} kg)`
        : "";
    lines.push(`- Berat badan terakhir: ${weight.latest.toFixed(1)} kg${deltaText}`);
  }

  const latestLab = series.kidneyVisits[0];
  if (latestLab) {
    const labItems: string[] = [];
    if (latestLab.creatinine) labItems.push(`Kreatinin ${latestLab.creatinine}`);
    if (latestLab.urea) labItems.push(`Ureum ${latestLab.urea}`);
    if (latestLab.egfr) labItems.push(`eGFR ${latestLab.egfr}`);
    if (latestLab.potassium) labItems.push(`Kalium ${latestLab.potassium}`);
    if (latestLab.hemoglobin) labItems.push(`Hb ${latestLab.hemoglobin}`);
    if (latestLab.uricAcid) labItems.push(`Asam Urat ${latestLab.uricAcid}`);
    if (latestLab.urineProtein) labItems.push(`Protein Urin ${latestLab.urineProtein}`);

    if (labItems.length > 0) {
      lines.push(
        `- Lab ginjal terakhir (${formatShortDateId(latestLab.recordedAt)}): ${labItems.join(", ")}`
      );
    }
  }

  if (lines.length === 2) {
    lines.push("Belum ada catatan pemeriksaan pada periode ini.");
  }

  return lines.join("\n");
}
