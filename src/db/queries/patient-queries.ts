import { asc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { patients, type Patient } from "@/db/schema";

export async function getActivePatients(): Promise<Patient[]> {
  return db
    .select()
    .from(patients)
    .where(isNull(patients.archivedAt))
    .orderBy(asc(patients.createdAt));
}

export async function getDefaultPatient(): Promise<Patient | null> {
  const [defaultRow] = await db
    .select()
    .from(patients)
    .where(eq(patients.isDefault, true))
    .limit(1);

  if (defaultRow && !defaultRow.archivedAt) {
    return defaultRow;
  }

  const allActive = await getActivePatients();
  return allActive[0] ?? null;
}

export async function getPatientById(patientId: string): Promise<Patient | null> {
  const [row] = await db
    .select()
    .from(patients)
    .where(eq(patients.id, patientId))
    .limit(1);

  if (!row || row.archivedAt) {
    return null;
  }

  return row;
}
