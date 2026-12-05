import { timingSafeEqual } from "crypto";
import { asc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { patients, type Patient } from "@/db/schema";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function tokensMatch(expected: string, provided: string): boolean {
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, providedBuf);
}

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
  if (!UUID_REGEX.test(patientId)) {
    return null;
  }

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

export async function getSharedPatient(
  profileId: string | undefined,
  shareKey: string | undefined
): Promise<Patient | null> {
  if (!profileId || !shareKey || !UUID_REGEX.test(profileId)) {
    return null;
  }

  const [row] = await db
    .select()
    .from(patients)
    .where(eq(patients.id, profileId))
    .limit(1);

  if (!row || row.archivedAt || !row.shareEnabled || !row.shareToken) {
    return null;
  }

  if (!tokensMatch(row.shareToken, shareKey)) {
    return null;
  }

  return row;
}
