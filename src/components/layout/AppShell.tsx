import type { Patient } from "@/db/schema";
import { BottomNav } from "./BottomNav";
import { DesktopTopBar } from "./DesktopTopBar";
import { MobileHeader } from "./MobileHeader";
import { SidebarNav } from "./SidebarNav";

interface AppShellProps {
  patients: Patient[];
  activePatient: Patient | null;
  children: React.ReactNode;
}

export function AppShell({ patients, activePatient, children }: AppShellProps) {
  return (
    <div className="min-h-dvh w-full bg-canvas lg:flex">
      <SidebarNav patients={patients} activePatient={activePatient} />

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <MobileHeader patients={patients} activePatient={activePatient} />
        <DesktopTopBar activePatient={activePatient} />

        <main className="w-full flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-6">
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
