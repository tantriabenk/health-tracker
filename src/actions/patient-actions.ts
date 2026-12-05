"use server";

import { randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { getActivePatients, getPatientById } from "@/db/queries/patient-queries";
import { patients } from "@/db/schema";
import { ACTIVE_PATIENT_COOKIE } from "@/lib/active-patient";
import { requireAuth } from "@/lib/auth";
import {
  extractTargetOverrides,
  patientFormSchema,
} from "@/lib/validations/patient-schema";

export interface PatientActionResult {
  error: string | null;
}

async function setActivePatientCookie(patientId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_PATIENT_COOKIE, patientId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  });
}

export async function switchActivePatientAction(patientId: string): Promise<void> {
  await requireAuth();
  const patient = await getPatientById(patientId);
  if (!patient) return;

  await setActivePatientCookie(patient.id);
  revalidatePath("/", "layout");
}

export async function savePatientAction(
  _previousState: PatientActionResult,
  formData: FormData
): Promise<PatientActionResult> {
  await requireAuth();

  const patientId = formData.get("patientId");
  const isEdit = typeof patientId === "string" && patientId.length > 0;

  const parsed = patientFormSchema.safeParse({
    name: formData.get("name"),
    relationship: formData.get("relationship") || undefined,
    birthYear: formData.get("birthYear") || undefined,
    enabledModules: formData.getAll("enabledModules"),
    fastingGlucoseMax: formData.get("fastingGlucoseMax") || undefined,
    postMealGlucoseMax: formData.get("postMealGlucoseMax") || undefined,
    systolicMax: formData.get("systolicMax") || undefined,
    diastolicMax: formData.get("diastolicMax") || undefined,
    potassiumMax: formData.get("potassiumMax") || undefined,
    hemoglobinMin: formData.get("hemoglobinMin") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data profil keluarga belum valid.",
    };
  }

  const data = parsed.data;
  const targetOverrides = extractTargetOverrides(data);

  if (isEdit) {
    await db
      .update(patients)
      .set({
        name: data.name,
        relationship: data.relationship,
        birthYear: data.birthYear,
        enabledModules: data.enabledModules,
        targetOverrides,
        updatedAt: new Date(),
      })
      .where(eq(patients.id, patientId));

    revalidatePath("/", "layout");
    redirect("/settings?saved=updated");
  }

  const existing = await getActivePatients();
  const [created] = await db
    .insert(patients)
    .values({
      name: data.name,
      relationship: data.relationship,
      birthYear: data.birthYear,
      enabledModules: data.enabledModules,
      targetOverrides,
      isDefault: existing.length === 0,
    })
    .returning();

  await setActivePatientCookie(created.id);
  revalidatePath("/", "layout");
  redirect("/settings?saved=created");
}

export async function setDefaultPatientAction(patientId: string): Promise<void> {
  await requireAuth();
  const target = await getPatientById(patientId);
  if (!target) return;

  await db.update(patients).set({ isDefault: false });
  await db
    .update(patients)
    .set({ isDefault: true, updatedAt: new Date() })
    .where(eq(patients.id, target.id));

  revalidatePath("/", "layout");
}

export async function archivePatientAction(patientId: string): Promise<void> {
  await requireAuth();
  const allActive = await getActivePatients();
  if (allActive.length <= 1) return;

  const target = allActive.find((item) => item.id === patientId);
  if (!target) return;

  await db
    .update(patients)
    .set({ archivedAt: new Date(), isDefault: false, updatedAt: new Date() })
    .where(eq(patients.id, target.id));

  const fallback = allActive.find((item) => item.id !== target.id);
  if (fallback) {
    if (target.isDefault) {
      await db
        .update(patients)
        .set({ isDefault: true, updatedAt: new Date() })
        .where(eq(patients.id, fallback.id));
    }
    await setActivePatientCookie(fallback.id);
  }

  revalidatePath("/", "layout");
}

function generateShareToken(): string {
  return randomBytes(24).toString("base64url");
}

export async function togglePatientShareAction(
  patientId: string,
  enabled: boolean
): Promise<void> {
  await requireAuth();
  const target = await getPatientById(patientId);
  if (!target) return;

  const shareToken = target.shareToken ?? (enabled ? generateShareToken() : null);

  await db
    .update(patients)
    .set({
      shareEnabled: enabled,
      shareToken,
      updatedAt: new Date(),
    })
    .where(eq(patients.id, target.id));

  revalidatePath("/settings");
  revalidatePath("/share");
}

export async function regeneratePatientShareTokenAction(
  patientId: string
): Promise<void> {
  await requireAuth();
  const target = await getPatientById(patientId);
  if (!target) return;

  await db
    .update(patients)
    .set({
      shareEnabled: true,
      shareToken: generateShareToken(),
      updatedAt: new Date(),
    })
    .where(eq(patients.id, target.id));

  revalidatePath("/settings");
  revalidatePath("/share");
}
