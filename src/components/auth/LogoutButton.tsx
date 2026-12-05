"use client";

import { useFormStatus } from "react-dom";
import { logoutAction } from "@/actions/auth-actions";

function LogoutIcon({ pending }: { pending: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-5 w-5 transition-transform duration-200 ${
        pending ? "animate-pulse" : "group-hover:translate-x-0.5"
      }`}
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

function SubmitLogoutButton() {
  const { pending } = useFormStatus();
  const label = pending ? "Sedang keluar..." : "Keluar";

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={label}
      title={label}
      className="group inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-red-300 hover:bg-muted hover:text-red-600 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:hover:border-red-800 dark:hover:text-red-400"
    >
      <LogoutIcon pending={pending} />
      <span className="sr-only">{label}</span>
    </button>
  );
}

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <SubmitLogoutButton />
    </form>
  );
}
