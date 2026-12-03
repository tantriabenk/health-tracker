import { z } from "zod";
import { recordedAtField } from "./shared";

export const bpLogSchema = z
  .object({
    patientId: z.string().uuid("Profil keluarga tidak valid."),
    recordedAt: recordedAtField,
    sourceType: z.enum(["home", "clinic"]),
    facilityName: z.string().trim().max(120).optional(),
    systolic: z.coerce
      .number()
      .int("Sistolik harus berupa angka bulat.")
      .min(50, "Sistolik minimal 50 mmHg.")
      .max(300, "Sistolik maksimal 300 mmHg."),
    diastolic: z.coerce
      .number()
      .int("Diastolik harus berupa angka bulat.")
      .min(30, "Diastolik minimal 30 mmHg.")
      .max(200, "Diastolik maksimal 200 mmHg."),
    pulse: z
      .string()
      .trim()
      .optional()
      .transform((val) => (val === undefined || val === "" ? null : Number(val)))
      .refine((val) => val === null || (Number.isInteger(val) && val >= 30 && val <= 250), {
        message: "Nadi harus di antara 30 sampai 250 bpm.",
      }),
    armSide: z
      .enum(["left", "right", ""])
      .optional()
      .transform((val) => (val === "left" || val === "right" ? val : null)),
    notes: z.string().trim().max(500).optional(),
  })
  .refine((data) => data.systolic > data.diastolic, {
    message: "Angka sistolik (atas) harus lebih tinggi dari diastolik (bawah).",
    path: ["systolic"],
  });
