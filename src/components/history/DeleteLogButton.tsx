"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { deleteLogAction } from "@/actions/log-delete-actions";
import { Spinner } from "@/components/ui/Spinner";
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
  const inFlightRef = useRef(false);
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
    if (inFlightRef.current || isPending) return;
    inFlightRef.current = true;
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteLogAction(kind, logId);
        if (result.error) {
          setError(result.error);
        } else {
          setOpen(false);
        }
      } finally {
        inFlightRef.current = false;
      }
    });
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-10 items-center rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink-muted transition-all duration-100 hover:border-red-300 hover:bg-muted hover:text-ink active:scale-95 active:bg-muted"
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
                className="h-11 rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-ink transition-all duration-100 hover:bg-muted active:scale-95 active:bg-muted disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmDelete}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-white transition-all duration-100 hover:opacity-90 active:scale-95 disabled:opacity-70"
                style={{ backgroundColor: "#991B1B" }}
              >
                {isPending ? <Spinner className="h-4 w-4 text-white" /> : null}
                <span>{isPending ? "Menghapus..." : "Ya, Hapus"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
