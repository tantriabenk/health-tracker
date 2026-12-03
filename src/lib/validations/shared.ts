import { z } from "zod";

export function readLogId(formData: FormData): string | null {
  const raw = formData.get("logId");
  if (typeof raw !== "string" || raw.length === 0) {
    return null;
  }
  return z.string().uuid().safeParse(raw).success ? raw : null;
}

export const recordedAtField = z
  .string()
  .min(1, "Waktu pemeriksaan wajib diisi.")
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Waktu pemeriksaan tidak valid.",
  });
