import { z } from "zod";
import { recordedAtField } from "./shared";

const optionalDecimal = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .optional()
    .transform((val) => (val === undefined || val === "" ? null : Number(val.replace(",", "."))))
    .refine((val) => val === null || (!Number.isNaN(val) && val >= min && val <= max), {
      message: `${label} harus di antara ${min} sampai ${max}.`,
    });

export const glucoseLogSchema = z.object({
  patientId: z.string().uuid("Profil keluarga tidak valid."),
  recordedAt: recordedAtField,
  sourceType: z.enum(["home", "clinic"]),
  facilityName: z.string().trim().max(120).optional(),
  valueMgDl: z.coerce
    .number()
    .int("Gula darah harus berupa angka bulat.")
    .min(20, "Nilai gula darah minimal 20 mg/dL.")
    .max(900, "Nilai gula darah maksimal 900 mg/dL."),
  readingContext: z.enum(["fasting", "pre_meal", "post_meal_2h", "random", "bedtime"]),
  hba1c: optionalDecimal(3, 20, "HbA1c"),
  notes: z.string().trim().max(500).optional(),
});
