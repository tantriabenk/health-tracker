import { z } from "zod";
import { recordedAtField } from "./shared";

const optionalLabValue = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .optional()
    .transform((val) => (val === undefined || val === "" ? null : Number(val.replace(",", "."))))
    .refine((val) => val === null || (!Number.isNaN(val) && val >= min && val <= max), {
      message: `${label} harus di antara ${min} sampai ${max}.`,
    });

export const kidneyLabLogSchema = z
  .object({
    patientId: z.string().uuid("Profil keluarga tidak valid."),
    recordedAt: recordedAtField,
    sourceType: z.enum(["home", "clinic"]).default("clinic"),
    facilityName: z.string().trim().max(120).optional(),
    creatinine: optionalLabValue(0.1, 30, "Kreatinin"),
    urea: optionalLabValue(1, 400, "Ureum"),
    egfr: optionalLabValue(1, 200, "eGFR"),
    uricAcid: optionalLabValue(0.5, 25, "Asam Urat"),
    potassium: optionalLabValue(1.5, 10, "Kalium"),
    sodium: optionalLabValue(100, 180, "Natrium"),
    chloride: optionalLabValue(70, 140, "Klorida"),
    hemoglobin: optionalLabValue(2, 25, "Hemoglobin (Hb)"),
    urineProtein: z
      .string()
      .trim()
      .max(40)
      .optional()
      .transform((val) => (val && val.length > 0 ? val : null)),
    notes: z.string().trim().max(500).optional(),
  })
  .refine(
    (data) =>
      data.creatinine !== null ||
      data.urea !== null ||
      data.egfr !== null ||
      data.uricAcid !== null ||
      data.potassium !== null ||
      data.sodium !== null ||
      data.chloride !== null ||
      data.hemoglobin !== null ||
      data.urineProtein !== null,
    {
      message: "Isi minimal satu angka hasil lab sebelum menyimpan.",
    }
  );
