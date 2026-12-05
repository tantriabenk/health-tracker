import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export type HealthModule = "glucose" | "bp" | "weight" | "kidney";
export type CheckupSource = "home" | "clinic";
export type GlucoseContext =
  | "fasting"
  | "pre_meal"
  | "post_meal_2h"
  | "random"
  | "bedtime";
export type EdemaLevel = "none" | "mild" | "moderate";
export type ArmSide = "left" | "right";

export interface TargetOverrides {
  fastingGlucoseMax?: number;
  postMealGlucoseMax?: number;
  systolicMax?: number;
  diastolicMax?: number;
  potassiumMax?: number;
  hemoglobinMin?: number;
}

export const patients = pgTable("patients", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  relationship: text("relationship"),
  birthYear: integer("birth_year"),
  enabledModules: jsonb("enabled_modules")
    .$type<HealthModule[]>()
    .notNull()
    .default(["glucose", "bp", "weight", "kidney"]),
  targetOverrides: jsonb("target_overrides").$type<TargetOverrides | null>(),
  isDefault: boolean("is_default").notNull().default(false),
  shareEnabled: boolean("share_enabled").notNull().default(false),
  shareToken: text("share_token"),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const bloodGlucoseLogs = pgTable(
  "blood_glucose_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    patientId: uuid("patient_id")
      .notNull()
      .references(() => patients.id, { onDelete: "restrict" }),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull(),
    sourceType: text("source_type").$type<CheckupSource>().notNull().default("home"),
    facilityName: text("facility_name"),
    valueMgDl: integer("value_mg_dl").notNull(),
    readingContext: text("reading_context").$type<GlucoseContext>().notNull(),
    hba1c: numeric("hba1c", { precision: 4, scale: 2 }),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("glucose_patient_recorded_idx").on(table.patientId, table.recordedAt)]
);

export const bloodPressureLogs = pgTable(
  "blood_pressure_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    patientId: uuid("patient_id")
      .notNull()
      .references(() => patients.id, { onDelete: "restrict" }),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull(),
    sourceType: text("source_type").$type<CheckupSource>().notNull().default("home"),
    facilityName: text("facility_name"),
    systolic: integer("systolic").notNull(),
    diastolic: integer("diastolic").notNull(),
    pulse: integer("pulse"),
    armSide: text("arm_side").$type<ArmSide | null>(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("bp_patient_recorded_idx").on(table.patientId, table.recordedAt)]
);

export const kidneyLabLogs = pgTable(
  "kidney_lab_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    patientId: uuid("patient_id")
      .notNull()
      .references(() => patients.id, { onDelete: "restrict" }),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull(),
    sourceType: text("source_type").$type<CheckupSource>().notNull().default("clinic"),
    facilityName: text("facility_name"),
    creatinine: numeric("creatinine", { precision: 5, scale: 2 }),
    urea: numeric("urea", { precision: 6, scale: 2 }),
    egfr: numeric("egfr", { precision: 5, scale: 1 }),
    uricAcid: numeric("uric_acid", { precision: 4, scale: 2 }),
    potassium: numeric("potassium", { precision: 4, scale: 2 }),
    sodium: numeric("sodium", { precision: 5, scale: 1 }),
    chloride: numeric("chloride", { precision: 5, scale: 1 }),
    hemoglobin: numeric("hemoglobin", { precision: 4, scale: 1 }),
    urineProtein: text("urine_protein"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("kidney_patient_recorded_idx").on(table.patientId, table.recordedAt)]
);

export const weightLogs = pgTable(
  "weight_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    patientId: uuid("patient_id")
      .notNull()
      .references(() => patients.id, { onDelete: "restrict" }),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull(),
    sourceType: text("source_type").$type<CheckupSource>().notNull().default("home"),
    facilityName: text("facility_name"),
    weightKg: numeric("weight_kg", { precision: 5, scale: 2 }).notNull(),
    edemaLevel: text("edema_level").$type<EdemaLevel>().notNull().default("none"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("weight_patient_recorded_idx").on(table.patientId, table.recordedAt)]
);

export type Patient = typeof patients.$inferSelect;
export type NewPatient = typeof patients.$inferInsert;
export type BloodGlucoseLog = typeof bloodGlucoseLogs.$inferSelect;
export type BloodPressureLog = typeof bloodPressureLogs.$inferSelect;
export type KidneyLabLog = typeof kidneyLabLogs.$inferSelect;
export type WeightLog = typeof weightLogs.$inferSelect;
