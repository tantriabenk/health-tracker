import { and, asc, desc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import {
  bloodGlucoseLogs,
  bloodPressureLogs,
  kidneyLabLogs,
  weightLogs,
} from "@/db/schema";

const KIDNEY_VISIT_LIMIT = 10;

export async function getReportSeries(patientId: string, since: Date | null) {
  const [glucose, bp, weight, kidneyDesc] = await Promise.all([
    db
      .select()
      .from(bloodGlucoseLogs)
      .where(
        and(
          eq(bloodGlucoseLogs.patientId, patientId),
          since ? gte(bloodGlucoseLogs.recordedAt, since) : undefined
        )
      )
      .orderBy(asc(bloodGlucoseLogs.recordedAt)),
    db
      .select()
      .from(bloodPressureLogs)
      .where(
        and(
          eq(bloodPressureLogs.patientId, patientId),
          since ? gte(bloodPressureLogs.recordedAt, since) : undefined
        )
      )
      .orderBy(asc(bloodPressureLogs.recordedAt)),
    db
      .select()
      .from(weightLogs)
      .where(
        and(eq(weightLogs.patientId, patientId), since ? gte(weightLogs.recordedAt, since) : undefined)
      )
      .orderBy(asc(weightLogs.recordedAt)),
    // Lab visits are infrequent, so the comparison table always shows recent visits regardless of period.
    db
      .select()
      .from(kidneyLabLogs)
      .where(eq(kidneyLabLogs.patientId, patientId))
      .orderBy(desc(kidneyLabLogs.recordedAt))
      .limit(KIDNEY_VISIT_LIMIT),
  ]);

  return { glucose, bp, weight, kidneyVisits: kidneyDesc };
}

export type ReportSeries = Awaited<ReturnType<typeof getReportSeries>>;
