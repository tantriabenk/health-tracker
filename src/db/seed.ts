import "dotenv/config";
import { config as loadEnv } from "dotenv";
import { eq } from "drizzle-orm";
import { db } from "./index";
import {
  bloodGlucoseLogs,
  bloodPressureLogs,
  kidneyLabLogs,
  patients,
  weightLogs,
} from "./schema";

loadEnv({ path: ".env.local", override: true });

function daysAgo(days: number, hour: number, minute = 0): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date;
}

async function seed() {
  const existingDefault = await db
    .select()
    .from(patients)
    .where(eq(patients.isDefault, true))
    .limit(1);

  if (existingDefault.length > 0) {
    console.log("Seed skipped: default patient already exists.");
    return;
  }

  const [ibu] = await db
    .insert(patients)
    .values({
      name: "Ibu",
      relationship: "Ibu",
      birthYear: 1962,
      enabledModules: ["glucose", "bp", "weight", "kidney"],
      isDefault: true,
    })
    .returning();

  await db.insert(bloodGlucoseLogs).values([
    {
      patientId: ibu.id,
      recordedAt: daysAgo(6, 7, 15),
      sourceType: "home",
      valueMgDl: 124,
      readingContext: "fasting",
      notes: "Cek pagi sebelum sarapan, kondisi stabil.",
    },
    {
      patientId: ibu.id,
      recordedAt: daysAgo(4, 10, 0),
      sourceType: "home",
      valueMgDl: 172,
      readingContext: "post_meal_2h",
      notes: "2 jam setelah sarapan bubur oatmeal.",
    },
    {
      patientId: ibu.id,
      recordedAt: daysAgo(2, 7, 10),
      sourceType: "home",
      valueMgDl: 118,
      readingContext: "fasting",
      notes: "Sudah minum obat rutin malam sebelumnya.",
    },
    {
      patientId: ibu.id,
      recordedAt: daysAgo(0, 7, 20),
      sourceType: "home",
      valueMgDl: 115,
      readingContext: "fasting",
      notes: "Cek mandiri di rumah.",
    },
  ]);

  await db.insert(bloodPressureLogs).values([
    {
      patientId: ibu.id,
      recordedAt: daysAgo(6, 7, 20),
      sourceType: "home",
      systolic: 136,
      diastolic: 84,
      pulse: 78,
      armSide: "left",
      notes: "Bangun tidur sebelum obat pagi.",
    },
    {
      patientId: ibu.id,
      recordedAt: daysAgo(3, 19, 30),
      sourceType: "home",
      systolic: 132,
      diastolic: 80,
      pulse: 74,
      armSide: "left",
      notes: "Istirahat malam, tidak pusing.",
    },
    {
      patientId: ibu.id,
      recordedAt: daysAgo(1, 9, 15),
      sourceType: "clinic",
      facilityName: "Poli Penyakit Dalam RS",
      systolic: 138,
      diastolic: 82,
      pulse: 80,
      armSide: "left",
      notes: "Kontrol rutin bulanan.",
    },
    {
      patientId: ibu.id,
      recordedAt: daysAgo(0, 7, 25),
      sourceType: "home",
      systolic: 128,
      diastolic: 78,
      pulse: 75,
      armSide: "left",
      notes: "Sudah minum obat pagi.",
    },
  ]);

  await db.insert(kidneyLabLogs).values([
    {
      patientId: ibu.id,
      recordedAt: daysAgo(45, 9, 0),
      sourceType: "clinic",
      facilityName: "Lab RS Kontrol",
      creatinine: "2.10",
      urea: "62.00",
      egfr: "28.0",
      uricAcid: "6.80",
      potassium: "4.80",
      sodium: "139.0",
      chloride: "103.0",
      hemoglobin: "10.6",
      urineProtein: "+1",
      notes: "Kontrol lab bulan sebelumnya.",
    },
    {
      patientId: ibu.id,
      recordedAt: daysAgo(10, 9, 30),
      sourceType: "clinic",
      facilityName: "Lab RS Kontrol",
      creatinine: "1.90",
      urea: "56.00",
      egfr: "31.0",
      uricAcid: "6.20",
      potassium: "4.50",
      sodium: "140.0",
      chloride: "102.0",
      hemoglobin: "11.1",
      urineProtein: "+1",
      notes: "Kreatinin membaik, kalium dalam batas aman.",
    },
  ]);

  await db.insert(weightLogs).values([
    {
      patientId: ibu.id,
      recordedAt: daysAgo(7, 7, 0),
      sourceType: "home",
      weightKg: "54.60",
      edemaLevel: "none",
      notes: "Timbang pagi sebelum makan.",
    },
    {
      patientId: ibu.id,
      recordedAt: daysAgo(0, 7, 15),
      sourceType: "home",
      weightKg: "54.20",
      edemaLevel: "none",
      notes: "Berat stabil, kaki tidak bengkak.",
    },
  ]);

  console.log("Seed completed: created default profile 'Ibu' with sample logs.");
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
