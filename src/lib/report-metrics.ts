import type { BloodGlucoseLog, BloodPressureLog, WeightLog } from "@/db/schema";
import { getHourInAppTimeZone } from "./formatters";

export type ReportPeriod = "7d" | "30d" | "90d" | "all";

export const PERIOD_LABELS: Record<ReportPeriod, string> = {
  "7d": "7 Hari Terakhir",
  "30d": "30 Hari Terakhir",
  "90d": "90 Hari Terakhir",
  all: "Semua Waktu",
};

export function parseReportPeriod(raw?: string): ReportPeriod {
  if (raw === "7d" || raw === "30d" || raw === "90d" || raw === "all") {
    return raw;
  }
  return "30d";
}

export function getPeriodStartDate(period: ReportPeriod): Date | null {
  if (period === "all") return null;
  const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(values.reduce((sum, n) => sum + n, 0) / values.length);
}

export function computeGlucoseSummary(logs: BloodGlucoseLog[]) {
  const fastingValues = logs
    .filter((l) => l.readingContext === "fasting" || l.readingContext === "pre_meal")
    .map((l) => l.valueMgDl);
  const postMealValues = logs
    .filter((l) => l.readingContext === "post_meal_2h" || l.readingContext === "random")
    .map((l) => l.valueMgDl);
  const allValues = logs.map((l) => l.valueMgDl);

  return {
    count: logs.length,
    avgFasting: mean(fastingValues),
    avgPostMeal: mean(postMealValues),
    min: allValues.length > 0 ? Math.min(...allValues) : null,
    max: allValues.length > 0 ? Math.max(...allValues) : null,
  };
}

export function computeBpSummary(logs: BloodPressureLog[]) {
  const morning = logs.filter((l) => {
    const h = getHourInAppTimeZone(l.recordedAt);
    return h >= 4 && h < 12;
  });
  const evening = logs.filter((l) => {
    const h = getHourInAppTimeZone(l.recordedAt);
    return h >= 16 || h < 4;
  });

  return {
    count: logs.length,
    avgSys: mean(logs.map((l) => l.systolic)),
    avgDia: mean(logs.map((l) => l.diastolic)),
    morningSys: mean(morning.map((l) => l.systolic)),
    morningDia: mean(morning.map((l) => l.diastolic)),
    eveningSys: mean(evening.map((l) => l.systolic)),
    eveningDia: mean(evening.map((l) => l.diastolic)),
  };
}

export function computeWeightSummary(logs: WeightLog[]) {
  if (logs.length === 0) {
    return { count: 0, latest: null, delta: null, rapidGainWarning: false };
  }

  const first = Number(logs[0].weightKg);
  const latest = Number(logs[logs.length - 1].weightKg);
  const delta = logs.length >= 2 ? Number((latest - first).toFixed(1)) : null;

  // Flag >= +1.5 kg gain within 5 days as a fluid retention cue for CKD monitoring.
  let rapidGainWarning = false;
  if (logs.length >= 2) {
    const latestEntry = logs[logs.length - 1];
    const latestMs = new Date(latestEntry.recordedAt).getTime();
    const fiveDaysMs = 5 * 24 * 60 * 60 * 1000;
    for (let i = logs.length - 2; i >= 0; i--) {
      const diffMs = latestMs - new Date(logs[i].recordedAt).getTime();
      if (diffMs > fiveDaysMs) break;
      if (latest - Number(logs[i].weightKg) >= 1.5) {
        rapidGainWarning = true;
        break;
      }
    }
  }

  return { count: logs.length, latest, delta, rapidGainWarning };
}
