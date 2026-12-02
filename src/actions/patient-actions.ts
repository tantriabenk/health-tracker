"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getPatientById } from "@/db/queries/patient-queries";
import { ACTIVE_PATIENT_COOKIE } from "@/lib/active-patient";
import { requireAuth } from "@/lib/auth";

export async function switchActivePatientAction(patientId: string): Promise<void> {
  await requireAuth();

  const patient = await getPatientById(patientId);
  if (!patient) {
    return;
  }

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_PATIENT_COOKIE, patient.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  });

  revalidatePath("/", "layout");
}
