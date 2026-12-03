"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import {
  bloodGlucoseLogs,
  bloodPressureLogs,
  kidneyLabLogs,
  weightLogs,
  type HealthModule,
} from "@/db/schema";
import { requireAuth } from "@/lib/auth";

export interface DeleteLogResult {
  error: string | null;
}

export async function deleteLogAction(
  kind: HealthModule,
  logId: string
): Promise<DeleteLogResult> {
  await requireAuth();

  if (!z.string().uuid().safeParse(logId).success) {
    return { error: "Catatan tidak ditemukan." };
  }

  switch (kind) {
    case "glucose":
      await db.delete(bloodGlucoseLogs).where(eq(bloodGlucoseLogs.id, logId));
      break;
    case "bp":
      await db.delete(bloodPressureLogs).where(eq(bloodPressureLogs.id, logId));
      break;
    case "weight":
      await db.delete(weightLogs).where(eq(weightLogs.id, logId));
      break;
    case "kidney":
      await db.delete(kidneyLabLogs).where(eq(kidneyLabLogs.id, logId));
      break;
    default:
      return { error: "Jenis catatan tidak dikenal." };
  }

  revalidatePath("/", "layout");
  return { error: null };
}
