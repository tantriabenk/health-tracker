"use client";

import { useFormStatus } from "react-dom";
import { logoutAction } from "@/actions/auth-actions";

function SubmitLogoutButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="h-11 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-muted active:opacity-90 disabled:opacity-60"
    >
      {pending ? "Keluar..." : "Keluar"}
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
