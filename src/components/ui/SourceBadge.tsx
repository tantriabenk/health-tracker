import type { CheckupSource } from "@/db/schema";

interface SourceBadgeProps {
  sourceType: CheckupSource;
  facilityName?: string | null;
}

export function SourceBadge({ sourceType, facilityName }: SourceBadgeProps) {
  const label =
    sourceType === "clinic"
      ? facilityName
        ? `RS/Dokter: ${facilityName}`
        : "RS / Dokter"
      : "Mandiri (Rumah)";

  return (
    <span className="inline-flex items-center rounded-md border border-line bg-muted px-2 py-0.5 text-xs font-medium text-ink-muted">
      {label}
    </span>
  );
}
