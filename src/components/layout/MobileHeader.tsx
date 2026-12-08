import { ActionLink } from "@/components/ui/ActionLink";
import type { Patient } from "@/db/schema";
import { SettingsIcon } from "./NavIcons";
import { ProfileSwitcher } from "./ProfileSwitcher";
import { ThemeToggle } from "./ThemeToggle";

interface MobileHeaderProps {
  patients: Patient[];
  activePatient: Patient | null;
}

export function MobileHeader({ patients, activePatient }: MobileHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between gap-2 border-b border-line bg-surface px-4 lg:hidden">
      <ProfileSwitcher
        patients={patients}
        activePatient={activePatient}
        variant="header"
      />

      <div className="flex items-center gap-2">
        <ThemeToggle compact />
        <ActionLink
          href="/settings"
          aria-label="Buka pengaturan dan anggota keluarga"
          spinnerPlacement="replace"
          spinnerClassName="h-5 w-5 text-accent"
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-muted active:bg-muted"
        >
          <SettingsIcon />
        </ActionLink>
      </div>
    </header>
  );
}
