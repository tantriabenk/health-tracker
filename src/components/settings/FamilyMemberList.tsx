"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  archivePatientAction,
  setDefaultPatientAction,
  switchActivePatientAction,
} from "@/actions/patient-actions";
import type { HealthModule, Patient } from "@/db/schema";
import { getInitials } from "@/lib/formatters";

const MODULE_SHORT_LABELS: Record<HealthModule, string> = {
  glucose: "Gula",
  bp: "Tensi",
  weight: "Berat",
  kidney: "Lab Ginjal",
};

interface FamilyMemberListProps {
  patients: Patient[];
  activePatientId: string | null;
}

export function FamilyMemberList({
  patients,
  activePatientId,
}: FamilyMemberListProps) {
  const [isPending, startTransition] = useTransition();
  const [confirmArchiveId, setConfirmArchiveId] = useState<string | null>(null);

  return (
    <section className="space-y-4 rounded-xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Anggota Keluarga</h2>
          <p className="text-xs text-ink-muted">
            Pilih profil aktif, atur profil utama, atau ubah target medis per orang.
          </p>
        </div>
        <Link
          href="/settings?new=1"
          className="inline-flex h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
        >
          + Tambah Anggota
        </Link>
      </div>

      <ul className="divide-y divide-line">
        {patients.map((member) => {
          const isActive = member.id === activePatientId;
          const confirmingArchive = confirmArchiveId === member.id;

          return (
            <li key={member.id} className="space-y-3 py-4 first:pt-1 last:pb-1">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent font-mono text-sm font-semibold text-accent-ink">
                    {getInitials(member.name)}
                  </span>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink">{member.name}</p>
                      {member.isDefault ? (
                        <span className="rounded-md border border-line bg-canvas px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                          Utama
                        </span>
                      ) : null}
                      {isActive ? (
                        <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold text-accent">
                          Sedang Aktif
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-ink-muted">
                      {[
                        member.relationship,
                        member.birthYear ? `Lahir ${member.birthYear}` : null,
                      ]
                        .filter(Boolean)
                        .join(" | ") || "Profil keluarga"}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {member.enabledModules.map((mod) => (
                        <span
                          key={mod}
                          className="rounded-md border border-line bg-canvas px-2 py-0.5 text-[11px] text-ink-muted"
                        >
                          {MODULE_SHORT_LABELS[mod]}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isActive ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          await switchActivePatientAction(member.id);
                        })
                      }
                      className="h-10 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-muted disabled:opacity-60"
                    >
                      Aktifkan
                    </button>
                  ) : null}
                  {!member.isDefault ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          await setDefaultPatientAction(member.id);
                        })
                      }
                      className="h-10 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-muted disabled:opacity-60"
                    >
                      Jadikan Utama
                    </button>
                  ) : null}
                  <Link
                    href={`/settings?edit=${member.id}`}
                    className="inline-flex h-10 items-center rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-muted"
                  >
                    Edit & Target
                  </Link>
                  {patients.length > 1 && !confirmingArchive ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setConfirmArchiveId(member.id)}
                      className="h-10 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink-muted hover:bg-muted hover:text-ink"
                    >
                      Arsipkan
                    </button>
                  ) : null}
                </div>
              </div>

              {confirmingArchive ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-canvas px-3.5 py-2.5 text-xs">
                  <span className="text-ink">
                    Arsipkan profil <strong>{member.name}</strong>? Data riwayat tetap aman di database.
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmArchiveId(null)}
                      className="h-9 rounded-lg border border-line bg-surface px-3 font-semibold text-ink"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          await archivePatientAction(member.id);
                          setConfirmArchiveId(null);
                        })
                      }
                      className="h-9 rounded-lg px-3 font-semibold text-white"
                      style={{ backgroundColor: "#991B1B" }}
                    >
                      Ya, Arsipkan
                    </button>
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
