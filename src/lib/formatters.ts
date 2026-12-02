import type { EdemaLevel, GlucoseContext } from "@/db/schema";

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
});

const timeOnlyFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDateTimeId(date: Date | string): string {
  return dateTimeFormatter.format(new Date(date));
}

export function formatShortDateId(date: Date | string): string {
  return shortDateFormatter.format(new Date(date));
}

export function formatTimeId(date: Date | string): string {
  return timeOnlyFormatter.format(new Date(date));
}

export function toLocalDateTimeInputValue(date: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export const GLUCOSE_CONTEXT_LABELS: Record<GlucoseContext, string> = {
  fasting: "Puasa (GDP)",
  pre_meal: "Sebelum Makan",
  post_meal_2h: "2 Jam Setelah Makan",
  random: "Sewaktu (GDS)",
  bedtime: "Sebelum Tidur",
};

export const EDEMA_LABELS: Record<EdemaLevel, string> = {
  none: "Tidak Bengkak",
  mild: "Bengkak Ringan",
  moderate: "Bengkak Jelas",
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
