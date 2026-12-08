"use client";

import { type MouseEvent, useRef, useState } from "react";
import { Spinner } from "@/components/ui/Spinner";

interface ExportCsvLinkProps {
  href: string;
  label: string;
  variant?: "primary" | "secondary";
}

export function ExportCsvLink({ href, label, variant = "primary" }: ExportCsvLinkProps) {
  const [downloading, setDownloading] = useState(false);
  const lockedRef = useRef(false);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (lockedRef.current || downloading) {
      event.preventDefault();
      return;
    }
    lockedRef.current = true;
    setDownloading(true);
    window.setTimeout(() => {
      lockedRef.current = false;
      setDownloading(false);
    }, 2000);
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      aria-disabled={downloading}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-all duration-100 active:scale-[0.97] active:opacity-85 ${
        downloading ? "pointer-events-none opacity-70" : ""
      } ${
        variant === "primary"
          ? "bg-accent text-accent-ink hover:bg-accent-hover"
          : "border border-line bg-surface text-ink hover:bg-muted active:bg-muted"
      }`}
    >
      {downloading ? <Spinner className="h-4 w-4" /> : null}
      <span>{downloading ? "Menyiapkan CSV..." : label}</span>
    </a>
  );
}
