import type { GlucoseContext, TargetOverrides } from "@/db/schema";

export type ClinicalLevel = "normal" | "warning" | "critical";

export interface ClinicalStatus {
  level: ClinicalLevel;
  label: string;
}

export function evaluateGlucoseStatus(
  valueMgDl: number,
  context: GlucoseContext,
  overrides?: TargetOverrides | null
): ClinicalStatus {
  if (valueMgDl < 70) {
    return { level: "critical", label: "Hipoglikemia (Rendah)" };
  }

  if (context === "fasting" || context === "pre_meal") {
    const targetMax = overrides?.fastingGlucoseMax ?? 130;
    if (valueMgDl <= targetMax) {
      return { level: "normal", label: "Terkendali" };
    }
    if (valueMgDl <= 180) {
      return { level: "warning", label: "Waspada" };
    }
    return { level: "critical", label: "Tinggi" };
  }

  if (context === "bedtime") {
    if (valueMgDl < 90) {
      return { level: "warning", label: "Agak Rendah" };
    }
    if (valueMgDl <= 150) {
      return { level: "normal", label: "Terkendali" };
    }
    if (valueMgDl <= 200) {
      return { level: "warning", label: "Waspada" };
    }
    return { level: "critical", label: "Tinggi" };
  }

  if (context === "random") {
    if (valueMgDl < 200) {
      return { level: "normal", label: "Terkendali" };
    }
    if (valueMgDl <= 250) {
      return { level: "warning", label: "Waspada" };
    }
    return { level: "critical", label: "Tinggi" };
  }

  // post_meal_2h
  const targetMax = overrides?.postMealGlucoseMax ?? 180;
  if (valueMgDl <= targetMax) {
    return { level: "normal", label: "Terkendali" };
  }
  if (valueMgDl <= 250) {
    return { level: "warning", label: "Waspada" };
  }
  return { level: "critical", label: "Tinggi" };
}

export function evaluateBpStatus(
  systolic: number,
  diastolic: number,
  overrides?: TargetOverrides | null
): ClinicalStatus {
  if (systolic < 90 || diastolic < 60) {
    return { level: "critical", label: "Rendah (Hipotensi)" };
  }
  if (systolic >= 180 || diastolic >= 120) {
    return { level: "critical", label: "Sangat Tinggi" };
  }

  const maxSys = overrides?.systolicMax ?? 130;
  const maxDia = overrides?.diastolicMax ?? 80;

  if (systolic < maxSys && diastolic < maxDia) {
    return { level: "normal", label: "Terkendali" };
  }
  if (systolic < 140 && diastolic < 90) {
    return { level: "warning", label: "Waspada" };
  }
  return { level: "critical", label: "Tinggi" };
}

export function evaluatePotassiumStatus(
  value: number,
  overrides?: TargetOverrides | null
): ClinicalStatus {
  const maxNormal = overrides?.potassiumMax ?? 5.0;
  if (value < 3.5) {
    return { level: "critical", label: "Kalium Rendah" };
  }
  if (value <= maxNormal) {
    return { level: "normal", label: "Normal" };
  }
  if (value <= 5.5) {
    return { level: "warning", label: "Batas Atas" };
  }
  return { level: "critical", label: "Kalium Tinggi" };
}

export function evaluateHemoglobinStatus(
  value: number,
  overrides?: TargetOverrides | null
): ClinicalStatus {
  const minTarget = overrides?.hemoglobinMin ?? 10.5;
  if (value < 9.5) {
    return { level: "critical", label: "Anemia" };
  }
  if (value < minTarget) {
    return { level: "warning", label: "Agak Rendah" };
  }
  return { level: "normal", label: "Cukup" };
}

export function formatDelta(
  current: number | string | null | undefined,
  previous: number | string | null | undefined,
  decimals = 1
): string | null {
  if (current == null || previous == null) {
    return null;
  }
  const currNum = Number(current);
  const prevNum = Number(previous);
  if (Number.isNaN(currNum) || Number.isNaN(prevNum)) {
    return null;
  }
  const diff = currNum - prevNum;
  if (Math.abs(diff) < 0.005) {
    return "Stabil";
  }
  const arrow = diff > 0 ? "Naik" : "Turun";
  return `${arrow} ${Math.abs(diff).toFixed(decimals)}`;
}
