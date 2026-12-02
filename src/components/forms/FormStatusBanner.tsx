import Link from "next/link";
import type { LogActionResult } from "@/actions/glucose-actions";

interface FormStatusBannerProps {
  state: LogActionResult;
}

export function FormStatusBanner({ state }: FormStatusBannerProps) {
  if (state.error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 px-4 py-3 text-sm font-medium"
        style={{
          backgroundColor: "var(--status-critical-bg)",
          color: "var(--status-critical-text)",
        }}
      >
        {state.error}
      </div>
    );
  }

  if (state.success && state.savedMessage) {
    return (
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 px-4 py-3 text-sm font-medium"
        style={{
          backgroundColor: "var(--status-normal-bg)",
          color: "var(--status-normal-text)",
        }}
      >
        <span>{state.savedMessage}</span>
        <Link href="/" className="font-semibold underline underline-offset-4">
          Lihat Beranda
        </Link>
      </div>
    );
  }

  return null;
}
