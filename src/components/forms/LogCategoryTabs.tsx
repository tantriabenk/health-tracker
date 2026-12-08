import { ActionLink } from "@/components/ui/ActionLink";
import type { HealthModule, Patient } from "@/db/schema";

interface LogCategoryTabsProps {
  activeType: HealthModule;
  patient: Patient;
}

const MODULE_META: Record<HealthModule, { label: string; href: string }> = {
  glucose: { label: "Gula Darah", href: "/log/glucose" },
  bp: { label: "Tensi & Nadi", href: "/log/bp" },
  weight: { label: "Berat Badan", href: "/log/weight" },
  kidney: { label: "Lab Ginjal", href: "/log/kidney" },
};

export function LogCategoryTabs({ activeType, patient }: LogCategoryTabsProps) {
  const modules: HealthModule[] =
    patient.enabledModules.length > 0
      ? patient.enabledModules
      : ["glucose", "bp", "weight", "kidney"];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm">
        <span className="text-ink-muted">
          Mencatat untuk: <strong className="font-semibold text-ink">{patient.name}</strong>
        </span>
        <ActionLink
          href="/settings"
          className="inline-flex min-h-9 items-center rounded-md px-1.5 text-xs font-semibold text-accent underline-offset-4 hover:underline active:bg-muted"
        >
          Kelola Profil
        </ActionLink>
      </div>

      <nav aria-label="Kategori pencatatan" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {modules.map((mod) => {
          const item = MODULE_META[mod];
          const isActive = mod === activeType;
          return (
            <ActionLink
              key={mod}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-11 items-center justify-center rounded-lg border px-3 py-2 text-center text-sm font-semibold ${
                isActive
                  ? "border-accent bg-accent text-accent-ink"
                  : "border-line bg-surface text-ink hover:bg-muted active:bg-muted"
              }`}
            >
              {item.label}
            </ActionLink>
          );
        })}
      </nav>
    </div>
  );
}
