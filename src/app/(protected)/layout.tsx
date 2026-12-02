import { AppShell } from "@/components/layout/AppShell";
import { resolveActivePatient } from "@/lib/active-patient";
import { requireAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireAuth();
  const { activePatient, patients } = await resolveActivePatient();

  return (
    <AppShell patients={patients} activePatient={activePatient}>
      {children}
    </AppShell>
  );
}
