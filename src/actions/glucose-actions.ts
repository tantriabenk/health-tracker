"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { bloodGlucoseLogs } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { glucoseLogSchema } from "@/lib/validations/glucose-schema";

export interface LogActionResult {
  error: string | null;
  success: boolean;
  savedMessage?: string;
}

export async function createGlucoseLogAction(
  _previousState: LogActionResult,
  formData: FormData
): Promise<LogActionResult> {
  await requireAuth();

  const parsed = glucoseLogSchema.safeParse({
    patientId: formData.get("patientId"),
    recordedAt: formData.get("recordedAt"),
    sourceType: formData.get("sourceType"),
    facilityName: formData.get("facilityName") || undefined,
    valueMgDl: formData.get("valueMgDl"),
    readingContext: formData.get("readingContext"),
    hba1c: formData.get("hba1c") || undefined,
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data gula darah belum valid.",
      success: false,
    };
  }

  const data = parsed.data;
  await db.insert(bloodGlucoseLogs).values({
    patientId: data.patientId,
    recordedAt: new Date(data.recordedAt),
    sourceType: data.sourceType,
    facilityName: data.sourceType === "clinic" ? (data.facilityName || null) : null,
    valueMgDl: data.valueMgDl,
    readingContext: data.readingContext,
    hba1c: data.hba1c !== null ? data.hba1c.toFixed(2) : null,
    notes: data.notes || null,
  });

  revalidatePath("/", "layout");
  return {
    error: null,
    success: true,
    savedMessage: `Gula darah ${data.valueMgDl} mg/dL tersimpan.`,
  };
}
