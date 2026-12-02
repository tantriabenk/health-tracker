"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { weightLogs } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { weightLogSchema } from "@/lib/validations/weight-schema";
import type { LogActionResult } from "./glucose-actions";

export async function createWeightLogAction(
  _previousState: LogActionResult,
  formData: FormData
): Promise<LogActionResult> {
  await requireAuth();

  const parsed = weightLogSchema.safeParse({
    patientId: formData.get("patientId"),
    recordedAt: formData.get("recordedAt"),
    sourceType: formData.get("sourceType"),
    facilityName: formData.get("facilityName") || undefined,
    weightKg: formData.get("weightKg"),
    edemaLevel: formData.get("edemaLevel") || "none",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data berat badan belum valid.",
      success: false,
    };
  }

  const data = parsed.data;
  await db.insert(weightLogs).values({
    patientId: data.patientId,
    recordedAt: new Date(data.recordedAt),
    sourceType: data.sourceType,
    facilityName: data.sourceType === "clinic" ? (data.facilityName || null) : null,
    weightKg: data.weightKg.toFixed(2),
    edemaLevel: data.edemaLevel,
    notes: data.notes || null,
  });

  revalidatePath("/", "layout");
  return {
    error: null,
    success: true,
    savedMessage: `Berat badan ${data.weightKg.toFixed(1)} kg tersimpan.`,
  };
}
