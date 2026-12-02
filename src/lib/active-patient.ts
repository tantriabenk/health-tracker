import { cookies } from "next/headers";
import { getActivePatients, getDefaultPatient, getPatientById } from "@/db/queries/patient-queries";
import type { Patient } from "@/db/schema";

export const ACTIVE_PATIENT_COOKIE = "ht_active_patient";

export async function resolveActivePatient(): Promise<{
  activePatient: Patient | null;
  patients: Patient[];
}> {
  const [cookieStore, allPatients] = await Promise.all([
    cookies(),
    getActivePatients(),
  ]);

  const savedId = cookieStore.get(ACTIVE_PATIENT_COOKIE)?.value;
  if (savedId) {
    const matched = allPatients.find((item) => item.id === savedId);
    if (matched) {
      return { activePatient: matched, patients: allPatients };
    }

    const fetched = await getPatientById(savedId);
    if (fetched) {
      return { activePatient: fetched, patients: allPatients };
    }
  }

  const defaultPatient =
    allPatients.find((item) => item.isDefault) ?? (await getDefaultPatient());

  return {
    activePatient: defaultPatient,
    patients: allPatients,
  };
}
