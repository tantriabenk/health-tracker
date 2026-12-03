"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { bloodGlucoseLogs } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { glucoseLogSchema } from "@/lib/validations/glucose-schema";
import { readLogId } from "@/lib/validations/shared";

export interface LogActionResult {
  error: string | null;
  success: boolean;
  savedMessage?: string;
}

export async function saveGlucoseLogAction(
  _previousState: LogActionResult,
  formData: FormData
): Promise<LogActionResult> {
  await requireAuth();

  const logId = readLogId(formData);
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
  const values = {
    patientId: data.patientId,
    recordedAt: new Date(data.recordedAt),
    sourceType: data.sourceType,
    facilityName: data.sourceType === "clinic" ? data.facilityName || null : null,
    valueMgDl: data.valueMgDl,
    readingContext: data.readingContext,
    hba1c: data.hba1c !== null ? data.hba1c.toFixed(2) : null,
    notes: data.notes || null,
  };

  if (logId) {
    await db
      .update(bloodGlucoseLogs)
      .set(values)
      .where(and(eq(bloodGlucoseLogs.id, logId), eq(bloodGlucoseLogs.patientId, data.patientId)));
    revalidatePath("/", "layout");
    redirect("/history?updated=1");
  }

  await db.insert(bloodGlucoseLogs).values(values);
  revalidatePath("/", "layout");
  return {
    error: null,
    success: true,
    savedMessage: `Gula darah ${data.valueMgDl} mg/dL tersimpan.`,
  };
}
