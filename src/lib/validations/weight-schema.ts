import { z } from "zod";
import { recordedAtField } from "./shared";

export const weightLogSchema = z.object({
  patientId: z.string().uuid("Profil keluarga tidak valid."),
  recordedAt: recordedAtField,
  sourceType: z.enum(["home", "clinic"]),
  facilityName: z.string().trim().max(120).optional(),
  weightKg: z
    .string()
    .trim()
    .min(1, "Berat badan wajib diisi.")
    .transform((val) => Number(val.replace(",", ".")))
    .refine((val) => !Number.isNaN(val) && val >= 20 && val <= 250, {
      message: "Berat badan harus di antara 20 sampai 250 kg.",
    }),
  edemaLevel: z.enum(["none", "mild", "moderate"]).default("none"),
  notes: z.string().trim().max(500).optional(),
});
