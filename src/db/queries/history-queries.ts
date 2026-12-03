import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  bloodGlucoseLogs,
  bloodPressureLogs,
  kidneyLabLogs,
  weightLogs,
  type BloodGlucoseLog,
  type BloodPressureLog,
  type CheckupSource,
  type HealthModule,
  type KidneyLabLog,
  type WeightLog,
} from "@/db/schema";

export type HistoryCategory = "all" | HealthModule;
export type SourceFilter = "all" | CheckupSource;

export type HistoryEntry =
  | { kind: "glucose"; log: BloodGlucoseLog }
  | { kind: "bp"; log: BloodPressureLog }
  | { kind: "weight"; log: WeightLog }
  | { kind: "kidney"; log: KidneyLabLog };

const PER_TABLE_LIMIT = 150;

export async function getHistoryEntries(
  patientId: string,
  category: HistoryCategory,
  source: SourceFilter
): Promise<HistoryEntry[]> {
  const wants = (kind: HealthModule) => category === "all" || category === kind;
  const bySource = source === "all" ? null : source;

  const [glucose, bp, weight, kidney] = await Promise.all([
    wants("glucose")
      ? db
          .select()
          .from(bloodGlucoseLogs)
          .where(
            and(
              eq(bloodGlucoseLogs.patientId, patientId),
              bySource ? eq(bloodGlucoseLogs.sourceType, bySource) : undefined
            )
          )
          .orderBy(desc(bloodGlucoseLogs.recordedAt))
          .limit(PER_TABLE_LIMIT)
      : Promise.resolve([]),
    wants("bp")
      ? db
          .select()
          .from(bloodPressureLogs)
          .where(
            and(
              eq(bloodPressureLogs.patientId, patientId),
              bySource ? eq(bloodPressureLogs.sourceType, bySource) : undefined
            )
          )
          .orderBy(desc(bloodPressureLogs.recordedAt))
          .limit(PER_TABLE_LIMIT)
      : Promise.resolve([]),
    wants("weight")
      ? db
          .select()
          .from(weightLogs)
          .where(
            and(
              eq(weightLogs.patientId, patientId),
              bySource ? eq(weightLogs.sourceType, bySource) : undefined
            )
          )
          .orderBy(desc(weightLogs.recordedAt))
          .limit(PER_TABLE_LIMIT)
      : Promise.resolve([]),
    wants("kidney")
      ? db
          .select()
          .from(kidneyLabLogs)
          .where(
            and(
              eq(kidneyLabLogs.patientId, patientId),
              bySource ? eq(kidneyLabLogs.sourceType, bySource) : undefined
            )
          )
          .orderBy(desc(kidneyLabLogs.recordedAt))
          .limit(PER_TABLE_LIMIT)
      : Promise.resolve([]),
  ]);

  const merged: HistoryEntry[] = [
    ...glucose.map((log) => ({ kind: "glucose" as const, log })),
    ...bp.map((log) => ({ kind: "bp" as const, log })),
    ...weight.map((log) => ({ kind: "weight" as const, log })),
    ...kidney.map((log) => ({ kind: "kidney" as const, log })),
  ];

  return merged.sort(
    (a, b) => new Date(b.log.recordedAt).getTime() - new Date(a.log.recordedAt).getTime()
  );
}

export async function getLogForEdit(
  kind: HealthModule,
  logId: string
): Promise<HistoryEntry | null> {
  switch (kind) {
    case "glucose": {
      const [log] = await db.select().from(bloodGlucoseLogs).where(eq(bloodGlucoseLogs.id, logId));
      return log ? { kind, log } : null;
    }
    case "bp": {
      const [log] = await db.select().from(bloodPressureLogs).where(eq(bloodPressureLogs.id, logId));
      return log ? { kind, log } : null;
    }
    case "weight": {
      const [log] = await db.select().from(weightLogs).where(eq(weightLogs.id, logId));
      return log ? { kind, log } : null;
    }
    case "kidney": {
      const [log] = await db.select().from(kidneyLabLogs).where(eq(kidneyLabLogs.id, logId));
      return log ? { kind, log } : null;
    }
  }
}
