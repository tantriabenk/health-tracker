"use client";

import { useState } from "react";

interface ShareSummaryButtonProps {
  summaryText: string;
}

export function ShareSummaryButton({ summaryText }: ShareSummaryButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  async function handleCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
      } else {
        const helper = document.createElement("textarea");
        helper.value = summaryText;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 3000);
    } catch {
      setStatus("error");
      window.setTimeout(() => setStatus("idle"), 3000);
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-accent-ink transition-all duration-100 hover:bg-accent-hover active:scale-[0.97] active:opacity-90"
      >
        {status === "copied" ? "✓ Ringkasan WA Tersalin" : "Salin Ringkasan WA"}
      </button>
      {status === "error" ? (
        <span role="alert" className="text-xs font-medium text-red-700">
          Gagal menyalin teks.
        </span>
      ) : null}
    </div>
  );
}
