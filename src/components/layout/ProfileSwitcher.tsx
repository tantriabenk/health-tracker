"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { switchActivePatientAction } from "@/actions/patient-actions";
import { ActionLink } from "@/components/ui/ActionLink";
import { Spinner } from "@/components/ui/Spinner";
import type { Patient } from "@/db/schema";
import { getInitials } from "@/lib/formatters";

interface ProfileSwitcherProps {
  patients: Patient[];
  activePatient: Patient | null;
  collapsed?: boolean;
  variant?: "sidebar" | "header";
}

export function ProfileSwitcher({
  patients,
  activePatient,
  collapsed = false,
  variant = "sidebar",
}: ProfileSwitcherProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const inFlightRef = useRef(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  function handleSelect(patientId: string) {
    if (inFlightRef.current || isPending) return;
    setOpen(false);
    if (patientId === activePatient?.id) return;
    inFlightRef.current = true;
    startTransition(async () => {
      try {
        await switchActivePatientAction(patientId);
      } finally {
        inFlightRef.current = false;
      }
    });
  }

  const displayName = activePatient?.name ?? "Belum ada profil";
  const initials = activePatient ? getInitials(activePatient.name) : "?";

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Profil aktif: ${displayName}. Ketuk untuk mengganti anggota keluarga`}
        disabled={isPending}
        className={`flex min-h-11 items-center gap-2.5 rounded-lg border border-line bg-surface px-2.5 py-2 text-left transition-all duration-100 hover:bg-muted active:scale-[0.98] active:bg-muted disabled:opacity-70 ${
          variant === "sidebar" ? "w-full" : ""
        } ${collapsed ? "justify-center px-0" : "justify-between"}`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent font-mono text-xs font-semibold text-accent-ink"
          >
            {isPending ? <Spinner className="h-4 w-4 text-accent-ink" /> : initials}
          </span>
          {!collapsed ? (
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-ink">
                {isPending ? "Memuat..." : displayName}
              </span>
              {variant === "sidebar" && activePatient?.relationship ? (
                <span className="block truncate text-xs text-ink-muted">
                  {activePatient.isDefault ? "Profil Utama" : activePatient.relationship}
                </span>
              ) : null}
            </span>
          ) : null}
        </span>
        {!collapsed ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            className={`h-4 w-4 shrink-0 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        ) : null}
      </button>

      {open ? (
        <div
          ref={panelRef}
          role="listbox"
          aria-label="Pilih profil keluarga"
          className="absolute left-0 top-full z-40 mt-2 w-60 rounded-xl border border-line bg-surface p-2 shadow-lg"
        >
          <p className="px-2.5 py-1.5 text-xs font-medium text-ink-muted">
            Anggota Keluarga
          </p>
          <div className="space-y-1">
            {patients.map((member) => {
              const isSelected = member.id === activePatient?.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(member.id)}
                  className={`flex min-h-11 w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-all duration-100 active:scale-[0.98] active:bg-muted ${
                    isSelected
                      ? "bg-muted font-semibold text-ink"
                      : "text-ink hover:bg-muted/70"
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-canvas font-mono text-xs font-medium text-ink">
                      {getInitials(member.name)}
                    </span>
                    <span className="truncate">{member.name}</span>
                  </span>
                  {isSelected ? (
                    <span className="text-xs font-semibold text-accent">Aktif</span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <div className="mt-2 border-t border-line pt-2">
            <ActionLink
              href="/settings"
              onClick={() => setOpen(false)}
              className="flex min-h-11 w-full items-center rounded-lg px-2.5 text-sm font-medium text-accent hover:bg-muted active:bg-muted"
            >
              + Kelola Anggota Keluarga
            </ActionLink>
          </div>
        </div>
      ) : null}
    </div>
  );
}
