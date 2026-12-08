"use client";

import { useRef, useState, useTransition } from "react";
import {
  archivePatientAction,
  regeneratePatientShareTokenAction,
  setDefaultPatientAction,
  switchActivePatientAction,
  togglePatientShareAction,
} from "@/actions/patient-actions";
import { ActionLink } from "@/components/ui/ActionLink";
import { Spinner } from "@/components/ui/Spinner";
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
  const inFlightRef = useRef(false);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [confirmArchiveId, setConfirmArchiveId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmResetId, setConfirmResetId] = useState<string | null>(null);

  function runAction(key: string, fn: () => Promise<void>) {
    if (inFlightRef.current || isPending) return;
    inFlightRef.current = true;
    setPendingAction(key);
    startTransition(async () => {
      try {
        await fn();
      } finally {
        inFlightRef.current = false;
        setPendingAction((current) => (current === key ? null : current));
      }
    });
  }

  async function handleCopyShareLink(member: Patient) {
    if (!member.shareToken) return;
    const sharePath = `/share?profile=${encodeURIComponent(member.id)}&key=${encodeURIComponent(member.shareToken)}`;
    const fullUrl =
      typeof window !== "undefined" ? `${window.location.origin}${sharePath}` : sharePath;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      } else {
        const helper = document.createElement("textarea");
        helper.value = fullUrl;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      setCopiedId(member.id);
      setTimeout(() => {
        setCopiedId((current) => (current === member.id ? null : current));
      }, 2500);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Anggota Keluarga</h2>
          <p className="text-xs text-ink-muted">
            Pilih profil aktif, atur profil utama, atau ubah target medis per orang.
          </p>
        </div>
        <ActionLink
          href="/settings?new=1"
          className="inline-flex h-11 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
        >
          + Tambah Anggota
        </ActionLink>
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
                        runAction(`activate-${member.id}`, async () => {
                          await switchActivePatientAction(member.id);
                        })
                      }
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink transition-all duration-100 hover:bg-muted active:scale-95 active:bg-muted disabled:opacity-60"
                    >
                      {pendingAction === `activate-${member.id}` ? (
                        <>
                          <Spinner className="h-3.5 w-3.5" />
                          <span>Mengaktifkan...</span>
                        </>
                      ) : (
                        "Aktifkan"
                      )}
                    </button>
                  ) : null}
                  {!member.isDefault ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        runAction(`default-${member.id}`, async () => {
                          await setDefaultPatientAction(member.id);
                        })
                      }
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink transition-all duration-100 hover:bg-muted active:scale-95 active:bg-muted disabled:opacity-60"
                    >
                      {pendingAction === `default-${member.id}` ? (
                        <>
                          <Spinner className="h-3.5 w-3.5" />
                          <span>Menyimpan...</span>
                        </>
                      ) : (
                        "Jadikan Utama"
                      )}
                    </button>
                  ) : null}
                  <ActionLink
                    href={`/settings?edit=${member.id}`}
                    className="inline-flex h-10 items-center rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-muted active:bg-muted"
                  >
                    Edit & Target
                  </ActionLink>
                  {patients.length > 1 && !confirmingArchive ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setConfirmArchiveId(member.id)}
                      className="h-10 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink-muted transition-all duration-100 hover:bg-muted hover:text-ink active:scale-95 active:bg-muted disabled:opacity-60"
                    >
                      Arsipkan
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="rounded-lg border border-line bg-canvas p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold text-ink">
                        Link Berbagi (Tanpa Login)
                      </p>
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                        style={
                          member.shareEnabled
                            ? {
                                backgroundColor: "var(--status-normal-bg)",
                                color: "var(--status-normal-text)",
                              }
                            : {
                                backgroundColor: "var(--bg-muted)",
                                color: "var(--text-muted)",
                              }
                        }
                      >
                        {member.shareEnabled ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted">
                      {member.shareEnabled
                        ? "Saudara atau dokter bisa melihat semua hasil cek profil ini (hanya baca) tanpa login."
                        : "Nonaktif — link yang sudah dibagikan sebelumnya akan diarahkan ke halaman peringatan."}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={member.shareEnabled}
                    disabled={isPending}
                    onClick={() =>
                      runAction(`share-${member.id}`, async () => {
                        await togglePatientShareAction(member.id, !member.shareEnabled);
                        setConfirmResetId(null);
                      })
                    }
                    className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-all duration-100 active:scale-95 disabled:opacity-60 ${
                      member.shareEnabled
                        ? "border-line bg-surface text-ink hover:bg-muted active:bg-muted"
                        : "border-accent bg-accent text-accent-ink hover:bg-accent-hover"
                    }`}
                  >
                    {pendingAction === `share-${member.id}` ? (
                      <>
                        <Spinner className="h-3.5 w-3.5" />
                        <span>Memproses...</span>
                      </>
                    ) : member.shareEnabled ? (
                      "Nonaktifkan"
                    ) : (
                      "Aktifkan Share Link"
                    )}
                  </button>
                </div>

                {member.shareEnabled && member.shareToken ? (
                  <div className="mt-3 space-y-2 border-t border-line pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="min-w-0 flex-1 truncate rounded-md border border-line bg-surface px-2.5 py-2 font-mono text-xs text-ink">
                        {`/share?profile=${member.id}&key=${member.shareToken}`}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopyShareLink(member)}
                        className="h-9 rounded-lg bg-accent px-3 text-xs font-semibold text-accent-ink transition-all duration-100 hover:bg-accent-hover active:scale-95 active:opacity-90"
                      >
                        {copiedId === member.id ? "✓ Link Tersalin!" : "Salin Link"}
                      </button>
                      <a
                        href={`/share?profile=${encodeURIComponent(member.id)}&key=${encodeURIComponent(member.shareToken)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink transition-all duration-100 hover:bg-muted active:scale-95 active:bg-muted"
                      >
                        Pratinjau
                      </a>
                      {confirmResetId !== member.id ? (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => setConfirmResetId(member.id)}
                          className="h-9 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink-muted transition-all duration-100 hover:bg-muted hover:text-ink active:scale-95 active:bg-muted disabled:opacity-60"
                        >
                          Ganti Link
                        </button>
                      ) : null}
                    </div>

                    {confirmResetId === member.id ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-200 bg-surface px-3 py-2 text-xs">
                        <span className="text-ink">
                          Buat kunci acak baru? Link lama akan langsung tidak berlaku.
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmResetId(null)}
                            className="h-8 rounded-md border border-line bg-canvas px-2.5 font-semibold text-ink transition-all duration-100 active:scale-95 active:bg-muted"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              runAction(`reset-${member.id}`, async () => {
                                await regeneratePatientShareTokenAction(member.id);
                                setConfirmResetId(null);
                              })
                            }
                            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-accent px-2.5 font-semibold text-accent-ink transition-all duration-100 active:scale-95 disabled:opacity-70"
                          >
                            {pendingAction === `reset-${member.id}` ? (
                              <>
                                <Spinner className="h-3 w-3 text-accent-ink" />
                                <span>Membuat...</span>
                              </>
                            ) : (
                              "Ya, Buat Baru"
                            )}
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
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
                      className="h-9 rounded-lg border border-line bg-surface px-3 font-semibold text-ink transition-all duration-100 active:scale-95 active:bg-muted"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        runAction(`archive-${member.id}`, async () => {
                          await archivePatientAction(member.id);
                          setConfirmArchiveId(null);
                        })
                      }
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 font-semibold text-white transition-all duration-100 active:scale-95 disabled:opacity-70"
                      style={{ backgroundColor: "#991B1B" }}
                    >
                      {pendingAction === `archive-${member.id}` ? (
                        <>
                          <Spinner className="h-3.5 w-3.5 text-white" />
                          <span>Mengarsipkan...</span>
                        </>
                      ) : (
                        "Ya, Arsipkan"
                      )}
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
