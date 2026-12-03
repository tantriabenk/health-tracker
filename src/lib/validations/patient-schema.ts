import { z } from "zod";
import type { HealthModule, TargetOverrides } from "@/db/schema";

const VALID_MODULES: HealthModule[] = ["glucose", "bp", "weight", "kidney"];

const optionalBound = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .optional()
    .transform((val) => (val === undefined || val === "" ? undefined : Number(val.replace(",", "."))))
    .refine((val) => val === undefined || (!Number.isNaN(val) && val >= min && val <= max), {
      message: `${label} harus di antara ${min} sampai ${max}.`,
    });

export const patientFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama anggota keluarga wajib diisi.")
    .max(60, "Nama maksimal 60 karakter."),
  relationship: z
    .string()
    .trim()
    .max(40, "Hubungan maksimal 40 karakter.")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  birthYear: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val === undefined || val === "" ? null : Number(val)))
    .refine(
      (val) =>
        val === null || (Number.isInteger(val) && val >= 1900 && val <= new Date().getFullYear()),
      { message: "Tahun lahir tidak valid." }
    ),
  enabledModules: z
    .array(z.enum(["glucose", "bp", "weight", "kidney"]))
    .min(1, "Pilih minimal satu modul pemantauan.")
    .transform((list) => VALID_MODULES.filter((m) => list.includes(m))),
  fastingGlucoseMax: optionalBound(80, 220, "Target gula puasa maks"),
  postMealGlucoseMax: optionalBound(110, 300, "Target gula setelah makan maks"),
  systolicMax: optionalBound(100, 170, "Target sistolik maks"),
  diastolicMax: optionalBound(60, 110, "Target diastolik maks"),
  potassiumMax: optionalBound(4.0, 6.0, "Target kalium maks"),
  hemoglobinMin: optionalBound(7.0, 14.0, "Target Hb min"),
});

export function extractTargetOverrides(
  data: z.infer<typeof patientFormSchema>
): TargetOverrides | null {
  const overrides: TargetOverrides = {};
  if (data.fastingGlucoseMax !== undefined) overrides.fastingGlucoseMax = data.fastingGlucoseMax;
  if (data.postMealGlucoseMax !== undefined) overrides.postMealGlucoseMax = data.postMealGlucoseMax;
  if (data.systolicMax !== undefined) overrides.systolicMax = data.systolicMax;
  if (data.diastolicMax !== undefined) overrides.diastolicMax = data.diastolicMax;
  if (data.potassiumMax !== undefined) overrides.potassiumMax = data.potassiumMax;
  if (data.hemoglobinMin !== undefined) overrides.hemoglobinMin = data.hemoglobinMin;

  return Object.keys(overrides).length > 0 ? overrides : null;
}
