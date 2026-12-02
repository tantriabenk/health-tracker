import type { ClinicalLevel } from "@/lib/clinical-status";

interface StatusBadgeProps {
  level: ClinicalLevel;
  label: string;
}

const STYLE_MAP: Record<ClinicalLevel, { bg: string; text: string; prefix: string }> = {
  normal: {
    bg: "var(--status-normal-bg)",
    text: "var(--status-normal-text)",
    prefix: "OK",
  },
  warning: {
    bg: "var(--status-warning-bg)",
    text: "var(--status-warning-text)",
    prefix: "!",
  },
  critical: {
    bg: "var(--status-critical-bg)",
    text: "var(--status-critical-text)",
    prefix: "!!",
  },
};

export function StatusBadge({ level, label }: StatusBadgeProps) {
  const tone = STYLE_MAP[level];

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold"
      style={{ backgroundColor: tone.bg, color: tone.text }}
    >
      <span aria-hidden="true" className="font-mono text-[11px]">
        {tone.prefix}
      </span>
      <span>{label}</span>
    </span>
  );
}
