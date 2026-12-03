"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { deleteLogAction } from "@/actions/log-delete-actions";
import type { HealthModule } from "@/db/schema";

interface DeleteLogButtonProps {
  kind: HealthModule;
  logId: string;
  summaryText: string;
}

export function DeleteLogButton({ kind, logId, summaryText }: DeleteLogButtonProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, isPending]);

  function handleConfirmDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteLogAction(kind, logId);
      if (result.error) {
        setError(result.error);
      } else {
        setOpen(false);
      }
    });
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-10 items-center rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink-muted hover:border-red-300 hover:bg-muted hover:text-ink"
      >
        Hapus
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!isPending) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`delete-title-${logId}`}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-sm space-y-4 rounded-xl border border-line bg-surface p-5 shadow-lg"
          >
            <div className="space-y-1.5">
              <h3 id={`delete-title-${logId}`} className="text-base font-semibold text-ink">
                Hapus catatan ini?
              </h3>
              <p className="text-sm text-ink-muted">
                Catatan <strong className="text-ink">{summaryText}</strong> akan dihapus permanen dari riwayat.
              </p>
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded-lg px-3 py-2 text-xs font-medium"
                style={{
                  backgroundColor: "var(--status-critical-bg)",
                  color: "var(--status-critical-text)",
                }}
              >
                {error}
              </p>
            ) : null}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className="h-11 rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-muted disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmDelete}
                className="h-11 rounded-lg px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: "#991B1B" }}
              >
                {isPending ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
