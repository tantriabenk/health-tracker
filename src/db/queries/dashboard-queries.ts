import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  bloodGlucoseLogs,
  bloodPressureLogs,
  kidneyLabLogs,
  weightLogs,
} from "@/db/schema";

export async function getLatestVitalsSnapshot(patientId: string) {
  const [glucoseRows, bpRows, kidneyRows, weightRows] = await Promise.all([
    db
      .select()
      .from(bloodGlucoseLogs)
      .where(eq(bloodGlucoseLogs.patientId, patientId))
      .orderBy(desc(bloodGlucoseLogs.recordedAt))
      .limit(2),
    db
      .select()
      .from(bloodPressureLogs)
      .where(eq(bloodPressureLogs.patientId, patientId))
      .orderBy(desc(bloodPressureLogs.recordedAt))
      .limit(2),
    db
      .select()
      .from(kidneyLabLogs)
      .where(eq(kidneyLabLogs.patientId, patientId))
      .orderBy(desc(kidneyLabLogs.recordedAt))
      .limit(2),
    db
      .select()
      .from(weightLogs)
      .where(eq(weightLogs.patientId, patientId))
      .orderBy(desc(weightLogs.recordedAt))
      .limit(2),
  ]);

  return {
    latestGlucose: glucoseRows[0] ?? null,
    previousGlucose: glucoseRows[1] ?? null,
    latestBp: bpRows[0] ?? null,
    previousBp: bpRows[1] ?? null,
    latestKidneyLab: kidneyRows[0] ?? null,
    previousKidneyLab: kidneyRows[1] ?? null,
    latestWeight: weightRows[0] ?? null,
    previousWeight: weightRows[1] ?? null,
  };
}
