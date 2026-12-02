import type {
  BloodGlucoseLog,
  BloodPressureLog,
  HealthModule,
  KidneyLabLog,
  TargetOverrides,
  WeightLog,
} from "@/db/schema";
import { BpSummaryCard } from "./BpSummaryCard";
import { GlucoseSummaryCard } from "./GlucoseSummaryCard";
import { KidneyLabSummaryCard } from "./KidneyLabSummaryCard";
import { WeightSummaryCard } from "./WeightSummaryCard";

interface VitalsOverviewGridProps {
  enabledModules: HealthModule[];
  targetOverrides?: TargetOverrides | null;
  latestGlucose: BloodGlucoseLog | null;
  latestBp: BloodPressureLog | null;
  latestKidneyLab: KidneyLabLog | null;
  previousKidneyLab: KidneyLabLog | null;
  latestWeight: WeightLog | null;
  previousWeight: WeightLog | null;
}

export function VitalsOverviewGrid({
  enabledModules,
  targetOverrides,
  latestGlucose,
  latestBp,
  latestKidneyLab,
  previousKidneyLab,
  latestWeight,
  previousWeight,
}: VitalsOverviewGridProps) {
  const show = (mod: HealthModule) =>
    enabledModules.length === 0 || enabledModules.includes(mod);

  return (
    <section aria-label="Ringkasan pemeriksaan terakhir" className="space-y-2.5">
      <h2 className="text-sm font-semibold text-ink-muted">Hasil Pemeriksaan Terakhir</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {show("glucose") ? (
          <GlucoseSummaryCard log={latestGlucose} targetOverrides={targetOverrides} />
        ) : null}
        {show("bp") ? (
          <BpSummaryCard log={latestBp} targetOverrides={targetOverrides} />
        ) : null}
        {show("weight") ? (
          <WeightSummaryCard log={latestWeight} previousLog={previousWeight} />
        ) : null}
        {show("kidney") ? (
          <KidneyLabSummaryCard
            log={latestKidneyLab}
            previousLog={previousKidneyLab}
            targetOverrides={targetOverrides}
          />
        ) : null}
      </div>
    </section>
  );
}
