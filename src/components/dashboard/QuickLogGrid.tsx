import { ActionLink } from "@/components/ui/ActionLink";
import { Spinner } from "@/components/ui/Spinner";
import type { HealthModule } from "@/db/schema";

interface QuickLogGridProps {
  enabledModules: HealthModule[];
}

const QUICK_ITEMS: Record<
  HealthModule,
  { href: string; title: string; subtitle: string }
> = {
  glucose: {
    href: "/log/glucose",
    title: "+ Catat Gula Darah",
    subtitle: "Puasa, setelah makan, sewaktu",
  },
  bp: {
    href: "/log/bp",
    title: "+ Catat Tensi & Nadi",
    subtitle: "Sistolik, diastolik, pulse",
  },
  weight: {
    href: "/log/weight",
    title: "+ Catat Berat Badan",
    subtitle: "Berat (kg) & kondisi bengkak",
  },
  kidney: {
    href: "/log/kidney",
    title: "+ Catat Lab Ginjal",
    subtitle: "Kreatinin, eGFR, Kalium, Hb",
  },
};

export function QuickLogGrid({ enabledModules }: QuickLogGridProps) {
  const modules: HealthModule[] =
    enabledModules.length > 0 ? enabledModules : ["glucose", "bp", "weight", "kidney"];

  return (
    <section aria-label="Pencatatan cepat" className="space-y-2.5">
      <h2 className="text-sm font-semibold text-ink-muted">Pencatatan Cepat</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {modules.map((mod) => {
          const item = QUICK_ITEMS[mod];
          return (
            <ActionLink
              key={mod}
              href={item.href}
              pendingChildren={
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block text-sm font-semibold text-accent">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-ink-muted">Membuka formulir...</span>
                  </div>
                  <Spinner className="h-4 w-4 text-accent" />
                </div>
              }
              className="flex min-h-[76px] flex-col justify-center rounded-xl border border-line bg-surface px-4 py-3.5 hover:border-accent hover:bg-muted/60 active:border-accent active:bg-muted"
            >
              <span className="text-sm font-semibold text-accent">{item.title}</span>
              <span className="mt-0.5 text-xs text-ink-muted">{item.subtitle}</span>
            </ActionLink>
          );
        })}
      </div>
    </section>
  );
}
