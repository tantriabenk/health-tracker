"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { kidneyLabLogs } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { kidneyLabLogSchema } from "@/lib/validations/kidney-lab-schema";
import { readLogId } from "@/lib/validations/shared";
import type { LogActionResult } from "./glucose-actions";

function formatNullable(value: number | null, decimals: number): string | null {
  return value === null ? null : value.toFixed(decimals);
}

export async function saveKidneyLabLogAction(
  _previousState: LogActionResult,
  formData: FormData
): Promise<LogActionResult> {
  await requireAuth();

  const logId = readLogId(formData);
  const parsed = kidneyLabLogSchema.safeParse({
    patientId: formData.get("patientId"),
    recordedAt: formData.get("recordedAt"),
    sourceType: formData.get("sourceType") || "clinic",
    facilityName: formData.get("facilityName") || undefined,
    creatinine: formData.get("creatinine") || undefined,
    urea: formData.get("urea") || undefined,
    egfr: formData.get("egfr") || undefined,
    uricAcid: formData.get("uricAcid") || undefined,
    potassium: formData.get("potassium") || undefined,
    sodium: formData.get("sodium") || undefined,
    chloride: formData.get("chloride") || undefined,
    hemoglobin: formData.get("hemoglobin") || undefined,
    urineProtein: formData.get("urineProtein") || undefined,
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data hasil lab belum valid.",
      success: false,
    };
  }

  const data = parsed.data;
  const values = {
    patientId: data.patientId,
    recordedAt: new Date(data.recordedAt),
    sourceType: data.sourceType,
    facilityName: data.sourceType === "clinic" ? data.facilityName || null : null,
    creatinine: formatNullable(data.creatinine, 2),
    urea: formatNullable(data.urea, 2),
    egfr: formatNullable(data.egfr, 1),
    uricAcid: formatNullable(data.uricAcid, 2),
    potassium: formatNullable(data.potassium, 2),
    sodium: formatNullable(data.sodium, 1),
    chloride: formatNullable(data.chloride, 1),
    hemoglobin: formatNullable(data.hemoglobin, 1),
    urineProtein: data.urineProtein,
    notes: data.notes || null,
  };

  if (logId) {
    await db
      .update(kidneyLabLogs)
      .set(values)
      .where(and(eq(kidneyLabLogs.id, logId), eq(kidneyLabLogs.patientId, data.patientId)));
    revalidatePath("/", "layout");
    redirect("/history?updated=1");
  }

  await db.insert(kidneyLabLogs).values(values);
  revalidatePath("/", "layout");
  return {
    error: null,
    success: true,
    savedMessage: "Hasil lab ginjal & darah tersimpan.",
  };
}
