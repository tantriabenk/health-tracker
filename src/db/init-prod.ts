import { config as loadEnv } from "dotenv";
import { db } from "./index";
import { patients } from "./schema";

// Keep explicit CLI env vars (e.g. Neon DATABASE_URL) ahead of .env.local defaults.
loadEnv({ path: ".env.local", override: false });

async function initProduction() {
  const existing = await db.select({ id: patients.id }).from(patients).limit(1);

  if (existing.length > 0) {
    console.log("Init skipped: patient profile already exists.");
    return;
  }

  await db.insert(patients).values({
    name: "Ibu",
    relationship: "Ibu",
    enabledModules: ["glucose", "bp", "weight", "kidney"],
    isDefault: true,
  });

  console.log("Init completed: created clean default profile 'Ibu' (0 sample logs).");
}

initProduction()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Production init failed:", error);
    process.exit(1);
  });
