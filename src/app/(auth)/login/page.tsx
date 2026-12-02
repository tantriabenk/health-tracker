import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Masuk | Catatan Kesehatan Keluarga",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center px-4 py-10 sm:px-6">
      <div className="w-full max-w-sm space-y-6">
        <header className="space-y-3">
          <div
            aria-hidden="true"
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent font-mono text-base font-medium text-accent-ink"
          >
            CK
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              Catatan Kesehatan
            </h1>
            <p className="text-sm text-ink-muted">
              Akses khusus keluarga. Sesi masuk berlaku selama 60 hari pada perangkat ini.
            </p>
          </div>
        </header>

        <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
          <LoginForm />
        </section>
      </div>
    </main>
  );
}
