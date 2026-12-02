"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { bloodPressureLogs } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { bpLogSchema } from "@/lib/validations/bp-schema";
import type { LogActionResult } from "./glucose-actions";

export async function createBpLogAction(
  _previousState: LogActionResult,
  formData: FormData
): Promise<LogActionResult> {
  await requireAuth();

  const parsed = bpLogSchema.safeParse({
    patientId: formData.get("patientId"),
    recordedAt: formData.get("recordedAt"),
    sourceType: formData.get("sourceType"),
    facilityName: formData.get("facilityName") || undefined,
    systolic: formData.get("systolic"),
    diastolic: formData.get("diastolic"),
    pulse: formData.get("pulse") || undefined,
    armSide: formData.get("armSide") || undefined,
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data tensi belum valid.",
      success: false,
    };
  }

  const data = parsed.data;
  await db.insert(bloodPressureLogs).values({
    patientId: data.patientId,
    recordedAt: new Date(data.recordedAt),
    sourceType: data.sourceType,
    facilityName: data.sourceType === "clinic" ? (data.facilityName || null) : null,
    systolic: data.systolic,
    diastolic: data.diastolic,
    pulse: data.pulse,
    armSide: data.armSide,
    notes: data.notes || null,
  });

  revalidatePath("/", "layout");
  return {
    error: null,
    success: true,
    savedMessage: `Tensi ${data.systolic}/${data.diastolic} mmHg tersimpan.`,
  };
}
